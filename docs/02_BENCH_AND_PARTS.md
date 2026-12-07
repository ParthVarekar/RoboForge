# 02 · The bench and the parts

> Status 2026-12-01. The bench text (section 3.1) is from 2026-11-24. The features in section 11 are from 2026-11-25 to 2026-11-28. Section numbers are the handover's own numbers (HANDOFF.md, section 18 has the map).

## 3. The bench and the parts

- Place real-size components from **Parts** or CAD primitives from **Shapes**. Drag or click a card to place it. Search by component name or manufacturer part number, or filter by category.
- **Workbench parts** lists the models you can place. Search by an exact manufacturer code or combine terms such as `100nF 50V X7R`. **References** opens source-linked entries from DigiKey KiCad and the ThingsBoard device directory. A reference card opens its source listing. [Catalog coverage and model limits](implementation/evidence/phase-08/broad-catalog/report.md).
- Find the Vishay SMD resistors under **Passives** or by searching for `Vishay CRCW`. Select an exact order code for the required package and nominal resistance. The BOM preserves that code. Use **Wire by pin** in **Inspect** to connect either solder terminal without zooming in. [Catalog model and limits](implementation/evidence/phase-08/vishay-crcw/report.md).
- Tools in the ribbon (`CadToolStrip.tsx`): Box, Cylinder, Standoff, CF Plate (add shapes); **Select**, **Wire**,
  **Move**, **Lift**, **Turn** (15° steps), **Copy**, **Delete**, **Measure** (3D tape measure), **CoM** (centre-of-mass
  marker). Snap is in mm (`snapMm`, the footer shows "Snap 1").
- **Wires:** click a pin, then another pin. Colours are in `WIRE_COLORS` (`InspectorPanel.tsx`). Styles: **Natural**
  (`routed`, the default, laid on the deck), **Tight** (`direct`), **Arched**. **Route by hand** adds cable clips
  (`waypoints`); **Clear route**; **Lay out again** (re-solves the slack).
- **Inspector** (right dock, Inspect tab): the selected part or wire; wire cable length (`routedMm`, `cutMm`), colour,
  style buttons, and the circuit checks list ("All clear" or the diagnostics).
- **Circuit checks** (`circuit.ts`, section 10). With **Guard: ON** (`circuitProtection`), a run is blocked while a
  critical fault exists (`startSketch` in `App.tsx`).
- **Presets** (Starter Preset select): `roboforge_rover` (the default, "RoboForge 2WD Rover (Wired)"), `room_mapper`
  ("Autonomous 360° Room Mapper"), `quad_5in` ("5-Inch Freestyle Quadcopter"), `fault_lab` ("Circuit Fault Diagnostics
  Lab", with deliberate faults), `display_lab` ("Display Lab: OLED + 16x2 LCD"), `actuator_lab` ("Actuator Lab: servo, buzzer,
  relay, DHT22"), `blank_bench`. Loading a preset over a modified build asks first (`ConfirmDialog`).
- **Selection and bench cards:** the selected part glows teal and pulses (section 11.12) and has a ring under it. When
  the parts are on the bench, a card shows an **HC-SR04 TARGET** slider (distance), a **DHT22 AIR** pair of sliders
  (temperature and humidity) and a **Sound on / off** button (buzzer tone and relay clicks).
- **Camera:** Iso, Top, Front, Right, Fit, Mat (the studio mat on or off), zoom in and out; mouse orbit and wheel zoom.
- **Theme:** light and dark (the toolbar's moon button). The bench, the editor and the arena follow it.
- **Export:** Import and Export (`ExportModal.tsx`). The RoboForge bridge spec comes from `buildRoboForgeBridgeSpec`
  (schema tag `roboforge-studio-bridge/v1`). The other export formats were not re-checked in this session.
- **Build it for real** opens the build package. The BOM and netlist preserve the exact catalog variant placed on the bench. [Browser verification](implementation/evidence/phase-08/broad-catalog/report.md).
- **Undo / redo:** Ctrl+Z and Ctrl+Y (not while typing). History is in `App.tsx` (`history`, `ProjectHistoryState`).

## 11. Bench features added since 2026-11-24

### 11.6b Drag and drop from the parts list (added 2026-11-25)
Part and shape cards are `draggable` (`PartsPanel.startPartDrag`, type `PART_DRAG_TYPE`, the thumbnail as drag image).
`Viewport3D`'s canvas host shows a teal ring while a part is dragged over the bench (`WorkbenchScene.showDropMarker`) and
on drop calls `onDropPart(kind, at)`; `WorkbenchScene.dropPointAt(x, y)` puts the part on the chassis, quad frame, CAD plate
or box under the cursor (an upward face), otherwise on the mat at height 0, snapped to the grid and kept on the bench.
`App.handleAddPart(kind, at?)` places it there (clicking a card still adds it at the default spot). Bench mode only.

### 11.9 Design tab: AI plans a build, the assembler builds it (added 2026-11-27)
The user chats briefly in the **Design** tab (right panel); the result is a blueprint and parts list, and **Build on the
bench** assembles it step by step on the bench. The AI decides *what* (platform and add-on parts); deterministic code
decides *where* and *how*.
- `engine/design/plan.ts`: the contract. `BuildPlanSchema` (title, summary, `platform` rover | drone | bench | layout, `parts`
  [{kind, qty, role, placement front|back|any, locked}]), `ADDON_KINDS` per platform, `PLATFORM_INFO`,
  `catalogForPrompt()`, `parsePlan()` (Zod; validates registered kinds and platform constraints).
- `engine/design/offline.ts`: `offlineTurn(text, plan, history)`, the keyword planner used with no key, when the AI
  fails, and in tests. It makes a plan, asks what kind of build when unclear, applies edits ("add a button", "use an
  LCD instead", "remove the camera"), and surfaces source references for documented items awaiting a workbench model.
- `engine/design/assemble.ts`: `assemble(plan)` -> `{ project, steps, bom, pins, notes, dropped }`.
  - Rover: the core in the real rover's layout (chassis, motors at x = +-8.14, ESP32, driver, 2S pack, buck, bulk
    capacitor fed through its leads).
  - Bench: ESP32, pack and buck as in the Display Lab.
  - Drone: the quad preset (the plan only chooses the VTX).
  - Layout: places the requested verified models for manual wiring. The assembly also stages verified add-ons that lack automatic wiring in the other platforms.
  - Add-ons: a footprint packer (body + pins + room for sockets on sideways pins; soldered leads less), preferred
    spots per kind, `maxShift` 4.5 cm on the rover. Front sensors and the camera may overhang the deck's front edge.
    Standoffs, motor brackets and the battery-lead lane are kept clear.
  - Satellites: the ECHO divider and LED resistors are placed *with* their module or the module tries its next spot.
  - GPIOs from preference lists: TRIG 13,16,17,18,19; ECHO 35,34,36,39 (input-only); LEDs 4,23,19...; buttons
    18,19,23... (to 3V3). I2C is 32/33 on the rover and 21/22 on the bench.
  - Shared nets fan out through `wire_splice` parts. The source keeps one jumper (header) or up to 4 (pads), and far
    groups of consumers get local splices chained from the first one.
  - Anything that does not fit is listed in `dropped` with the reason (for example a 16x2 LCD on the rover deck).
- `engine/design/sketch.ts`: `starterSketch(spec)`, a real-board starter sketch with the assigned pins (rover: cruise and
  turn away below 30 cm, heading turn with the IMU; bench: show readings; drone: the quad test sketch).
- `engine/design/designChat.ts`: `designTurn()` (AI via `/api/design/chat`, else offline), `systemPrompt(plan)`,
  `readAiAnswer()` (first JSON object, then `parsePlan`), `aiStatus()`.
- `server/designAi.ts`: the Vite dev-server plugin.
  - `GET /api/design/status`; `POST /api/design/chat` with `{system, messages}`.
  - It reads `config/llm.json` (`api_key`, `model`) from the studio folder or its parent, or `OPENROUTER_API_KEY`,
    and only calls the configured model (default `nvidia/nemotron-3.5-super-vl:free`).
  - The key stays server-side, and errors are scrubbed of it.
  - A production build has no endpoint, so the offline planner answers.
- `components/DesignPanel.tsx`: the chat, blueprint (`footprint()` top view), parts list (remove an asked-for part),
  totals and runtime, pins, notes, Markdown/CSV export, and the build progress with Pause / Skip.
- `App.tsx`: `buildPlayback`. The steps are applied with `updateProjectInPlace` (380 ms per part, 150 ms per wire),
  and the finished build is pushed as one undo step. `Viewport3D` `buildFx` turns on
  `WorkbenchScene.setArrivalEffects` (parts drop in) and frames the build at the end.
- Checks:
  - `engine/__tests__/design.test.ts` (15 tests: no critical faults or errors, one jumper per pin, real pins only,
    LEDs with resistors, dividers, powered I2C devices, a sketch that compiles cleanly, parts-list counts);
  - `scripts/checks/design_flow.cjs` (the whole flow in Chrome, including Run);
  - `scripts/checks/project_wires.cjs` (touching or straight wires for saved projects).
- Seen working on 2026-11-27: offline and real-AI (Nemotron) designs built and ran (rover avoiding walls; desk
  gadget with LCD, sensor, buttons and LED). Not checked: how the free model copes with long or unusual chats.

### 11.12 Selection glow (added 2026-11-28)
The selected part breathes with a teal glow besides the ring under it (`viewport/selectionGlow.ts`, used at the end of
`WorkbenchScene.render`): each visible mesh of the part gets a see-through twin (same geometry, instanced meshes
included) with a rim shader, drawn over it with a polygon offset. Strength pulses about every 2 s (steady with
reduced motion). The twins are `noPick` / `noFrame`, share geometry and are removed when the selection changes; the
material is marked shared so part rebuilds do not dispose it. Check: `scripts/checks/selection_glow.cjs`.

