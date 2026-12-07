# RoboForge Studio

**RoboForge Studio** is a browser-based 3D bench for small robots and drones: real-size electronics parts you wire
pin to pin, an electrical rule and fault checker, an Arduino/ESP32 C++ editor that runs your sketch on a virtual
ESP32 (60 Hz HAL), a 4-channel scope, a 2D occupancy mapper, a Design tab that plans a build with AI and assembles it on
the bench, and a 3D physics arena (`cannon-es` + `Three.js`).

Core Studio features and project storage run locally in the browser. Design uses the offline planner by default.
The optional OpenRouter integration uses a server-side key and sends the design conversation only when enabled.

---

## Visual Preview

| 3D Electronics Workbench (2WD Rover) | Close-Up: real headers, modules and dressed wiring |
| :---: | :---: |
| ![2WD Rover Workbench](docs/assets/01_rover_detailed_light.webp) | ![Close-Up Wiring & PCBs](docs/screenshots/2026-11-24/bench_rover_close.webp) |

| 5" Freestyle Quadcopter Workbench | Pine Forest 3D Drone Space & FPV Camera |
| :---: | :---: |
| ![5-Inch Quadcopter](docs/assets/02_quad_light_bench.webp) | ![Pine Forest Drone Flight](docs/screenshots/2026-11-24/arena_forest_orbit.webp) |

Click a part, or pick it in the **Browser** list: it glows teal and pulses, so you can see which one is selected.

### Parts modelled from datasheets

The current [runtime inventory](docs/implementation/evidence/phase-12/resumed/inventory.json) has 185 part kinds.
Twenty kinds have explicit modeled behaviors in the catalog. The inventory lists each kind's pins and capabilities.

Procedural models include the 30-pin ESP32 DevKit V1 with its
ESP-WROOM-32, CP2102 and AMS1117; the red HW-627 DRV8833; the GY-521, HC-SR04, SSD1306 OLED, 16x2 and 20x4
character LCDs with the PCF8574 I2C backpack, and the AI-Thinker ESP32-CAM; a TT gearmotor on a 65 mm wheel; a 2207 motor with a lofted 5" tri-blade; an FPV stack, an LM2596
buck, LiPo and Li-ion packs, and the passives. Headers sit at 2.54 mm and a wire's DuPont socket lands on the pin
that is drawn; leads and pads get soldered joints. Dimensions, pin orders and sources are listed in
[docs/05_COMPONENT_REFERENCE.md](docs/05_COMPONENT_REFERENCE.md), including simplifications and gaps in source verification.

Other catalog parts include SG90 and MG996R servos, a 28BYJ-48
stepper on its ULN2003 board, an N20 gearmotor, L298N, TB6612FNG and A4988 drivers, Arduino Nano and Raspberry Pi
Pico, DHT22, BME280, VL53L0X, HC-SR501 PIR, TCRT5000, NEO-6M GPS and DS3231 clock, a WS2812B stick, TM1637 and
MAX7219 displays, a joystick and a pot, HC-05, nRF24L01+ and microSD modules, MT3608, TP4056 and AMS1117 power
boards, a 4 x AA holder, a rocker switch, and loose diodes, transistors and capacitors. The circuit check uses their
real voltage ratings (for example 5 V on the BME280 or the nRF24L01+ is flagged). The servos, the buzzer, the relay
and the DHT sensors use subsets of the `ESP32Servo` and `DHT` interfaces and `tone()`. The horn turns, the buzzer sounds,
the relay switches an LED, and the Bench Air controls provide the DHT11 and DHT22 environment. See the Actuator Lab
preset and the [component guide](docs/PARTS_LIBRARY.md).

### Sketch editor

<img src="docs/screenshots/2026-11-24/editor_problem.webp" alt="Sketch editor with a deliberate error flagged on line 129" width="300" align="right" />

- **Checks as you type**: missing `;`, undeclared names (with "did you mean"), unsupported C++ and calls the
  simulator does not model are underlined on the exact line and listed under Problems (click to jump).
- **Runtime faults point at the line** that caused them (for example `pinMode(35, OUTPUT)` on an input-only pin).
- **Sketch execution is bounded** by the isolated WASM interpreter's interrupts and memory limits. The virtual
  runtime reports the sketch line when it can map the error.
- **C++ behaviour sketches rely on**: integer variables truncate and wrap, uninitialised variables start at zero,
  enums, `String` helpers, `sizeof(a)/sizeof(a[0])`, `Serial.print(x, HEX)`.
- **Autocomplete, hover help and parameter hints** for the virtual ESP32 API, light/dark themes, a wide mode.
- **Your work is kept**: the build and sketch are saved in this browser and restored on reload; loading an example
  or a preset asks first, and an example load can be undone with Ctrl+Z.

| Shortcut | Action |
| --- | --- |
| Ctrl+S | Verify the sketch and save |
| Ctrl+Enter | Run on the virtual ESP32 |
| Stop, E-STOP (buttons) | Stop the sketch |
| Esc | Cancels a viewport tool or closes a dialog (it does not stop the sketch) |
| Space (arena) | Stops the arena drive |
| Ctrl+Z / Ctrl+Y | Undo and redo (outside the editor) |

<br clear="right" />

### Design with AI

Open the **Design** tab and say what you want to build ("a rover that avoids walls and shows the distance on a
screen", or "you pick"). The AI asks at most a question or two, then a blueprint appears: a top view, the parts list
with costs and why each part is there, power and runtime, and the pin map. Press **Build on the bench** to watch it
assemble part by part and wire by wire. It comes with a starter sketch for the chosen pins, and you can export the
parts list as Markdown or CSV.

Rules assemble and verify placement, pin allocation, electrical checks, requested quantities and the starter sketch.
The server expects explicit opt-in for an allowed zero-price OpenRouter model. API keys stay in server configuration.
The offline planner handles requests by default.

### Displays you program like the real ones

The virtual OLED and LCDs draw the supported subset of the named Arduino library interfaces.

- **0.96" SSD1306 OLED** with `Adafruit_SSD1306` / `Adafruit_GFX`: pixels, lines, rectangles, circles, rounded
  rectangles, triangles, bitmaps (image2cpp and XBM), the built-in 6x8 font with text size, wrap, colours and
  rotation, invert, dim and hardware scroll. Nothing appears until `display.display()`, as on the real module.
- **16x2 and 20x4 LCDs** with `LiquidCrystal_I2C`: `init`, `backlight`, `setCursor`, `print`, custom characters
  (`createChar`, `B01010` constants), cursor, blink, scrolling. The character ROM, row order and backlight behave
  like the HD44780: text past the end of row 0 of a 20x4 continues on row 2, `(char)223` is the degree sign.
- **Modeled I2C**: `Wire.begin(sda, scl)` picks the pins (default 21/22), the OLED answers at 0x3C and the
  LCD at 0x27, and an I2C scanner sketch finds what is wired. A wrong address, swapped SDA/SCL or a missing
  `display()` leaves the screen dark, and the Serial tab says why.
- Try the **Display Lab** preset (ESP32 + OLED + 16x2 LCD) or the *Rover OLED Dashboard* and *I2C Scanner* examples.
  The simple `oled.println()` shortcut still works for quick text.

Not modelled: U8g2 and other display libraries, SPI displays, the parallel `LiquidCrystal` wiring, custom GFX font
files (they are drawn with the built-in font scaled to about their size), and changing the modules' address jumpers.

### Servos, buzzer, relay and DHT22 you program

- **Servos** (SG90, MG996R): `#include <ESP32Servo.h>`, then `Servo s; s.attach(18); s.write(90);`. The horn turns at the
  datasheet speed and stays where it is when the pulses stop.
- **Buzzer** and **relay**: `digitalWrite(pin, HIGH)`, or `tone(pin, 2000)` for the buzzer. The buzzer rings and sounds;
  the relay lights an LED wired through its NO contact.
- **DHT11 and DHT22**: use `#include <DHT.h>` and the exact sensor type in the declaration. Set the environment with
  **Bench Air**. Invalid connections produce NaN and a serial hint.
- Try the **Actuator Lab** preset. Servo load, sensor lag and active joystick and potentiometer inputs remain outside
  these models. The virtual ESP32 supports nominal ADC1 readings from the resistor network.

| Interactive 3D Custom Arena Builder | Autonomous 360° Room Mapper |
| :---: | :---: |
| ![Custom Arena Builder](docs/assets/05_custom_arena_builder.webp) | ![Autonomous Room Mapper & 2D SLAM](docs/screenshots/2026-11-24/room_mapper_arena_map.webp) |

---

## Documentation

Start with [docs/README.md](docs/README.md): the reading order and the status of each file. The handover for the next
session is [HANDOFF.md](HANDOFF.md).

| File | What it covers |
| --- | --- |
| [01 Overview](docs/01_OVERVIEW.md) | what the studio is, what it does, how far it is checked, the terms |
| [02 Bench and parts](docs/02_BENCH_AND_PARTS.md) | using the bench, the inspector, presets, the Design tab, the selection glow |
| [03 Wiring](docs/03_WIRING.md) | Natural, Tight and Arched wires, hand clips, pin capacity |
| [04 Components](docs/04_COMPONENTS.md) | part groups, model construction, lighting and materials |
| [05 Component reference](docs/05_COMPONENT_REFERENCE.md) | dimensions, pins and sources |
| [Parts library](docs/PARTS_LIBRARY.md) | the equipment list: simulated, wiring only, planned |
| [Parts style guide](docs/PARTS_STYLE_GUIDE.md) | the rules for building a new part |
| [06 Sketch editor](docs/06_SKETCH_EDITOR.md) | the C++ subset, the virtual ESP32 and its API, displays, actuators |
| [07 Arena and vehicles](docs/07_ARENA_AND_VEHICLES.md) | environments, the bench build in the arena, the physics |
| [08 The real rover](docs/08_THE_REAL_ROVER.md) | the hardware, the firmware, what is measured, the risks |
| [09 Architecture](docs/09_ARCHITECTURE.md) | the module map, the data model, the wire algorithms, the circuit check |
| [10 Testing](docs/10_TESTING.md) | how to run the checks, the tests and the browser checks |
| [11 Status and roadmap](docs/11_STATUS_AND_ROADMAP.md) | known issues, development history, honesty, roadmap |
| [12 Research](docs/12_RESEARCH_AND_COMPARISON.md) | the 2026-11-23 comparison with BenchTwin and Constructa (history) |

---

## Quickstart & Commands

Install with `bun install --frozen-lockfile` from the repository root.

Development and standalone browser checks default to loopback port 8060. Choose another development port with
`bun run dev --port 8076`. Set `BASE_URL` for browser checks when you need a specific test port.

```powershell
# 1. Start the local dev server on http://127.0.0.1:8060/
bun run dev

# 2. Strict TypeScript check (tsc --noEmit)
bun run typecheck

# 3. ESLint check (strict TypeScript rules, zero `any`)
bun run lint

# 4. Run the unit and server tests
bun run test

# 5. Build the production bundle into dist/
bun run build

# 6. Serve the production bundle and its loopback API
bun run start

# 7. Verify a production build and save test evidence
bun x playwright install chromium firefox webkit
bun run check:all verification
```

---

## High-Level System Architecture

```mermaid
flowchart TD
  subgraph UI["React 18 + Precision Light/Dark CAD Studio UI"]
    TB["Toolbar (Presets, Bench/Arena, Run/Stop/E-STOP, Guard, Import/Export)"]
    LP["Left Dock: Parts Catalog · CAD Shapes · Bringup Tasks"]
    CS["Center Ribbon: CadToolStrip (Bench) / ArenaBuilderStrip (Arena)"]
    VP["Viewport3D: WorkbenchScene (Three.js) & ArenaScene (Three.js)"]
    RP["Right Dock: Inspect · Design · Code (Monaco) · Serial · Scope · Map (SLAM) · Twin"]
  end

  subgraph Engine["Deterministic Simulation & Analysis Engines"]
    SCHEMA["Zod Project Schema (projectSchema.ts)"]
    CIR["Union-Find Circuit Solver & Rule Checker (circuit.ts)"]
    TR["Arduino/ESP32 C++ Transpiler (sketchTranspiler.ts)"]
    RT["60 Hz Virtual ESP32 HAL Runtime (runtime.ts)"]
    PHY["3D Rigid-Body & Drone Flight Physics + 2D Occupancy SLAM (arenaPhysics.ts)"]
    EXP["BOM, Wire Cut-List & RoboForge Bridge Exporter (roboforgeExport.ts)"]
  end

  TB --> SCHEMA
  LP --> SCHEMA
  CS --> VP
  SCHEMA --> CIR
  CIR --> VP
  CIR --> RP
  RP --> TR
  TR --> RT
  RT -->|"GPIO PWM & I2C"| CIR
  CIR -->|"Resolved Motor & ESC Drives"| PHY
  PHY -->|"HC-SR04 Raycasts, Gyro Yaw & Occupancy Grid"| RT
  PHY --> VP
  SCHEMA --> EXP
```
