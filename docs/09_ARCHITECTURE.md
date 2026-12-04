# 09 · Architecture

> Status: sections 5 to 10 and 9.2 to 9.4 are from 2026-11-24 (checked against the code then, not line by line since). Section 7.6 is from 2026-12-01. Sections 2 and 3 are from 2026-11-24. Section numbers are the handover's own numbers (HANDOFF.md, section 18 has the map).

## 5. Architecture at a glance

```
            App.tsx (state: project + undo history, selection, tabs, runtime, serial, session autosave)
              |                       |                                 |
   Toolbar / CadToolStrip /     Viewport3D.tsx (render loop,        Right dock tabs: InspectorPanel,
   ArenaBuilderStrip /          chooses bench or arena scene)       CodePanel (Monaco), SerialPanel,
   ArenaControlsPanel / Parts   |                    |               LogicPlotterPanel (Scope), MapPanel, Twin
                                |                    |
                 WorkbenchScene.ts (bench)     ArenaScene.ts (arena)
                  |   componentMeshes.ts          |   arenaMeshes.ts (obstacles)
                  |   parts/* builders (PART_BUILDERS)   arenaVehicle.ts (bench copy)
                  |   kit/* (PCB, headers, packages, leads, PBR)   arenaPhysics.ts (cannon-es, rover + drone)
                  |   wireRope.ts, wireDeckRouter.ts, wireRouting.ts, wireGeometry.ts
                  |
   engine/: circuit.ts (analysis, motor drive), sketchTranspiler.ts (C++ subset -> JS),
            runtime.ts (VirtualEsp32Runtime, the loop, watchdog), halApi.ts (the API list),
            wireLength.ts (slack rules), roboforgeExport.ts (bridge spec)
   schema/projectSchema.ts (Zod: the one data model, parse and serialize)
   catalog/: partsCatalog.ts (pins, sizes, categories), boardGeometry.ts (real board dimensions),
             presets.ts (5 bench presets, 5 sketch templates, default faults), arenaPresets.ts, partThumbnails.ts
```

Per-frame loop (`Viewport3D.tsx`, around lines 320 to 370). The viewport calls `onSyncLiveFrame`, which is
`App.handleSyncLiveFrame`: `rt.recordSignalSample()`, `livePinPwmRef = rt.getPinPwmMap()`, and
`liveMotorsRef = resolveMotorDrives(analysisRef.current, pwmMap)`, `liveActuatorsRef = resolveActuators(sensors, pwmMap,
rt.getServoPulses(), rt.getActiveTones())` (servos, buzzers and relays, section 11.11), and the buzzer sound through
`ActuatorSound.update`. Then:
- bench: `benchSceneRef.updateLiveState(livePinPwmRef, liveMotorsRef, liveActuatorsRef)` (wheel and prop spin, LED glow,
  OLED, servo horns, buzzer rings, relay LEDs), then `render(dt)` (which also runs the selection glow, section 11.12);
- arena: physics `step(dt, left, right)` for the rover or `stepDrone(dt, input)` for the quad, then `getRoverPose()`, then
  `arenaSceneRef.render(dt, pose, telemetry, ledPwm, mappedPoints)`.

The sketch runs in `VirtualEsp32Runtime`. Between loop turns it sleeps 16 ms (about 60 turns a second) and writes the
pin PWM map that `resolveMotorDrives` turns into motor commands.

Persistence: the `localStorage` key **`roboforge.studio.session.v1`** holds `{ presetId, project, savedAt }`, saved on
change; `loadSession()` parses it with `parseStudioProject` (Zod). Nothing is sent to a server.

## 6. Data model (`src/schema/projectSchema.ts`, Zod, version 1)

`StudioProject` = `{ version: 1, name, description, components[], wires[], code: string, obstacles[], arena?, faults,
circuitProtection: boolean }`.

| Type | Fields | Enums and limits |
|---|---|---|
| `ComponentInstance` | `id`, `kind`, `label`, `position: [x,y,z]` (cm), `rotationY` (rad), `side?`, `color?`, `sizeOverride?` | `kind` is one of the 61 `ComponentKind`s (sections 9.1 and 11.10); `side`: left, right, center |
| `WirePinRef` | `componentId`, `pinId` | pin ids as in `partsCatalog.ts` (e.g. `GPIO25`, `VIN`, `BAT_POS`) |
| `WireConnection` | `id`, `from`, `to`, `color`, `style?`, `clearanceCm?`, `waypoints?: Vec3[]` | `style`: `routed` (Natural), `direct` (Tight), `arched`; `clearanceCm` 0.1 to 6, default 0.45 |
| `ArenaObstacle` | `id`, `kind`, `label`, `position`, `size`, `color`, `rotationY?` | kinds: bag, box, cone, ramp, wall, tree, gate, pillar, sphere, cylinder |
| `ArenaConfig` | `environment`, `widthM` (2 to 40), `lengthM` (2 to 40), `wallHeightM` (0 to 5), `enclosed` | environments: indoor_lab, forest_park, warehouse_maze, drone_course, sandbox_open |
| `TwinFaultConfig` | `leftMotorScale` (0 to 1.5), `rightMotorScale` (0 to 1.5), `minStartPwm` (0 to 240), `gyroDriftDegPerSec` (−15 to 15), `floorFriction` (0.05 to 1.5), `usNoiseCm` (0 to 10) | defaults in `DEFAULT_FAULTS` (presets.ts): 1.0, 0.94, 145, 0.15, 0.65, 0.4 |

Other exports: `Vec3Schema`, `DEFAULT_ARENA_CONFIG`, `resolveArenaConfig`, `parseStudioProject`, `serializeStudioProject`.
Wire colours are strings (for example `#ef4444` for power and `#1e293b` for ground).

## 7. Module map (every source file, what it exports, what it is for)

The line counts in the tables below are from 2026-11-24 and are out of date for files changed since (App.tsx,
WorkbenchScene.ts, circuit.ts and runtime.ts have grown). On 2026-12-01 the source had 94 non-test modules (about
30,200 lines) and 12 test files. Section 7.6 lists the files added since 2026-11-24.

### 7.1 App shell and UI (`src/`, `src/components/`)
| File (lines) | Exports | Purpose |
|---|---|---|
| `App.tsx` (1083) | `App` | owns the state: `history` (undo), `project`, `analysis = analyzeCircuit(project)` (memo), `mode` (`StudioViewMode`: 'workbench' or 'arena'), `tool`, `rightTab`, selections, `serialLog`, `displayBench` (the `DisplayBench`, synced from `analysis.sensors.i2cDevices`), `runtimeProblem`, `runtimeRef` (`VirtualEsp32Runtime`), `livePinPwmRef`, `liveMotorsRef`, `physicsRef` (`ArenaPhysicsEngine`), `manualDriveRef`, `droneInputRef`, `keysDownRef`; keyboard shortcuts; `handleSyncLiveFrame`; `startSketch`; autosave `saveSession` |
| `main.tsx` (15) | none | React root |
| `components/Toolbar.tsx` (178) | `Toolbar`, `StudioViewMode` | presets select, Bench / Arena, Run, Stop, E-STOP, Guard, Build it for real, Import, theme |
| `components/CadToolStrip.tsx` (147) | `CadToolStrip` | the bench tool ribbon |
| `components/ArenaBuilderStrip.tsx` (145) | `ArenaBuilderStrip` | the arena palette ribbon (Select, Draw Wall, obstacle kinds, Demo Bag) |
| `components/ArenaControlsPanel.tsx` (652) | `ArenaControlsPanel` | arena controls: World, the vehicle toggle, sizes, run and reset buttons, Real Rover Profile / Ideal Sim, fault sliders |
| `components/PartsPanel.tsx` (251) | `PartsPanel` | the parts list with thumbnails (`requestPartThumbnail`), search, categories |
| `components/InspectorPanel.tsx` (398) | `InspectorPanel` | the selected part or wire: cable length, colour, style buttons, route by hand, circuit checks; `WIRE_COLORS` |
| `components/CodePanel.tsx` (349) | `CodePanel` | the Monaco editor, markers, Verify, Run, example select, status bar; `LINT_DELAY_MS = 450` |
| `components/sketchLanguage.ts` | `registerSketchLanguage` | the Monaco language: `KEYWORDS`, completions from `HAL_API` and `HAL_CLASSES` (members of a declared `display` / `lcd` object too), hover, signatures; snippets `oled-setup` and `lcd-setup` |
| `components/SerialPanel.tsx` (94) | `SerialPanel` | the serial monitor (`SerialEntry` lines) |
| `components/LogicPlotterPanel.tsx` (125) | `LogicPlotterPanel` | the Scope: 4 channels from `SignalSample` |
| `components/MapPanel.tsx` (248) | `MapPanel` | the 2D occupancy SLAM map, KPIs (room mapped %, collisions, obstacle hits, path driven), Load & Run Room Mapper, Clear Map, Reset Rover |
| `components/Viewport3D.tsx` (705) | `Viewport3D` | owns `benchSceneRef`, `arenaSceneRef`, `vehicleSnapshotRef`; creates the scene for the mode; the per-frame loop (section 5), which also calls `paintDisplays` for the bench screens or the arena copy's screens; camera buttons (Chase, Orbit, Top, ESP32-CAM, Reset) |
| `components/ExportModal.tsx` (263) | `ExportModal` | export (section 3.1) |
| `components/ConfirmDialog.tsx` (65) | `ConfirmDialog`, `ConfirmRequest` | "replace the build?" and similar confirmations (Escape closes) |
| `components/AxisGizmo.tsx` (67) | `AxisGizmo` | the X/Y/Z corner gizmo |

### 7.2 Catalog (`src/catalog/`)
| File (lines) | Exports | Purpose |
|---|---|---|
| `partsCatalog.ts` (635) | `PinRole`, `PinSpec`, `PartCategory`, `PartSpec`, `PARTS_CATALOG`, `PART_CATEGORIES`, `getPartSpec`, `getPinSpec` | every part: name, category, `sizeCm`, pins (id, role, position, `contact?: 'header' \| 'lead'`, and `dir?: Vec3`, the direction the wire leaves), and a simulated flag. The one source of pin ids |
| `boardGeometry.ts` (281) | `MM`, `HEADER_PITCH_MM` (2.54), `HEADER_TIP_ABOVE_BOARD_MM` (8.5), `PCB_T_MM` (1.6), `ESP32_DEVKIT`, `DRV8833_HW627`, `GY521`, `OLED_096`, `ESP32_CAM`, `HCSR04`, `TT_MOTOR`, `LM2596_MODULE`, `FC_STACK`, `CHASSIS_2WD`, and the pin-tip functions (`esp32PinTip`, `drv8833PinTip`, `gy521PinTip`, `hcsr04PinTip`, `lm2596PadTip`, `fcStackPad`, `ttTerminalTip`, `esp32CamPinTip`, `oledPinTip`, `modulePinTip`) | the real board dimensions (mm) and where each pin tip is; shared by the builders and the catalog |
| `displaySketches.ts` | `DISPLAY_LAB_SKETCH`, `OLED_DASHBOARD_SKETCH`, `I2C_SCANNER_SKETCH` | the display examples (real Adafruit_SSD1306 / LiquidCrystal_I2C / Wire code) |
| `presets.ts` (697) | `SketchTemplate`, `BAG_PASS_SKETCH`, `QUAD_SPIN_TEST_SKETCH`, `CALIBRATION_SWEEP_SKETCH`, `TELEMETRY_SERIAL_SKETCH`, `ROOM_MAPPING_SKETCH`, `SKETCH_TEMPLATES`, `DEFAULT_ARENA_OBSTACLES`, `DEFAULT_FAULTS`, `PresetEntry`, `STUDIO_PRESETS`, `createPresetProject(presetId)` | the seven bench presets (`display_lab` and `actuator_lab` added) and the nine example sketches (`actuator_lab` added) |
| `arenaPresets.ts` (295) | `ArenaTemplate`, `ArenaElementPaletteItem`, `ARENA_ELEMENT_PALETTE`, `getArenaElementSpec`, `createArenaObstacle`, `ARENA_TEMPLATES`, `getArenaTemplate(env)` | the arena environments and the obstacle palette (default size and colour per kind) |
| `partThumbnails.ts` (162) | `getPartThumbnailSvg(kind)` | SVG fallback thumbnails |

Sketch template ids in `SKETCH_TEMPLATES` (used by the Load example sketch select): `bag_pass`, `room_mapper`,
`quad_spin`, `gap_sweep`, `serial_cmd`, `oled_dashboard`, `display_lab`, `i2c_scanner`, `actuator_lab`.

### 7.3 Circuit, sketch and simulation engine (`src/engine/`)
| File (lines) | Exports | Purpose |
|---|---|---|
| `circuit.ts` (819) | `DiagnosticSeverity`, `CircuitDiagnostic`, `NetInfo`, `PowerBudget`, `SensorWiringStatus`, `MotorChannelMapping`, `WireMetric`, `ChecklistTask`, `CircuitAnalysis`, `MotorDriveOutput`, `pinKey`, `getPinWorldPositionCm`, `computeWireMetric`, `analyzeCircuit(project)`, `resolveMotorDrives(analysis, pinPwm)` | nets (union-find over wires and the internal connections of parts), the rule checks, the motor drive model, the cut-list metric |
| `sketchTranspiler.ts` (1119) | `SKETCH_SOURCE_URL` ('sketch.ino.js'), `SketchProblem`, `TranspileResult`, `TranspileError`, `transpileArduinoSketch(source)` | the C++ subset to JavaScript translator and its static checks (section 11) |
| `runtime.ts` | `PinModeValue`, `SerialEntry`, `SignalSample`, `HardwareEnvironmentHooks`, `StartResult`, `VirtualEsp32Runtime` | runs the translated sketch: pins, PWM, the I2C IMU, the display libraries (hook `displays`), the `oled` shortcut, Serial, the watchdog and the error mapping (section 11.3) |
| `halApi.ts` | `HalParam`, `HalEntry`, `HAL_API`, `HAL_CLASSES`, `HAL_NAMES`, `HAL_AWAITED`, `HAL_UNAVAILABLE`, `KNOWN_INCLUDES`, `INCLUDE_ADVICE`, `halEntry`, `halMember`, `halClass` | the one list of the virtual ESP32 API that drives completions, hover, "not declared", member checks, and what the runtime provides (section 11.4); `HAL_CLASSES` holds `Adafruit_SSD1306`, `LiquidCrystal_I2C`, `Servo` and `DHT`, with their members (section 11.11) |
| `printFormat.ts` | `formatPrintValue`, `textBytes`, `decodeSketchText`, `encodeSketchText` | Arduino `Print` formatting shared by Serial and the displays; sketch strings are bytes (section 11.6) |
| `displays/font5x7.ts` | `gfxGlyph`, `lcdGlyphRows` | the 5x7 dot-matrix characters: Adafruit_GFX code page 437 and the HD44780 A00 ROM |
| `displays/gfx.ts` | `MonoGfx`, `SSD1306_BLACK/WHITE/INVERSE` | Adafruit_GFX drawing on a 1-bit buffer (the library's algorithms) |
| `displays/panels.ts` | `I2cDeviceWiring`, `DEFAULT_I2C_ADDRESS`, `Ssd1306Panel`, `Hd44780Panel`, `DisplayBench`, `LCD_BLINK_MS` | the display modules themselves (what each lights), kept for as long as the part is on the bench |
| `displays/libraries.ts` | `SketchWire`, `SketchSsd1306`, `SketchLcdI2c`, `createDisplayLibraries` | `Wire`, `Adafruit_SSD1306`, `LiquidCrystal_I2C` as the sketch sees them, with the hints printed to Serial |
| `arenaPhysics.ts` (788) | `ArenaVehicleMode`, `DroneFlightInput`, `ArenaTelemetry`, `OccupancyGridSnapshot`, `ArenaPhysicsEngine` | the cannon-es rigid body for the rover, the flight model for the quad, the 3D ultrasonic raycast, the 2D occupancy grid (section 13) |
| `wireLength.ts` (42) | `SOCKET_RISE_CM` (0.88), `wireSlackCm`, `wireLengthCm`, `legSlackThroughCm`, `wireLengthThroughCm` | the slack rules for each wire style (section 9.4) |
| `roboforgeExport.ts` (81) | `RoboForgeBridgeSpec`, `buildRoboForgeBridgeSpec` | the bridge export (schema tag `roboforge-studio-bridge/v1`) |

### 7.4 Schema (`src/schema/`)
`projectSchema.ts` (161): section 6.

### 7.5 Bench and arena scenes (`src/viewport/`)
| File (lines) | Exports | Purpose |
|---|---|---|
| `WorkbenchScene.ts` (1365) | `WorkbenchTool`, `BenchCameraView`, `PinHoverInfo`, `MeasureResult`, `WorkbenchCallbacks`, `VehicleSnapshot`, `WorkbenchScene` | the bench scene: components, wires, tools, gizmos, camera, the wire pipeline `rebuildWires` (section 9.3), `snapshotModel` (section 9.5), `updateLiveState` (spin and LEDs) |
| `componentMeshes.ts` (163) | `ComponentVisualHandle`, `setPinHaloVisible`, `buildComponentGroup(instance)` | builds one part through `PART_BUILDERS`, adds the pin pick targets (`pickType: 'pin'`), the contact shadow and the fault ring; returns `pinMeshes`, `wheelMesh`, `propMesh`, `ledMaterial`, `display` (a `DisplaySurface`), `buttonCap` |
| `parts/index.ts` (39) | `PART_BUILDERS` (`Record<ComponentKind, PartBuilder>`) | the map from kind to builder (section 9.1) |
| `parts/controllers.ts` (225) | `buildEsp32Devkit` | ESP32 DevKit V1 (the WROOM-32 module, the USB and the regulator) |
| `parts/modules.ts` (458) | `buildDrv8833`, `buildMpu6050`, `buildOled`, `buildEsp32Cam`, `buildHcsr04` | the sensor and driver modules |
| `parts/displays.ts` | `buildLcd1602`, `buildLcd2004` | the character LCDs: board on four nylon standoffs, zinc bezel, matte screen, the PCF8574 backpack underneath with its trimmer, jumper and right-angle 4-pin header pointing west |
| `parts/power.ts` (552) | `buildTtMotor`, `buildBrushless2207`, `buildBattery2s`, `buildLipo6s`, `buildLm2596` | motors, batteries, buck converter |
| `parts/discretes.ts` (241) | `buildTactileButton`, `buildResistor`, `buildLed5mm`, `buildCap1000uf` | passives and the switch |
| `parts/frames.ts` (527) | `buildFcStack`, `buildChassis2wd`, `buildQuadFrame`, `buildVtxAntenna`, `buildCadBox`, `buildCadCylinder`, `buildCadStandoff`, `buildCadPlate` | frames, the FC / ESC stack, the antenna and the CAD shapes |
| `parts/types.ts` (24) | `PartBuildResult`, `PartBuildContext`, `PartBuilder` | the builder signature `({ instance, group, spec, size })` |
| `kit/pbr.ts` (127) | `markShared`, `PBR`, `plastic`, `anodised`, `siliconeJacket`, `solderMask`, `ledEmitter`, `disposeObject` | shared physically based materials; `disposeObject` frees GPU memory |
| `kit/pcb.ts` (119) | `PcbHole`, `PcbOptions`, `PcbResult`, `buildPcb`, `roundedRectShape` | a rounded PCB with plated holes |
| `kit/boardArt.ts` (385) | `PadFinish`, `BoardPainter`, `BoardArt`, `createBoardArt`, `hexLuminance`, `boardTopMaterial`, `labelTexture` | silkscreen, solder mask and pad artwork as canvas textures |
| `kit/headers.ts` (109) | `PITCH` (2.54 mm), `HeaderPinsOptions`, `addHeaderPins`, `headerRow`, `HEADER_TIP_ABOVE_BOARD` | 2.54 mm male headers (black housing, square pins) |
| `kit/packages.ts` (584) | `chipPassive`, `soic`, `tssop`, `lqfp`, `qfn`, `sot23`, `sot223`, `to263`, `diodeSma`, `ledSmd`, `crystalHc49s`, `crystalSmd3225`, `tactSmd`, `microUsb`, `usbC`, `shieldCan`, `electrolyticRadial`, `electrolyticSmd`, `inductorShielded`, `trimpot3296w` | IC and passive packages at their true pitch |
| `kit/leads.ts` (39) | `bentPath`, `leadTube`, `v3` | bent component leads |
| `wireRope.ts` (496) | `V3`, `RopeObstacle`, `prepareObstacle`, `ObstacleGrid`, `NeighborField`, `RopeInput`, `solveRope`, `shareLinks` | the hanging-wire solver and its collision grid (section 9.4) |
| `wireDeckRouter.ts` (921) | `DeckGrid`, `SIDE_CLEARANCE_CM`, `makeDeckGrid`, `DeckRequest`, `DeckRoute`, `DeckOptions`, `RISE_CM`, `routeDeck`, `filletRun`, `smoothBumps`, `shapeDrop`, `shapeBridge`, `roundCorners`, `densify`, `separateWires` | lays the Natural wires on the deck (section 9.4) |
| `wireRouting.ts` (61) | `WirePlan`, `planWire`, `arcLengths3`, `pointAlong` | the rest length per leg for hanging wires; path sampling |
| `wireGeometry.ts` (199) | `WireEnd`, `DEFAULT_END`, `WireRenderOptions`, `wireRadius`, `DUPONT_ABOVE_TIP`, `wireExit`, `buildWireGroup` | turns a path into tubes, DuPont sockets, solder joints, ESC looms and cable clips |
| `ArenaScene.ts` (797) | `ArenaCameraMode`, `ArenaEditTool`, `ArenaSceneCallbacks`, `ArenaScene` | the arena scene: environment, obstacles, the vehicle visuals, cameras, the PiP, the ultrasonic beam, the trail, the SLAM points, `setVehicleModel` |
| `arenaMeshes.ts` (249) | `buildArenaObstacleGroup` | the meshes for each obstacle kind (trees, gates, walls, bags, boulders, cones, ramps) |
| `arenaVehicle.ts` (80) | `ArenaVehicleVisual`, `buildArenaVehicle` | the arena's vehicle: the bench copy (or the preset build), scaled to metres |
| `materials.ts` (576) | `getCarbonTexture`, `getAcousticMeshTexture`, `PcbSilkscreenConfig`, `getPcbSilkscreenTexture`, `getGrassGroundTexture`, `getConcreteFloorTexture`, `getTreeBarkTexture`, `getArenaWallTexture`, `getCuttingMatTexture(theme)`, `makeSilkscreenPlane` | procedural textures |
| `displayPainter.ts` | `LcdCanvasLayout`, `DisplaySurface`, `PlacedDisplaySurface`, `paintOled`, `paintLcd`, `paintDisplays` | paints each screen from its panel, only when the panel's version (or the blink / scroll step) changed |
| `partPreview.ts` (150) | `requestPartThumbnail`, `cancelPartThumbnail` | offscreen renders of parts for the parts list |

---

### 7.6 Files added since 2026-11-24 (2026-11-25 to 2026-12-01)

| File | Purpose | Section |
|---|---|---|
| `engine/actuatorLibs.ts` | the `Servo`, `DHT`, `tone` and `noTone` classes a sketch uses | 11.11 |
| `engine/actuators.ts` | `resolveActuators`: the servo, buzzer and relay state for the bench, from the wiring and the sketch | 11.11 |
| `engine/pinCapacity.ts` | one jumper per header pin; soldered points take several wires | 11.7 |
| `engine/design/{plan,offline,assemble,sketch,designChat}.ts` | the Design tab: plan contract, offline planner, assembler, starter sketch, AI turn | 11.9 |
| `server/designAi.ts` | the dev-server plugin for the Design tab's AI (the key stays on the server) | 11.9 |
| `catalog/moduleGeometry.ts` | sizes and pin tips of the extended library | 11.10 |
| `catalog/partsCatalogExtra.ts` | the 35 extended kinds (`EXTRA_PARTS`), merged into `PARTS_CATALOG` | 11.10 |
| `viewport/parts/{actuators,controllers,discretes,inputs,outputs,power,sensors,sensors2}Extra.ts` | builders for the extended kinds | 11.10 |
| `viewport/parts/moduleKit.ts`, `viewport/parts/shapes.ts` | `moduleBoard` (PCB, headers, labels) and shared shape helpers | 11.10 |
| `viewport/kit/thruhole.ts` | through-hole packages and modules: DIP, TO-92, TO-220, screw terminal, JST XH, relay, buzzer, trimmers, WS2812B, displays, USB-B socket, DC jack | 11.10 |
| `schema/kinds/{platforms,outputs,sensors,inputs}.ts` | the parts-expansion lanes' kind lists, spread into `ComponentKindSchema` (`docs/PARTS_BUILD_PLAN.md`) | 05 "Expansion lane A-D" |
| `catalog/expansion/` | each lane's catalog record and geometry file; `index.ts` merges them into `PARTS_CATALOG`; `helpers.ts` re-exports `spec`, `modulePins`, `P`, `GND`, `lead` | 05 "Expansion lane A-D" |
| `viewport/parts/expansion/`, `viewport/kit/expansion/` | each lane's 3D builders (merged into `PART_BUILDERS` by `index.ts`) and its own kit packages | 05 "Expansion lane A-D" |
| `viewport/parts/arduinoBoards.ts` | the Arduino Uno R3, Leonardo and Mega 2560 R3 (female headers, `contact: 'socket'`) | 05 "Arduino boards" |
| `viewport/kit/headers.ts` | male pin headers (`addHeaderPins`) and female header strips (`addFemaleHeaders`) | 11.10 |
| `viewport/actuatorSound.ts` | the buzzer tone and relay clicks (Web Audio) | 11.11 |
| `viewport/selectionGlow.ts` | the selected part's breathing glow | 11.12 |
| `components/DesignPanel.tsx` | the Design tab: chat, blueprint, parts list, build progress | 11.9 |
| `engine/__tests__/{partsLibrary,actuators,pinCapacity,design}.test.ts` | the new tests | 14 |
| `scripts/checks/{part_sheet,actuator_lab,selection_glow,design_flow,project_wires,jumper_every_pin}.cjs` | the browser checks (`jumper_every_pin` reads the pins with `scripts/checks/pins_of.ts`, run by bun) | 4, 15 |

## 9. The bench in depth (architecture part)

### 9.2 How a component is placed and built
1. `WorkbenchScene.rebuildComponents()`: for each `ComponentInstance`, call `buildComponentGroup(instance)` (`componentMeshes.ts`).
2. `buildComponentGroup` gets the `PartSpec` (`getPartSpec`), sets the group's position and `rotationY`, and calls
   `PART_BUILDERS[kind]({ instance, group, spec, size })`.
3. The builder adds meshes using `kit/*`, and returns the parts that animate (`wheelMesh`, `propMesh`, `ledMaterial`,
   `oledCanvas`, `buttonCap`) plus `pinMeshes` (pin id to mesh).
4. `buildComponentGroup` adds the pin pick targets (`pickType: 'pin'`), the contact shadow and the fault ring.
5. Pin tips come from `boardGeometry.ts`. A wire's endpoints are the world positions of its pin meshes (`getWorldPinPos`).

### 9.3 The wire pipeline (`WorkbenchScene.rebuildWires`)
This function lays every wire. In order:

| Step | What it does | Variables and constants |
|---|---|---|
| 1 | clear `wireRoot` and dispose its meshes | `wireRoot` |
| 2 | collect the obstacles (the oriented boxes of part meshes) | `grid = new ObstacleGrid(this.collectWireObstacles(), 0)`. `collectWireObstacles` skips meshes with `noPick`, `noFrame`, pin targets, tube geometry, and anything smaller than 0.25 cm in every direction |
| 3 | build the wire records | `infos: WireInfo[]`: `a` and `b` (pin world positions); `endA` and `endB` (`getWireEnd`, giving `{ contact: 'header' \| 'lead', dir }`, with `dir` from the catalog pin rotated by the part); `exitA` and `exitB` (`wireExit`: the tip plus `dir × SOCKET_RISE_CM`, 0.88 cm for a header socket, or `0.06 + SLEEVE_LEN`, 0.52 cm, for a soldered lead); `radius` (`wireRadius`: 0.072 power, 0.056 signal, 0.14 ESC loom); `isPower` (the pin role is power_out, power_in or gnd); `isEscPhase`; `pins` (hand-placed waypoints) |
| 4 | wires that share a pin sit side by side | `atPin` map; `spread(sorted, centre, side)` offsets by `step = 2 × maxRadius + 0.012` cm. The side vector is the pin's `dir` crossed with the direction to the far ends. A second pass, after the landings are known, stacks them one behind the other with `baseLift` (rank × 0.2 cm) |
| 5 | choose the deck wires | `natural(w)`: style `routed`, no waypoints, not ESC. `deckWires` = natural, with a span of at least 1.5 cm, and the two ends on different parts |
| 6 | build the deck grid (only if there are deck wires) | `pitch = 0.254` cm (one lane per 2.54 mm). The box of all deck ends with a margin of 2.5 cm; `nx` and `nz` capped at 400. `grid.heightField(...)` rasterises the top height of each part, per cell |
| 7 | find the deck and the blocked cells | `makeDeckGrid(x0, z0, nx, nz, pitch, heightAt, focus)` gives `deck.deckY`, `blocked`, `low` (section 9.4) |
| 8 | route on the deck | `routable` = deck wires whose highest end is within 3 cm of `deckY`. `routeDeck(deck, requests, { attempts: 4 for full or 1 for fast, keepOut: the exits and pins of the non-deck wires })` (section 9.4) |
| 9 | the run on the deck | `arcLengths3(route.run)`. `NEXT = 0.3` cm at each end is left for the drops. `laid` holds `w`, `run`, `s`, `total`, `middle` |
| 10 | the formed pieces | for each end, `shapeDrop(exit, dir, land, next, radius, surface, lift)`; for two pins of the same part, `shapeBridge(...)`. `LIFTS = [0, 0.16, 0.32, 0.48, 0.66, 0.86, 1.1, 1.4]` cm of extra height to try. Up to six placement rounds: a piece that could not be cleared goes first in the next round. The best round is kept. `NeighborField` (`field`) holds every laid piece |
| 11 | the hanging wires: tight, arched, hand-routed, ESC looms, and any natural wire that could not lie on the deck | `planWire(chain, style, clearance, grid)` (`wireRouting.ts`) gives `{ length, legSlack }`. `cachedSolve(id, key, { start, startDir, end, endDir, length, legSlack, radius, gravity, stiffness, pins, neighbors })` calls `solveRope` with `steps` of 180 (full) or 60 (fast). Gravity 1 (0.15 when arched). Stiffness 0.88 (0.97 when arched) |
| 12 | the last check: no two wires touch | `dense = densify(path, 0.06)`; `separateWires(dense, radii)`: cell = 2 × largest radius + 0.012, `keepEnds` 0.12 cm, 16 rounds, `maxLift` 0.6 cm |
| 13 | caches | `finalCache` (the whole result, keyed on the wire records and a hash of the parts), `deckCache` (the deck routes), `wireCache` (the per-wire rope results, pruned to the live set) |
| 14 | the DEV hook | `window.__roboforgeWires`, only when `import.meta.env.DEV` |
| 15 | draw | `buildWireGroup(points, a, b, { wireId, fromEnd, toEnd, color, selected, isPower, isEscPhase, waypoints })` for each wire |

Selecting a wire does not re-lay anything (`finalCache`). Dragging a part re-runs with `quality: 'fast'` (`steps` 60, one
routing attempt). Timings measured with a temporary probe: a full rebuild of the 37-wire rover took about 45 to 190 ms
(one run was 186 ms, the slowest); a rebuild for a selection-only change took about 31 to 64 ms. These were probes, not
a benchmark; re-measure before quoting.

### 9.4 The wire algorithms, variable by variable

**`makeDeckGrid` (`wireDeckRouter.ts`).** Constants: `LOW_PART_CM = 0.35`, `SIDE_CLEARANCE_CM = 0.1`.
- `deckY` is the mode of the surface heights in 0.02 cm bins, counting the cells near the wire ends, each weighted by
  `1 − d/reach` (reach 3 cm). This finds the chassis plate, or the bench, without being told.
- A cell is **blocked** if the highest of its surface heights (its centre and eight points one clearance away) is more than
  0.35 cm above `deckY`, or the lowest is more than 0.05 cm below it. A cell is **low** if the highest is more than 0.04 cm
  above `deckY`. A wire may lie over a low cell, at extra cost.

**`routeDeck` (`wireDeckRouter.ts`, about 350 lines).** State arrays over the `nx × nz` grid:
- `occ` (Uint8: bit 1 = a lane along X is used, bit 2 = along Z); `owner` (Int32: the wire that owns a cell); `portOf` (Int32:
  the wire whose port is this cell); `zone` (Int32: cells kept clear around other wires' joints, a radius of 0.2 cm around
  each `keepOut` point, and around each deck wire end that is within 1.2 cm of the deck); `top` (the height of the highest
  wire already over a cell).
- **Landings.** `findLanding(exit, dir, far, who)` looks for the nearest free cell to where the wire bends over
  (`exit + dir × RISE_CM`, with `RISE_CM = 0.45`), within `escapeCm` (3.5 cm). It also needs a **port**, the next cell out.
  The score is the distance, plus 0.05 × the distance to the far end. A wire leaves its landing through its port.
- **Shared ends swap.** Two ends that leave from the same spot (within 2 cm) swap landings when their paths cross
  (`cross()` tests the segments, `segDist()` tests near misses), provided the swap adds no more than 0.3 cm. Up to six passes.
- **Order.** `order: 'short'` (the default) routes short wires first. Ties go to the group, then to `lateralKey` (the wires
  of one bundle, in the order they sit across it).
- **A\*** over (cell, heading), with `gScore`, `came` and a binary min-heap (`MinHeap`). Costs: each cell 1; a lane already
  used adds `crossCost` (default 4); a `low` cell adds 3; a turn adds `bendCost` (default 4), and 4 more next to a landing.
  A cell where a wire already lies cannot be turned in, unless `over` is set. A cell next to a wire going the same way gets
  `−bundleBonus` (default 0: bundles form from the order, not from the cost). The heuristic is `(1 − bundleBonus) ×` the
  Manhattan distance. A wire arrives through its own port only.
- **Attempts.** Up to `attempts` rounds (4 for a full rebuild, 1 for a drag). A wire that finds no lane goes first in the
  next round. The round with the fewest failures wins.
- **Stack on top (last resort).** A wire with no lane is re-routed with `over = true` (it may lie over a taken lane, at +8
  cost). Those cells are counted as `stacked`. **The count of `stacked` cells on the presets was not checked** in this
  session; check it.
- **Heights.** `need[k]` for each run point is `base` (`deck.deckY + radius`), raised over `low` cells and over cells where a
  wire already lies (`top + radius + 0.015`). `smoothBumps(s, need, base)` raises each bump with a cosine ease (flat for
  0.2 cm, then easing over 0.55 cm) and fills dips narrower than 1.2 cm.
- **Output.** `DeckRoute` = `{ run: V3[] (x, y, z), crossings, stacked }`. `crossings` counts the cells the wire hops over.

**`shapeDrop` (`wireDeckRouter.ts`).** From the exit, straight out for `RISE_CM` (0.45 cm). A sideways tab runs out only as far
as its landing (at least 0.15 cm). Then across, to above the landing, at the height that clears whatever lies between
(`surface(x, z) + radius + 0.08` along the way, plus `lift`). Then down onto the landing, then on to `next` on the run.
`roundCorners(pts, 0.3)` rounds the corners.

**`shapeBridge` (`wireDeckRouter.ts`).** The same idea for a jumper between two pins of one part: straight out, one square
corner over the part (on the side with less in the way), then down. `roundCorners(…, 0.3, 0.08, 0.15)`.

**`separateWires` (the last check, `wireDeckRouter.ts`).** `densify` every path to 0.06 cm steps. Put every sample in a grid
(cell = 2 × the largest radius + 0.012). For each touching pair (`need = r_a + r_b + 0.01`), decide which wire goes over: the
one that is more level (flatter tangent). If both are level, the one that sits higher overall goes over (`meanY`, a fixed
order, so two wires never take turns). If a lift would exceed `maxLift` (0.6 cm), the pair is eased sideways instead
(`nudges`). A lift is a smooth bump over the wire: 1 within 0.15 cm, then a cosine-squared fall to 0 at 0.7 cm. It fades to
zero in the last `keepEnds` (0.12 cm) at each socket. Up to 16 rounds. It returns how many pairs it could not clear.

**`planWire` (`wireRouting.ts`).** The rest length for hanging wires, leg by leg. The two end legs get
`max(0.1, min(wireSlackCm(leg, 'routed'), 0.15 + 0.6 × h) + extra)`, where `h` is how far the end sits above the surface
below it, and `extra = (clearance − 0.45) × 2`. A single leg gets `min(wireSlackCm, 0.2 + 0.6 × (hA + hB)) + extra`. Interior
legs (between tie points) get `0.5 × max(0, |Δy| − 0.1)`: only enough to step off a board.

**`solveRope` (`wireRope.ts`, about 250 lines).** The chain of points:
- Count: `n = clamp(round(length / 0.3) + 1 + 2 × STUB_POINTS, 12, 90)`, with `STUB_POINTS = 2` (the straight stubs at each
  socket). `seg = length / (n − 1 − 2 × STUB_POINTS)`, about 0.3 cm per link.
- `pinned[]` marks the stubs and the anchors. `anchorIdx` spreads the tie points along the wire with `shareLinks(legs, links,
  seg, legSlack)`: each leg gets its straight length plus its share of the spare length. A leg with no share gets no more
  links than its straight length.
- Start: each leg begins as an arch. `clear` is the height that clears the parts under the leg by `2r + 0.3` cm (sampled in
  16 steps); `sagRoom` is the sag a slack leg needs; `lift = max(sagRoom, clear)`.
- Each step: `g = 0.0075 × gravity`, `damping = 0.9` (Verlet), `minBend = stiffness × 2 × seg` (a bend limit that only pushes
  apart), `passes = 8` per step with the sweep direction alternating. `tether()` keeps each point within its straight reach of
  its two fixed anchors, which stops long wires stretching. `collide(i, withNeighbors)` pushes a point out of the oriented
  boxes (a face weight: resting on top 0.5, underside 1.6, and a grounded part's underside is never used). With
  `neighbors`, it also pushes the point out of the wires already laid (`NeighborField.separate(pos, b, r + seg × 0.5)`).
- Settle: 600 sweeps with gravity off (`SETTLE = 600`), alternating direction; collisions every third sweep; a final six
  neighbour passes. The settle brings the chain to its exact length (a test checks this).

**`ObstacleGrid` (`wireRope.ts`).** Hashes the obstacles into cells of `cell = 1.0` cm (with `margin = 0.2`). `near(x, y, z)`
returns the candidates; `inRegion(min, max)`; `surfaceY(x, z, floorY)` is the top of the highest box under a point;
`heightField(x0, z0, nx, nz, pitch, floorY)` is the same for a whole grid of cell centres (the deck uses it).

**`NeighborField` (`wireRope.ts`).** A hash of points with radii, cell 0.4 cm: `add(points, radius)`, `separate(pos, i,
radius)`, `overlaps(points, radius, slack = 0.004)`, `merge(other)`.

**`wireLength.ts`.** `SOCKET_RISE_CM = 0.88`. `wireSlackCm(span, style, clearance)`: direct gives `min(0.6, max(0.15, span × 0.03))`;
arched gives `min(6, max(1.5, span × 0.3)) + max(0, extra)`; routed gives `max(0.4, min(2.0, max(0.6, span × 0.08)) + extra)`.
`legSlackThroughCm` gives the end legs `wireSlackCm`, and the interior legs `max(0.05, leg × 0.03)`. The inspector and the
cut-list use `wireLengthCm`, an estimate from the straight span.

**`wireGeometry.ts` (the drawing).** `wireRadius`: 0.056 signal, 0.072 power, 0.14 ESC loom. The tube is a `TubeGeometry`
along a `CatmullRomCurve3` through the path, with 8 to 10 radial segments and `segments = clamp(path × 4, 24, 420)`. The DuPont
housing: `DUPONT_BELOW_TIP = 0.6` cm and `DUPONT_ABOVE_TIP = SOCKET_RISE_CM − 0.08 = 0.80` cm; a black 2.5 mm sleeve (a rounded box
1.4 cm long), a steel latch window and a crimp barrel at the top. A solder joint is a sphere of 0.06 cm with a black heat-shrink
sleeve of `SLEEVE_LEN = 0.46` cm. An ESC loom is three strands twisted one turn per 3 cm, at an offset of 0.085 cm, with a
strand radius of 0.048 (0.06 when selected). A cable clip at a waypoint is a rounded box, 0.34 × 0.16 × 0.24 cm.

## 10. Circuit analysis (`engine/circuit.ts`)

`analyzeCircuit(project)` returns `CircuitAnalysis`:
- `nets: NetInfo[]` and `pinToNet: Map<pinKey, NetInfo>`. Nets are union-find sets of pins, joined by wires and by the
  internal connections of parts (for example the two GND pins of the DevKit);
- `diagnostics: CircuitDiagnostic[]` (severity `critical`, `error`, `warning` or `info`, with a title, detail and component ids);
- `hasCriticalFault`, `hasError`, `faultyComponentIds: Set`;
- `budget: PowerBudget` (current draw against the source);
- `sensors: SensorWiringStatus` (`controllerPowered`, `camPowered`, and per sensor whether it is wired);
- `motors: MotorChannelMapping[]` (each motor's driver channel, its GPIO pins, `inPosGpio`, `driverPowered`, side and kind);
- `wireMetrics: Map<wireId, WireMetric>` (`routedMm`, `cutMm`, clearance);
- `checklist: ChecklistTask[]`.
- `sensors.servos`, `buzzers`, `relays` and `dhts`, and `ledPins[].relay` for an LED switched by a relay contact (section 11.11).

Tested rules (`circuit.test.ts`): the 2WD preset has zero critical, error or warning faults; GPIO PWM maps through the DRV8833
to the motors; the fault lab's swapped right motor is caught; 7.4 V into ESP32 VIN is a critical overvoltage; a direct
power-to-ground short is critical; input-only GPIO35 used as TRIG is an error; the bridge export matches the wired pinout;
the quad preset has four brushless motors, wire lengths and a centre of mass.

`resolveMotorDrives(analysis, pinPwm)` returns one `MotorDriveOutput` per motor: `command` from −1 to +1 (the sign from the
direction pins, the magnitude from PWM / 255), and `pwmMagnitude`. A DC motor needs its driver powered and its `inPosGpio`
wired. A brushless motor uses the PWM on its PHASE pin.

## 2. Project schema and undo/redo (from 2026-11-24, not re-checked)

### 2.1 Zod Schema Validation
Every project saved or imported via JSON is validated by `StudioProjectSchema` in `src/schema/projectSchema.ts`:
- **`components`**: Array of `ComponentInstance` (`id`, `kind`, `label`, `position: [x, y, z]` in cm, `rotationY` in radians, optional `side`, `color`, `sizeOverride`).
- **`wires`**: Array of `WireConnection` (`id`, `from: { componentId, pinId }`, `to: { componentId, pinId }`, `color`, `style: 'routed' | 'direct' | 'arched'`, `clearanceCm`, and optional manual tie-point `waypoints: Vec3[]`).
- **`arena`**: Optional `ArenaConfig` (`environment: 'indoor_lab' | 'forest_park' | 'warehouse_maze' | 'drone_course' | 'sandbox_open'`, `widthM`, `lengthM`, `wallHeightM`, `enclosed`). Falls back cleanly to `DEFAULT_ARENA_CONFIG` (`4.0 × 6.4 m` indoor lab) when importing older project files.
- **`obstacles`**: Array of `ArenaObstacle` (`id`, `kind` across 10 types, `label`, `position`, `size`, `color`, `rotationY`).
- **`faults`**: `TwinFaultConfig` (`leftMotorScale`, `rightMotorScale`, `minStartPwm`, `gyroDriftDegPerSec`, `floorFriction`, `usNoiseCm`).

### 2.2 Single-State Undo/Redo History
In `src/App.tsx`, `history` is stored in a single atomic React state object `{ past: StudioProject[], present: StudioProject, future: StudioProject[] }` (up to 30 steps) so `Ctrl+Z` / `Ctrl+Y` and toolbar Undo/Redo buttons work deterministically under React 18 StrictMode.

## 3. Electrical rules (from 2026-11-24, not re-checked; the rules are in `src/engine/circuit.ts` and its tests)

Whenever `project.components` or `project.wires` changes, `analyzeCircuit(project)` runs in `src/engine/circuit.ts`:

```mermaid
flowchart LR
  PINS["All Placed Component Pins"] --> UF["Union-Find Disjoint Set Solver"]
  WIRES["All Wire Connections"] --> UF
  INT["Internal Board Grounds (ESP32 GND_L/GND_R, LM2596 IN-/OUT-)"] --> UF
  UF --> NETS["Resolved Electrical Nets (Voltage, Ground, GPIO List)"]
  NETS --> RULES["Electrical Rule & Fault Analyzer"]
  NETS --> SENS["Sensor & Bus Resolver (I2C, HC-SR04 Divider, OLED, CAM)"]
  NETS --> MOT["H-Bridge & 4-in-1 ESC Motor Channel Resolver"]
  NETS --> BUD["Power, Mass, Cost, 3D CoM & Wire Cut-List Calculator"]
```

### 3.1 Electrical Fault & Diagnostic Rules
The engine classifies issues into four severities (`critical`, `error`, `warning`, `info`):
1. **Direct Power-to-Ground Short (`critical`):** Detects any net where a `power_out` pin (`2S BAT+`, `6S XT60+`, `LM2596 OUT+`, `ESP32 3V3`, `FC 5V BEC`) is shorted directly to `GND`.
2. **Pin Overvoltage (`critical`):** Flags any pin receiving a net voltage above its `maxVoltage` rating (e.g., wiring `7.4 V` 2S battery power directly into `ESP32 VIN` rated `5.8 V` max, or `22.2 V` 6S LiPo into a `5 V` peripheral).
3. **Circuit Guard Interlock:** When `Guard: ON` is active in the top toolbar, any `critical` fault blocks `Run`, automatically switches the right dock to `Inspect`, and displays a prominent red banner (`Blocked by Circuit Check: ...`). Toggling `Guard: OFF` allows intentionally running fault experiments.
4. **ESP32 Input-Only GPIO Violation (`error`):** Detects if `GPIO34–39` (such as `GPIO35`) is wired to a `DRV8833` motor input or `HC-SR04 TRIG` pin that requires output drive.
5. **HC-SR04 5V ECHO Voltage Divider Check (`warning`):** Traces resistor neighbor nets from `HC-SR04 ECHO` through `resistor_10k` instances. If `5 V ECHO` is wired directly into `GPIO35` without a two-resistor divider to `GND`, it warns the user and explains how to wire the `10k / 10k` divider.
6. **LED Series Resistor Check (`warning`):** Verifies that every `led_5mm` has a `resistor_10k` in series between its GPIO drive net and `GND`.
7. **Boot-Strapping Pin Check (`warning`):** Warns when motor driver inputs are wired to ESP32 boot-strapping pins (`GPIO0`, `GPIO2`, `GPIO12`, `GPIO15`).
8. **Split Ground Rail Detection (`warning`):** Warns if active modules are connected to separate, unbridged `GND` nets.
9. **Motor Rail Bulk Capacitor (`info`):** Recommends placing a `cap_1000uf` across `DRV8833 VM` and `GND`.

## 9.6 The bridge export (`roboforgeExport.ts`, from 2026-11-24)

Clicking **`Build it for real`** opens `ExportModal.tsx` with three views:
1. **BOM & Wire Cut-List:** Itemized component table (`Qty`, `Mass`, `Unit $`, `Subtotal`), power & battery runtime cards, and a color-coded **Wire Cut-List** giving the exact routed length and recommended physical cut length (`+30 mm` stripping allowance rounded to `5 mm`) for every wire.
2. **RoboForge Bridge Spec (`roboforge-studio-bridge/v1`):** Exports the resolved GPIO pin map (`leftMotorForwardGpio: 25`, `leftMotorReverseGpio: 26`, `rightMotorForwardGpio: 27`, `rightMotorReverseGpio: 14`, `ultrasonicTrigGpio: 13`, `ultrasonicEchoGpio: 35`, `mpuSdaGpio: 32`, `mpuSclGpio: 33`), sensor readiness flags, reality-gap twin parameters, and BOM summary for direct ingestion by RoboForge's Python `simlab/` and `sewerbot/` tools.
3. **Full Project JSON:** Complete `StudioProject` snapshot that can be copied, downloaded as `.studio.json`, or re-imported via the toolbar **`Import`** button.

