# 11 · Status, known issues and roadmap

> Status 2026-12-01. What is known to be missing or wrong, the development history, the issues caught, the honesty notes and the roadmap. The next steps and the owner's rules are in HANDOFF.md (sections 19 and 2). Section numbers inside this file are the handover's own numbers (HANDOFF.md, section 18 has the map), so the cross-references in the other files still work.

## 17. Known issues, gaps and honest limits

### 17.1 README and docs (status 2026-12-01)
- Fixed on 2026-12-01: the README test count (117), the module and suite counts, the parts counts, the port note (8070 for
  the private copy), the F8 and Esc claims (removed), and the arena images (now the 2026-11-24 screenshots in
  `docs/screenshots/2026-11-24/`, which show the bench-built vehicles).
- `docs/02_BENCH_AND_PARTS.md` (file map) and `docs/03_WIRING.md` (the first 23 components) were updated in place; `docs/05_COMPONENT_REFERENCE.md` has a 2026-12-01 section;
  `docs/05_COMPONENT_REFERENCE.md` and `docs/PARTS_LIBRARY.md` cover the extended library; `docs/README.md` is the index.
- Still old: `docs/01_OVERVIEW.md` (the 2026-11-23 research; kept as history), the older images in `docs/assets/` (only the README
  no longer links the old arena and editor images), and the development-history wording in `docs/04_COMPONENTS.md`, which was checked
  on 2026-12-01 only for the arena files (no arena code changed since 2026-11-24).

### 17.2 Studio behaviour
- **The Real Rover Profile** is a simulation, not a measurement. Its numbers follow the handoff's measured notes, but they are
  not a model of the real rover.
- **Wire clutter.** The shared 3.3 V and GND runs from the buck to every board make the deck busy. The wires are clean (no
  touching) but not minimal.
- **Fallback stacking.** When no lane is free, a wire may lie over a bundle (`stacked` > 0). Check the count after large
  preset edits (it was not checked on the presets this session).
- **Two wires can still touch** in a mixed-style build: the 0.3 mm pair on the rover (section 15). Find the cause; the last
  check handles the normal case.
- **Quad battery lead.** Earlier, a lead from the 6S pack rose to the top of the frame and dropped in a long arc. The rope
  settle and tether changes came after that, and the quad was checked for overlaps, not for shape. Look at it again.
- **Drag cost.** A drag uses one routing attempt and 60 rope steps. Check it does not stutter on a slow machine.
- **Build size.** `bun run build` warns that chunks are over 500 kB (three.js and Monaco). Known; consider code splitting.
- **Scope and Twin.** They have had no screenshots or checks in this round.
- **Build it for real** is in the toolbar; its behaviour was not checked.
- **The parts** are procedural models built from datasheet dimensions, not manufacturer CAD. Small hidden details are
  simplified (see `docs/05_COMPONENT_REFERENCE.md`).
- **The sketch runtime** is a C++ subset translated to JavaScript, not a compiler. Unsupported C++ is reported, not run.
- **Servos, buzzer, relay and DHT22** are simulated in their basic behaviour only (11.11): no servo load, stall or jitter;
  the relay drives only an LED on its contact; the DHT22 has no lag; the buzzer does not play the real module's sound.
- **Analog inputs are not simulated.** The joystick (VRx, VRy), the 10 k pot, LDR, soil, gas and sound sensors are
  wiring only, and `analogRead` is listed in `HAL_UNAVAILABLE`.
- **30 parts are wiring only**: their pins and voltage rules are checked, but nothing runs them (the list is in
  `docs/PARTS_LIBRARY.md`). This includes the L298N, TB6612FNG, A4988, DS3231, nRF24L01+ and HC-05.
- **The extended parts were sized from general knowledge**, not checked against datasheets or photos (`docs/05_COMPONENT_REFERENCE.md`).
- **The sound was never heard in a check** (Web Audio cannot be checked in the headless browser). The selection glow was
  looked at on four parts only and has no numeric test.

### 17.3 Hardware (summary; details in section 8)
- Nothing wireless has run on the real rover. G-W1 to G-W5 are the owner's.
- Open: the ECHO divider; the pin-map conflict; no capacitors; brownouts; the destroyed driver; the camera buffer; no encoders
  (distance is time-based).

## 1. Chronological Development & Polish Progression

The `studio_trial/` application was built and refined across four structured engineering phases:

### Phase 1 — Clean-Room Foundation (`studio_trial/`)
- Scaffolded an isolated Vite 6 + React 18 + strict TypeScript + Three.js + `cannon-es` + Monaco Editor + Vitest workspace on port `8060`.
- Built the initial Union-Find circuit solver (`circuit.ts`), offline Arduino/ESP32 sketch transpiler (`sketchTranspiler.ts`), 60 Hz virtual HAL runtime (`runtime.ts`), 3D workbench & arena scenes, and `roboforge-studio-bridge/v1` exporter (`roboforgeExport.ts`).

### Phase 2 — BenchTwin / Constructa Precision CAD Upgrade
- Redesigned the UI around a **Light & Dark Precision CAD Studio** aesthetic (`styles.css`) with a `10 mm / 2 mm` graduated cutting mat, 3-tab Left Dock (`Parts`, `Shapes`, `Tasks`), top `CadToolStrip` (`Box`, `Cylinder`, `Standoff`, `CF Plate`, `Select`, `Wire`, `Move`, `Lift`, `Turn`, `+15°`, `Copy`, `Delete`, `Measure`, `CoM`), top-left `Browser` tree, top-right `AxisGizmo`, bottom camera preset pill bar, and bottom CAD status bar.
- Expanded the catalog to **23 parts** (adding `0.96" OLED SSD1306`, `6mm Tactile Push Button`, `5-Inch Carbon X-Frame`, `2207 Brushless Motor + 5" Prop`, `F7 FC + 45A 4-in-1 ESC Stack`, `6S 1100mAh LiPo XT60`, `5.8GHz FPV VTX Antenna`, and 4 CAD primitives) with 2D SVG thumbnails (`partThumbnails.ts`).
- Added the **`Scope`** tab (live 25 Hz 4-channel PWM/GPIO oscilloscope) and **`Build it for real`** BOM + Wire Cut-List modal.

### Phase 3 — Autonomous 360° Zero-Collision Room Mapper & Live 2D SLAM
- Extended `sketchTranspiler.ts` to support typed C++ arrays (`float scans[20];`), array initializers, and C-style scalar casts (`(int)`, `(float)`).
- Added a live **2D Occupancy Grid SLAM Engine** inside `ArenaPhysicsEngine` (`getOccupancyGrid()`, `clearMap()`, `exploredPercent`, `mappedHitCount`), rendered as both a real-time 2D occupancy canvas in the **`Map`** tab (`MapPanel.tsx`) and a 3D orange ultrasonic scan point cloud (`THREE.Points`) in `ArenaScene.ts`.
- Authored and verified **`ROOM_MAPPING_SKETCH`** (in-place 18-sector 360° gyro+ultrasonic sweeps + longest-corridor selection + `±10°` fan-weaving cruise with `62 cm` clearance stop), achieving `0` collisions across default, 4-obstacle, and faulty-rover test suites.

### Phase 4 — Ultra-Detailed 3D Components, Filleted Harness Wiring & Customizable Multi-World Arena
- Rebuilt all 23 component 3D meshes (`partDetailBuilders.ts`, `materials.ts`; since replaced by the datasheet-based builders in `src/viewport/parts/`, see doc 06) with procedural `512 × 512` FR-4 PCB silkscreens, ENIG gold pads, gull-wing IC leads, 12-pole wound copper brushless stators, lathe-turned hourglass resistors, internal LED reflector anvils, Y-scored electrolytic caps, deep charcoal 2×2 twill carbon weave, and Three.js `RoomEnvironment` PMREM metallic reflections.
- Replaced spline wires with **`buildFilletedCurvePath`** (`LineCurve3` + `QuadraticBezierCurve3` tight corner fillets) in `wireGeometry.ts`, adding obstacle-avoiding harness lanes, parallel ribbon offsets, cable-tie collars, square 2.54 mm DuPont female housings with crimp windows, 3-conductor parallel ESC motor looms with zip-ties, and interactive **`Route by hand`** bench tie-point placement. (Since replaced by wiring dressed in deck lanes; see docs/03_WIRING.md, section 4.)
- Added the **Customizable 3D Arena & Multi-Environment Builder** (`arenaPresets.ts`, `ArenaBuilderStrip.tsx`, `arenaMeshes.ts`, `ArenaControlsPanel.tsx`) with 5 worlds (`Indoor Lab`, `Pine Forest — Drone Space`, `Warehouse Maze`, `FPV Drone Race Airfield`, `Blank Custom Sandbox`), live width/length/wall-height sliders, 2-click `Draw Wall`, 10 click-to-place obstacle/nature primitives (including 3-tier pine trees and open-center fly-through FPV gates), and 6-DOF 5" Quadcopter flight physics.

## 2. Issues Caught & Resolved During Verification

| Issue Discovered | Root Cause | Resolution |
| :--- | :--- | :--- |
| **`cannon-es` `Quaternion.toEuler` Error** | `cannon-es` only supports `'YZX'` Euler order and throws on `'YXZ'`. | Replaced `toEuler` in `arenaPhysics.ts` with direct forward-vector rotation (`vmult`) and `Math.atan2(-forward.x, -forward.z)`. |
| **React 18 StrictMode Undo/Redo Desync** | Calling nested `setUndoStack` inside `setProject` updater double-invoked under StrictMode. | Consolidated `past`, `present`, and `future` into a single atomic `ProjectHistoryState` object in `App.tsx`. |
| **Dark Mode Low Text Contrast** | `body` inherited hardcoded `#0f172a` text color even when `.studio-shell[data-theme='dark']` was active. | Added `color: var(--text-primary); background: var(--bg-root);` directly on `.studio-shell` in `styles.css`. |
| **Headless HTTP Clipboard Copy Failure** | `navigator.clipboard.writeText` can reject in headless Chromium contexts. | Added a hidden `<textarea>` + `document.execCommand('copy')` fallback in `ExportModal.tsx`. |
| **Circuit Guard Block Hidden on Inspect Tab** | When `Guard: ON` blocked `Run` on a critical fault, `App.tsx` switched to `Inspect`, which didn't render `compileError`. | Added `runtimeNotice` prop and a top `diag-critical` alert banner in `InspectorPanel.tsx`. |
| **Browser `/favicon.ico` 404 Console Error** | `index.html` lacked a `<link rel="icon">`, causing Chromium to log a 404 for `/favicon.ico`. | Embedded an inline SVG circuit-bot favicon in `studio_trial/index.html`. |
| **Left-Drag Camera Rotation During `Draw Wall`** | Clicking floor corners in `Draw Wall` mode could rotate `OrbitControls`. | Disabled `orbit.enableRotate` in `ArenaScene.setEditTool` whenever `editTool !== 'select'`. |

## 4. Honesty & What Was Not Checked

- **Simulation / Emulator Only:** All circuit, firmware, rover driving, 360° room mapping, and quadcopter flight results reported in these documents were tested in the browser simulator (`Three.js` + `cannon-es` + `VirtualEsp32Runtime`), Vitest, and headless Google Chrome (`SwiftShader` WebGL) — **not** on physical ESP32 rover or drone hardware.
- **3D Pin-to-Pin Pointer Snapping:** While wire routing styles, manual bench tie-point clicks (`Route by hand`), wire deletion/undo, and short-circuit diagnostics were tested in Playwright, clicking tiny individual 3D pin header tips via projected screen coordinates to start/finish a new wire was not scripted in Playwright.
- **Desktop Hardware GPU Window:** Automated browser checks ran in headless Chrome with SwiftShader WebGL rather than an interactive desktop GPU window.

## 5. Integration Roadmap (Connecting `studio_trial/` to Primary RoboForge)

When ready to strap RoboForge's primary backend features onto `studio_trial/`:
1. **Nemotron AI Chat-to-Workbench Synthesis (`simlab/llm/`):**
   - Connect RoboForge's chat planner so natural-language prompts (*"Build a 2WD sewer inspection rover with dual front ultrasonics and an OLED"*) emit a validated `StudioProject` JSON that populates the 3D workbench and wires automatically.
2. **One-Click Physical ESP32 Firmware Flash & Live Hardware Twin (`sewerbot/hardware/wifi_rover.py`):**
   - Export the Monaco C++ sketch and `roboforge-studio-bridge/v1` pin map directly to an `.ino` / PlatformIO project matching `docs/ROVER_API.md`.
   - Stream live UDP/HTTP telemetry from the physical rover (`yaw`, `ultrasonic_cm`, `pwm_l`, `pwm_r`) into `ArenaScene` and `MapPanel` so the 3D Arena acts as a real-time digital twin during hardware runs.
3. **MuJoCo & Webots Co-Simulation Export:**
   - Convert `StudioProject` components, masses, 3D Center-of-Mass, and custom Arena obstacles/walls into MuJoCo MJCF / Webots `.wbt` worlds for heavy contact-physics validation.

## 6. 2026-11-25 to 2026-12-01

What changed after the log above. Details: `../HANDOFF.md`, sections 11.6b to 11.12.

| Date | Change | Checked how |
|---|---|---|
| 2026-11-25 | Parts style guide and a per-part capture script; drag from the parts list onto the bench | `scripts/checks/part_shots.cjs`; `docs/PARTS_STYLE_GUIDE.md` |
| 2026-11-27 | Design tab: an AI plans a build (through the dev server, with a key); without a key an offline planner does; the assembler builds it on the bench | `design.test.ts` (15); `design_flow.cjs` in Chrome; real AI runs seen (HANDOFF 11.9) |
| 2026-11-27 | Landing page and router; the studio at `/#app`; the two generated images labelled as illustrations | checked in the browser |
| 2026-11-27 | Extended library: 35 parts, wiring only (pins, roles and voltage ratings in the circuit check); one jumper per pin still enforced | `partsLibrary.test.ts` (5); `part_sheet.cjs` contact sheets; wiring checked in the app |
| 2026-11-28 | Servos, buzzer, relay and DHT22 simulated; the Actuator Lab preset and sketch | `actuators.test.ts` (10); `actuator_lab.cjs` (horn angle, Serial output, LED brightness) |
| 2026-11-28 | A breathing glow on the selected part | `selection_glow.cjs` (screenshots looked at by eye) |
| 2026-12-02 | Arduino Uno R3, Leonardo and Mega 2560 R3, wiring only, with female header sockets (`contact: 'socket'`, male jumper ends) | `partsLibrary.test.ts` (5 new: socket contact and height, shield grid, joined pins, refusal text, VIN and 5V ratings); `part_sheet.cjs`; `jumper_every_pin.cjs` |

Verification on 2026-12-01: `npx vitest run` passed 117 tests in 12 files; `bun run typecheck`, `bun run lint` and
`bun run build` passed.

Not checked:
- The sound of the buzzer and the relay click (Web Audio cannot be heard in a check).
- The sizes of the extended parts against datasheets or photos.
- The 2026-11-24 browser checks on the presets and the wire overlap (`wire_overlap.cjs`, `presets.cjs`, `editor.cjs`,
  `arena.cjs`). They were not re-run after this work.
- The physical rover. Nothing here changed the hardware status (HANDOFF section 8).

