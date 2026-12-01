# 04 · Components

> Status 2026-12-02. Sections 1 to 3 and 9.1 are from 2026-11-24; sections 11.8 and 11.10 are from 2026-11-27 and 2026-11-28, with the Arduino boards added to 11.10 on 2026-12-02. Section numbers are the handover's own numbers (HANDOFF.md, section 18 has the map).

## 1. Studio Lighting, PBR Materials & Precision Cutting Mat

To match the crisp visual standard of modern 3D CAD tools (such as BenchTwin and SolidWorks Electrical), `WorkbenchScene.ts` and `materials.ts` combine:
- **Image-Based Lighting (`RoomEnvironment` + `PMREMGenerator`):** Pre-filtered mipmapped radiance environment maps give metallic nickel shields, chrome USB shells, gold header pins, wound copper stator coils, and coated sapphire camera lenses realistic studio reflections.
- **Tone Mapping & Soft Shadows:** `THREE.ACESFilmicToneMapping` (`exposure: 1.06`) paired with a `2048 × 2048` `PCFSoftShadowMap` key light and cool fill light creates clean depth cues across stacked PCBs and wire harnesses.
- **Dual-Theme Precision Cutting Mat (`getCuttingMatTexture`):** A `1024 × 1024` procedural canvas texture with `8x` anisotropic filtering renders `2 mm` minor subdivisions, `10 mm` major grid lines, and `50 mm` bold reference lines in both **Light Studio** (`#dfe5ec`) and **Dark Studio** (`#111827`) palettes.

| Light Studio Workbench | Dark Studio Workbench |
| :---: | :---: |
| ![Light Studio Workbench](assets/01_rover_detailed_light.webp) | ![Dark Studio Workbench](assets/01_workbench_dark.webp) |

## 2. Procedural Textures & Surface Details (`materials.ts`)

Every texture is generated procedurally in-memory at startup (100% offline, zero external image asset dependencies):
1. **High-Resolution FR-4 PCB Silkscreens (`getPcbSilkscreenTexture`):**
   - `512 × 512` top-layer textures featuring colored solder masks (slate black `#131926`, royal purple `#581c87`, deep blue `#1d4ed8`, navy `#1e3a8a`), etched copper trace lines underneath the solder mask, crisp white outer silkscreen borders, 4 corner ENIG gold mounting vias, module titles, pin-row labels (`3V3`, `GND`, `D35..D13`, `VIN..D22`, `VM`, `IN1..4`, `OUT1..4`), and X/Y coordinate arrows on the `MPU6050`.
2. **Deep Charcoal 2×2 Twill Carbon Fiber (`getCarbonTexture`):**
   - Alternating diagonal gradient cells (`#262b35` / `#111419`) tiled at `5 × 5` repeat with controlled environment reflection (`envMapIntensity: 0.45`, `roughness: 0.56`), yielding rich dark matte carbon plates that contrast sharply against chrome hardware and colored wires.
3. **Perforated Honeycomb Acoustic Screen (`getAcousticMeshTexture`):**
   - Radial metallic gradient with cross-hatched mesh lines and a bright outer bezel ring applied to the front faces of `HC-SR04` ultrasonic transducer barrels.

## 9. Parts on the bench

### 9.1 Parts (61 kinds: 27 simulated, 30 wiring only, 4 CAD shapes)
On 2026-12-01 the catalog has 61 kinds and `PART_BUILDERS` has 61 builders. A kind marked `simulated: true` in the
catalog is driven by the runtime and the circuit; the others are wiring only (pins and voltage rules, no behaviour)
or, for the four CAD shapes, mechanical. The table below is the first 23 kinds as they were dumped on 2026-11-24. It
does not list `wire_splice` or the two character LCDs (added 2026-11-24, sections 11.6 and 11.7), nor the 35 extended
kinds (section 11.10, `docs/05_COMPONENT_REFERENCE.md`, `docs/PARTS_LIBRARY.md`).
Pin roles in the 2026-11-24 dump: `gpio`, `gpio_input_only`, `gnd`, `power_in`, `power_out`,
`passive`, `i2c_sda`, `i2c_scl`, `motor_in`, `motor_out`, `esc_phase`, `sensor_trig`, `sensor_echo`, `led_anode`,
`led_cathode`, `cap_pos`, `cap_neg`.

| Kind | Name | Category | Size (cm, x × y × z) | Pins (role) |
|---|---|---|---|---|
| `esp32_devkit` | ESP32 DevKit V1 | Controllers | 2.83 × 1.30 × 5.15 | 30 pins: EN (passive); GPIO36, 39, 34, 35 (input only); GPIO32, 33, 25, 26, 27, 14, 12, 13, 23, 22, 1, 3, 21, 19, 18, 5, 17, 16, 4, 2, 15 (gpio); GND_L, GND_R (gnd); VIN (power_in); 3V3 (power_out) |
| `fc_esc_stack` | F7 FC + 45A 4-in-1 ESC | Controllers | 3.6 × 1.5 × 3.6 | BAT_POS (power_in), GND (gnd), 5V_BEC (power_out), M1 to M4 (esc_phase) |
| `drv8833` | DRV8833 Dual Motor Driver | Drivers | 1.85 × 1.2 × 1.6 | IN1 to IN4 (motor_in), OUT1 to OUT4 (motor_out), VM (power_in), GND (gnd), EEP and ULT (passive) |
| `mpu6050` | MPU6050 6-Axis IMU | Sensors | 2.12 × 1.2 × 1.64 | VCC (power_in), GND (gnd), SCL (i2c_scl), SDA (i2c_sda), XDA, XCL, AD0, INT (passive) |
| `hcsr04` | HC-SR04 Ultrasonic | Sensors | 4.5 × 2.0 × 1.6 | VCC (power_in), TRIG (sensor_trig), ECHO (sensor_echo), GND (gnd) |
| `oled_ssd1306` | 0.96" OLED I2C | Sensors | 2.73 × 1.2 × 2.78 | GND (gnd), VCC (power_in), SCL (i2c_scl), SDA (i2c_sda) |
| `esp32_cam` | ESP32-CAM (GC2145) | Sensors | 2.7 × 1.3 × 4.05 | 5V (power_in), GND, GND_2, GND_3 (gnd), IO12, IO13, IO15, IO14, IO2, IO4, 3V3, IO16, IO0, VCC, U0R, U0T (passive) |
| `tactile_button` | Tactile Push Button 6 mm | Sensors | 1.0 × 0.9 × 1.0 | A, B (passive) |
| `dc_motor` | TT DC Gearmotor + Wheel | Actuators | 5.6 × 6.5 × 7.0 | M_POS, M_NEG (passive) |
| `brushless_2207` | 2207 1950KV + 5" Prop | Actuators | 2.8 × 3.2 × 2.8 | PHASE (esc_phase) |
| `battery_2s` | 2S Li-Ion Pack 7.4 V 2200 mAh | Power | 3.8 × 1.9 × 6.8 | BAT_POS (power_out), GND (gnd) |
| `battery_6s_lipo` | 6S LiPo 1100 mAh 22.2 V | Power | 3.6 × 3.4 × 7.2 | BAT_POS (power_out), GND (gnd) |
| `lm2596_buck` | LM2596 Buck 5.2 V | Power | 4.32 × 1.4 × 2.1 | IN_POS (power_in), IN_NEG (gnd), OUT_POS (power_out), OUT_NEG (gnd) |
| `resistor_10k` | Resistor 10 kΩ 1/4 W | Passives | 2.2 × 0.5 × 0.6 | A, B (passive) |
| `led_5mm` | 5 mm Status LED | Passives | 1.0 × 1.4 × 1.0 | ANODE (led_anode), CATHODE (led_cathode) |
| `cap_1000uf` | 1000 µF 16 V Electrolytic | Passives | 1.0 × 2.25 × 1.0 | POS (cap_pos), NEG (cap_neg) |
| `chassis_2wd` | 2WD Carbon Rover Chassis Deck | Drone / Frame | 14.4 × 0.45 × 19.2 | none |
| `frame_quad_5in` | 5-Inch Carbon X-Frame | Drone / Frame | 22 × 3.2 × 22 | none |
| `vtx_antenna` | 5.8 GHz FPV Antenna + TPU Mount | Drone / Frame | 1.8 × 6.2 × 1.8 | 5V (power_in), GND (gnd) |
| `cad_box` | Custom Mount Block | CAD Shapes | 3 × 1.6 × 3 | none (not simulated) |
| `cad_cylinder` | Structural Cylinder / Spacer | CAD Shapes | 2.2 × 2 × 2.2 | none |
| `cad_standoff` | M3 Red Aluminium Standoff 28 mm | CAD Shapes | 0.58 × 2.8 × 0.58 | none |
| `cad_plate` | Carbon Mounting Plate 60 × 40 mm | CAD Shapes | 6 × 0.25 × 4 | none |

Builders (`PART_BUILDERS` in `parts/index.ts`): `esp32_devkit`→`buildEsp32Devkit`, `fc_esc_stack`→`buildFcStack`,
`drv8833`→`buildDrv8833`, `mpu6050`→`buildMpu6050`, `hcsr04`→`buildHcsr04`, `oled_ssd1306`→`buildOled`,
`esp32_cam`→`buildEsp32Cam`, `tactile_button`→`buildTactileButton`, `dc_motor`→`buildTtMotor`,
`brushless_2207`→`buildBrushless2207`, `battery_2s`→`buildBattery2s`, `battery_6s_lipo`→`buildLipo6s`,
`lm2596_buck`→`buildLm2596`, `resistor_10k`→`buildResistor`, `led_5mm`→`buildLed5mm`, `cap_1000uf`→`buildCap1000uf`,
`chassis_2wd`→`buildChassis2wd`, `frame_quad_5in`→`buildQuadFrame`, `vtx_antenna`→`buildVtxAntenna`,
`cad_box`, `cad_cylinder`, `cad_standoff`, `cad_plate`→`buildCadBox`, `buildCadCylinder`, `buildCadStandoff`, `buildCadPlate`.

## 11. Building parts

### 11.8 Parts style guide
`docs/PARTS_STYLE_GUIDE.md` holds the binding rules for building parts: sourcing first, one geometry constant per part,
the kit APIs, materials, the screen-reflection trap, registration steps, verification with
`scripts/checks/part_shots.cjs <kind>`, and a definition-of-done checklist. Attach it to any request for a new part.

### 11.10 Extended parts library (added 2026-11-27)
35 parts added; the servos, buzzer, relay and DHT22 are simulated (11.11), the rest **wiring only** (pins, roles and
voltage ratings for the circuit check; no simulated behaviour).
The equipment list and what is planned: `docs/PARTS_LIBRARY.md`; sizes and what is simplified: the "Extended
library" table in `docs/05_COMPONENT_REFERENCE.md` (not re-checked against sources).
- `catalog/moduleGeometry.ts`: one place for sizes and pin tips. `ModuleGeom` (board + header rows + pads + holes),
  `moduleTip` / `modulePadTip`, and tip functions for loose parts (servo adapter, DHT22 feet, PIR right-angle pins,
  relay and L298N screw terminals, AA leads, rocker tabs, pot feet, N20 tabs, TO-92 / TO-220 feet).
- `catalog/partsCatalogExtra.ts`: `EXTRA_PARTS`, merged into `PARTS_CATALOG`. `PartSpec.internal` lists pins joined on
  the board (WS2812 5V/5V_OUT, MAX7219 and DS3231 pass-through, rocker IN/OUT, TP4056 B+/OUT+); `buildNets` unions them.
  New categories Input and Communication. The parts list badge says SIMULATED / WIRING ONLY / MECHANICAL.
- Builders: `viewport/parts/{actuators,sensors,sensors2,outputs,inputs,power,controllers,discretes}Extra.ts`, with
  `moduleKit.ts` (`moduleBoard`: PCB, rings, silk labels, pads, headers on the catalog tips) and `shapes.ts`. New kit
  packages in `kit/thruhole.ts` (DIP, TO-92, TO-220, screw terminal, JST XH, SRD relay, buzzer, trimmers, RV09 pot,
  WS2812B, 7-segment, 8x8 matrix, coin cell, patch antenna, finned heatsink) and `soicWide` in `kit/packages.ts`.
- Budget: the 4 x AA pack counts 2000 mAh; drivers and converters are not counted as loads (`PASS_THROUGH_KINDS`).
- The Design tab still places only its own add-ons; asked for a servo, GPS, DHT22 and so on, it says they are in the
  Parts list to add by hand (`offline.ts` MISSING, `designChat.ts` prompt).
- Checks: `engine/__tests__/partsLibrary.test.ts`; `scripts/checks/part_sheet.cjs <kind...>` takes Iso / Top / close
  shots of several parts into `part_shots/sheet/`.
- **Arduino boards (2026-12-02):** the Uno R3, Leonardo and Mega 2560 R3 in `viewport/parts/arduinoBoards.ts`, on
  `moduleBoard` with a board outline (`ModuleGeom.outline`, passed to `buildPcb`) and female header rows
  (`HeaderRow.female`, drawn by `addFemaleHeaders`). Their pins are `contact: 'socket'`. New kit packages: `usbB` and
  `barrelJack` in `kit/thruhole.ts`. Numbers and sources: `docs/05_COMPONENT_REFERENCE.md` ("Arduino boards").
  `scripts/checks/jumper_every_pin.cjs <kind...>` joins every pin to a neighbour with a jumper and takes shots into
  `part_shots/jumpers/`.

## 3. Catalog of the First 23 Ultra-Detailed 3D Components

> Status 2026-12-02: this section covers the first 23 kinds. The library has 64 kinds now: `wire_splice` and the two
> character LCDs (HANDOFF 11.6 and 11.7), the three Arduino boards (section 11.10, 2026-12-02), and 35 extended kinds (`docs/05_COMPONENT_REFERENCE.md` and `docs/PARTS_LIBRARY.md`). The servos, buzzer, relay and
> DHT22 are simulated (HANDOFF 11.11); the rest of the extended kinds are wiring only.

The first 23 components are defined in `src/catalog/partsCatalog.ts` (real dimensions in `src/catalog/boardGeometry.ts`) and built by `src/viewport/parts/*.ts` on the shared kit in `src/viewport/kit/`, then assembled in `src/viewport/componentMeshes.ts`. Current dimensions and sources are in [06 — Component References](05_COMPONENT_REFERENCE.md); the per-part notes below describe the earlier models:

### 3.1 Controllers & Drivers
| Kind | Part Name | Size (cm) | Mass | Price | 3D Architectural & Electronic Details |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `esp32_devkit` | **ESP32 DevKit V1** | `2.8 × 0.85 × 5.5` | `12 g` | `$8.00` | FR-4 silkscreen with 20 labeled ENIG pin pads, dual 10-pin black header rails, gold inverted-F meandering PCB Wi-Fi antenna, stamped nickel `ESP-WROOM-32` RF shield can, QFN-28 `CP2102` UART with 24 gull-wing leads, `AMS1117` SOT-223 3.3V regulator with metal tab, 40 MHz silver crystal, 7 SMD 0603 caps/resistors, recessed Micro-USB port with contact tongue, `EN` & `BOOT` dome switches, red power LED, and live PWM blue `GPIO2` LED. |
| `fc_esc_stack` | **F7 FC + 45A 4-in-1 ESC Stack** | `3.6 × 1.5 × 3.6` | `24 g` | `$68.00` | Dual-deck `30.5 × 30.5 mm` drone stack: lower 45A ESC board with 24 individual MOSFET chips, gold motor solder pads (`M1–M4`), rear low-ESR filter capacitor, 4 M3 stack bolts with turquoise silicone vibration grommets and red anodized locknuts, 8-pin JST-SH interconnect ribbon, upper F7 FC board with `STM32F722` LQFP-64 IC (32 gull-wing leads), ICM gyro, metal BMP280 barometer, USB-C port, and `5V · FC1` OSD badge. |
| `drv8833` | **DRV8833 Dual Motor Driver** | `2.4 × 0.55 × 2.8` | `6 g` | `$3.50` | Royal purple PCB with `VM/GND/IN1..4/OUT1..4` silkscreen, central `HTSSOP-16` H-bridge IC with 16 silver gull-wing pins and pin-1 dimple, 4 SMD 0805 ceramic decoupling caps and sense resistors, and dual gold-pin headers. |

### 3.2 Sensors & Camera Modules
| Kind | Part Name | Size (cm) | Mass | Price | 3D Architectural & Electronic Details |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `mpu6050` | **MPU6050 6-Axis IMU (GY-521)** | `2.1 × 0.45 × 1.6` | `3 g` | `$3.20` | Blue PCB with `X/Y` orientation arrows and `VCC..AD0` silkscreen, QFN-24 MEMS sensor package with 24 gull-wing leads, SMD pull-up resistors & ceramic caps, and glowing green SMD power LED. |
| `hcsr04` | **HC-SR04 Ultrasonic Sensor** | `4.5 × 2.0 × 1.5` | `9 g` | `$2.50` | Vertical cyan-blue PCB, dual machined aluminum transducer cans with chrome bezel rings and recessed perforated honeycomb acoustic mesh faces, top 4.000 MHz silver HC-49S crystal oscillator, and 3 rear SOIC-16 ICs (`MAX232`, `LM324`, `MCU`). |
| `oled_ssd1306` | **0.96" OLED I2C Display** | `2.7 × 0.45 × 2.7` | `5 g` | `$4.50` | Navy PCB with `SSD1306` silkscreen and corner M2 vias, glossy black glass bezel, folded amber Kapton flex-PCB ribbon tail, and live `256 × 128` canvas texture rendering dual-zone yellow/cyan `oled.println()` output in 3D. |
| `esp32_cam` | **ESP32-CAM (GC2145)** | `2.7 × 1.0 × 4.0` | `11 g` | `$9.50` | Matte black PCB, stamped chrome micro-SD card cage with slot recess, white ZIF connector latch, orange Kapton FPC camera ribbon, multi-step anodized lens barrel with chrome focus ring and coated blue sapphire glass, and high-power 5050 phosphor flash LED in silver reflector cup. |
| `tactile_button` | **Tactile Push Button (6mm)** | `1.0 × 0.9 × 1.0` | `1 g` | `$0.15` | Omron-style `6 × 6 mm` switch with black housing, stainless cover plate, 4 corner heat-stake rivets, 4 bent gull-wing leads, and clickable red plunger that depresses in 3D to trigger `digitalRead()`. |

### 3.3 Actuators, Power & Passives
| Kind | Part Name | Size (cm) | Mass | Price | 3D Architectural & Electronic Details |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `dc_motor` | **TT DC Gearmotor + Wheel** | `3.8 × 3.2 × 6.5` | `48 g` | `$4.00` | Ribbed yellow ABS gearbox housing, white axle boss, brushed nickel 130 DC motor barrel, matte black endbell, dual brass solder tabs bridged by an orange ceramic noise-suppression disc capacitor, 5-spoke yellow rim with dark inner dish & chrome hub cap, and 65 mm tire with chamfered sidewalls and 18 staggered knobby rubber tread lugs. |
| `brushless_2207` | **2207 1950KV Motor + 5" Prop** | `2.8 × 3.0 × 2.8` | `34 g` | `$16.50` | Spoked mounting flange with 4 M3 hex socket screws, **12 individual vertical wound copper stator coils**, open-windowed gunmetal rotor bell with 6 vertical ribs and chrome chamfer ring, swept 3-blade translucent polycarbonate airfoil propeller, knurled blue anodized M5 flanged locknut, and titanium shaft tip. |
| `battery_2s` | **2S Li-Ion Pack (7.4V 2200mAh)** | `3.8 × 1.9 × 6.8` | `95 g` | `$12.00` | Contoured twin-bay black ABS sled with central cell divider wall, 3-coil helical chrome negative compression springs, two cyan-blue 18650 lithium cells with white PVC insulating rings and nickel button caps, and top specification plate. |
| `battery_6s_lipo` | **6S LiPo 1100mAh (22.2V XT60)** | `3.6 × 3.4 × 7.2` | `195 g` | `$28.00` | 6-cell graphite shrink-wrapped brick with horizontal cell seam ridges, amber Kapton protective end-wrap, rubberized Velcro battery strap with chrome cinch buckle, side white 7-pin JST-XH balance plug, and sculpted yellow **XT60H** D-profile connector housing with dual gold 3.5 mm bullet sockets. |
| `lm2596_buck` | **LM2596 Buck Converter (5.2V)** | `4.3 × 1.4 × 2.1` | `12 g` | `$2.20` | Blue PCB with `IN+ / IN- / OUT+ / OUT-` silkscreen, `TO-263-5` LM2596S regulator IC with chrome heatsink tab, large shielded wire-wound `330` power inductor, `SS34` Schottky diode with cathode band, dual scored aluminum SMD electrolytic capacitors, and blue Bourns `3296W` multi-turn trimpot with slotted brass adjustment screw. |
| `resistor_10k` | **Resistor 10 kOhm (1/4W)** | `2.2 × 0.5 × 0.6` | `1 g` | `$0.05` | `THREE.LatheGeometry` peanut/hourglass tan ceramic body, 4 color-code rings (`Brown-Black-Orange-Gold`), and formed axial tinned-copper leads bending down into the bench. |
| `led_5mm` | **5mm Status LED** | `1.0 × 1.4 × 1.0` | `1 g` | `$0.10` | Semi-transparent optical epoxy dome with flanged base ring, **visible internal chrome reflector cup (cathode anvil) and anode post**, and dual tinned leads. Glows dynamically with GPIO PWM. |
| `cap_1000uf` | **1000uF 16V Electrolytic Cap** | `1.2 × 2.0 × 1.2` | `4 g` | `$0.35` | Radial dark-navy aluminum cylinder with crimped neck ring, **stamped Y-scored aluminum pressure-relief vent top**, white negative polarity stripe, and radial leads. |

### 3.4 Frames & Structural CAD Primitives
| Kind | Part Name | Size (cm) | Mass | Price | 3D Architectural & Electronic Details |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `chassis_2wd` | **2WD Carbon Rover Chassis Deck** | `14.4 × 0.45 × 19.2` | `115 g` | `$14.00` | Extruded beveled carbon-fiber deck with tapered nose, left/right wheel-well cutouts, 3 centerline CNC wire slots, 4 knurled red anodized M3 hex standoffs with chrome hex-socket screws, dual aluminum motor L-brackets, and rear stainless swivel ball caster assembly. |
| `frame_quad_5in` | **5-Inch Carbon Freestyle X-Frame** | `22.0 × 3.2 × 22.0` | `118 g` | `$42.00` | True-X carbon arms with CNC lightening cutouts and flared motor pads, chamfered lower & upper carbon fuselage plates, textured black foam anti-slip LiPo pad, 6 knurled red M3 standoffs with socket screws, CNC aluminum FPV camera side plates, and micro FPV camera with red focus ring and coated blue glass lens. |
| `vtx_antenna` | **5.8GHz FPV Antenna + TPU Mount** | `1.8 × 6.2 × 1.8` | `11 g` | `$14.50` | Bright orange 3D-printed TPU tail mount with dual M3 mounting sleeves, knurled brass SMA hex nut & thread, semi-rigid coax stem, and domed circularly-polarized lollipop radome with orange accent ring. |
| `cad_box` / `cad_cylinder` / `cad_standoff` / `cad_plate` | **Structural CAD Shapes (4)** | Custom | `3–14 g` | `$0.30–$2.50` | Movable, liftable, rotatable structural primitives including knurled red M3 standoffs with socket screws and 4-bolt woven carbon mounting plates. |

