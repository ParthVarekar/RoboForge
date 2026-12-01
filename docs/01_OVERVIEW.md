# 01 · Overview: RoboForge Studio

> Status 2026-12-01. What the studio is, what it can do, how far it is checked, and the terms used in the other files.

RoboForge Studio is a browser app for small robots and drones. It has three parts that work together:

- a **3D electronics bench**, where you place real-size parts (an ESP32, drivers, sensors, motors, batteries) and wire
  them pin to pin, with a circuit check that looks for the mistakes that burn parts;
- a **sketch editor** for an Arduino/ESP32 C++ subset; the sketch runs on a **virtual ESP32** in the browser, against the
  wires you made on the bench;
- a **3D physics arena**, where the bench build is copied in and drives a rover or a quadcopter around a room.

It was built as the software side of a hackathon project: a 2WD ESP32 rover with a DRV8833 driver, an MPU6050 gyro, an
HC-SR04 sonar and an ESP32-CAM. The studio's model of that rover is the preset "RoboForge 2WD Rover (Wired)". The real
rover's wireless firmware is written but has **never run on the real hardware** (see [08 · The real rover](08_THE_REAL_ROVER.md)).

## What you can do

- **Build on the bench:** place parts from the Parts dock or drag them from the list, move and turn them, and read
  their pins, mass and cost. Details: [02 · Bench and parts](02_BENCH_AND_PARTS.md).
- **Wire it:** click one pin, then another. Wires lie flat on the deck in tidy lanes, or hang as jumpers. Header pins
  take one jumper each; soldered points take several wires. Details: [03 · Wiring](03_WIRING.md).
- **Check it:** the circuit check finds shorts, overvoltage, input-only pins, missing resistors and similar mistakes, and
  Guard stops a run while a critical fault exists. Details: [09 · Architecture](09_ARCHITECTURE.md), section 10.
- **Program it:** write C++ in the Code tab, see errors on the exact line, and run it on the virtual ESP32. Servos,
  OLED and LCD displays, buzzers, relays and DHT22 sensors respond the way the real libraries would. Details: [06 · Sketch editor](06_SKETCH_EDITOR.md).
- **Drive it:** run the sketch in the arena, with a rover or a quadcopter, around walls, trees and gates, and map a room
  with the ultrasonic sensor. Details: [07 · Arena and vehicles](07_ARENA_AND_VEHICLES.md).
- **Design with AI:** the Design tab takes a short chat ("a rover that avoids walls") and builds a plan on the bench.
  Without a key, an offline planner answers. Details: [02](02_BENCH_AND_PARTS.md), section 11.9.

## Pictures

| | |
|---|---|
| ![The rover on the bench, Iso view](screenshots/2026-11-24/bench_rover_iso.webp) | ![The app, light theme, with a wire selected](screenshots/2026-11-24/app_light_wire_selected.webp) |
| ![The sketch verified in the editor](screenshots/2026-11-24/editor_verified.webp) | ![The rover chasing in the arena](screenshots/2026-11-24/arena_rover_chase.webp) |
| ![The quadcopter in the pine forest](screenshots/2026-11-24/arena_forest_orbit.webp) | ![The room mapper with the 2D map](screenshots/2026-11-24/room_mapper_arena_map.webp) |

The screenshots are from 2026-11-24; the parts library grew after that (see [04](04_COMPONENTS.md) and [the parts library](PARTS_LIBRARY.md)).

## How far it is checked

| Area | Checked how | Not checked |
|---|---|---|
| The bench, the parts, the wiring | Vitest (117 tests in 12 files, 2026-12-01); browser checks; contact sheets of every new part | the look against manufacturer CAD; the extended parts' sizes against datasheets |
| The circuit check | unit tests for the rover, quad, fault lab and the new parts | every electrical rule against real hardware |
| The sketch and the virtual ESP32 | transpiler and runtime tests; the example sketches compile | real C++ compilers; Wi-Fi, Bluetooth and most libraries |
| The arena and the physics | physics tests; room mapper runs with zero collisions in the tests | real drive measurements |
| Sound (buzzer, relay click) | the code path | nothing was heard in a check |
| The real rover | the firmware compiles | **never run on the real rover** (08) |

Everything in the studio was tested in the browser simulator and in unit tests. None of it was run on hardware.

## Terms


- **Bench units:** centimetres. `MM = 0.1` (one millimetre). Part sizes are in `sizeCm`. Wire radius: 0.056 cm (signal),
  0.072 (power), 0.14 (ESC loom).
- **Arena units:** metres. Bench to arena: `CM = 0.01`.
- **Axes:** X to the right, Y up, Z towards the viewer; **north is −Z**. A part's `rotationY` is in radians about Y.
- **Pins:** `pinId` is the catalog id (`GPIO25`, `VIN`, `BAT_POS`). The world position comes from the pin mesh.
- **Natural (routed):** the default wire style, laid on the deck. **Tight (direct):** pulled almost straight. **Arched:** a stiff
  jumper that holds an arch. **Route by hand:** adds clips (`waypoints`).
- **Deck:** the surface the wires lie on (the chassis plate, or the bench). **Lane:** one cell of the deck grid (2.54 mm).
- **Port:** the cell a wire leaves its landing through. **Landing:** the cell under the socket where a wire comes down.
- **Socket:** a DuPont female housing on a header pin. **Joint:** a solder joint with heat-shrink, on a lead or a pad.
- **Virtual ESP32 / HAL:** the simulated board and its API (`halApi.ts`). **Watchdog:** the 8 s loop guard.
- **Reality gap:** the difference between the simulator and the real rover (motor scale, deadband, gyro drift, friction, sonar noise).
- **Writing style for the app and docs:** plain words; no "safe", "guaranteed" or "proven"; say what was not tested.
- **Simulated / wiring only / mechanical:** the three states of a catalog part, set by its `simulated` flag. Simulated: the
  runtime and the circuit drive it. Wiring only: pins and voltage rules are checked, nothing runs. Mechanical: the four
  CAD shapes, which have no pins.
- **Twin:** the right-dock tab that edits the reality-gap faults; its id in the code is `arena`.
- **Glow:** the teal pulse on the selected part (section 11.12). **Card:** a small float panel on the bench with a live
  readout or a control (the HC-SR04 target, the DHT22 air, the sound switch).

