# 10 · Testing and checks

## Current verification entry points

Use Node 22.19.0 and Bun 1.4.5. Run `bun install --frozen-lockfile`, then `bun x playwright install chromium firefox webkit`. On Linux CI the browser install also uses `--with-deps`.

| Command | Coverage |
| --- | --- |
| `bun run check:all <evidence-directory>` | Frozen install, static analysis, build, unit tests and all checks below. Writes command logs and exit codes if a directory is supplied. |
| `bun run test:e2e` | Launch and preset workflows with Chromium, Firefox and WebKit. |
| `bun run test:catalog` | Catalog registration and expansion tests. |
| `bun run test:visual` | Viewport and theme measurements and accessibility checks. |
| `bun run test:perf` | Instrumented Chromium render timing. |
| `bun run test:security` | Bun dependency advisory check for high and critical findings. |
| `bun run catalog:inventory [file]` | Runtime inventory of parts, pins, presets and HAL names. |

`check:all` builds the production bundle and starts one loopback server for the browser commands. It uses an available port automatically or the explicit loopback port in `BASE_URL`. It retains each completed gate's exit code and evidence as the run proceeds. The verifier and standalone managed Playwright fixtures disable remote Design calls. Run `bun run build` before running browser checks on their own. Standalone Playwright defaults to `http://127.0.0.1:8060` and supports `ROBOFORGE_BROWSER_BUILD=dev` to check Vite.

The capture scripts under `scripts/checks/` use local Playwright and the same standalone default address. Start a dev server first for captures that read its debug wire hook. Set `BASE_URL` for a different loopback port and `CHROME_PATH` to select an alternate Chromium executable.

See the [implementation state](implementation/STATE.md) for current results. The older procedures and runs below describe the historical workstation.

> Status 2026-12-01. How to run the checks, the test list, the browser checks and their results. The 2026-11-23 matrix is kept below as history. Section numbers inside this file are the handover's own numbers (HANDOFF.md, section 18 has the map), so the cross-references in the other files still work.

## 4. Capture and debug tools

**Checks added on 2026-11-27 and 2026-11-28:** `scripts/checks/part_sheet.cjs <kind ...>` (Iso, Top and close shots of
several parts, into `part_shots/sheet/`), `scripts/checks/actuator_lab.cjs` (runs the Actuator Lab, moves the Bench Air
sliders and reads Serial), `scripts/checks/selection_glow.cjs` (selection glow shots). Added on 2026-12-02:
`scripts/checks/jumper_every_pin.cjs <kind ...>` (one jumper on every pin, neighbours joined in pairs; Iso, Top and two
close-ups into `part_shots/jumpers/`; needs bun for the pin list). The 2026-11-24 checks
(`wire_overlap.cjs`, `presets.cjs`, `editor.cjs`, `arena.cjs`) were not re-run after the parts work.

**Debug hook (DEV builds only, `import.meta.env.DEV`):** `window.__roboforgeWires` holds the finished wire paths
(`{ id, radius, from, to, points }[]`), set at the end of `WorkbenchScene.rebuildWires`. A production build does not expose it.

After restarting the dev server, confirm that the address used by the capture scripts returns HTTP 200.

## 14. Tests (117 Vitest tests, 12 files, all passing on 2026-12-01)

| File | Tests | What it covers |
|---|---|---|
| `engine/__tests__/sketchTranspiler.test.ts` | 23 | line mapping, strings untouched, every example and preset compiles, error lines and columns, the watchdog on runaway loops, C++ behaviour |
| `engine/__tests__/circuit.test.ts` | 8 | the rover and quad presets, the fault lab, GPIO to motor mapping, critical faults, the bridge export |
| `engine/__tests__/wireDeckRouter.test.ts` | 13 | the deck grid, lanes side by side, hops over crossings, square corners, lanes off joints, pin order, drops, bridges, fillets, bump smoothing, the last-check separation |
| `engine/__tests__/wireRope.test.ts` | 8 | rope length, straight sockets, sag on the bench, drape, turned boxes, the bend limit, tie points, neighbours, slack per style |
| `engine/__tests__/arenaPhysics.test.ts` | 5 | the ultrasonic detects the first bag, the deadband, right-pull drift, arena resize and grid, the quad through a gate |
| `engine/__tests__/roomMapper.test.ts` | 3 | the room mapper maps the 2-bag arena and a crowded one with zero collisions, and maps at least 90% in 60 s with a 15% weaker right motor and gyro drift |
| `engine/__tests__/runtime.test.ts` | 5 | all five templates compile; setup and loop, PWM, IMU, Serial; a fault on an input-only pin; OLED and Scope; typed arrays and method calls |
| `engine/__tests__/displays.test.ts` | 17 | GFX shapes and text, SSD1306 needs setTextColor and display(), wrong address / pins / swapped SDA-SCL hints, the oled shortcut, LCD power-up blocks, setCursor and print, custom characters, 20x4 row order, println hint, 3.3 V dimming, I2C scan, UTF-8 strings, declaration forms and errors, library members match the runtime, Display Lab wiring, LCD on 3.3 V warning |
| `engine/__tests__/design.test.ts` | 15 | the Design tab's offline planner: no critical faults or errors, one jumper per pin, real pins only, LEDs with resistors, dividers, powered I2C devices, a sketch that compiles cleanly, parts-list counts |
| `engine/__tests__/pinCapacity.test.ts` | 5 | one jumper per header pin and several wires on soldered points; no preset has an overloaded pin; a second jumper is refused; an overloaded pin in an imported build is an error |
| `engine/__tests__/partsLibrary.test.ts` | 5 | every kind has a catalog entry and a builder; pin ids unique and labelled; module header pins are one-jumper pins and pads are soldered points; 5 V on a 3.3 V sensor is flagged, also through the switch, and not behind the 3.3 V regulator; the AA pack counts in the run time |
| `engine/__tests__/actuators.test.ts` | 10 | the usual ESP32Servo, DHT and tone sketches compile with no warnings; servo, buzzer and relay pins from the wiring; servo pulses and tones in the runtime; NaN and a hint for a missing or wrong DHT; the Actuator Lab wiring; coil and servo supply warnings; an input-only signal pin is an error |

Commands: `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`. The test count comes from Vitest's own
report. A grep for `it(` in the source gives a larger number, because it also matches `split(` and similar.

## 15. Browser verification (what was run, what it showed)

| Check | Script | Result (date) |
|---|---|---|
| No two wires touch (the main preset check) | `scripts/checks/wire_overlap.cjs` | rover 37 wires, 0 pairs; quad 8, 0; room mapper 37, 0; fault lab 27, 0 (2026-11-24, with the DEV hook) |
| Mixed wire styles on the rover (tight, arched, one hand clip) | a temporary script (not kept) | **1 pair touching, 0.3 mm** after the last change. Not covered by `wire_overlap.cjs`, which uses the preset as saved |
| Presets load with no console errors | `presets.cjs` | all presets, `errors: []` |
| Editor workflow (typing, undo across example loads, theme, width, the preset-change confirm and cancel) | `editor.cjs` | 25 of 25 passed (an earlier run, before the arena change; re-run it) |
| Arena: rover and quad, chase and orbit, environments, run | `arena.cjs`, and `docshots.cjs` | the rover chase, the quad chase and the forest orbit were captured. The rover drove about 0.9 m (path reading) in 4 s and turned, and the sonar mapped. No errors |
| Room mapper: the arena plus the Map panel | `docshots.cjs` | a 12 s run: 62% of the room mapped, 209 points, 0 collisions |
| Parts library: every new part alone (Iso, Top, close), light theme | `part_sheet.cjs` | 2026-11-27: all 35 reviewed in contact sheets; fixes made from them (servo horn, DHT22 grille, transistor marking, joystick pots, PIR rings); console clean |
| Wiring of new parts in the app (servo, L298N, DHT22, AA pack) | temporary script (not kept) | 2026-11-27: wires land on the drawn pins and render; console clean |
| Actuator Lab: run, and the DHT22 sliders drive the horn and the relay LED | `actuator_lab.cjs` | 2026-11-28: horn at 162 degrees; Serial `T=36.0 C H=75 % servo=162 relay ON`; the LED pixel moved from (133, 205, 144) with the relay off to (197, 231, 199) on; console clean. **The sound was not heard** |
| Arduino Uno R3, Leonardo, Mega 2560 R3 alone (Iso, Top, close), light theme | `part_sheet.cjs` | 2026-12-02: looked at by eye against the Uno R3 and Mega layouts; mask darkened and the Mega traces redrawn from the first sheet; console clean. Not compared with photos side by side |
| A jumper on every socket of the three Arduino boards | `jumper_every_pin.cjs` | 2026-12-02: Uno 32 sockets (16 wires), Leonardo 32 (16), Mega 86 (43); every male end sits on its socket top in the close-ups; console clean. The pairing joins 5V to GND, so the circuit check marks a short: expected |
| Bench speed with many pins (lane A, 2026-12-04) | `pin_speed.cjs` (new) | headless Chrome on the owner's desktop, mouse sweeping over the part: Arduino Uno 20.6 ms per frame (p95 33.1), breadboard 400 16.7 (p95 16.9), breadboard 830 16.7 (p95 16.9). The 830 sockets did not slow hover picking, so the pin targets were left as they are. Idle frame times are high because the app redraws only on change. A comparison between parts, not what a user's screen shows |
| Breadboards and MB102: a jumper on every pin | `jumper_every_pin.cjs` | 2026-12-04: breadboard 830 (830 sockets, 415 jumpers, about 40 s), breadboard 400 (400, 200), MB102 (10 pins, 5 jumpers); every end on its pin in the close-ups; console clean |
| Six controller boards (lane A batch 2): alone, and a jumper on every pin | `part_sheet.cjs`, `jumper_every_pin.cjs` | 2026-12-04: ESP32-S3 DevKitC (44 pins), C3 SuperMini (16), NodeMCU V2 (30), D1 mini (16), Pro Mini (34), Pro Micro (24); looked at by eye, the Pro Mini inner holes and the NodeMCU button labels moved after the first sheet; every end on its pin; console clean. Not compared with photos side by side |
| Lane A batch 3: alone, and a jumper on every pin | `part_sheet.cjs`, `jumper_every_pin.cjs` | 2026-12-04: Pico W (43 pins), ESP-01S (8), ESP32-C6 DevKitC (32), WS2812B strip (6 pads), pan-tilt bracket (6); looked at by eye; every end on its pin; console clean. Not compared with photos side by side |
| Lane A batch 4: alone, and a jumper on every pin | `part_sheet.cjs`, `jumper_every_pin.cjs` | 2026-12-04: Uno R4 WiFi (35 pins), Blue Pill (44), Black Pill (44), Digispark (9 holes); looked at by eye; every end on its pin; console clean. Not compared with photos side by side |
| Lane A batch 5: alone, and a jumper on every pin | `part_sheet.cjs`, `jumper_every_pin.cjs` | 2026-12-04: Teensy 4.0 (28 pins), Raspberry Pi 4 (40), RPLIDAR A1 (7), mecanum pair (no pins, sheet only); looked at by eye, the LIDAR's glossy cap toned down after the first sheet; every end on its pin; console clean. `part_shots.cjs` (every view, light and dark) on the Pi 4 and the pan-tilt bracket. Not compared with photos side by side |
| Owner review of lanes B, C and D before the merge (83 parts) | `part_gallery.cjs`, `part_pin_check.cjs`, `part_budget.cjs` (new), typecheck, lint, unit tests, build | 2026-12-05, with all lanes merged: every part looked at in the gallery (two views each); all 2246 pins of the 101 wired parts in lanes A-D have drawn geometry at their tips; render cost within the guide's budget (largest 18.6k triangles, five small modules a little over 15k, no texture over 2048 px). Fixed: the 9 V battery and the 3S LiPo rebuilt (they lagged the rest), the ULN2003 array's COM and the PCF8574's VCC_OUT made rated power inputs; a test now requires a voltage on every power output and a rating on every power input. Not compared with photos side by side; the lanes' own jumper checks were not re-run for every part |
| Lane B second half, batch 1 (built by lane A) | `part_gallery.cjs`, `part_pin_check.cjs`, `part_budget.cjs`, typecheck, lint, unit tests | 2026-12-05: vibration motor, DFPlayer Mini, G3MB SSR, Nokia 5110, JF-0530B solenoid; looked at by eye in the gallery; all 33 pins have drawn geometry at their tips; largest 9.7k triangles; console clean. Not compared with photos side by side; `jumper_every_pin.cjs` not run |
| Lane B second half, batch 2 (built by lane A) | `part_gallery.cjs`, `part_pin_check.cjs`, `part_budget.cjs`, typecheck, lint, unit tests | 2026-12-05: BTS7960 IBT-2, Cytron MDD10A, 30 A ESC, 40 mm fan, JT-DC3W pump; looked at by eye in the gallery; all 35 pins have drawn geometry at their tips; MDD10A 30.7k and IBT-2 18.3k triangles (large boards, under the 60k budget), the rest under 11k; console clean. Not compared with photos side by side; `jumper_every_pin.cjs` not run |
| Lane B second half, batch 3 (built by lane A) | `part_gallery.cjs`, `part_pin_check.cjs`, `part_budget.cjs`, typecheck, lint, unit tests | 2026-12-05: DS3218 servo, speaker + PAM8403, MAX7219 4-in-1, 1.28" round TFT, 2.9" e-paper; looked at by eye in the gallery; all 37 pins have drawn geometry at their tips; largest 13.4k triangles; console clean. Not compared with photos side by side; `jumper_every_pin.cjs` not run |
| Part gallery, pin check, render budget (any lane) | `part_gallery.cjs`, `part_pin_check.cjs`, `part_budget.cjs` | Fast, one page load each: the gallery draws nine parts to an image (`GALLERY_TILE=600x480` for bigger views), the pin check casts a short ray at every pin tip, the budget counts triangles, meshes and texture sizes. Use them to review a lane; `part_sheet.cjs` and `jumper_every_pin.cjs` stay the bench checks |
| Selection glow on four parts, light and dark themes | `selection_glow.cjs` | 2026-11-28: shows on the relay, DHT22, servo and ESP32; bright and dim points reviewed by eye; console clean. Not a numeric test |
| Preset wire overlap, presets load, editor and arena | `wire_overlap.cjs`, `presets.cjs`, `editor.cjs`, `arena.cjs` | **Not re-run** since 2026-11-24. The parts and actuator work changed the presets, so run them before relying on the 2026-11-24 results |
| Timing | temporary probes (not kept) | presets load in about 250 to 1000 ms; a full rover rebuild 45 to 190 ms; a selection-only rebuild 31 to 64 ms |

Screenshots taken on 2026-11-24 are in `docs/screenshots/2026-11-24/` (WebP, 1200 px wide). Section 18 lists them.

## History: the 2026-11-23 verification matrix (kept as written)

Every check below was executed in `studio_trial/` and passed with exit code `0`:

### 3.1 Static Analysis & Production Build
- **TypeScript (`bun run typecheck`):** `tsc --noEmit` — **0 errors** (exit `0`).
- **ESLint (`bun run lint`):** `eslint src` — **0 errors, 0 warnings** (strict TypeScript rules, zero `any`, exit `0`).
- **Production Bundle (`bun run build`):** `vite build` — **2,671 modules transformed cleanly** into `studio_trial/dist/` (exit `0`).

### 3.2 Vitest Unit & Simulation Test Suites (`bun run test` — 21/21 Passed)
1. **`src/engine/__tests__/circuit.test.ts` (8 passed):**
   - Default RoboForge 2WD Rover preset resolves 0 diagnostics (`All clear`), powers ESP32/DRV8833/MPU6050/HC-SR04/OLED/CAM, and maps left (`25/26`) & right (`27/14`) motor channels.
   - Detects direct `BAT+ -> GND` short circuit as `critical`.
   - Detects `7.4 V` 2S battery wired directly to `ESP32 VIN` (`5.8 V` max) as `critical` overvoltage.
   - Warns when `HC-SR04 5V ECHO` is wired straight to `GPIO35` without the `10k/10k` voltage divider.
   - Flags `error` when a motor driver input is wired to input-only `GPIO35`.
   - Warns when `5mm LED` lacks a series current-limiting resistor.
   - Resolves forward/reverse H-bridge PWM and reverses polarity when motor leads are swapped.
   - Validates 5-Inch Freestyle Quadcopter preset (`6S LiPo -> F7 FC/ESC -> 4x 2207 motors + 5V BEC -> VTX`) with 0 issues.
2. **`src/engine/__tests__/runtime.test.ts` (5 passed):**
   - Transpiles C++ sketches and drives GPIO PWM outputs (`analogWrite`) over virtual time.
   - Rejects invalid C++ syntax with compiler error diagnostics.
   - Reads live `ultrasonicReadCm(13, 35)` and `imu.readYawDeg()` inside user `loop()`.
   - Updates 3D `oled.println()` display lines and records 25 Hz 4-channel oscilloscope waveforms.
   - Responds to 3D `tactile_button` press state via `digitalRead(pin)`.
3. **`src/engine/__tests__/arenaPhysics.test.ts` (5 passed):**
   - Detects the first demo bag (`~126.5 cm`) with the 3-ray 3D `HC-SR04` raycast from the start pose.
   - Respects motor start PWM deadband (`minStartPwm: 150`).
   - Reproduces right-pull yaw drift when `rightMotorScale = 0.80 < leftMotorScale = 1.0`.
   - Supports dynamic custom arena resizing (`12 × 10 m`), custom wall placement, and rescaled occupancy grid bounds.
   - Flies the 5" Quadcopter Drone in the `18 × 18 m` Pine Forest arena, climbing to hover altitude and flying cleanly through the open center of `Forest Gate 1` with `0` collisions.
4. **`src/engine/__tests__/roomMapper.test.ts` (3 passed):**
   - **Default 2-Bag Arena (28 s simulated):** `ROOM_MAPPING_SKETCH` maps `>= 65%` of the room (`> 2.5 m` path) with **`0` collisions**.
   - **Crowded 4-Obstacle Arena (28 s simulated):** Navigates bags, crate, and cone, mapping `>= 60%` of the room with **`0` collisions**.
   - **Faulty Rover Profile (60 s simulated, `rightMotorScale: 0.85`, `minStartPwm: 150`, `gyroDriftDegPerSec: 0.4`):** Explores `>= 90%` of the room (`> 4.0 m` path) with **`0` collisions**.

### 3.3 Full Browser E2E Suite (Playwright + Headless Google Chrome WebGL)
Executed across all 7 stages with **`console_errors: []`**, **`page_errors: []`**, and **`bad_responses: []`** (exit `0`):
- **Stage 1:** Workbench WebGL render, zoom close-up inspection, and camera preset bar (`Iso`, `Top`, `Front`, `Right`, `Fit`, `Mat`).
- **Stage 2:** Left Dock search (`OLED`), all 8 category filters (`Controllers` through `All 19`), `Simulated only` filter, add/delete component, `Shapes` tab, and `Tasks` tab (`8 / 8 DONE`).
- **Stage 3:** `Undo`/`Redo`, CAD tool strip (`Box`, `Cylinder`, `Standoff`, `CF Plate`, `Measure` 3D point-to-point readout, `Wire`, `Move`, `Lift`, `Turn`, `CoM`, `Select`, `+15°`, `Copy`, `Delete`), `Browser` tree selection, Component Inspector rename & mm coordinates, Wire Inspector (`Direct Taut`, `Arched Jumper`, `Tidy Route`, **`Route by hand`** placing 2 tie points on the bench -> `2 tie pts`, `Clear route`, `Lay out again`), `HC-SR04` target slider, and `AxisGizmo`.
- **Stage 4:** Dark/Light theme toggle, `fault_lab` diagnostics, `quad_5in` workbench motor/propeller spin test, switching `quad_5in` to Arena mode (`18×18 m` Pine Forest), climbing with `Climb (Q)` and flying toward the FPV gates.
- **Stage 5:** `ArenaBuilderStrip` world switching (`Maze` `7×9 m`, `Blank` `10×10 m`), 2-click **`Draw Wall`** on the 3D floor creating `Custom Wall 1`, click-to-place `Tree`, `Gate`, and `Boulder`, editing obstacle label/rotation/duplication, and resizing the Arena via sliders to `14×12 m`.
- **Stage 6:** `Build it for real` modal (`View RoboForge Bridge JSON →`, `Copy JSON`), JSON `Import`, verifying `Guard: ON` blocks a critical `BAT+ -> GND` short (`Blocked by Circuit Check`) while `Guard: OFF` allows execution, Monaco code editing + `Verify` (`OK`) + `Run` (`EDITOR_VERIFIED_OK` in Serial) + `Scope` (`SAMPLING 25 Hz`).
- **Stage 7:** Live 3D Arena execution of `Load & Run Room Mapper` confirming `0 hits` (`0` collisions), live 3D orange scan point cloud, and synchronized 2D occupancy map canvas.

