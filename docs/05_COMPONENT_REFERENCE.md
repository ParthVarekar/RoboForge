# 05 · Component reference

> Status 2026-12-02: the first 23 parts are from 2026-11-24; the extended library is from 2026-11-27 and was not re-checked against sources; the Arduino boards section is from 2026-12-02 and lists its sources. Section numbers are the handover's own numbers (HANDOFF.md, section 18 has the map).

What each 3D part is modelled on, the real numbers used, and what is simplified. Dimensions and pin positions live in
one place, `src/catalog/boardGeometry.ts`, which both the parts catalog (pin positions used by wiring and the circuit
check) and the 3D builders (`src/viewport/parts/*.ts`) read, so a wire always lands on the pin that is drawn.

Units: millimetres here (datasheet units); the scene uses centimetres. "Source" says where a number came from.
"Not checked against a photo" marks values taken from a datasheet or footprint without a photo comparison.

> Status 2026-12-01: the "Extended library" table below covers the 35 parts added on 2026-11-27. Their sizes come from
> general knowledge and were not checked against datasheets or photos. Four of them are simulated (the SG90 and MG996R
> servos, the buzzer, the relay and the DHT22; HANDOFF 11.11); the rest are wiring only. The CAD shapes are mechanical.

## How parts are built

- **Boards**: 1.6 mm FR-4 with rounded corners and drilled holes; the tan glass-epoxy shows on the cut edges. The top
  face is drawn in real millimetres (traces under the mask with their clearance in the pour, exposed ENIG/HASL pads,
  plated holes, vias, silkscreen) as a colour map, a roughness/metal map and a bump map.
- **Headers**: 2.54 mm pitch, 2.5 mm black spacer, 0.64 mm square pin with a pointed tip standing 6 mm above the
  spacer, trimmed pin and solder fillet under the board. Pins are drawn pointing up so DuPont sockets fit from above
  (most modules ship with the header pointing down; see "Known differences").
- **Packages**: SOIC, TSSOP/HTSSOP, LQFP, QFN, SOT-23, SOT-223, TO-263, SMA/SMB, chip passives (0402-2512),
  HC-49/S and 3225 crystals, SMD tact switches, Micro-USB, USB-C, RF shield cans at their datasheet sizes, with gull-wing
  leads modelled from the side profile and laser markings that run along the long side.
- **Wire ends**: a DuPont socket (2.5 x 2.5 x 14 mm) on header pins; a solder joint with heat-shrink on component
  leads, solder tabs and pads. Pins that point sideways (HC-SR04) or along a lead get their socket/joint in that
  direction.

## Parts

| Part | Real size used | Pins / layout | Source | Simplified or inferred |
| --- | --- | --- | --- | --- |
| ESP32 DevKit V1 (DOIT, 30 pin) | 51.5 x 28.3 mm board; ESP-WROOM-32 18 x 25.5 x 3.1 mm | 2 x 15 at 2.54 mm, rows 25.4 mm apart, first pin 5.6 mm from the antenna end. West: EN, VP, VN, D34, D35, D32, D33, D25, D26, D27, D14, D12, D13, GND, VIN. East: D23, D22, TX0, RX0, D21, D19, D18, D5, TX2, RX2, D4, D2, D15, GND, 3V3 | Espressif ESP-WROOM-32 datasheet (module size, 38 castellated pads at 1.27 mm); DOIT DevKit V1 pinout and board drawings | Chip positions follow the DOIT layout from photos, not a CAD file. The pin IDs used by wires are unchanged; 10 pins were added (EN, GPIO36/39/34/23/1/3/5/17/16) |
| HW-627 DRV8833 | 18.5 x 16 mm, red | 2 x 6, rows 15.24 mm apart. West (from north): IN4, IN3, GND, VCC, IN2, IN1. East: EEP, OUT1-OUT4, ULT | KiCad HW-627 footprints (robopoly, DrGlaucous) and Components101 via olerast.com/en/tools/pinout/drv8833-module; size from ebits.dk and pschatzmann.ch; red board from tinkered.ai; TI DRV8833 datasheet (HTSSOP-16 pin order) | EEP and ULT were added as pins. Power LED colour not confirmed |
| GY-521 (MPU-6050) | ~21.2 x 16.4 mm, blue, two 3 mm holes | 8 in a row: VCC, GND, SCL, SDA, XDA, XCL, AD0, INT | InvenSense MPU-6000/6050 datasheet (QFN-24 4 x 4 mm); GY-521 photos | Board size is approximate (clone boards vary by ~1 mm); XDA, XCL, INT added |
| 0.96" SSD1306 OLED (I2C) | 27.3 x 27.8 mm board; glass 26.7 x 19.26 mm, active area 21.74 x 10.86 mm; 2 mm corner holes | 4 at the north edge: GND, VCC, SCL, SDA | Panel drawing for the 0.96" 128 x 64 SSD1306 module | Screen shows the 128 x 64 dots of a two-colour panel (top 16 rows yellow); dark when unpowered |
| HC-SR04 | 45 x 20 mm board; 16 mm transducers 26 mm apart, about 12 mm tall | 4 at the bottom centre: Vcc, Trig, Echo, Gnd (left to right from the front) | HC-SR04 user guide / datasheet; product photos | Drawn with a straight header pointing back so wires attach from behind; most boards ship with right-angle pins pointing down. Back-side chips (MAX232, LM324, EM78P153) placed from photos |
| ESP32-CAM (AI-Thinker) | 27 x 40.5 x 4.5 mm | 2 x 8 (camera up). West: 5V, GND, IO12, IO13, IO15, IO14, IO2, IO4. East: 3V3, IO16, IO0, GND, VCC, U0R, U0T, GND | vdoc.ai-thinker.com/en/esp32-cam (size); openlabbench.gwark.dev and espboards.dev (pin order); AI-Thinker schematic | Row spacing (22.86 mm) and row offset are not in the datasheet; the pins are drawn up through the board like the DevKit. Only 5V and GND matter to the simulation |
| 6 x 6 mm tact switch | 6 x 6 x 5 mm, legs 6.5 x 4.5 mm | A and B are the two legs on one side (switched) | Omron B3F-style datasheet | Stands on its legs; wires are soldered to the leg sides |
| TT gearmotor + wheel | Gearbox ~70 x 22.5 x 18.8 mm with 130 motor; wheel 65 x 26 mm | Two solder tabs on the motor end cap | Common TT motor specs (Adafruit/DFRobot listings) | **Not fetched in this round** (from general knowledge). Axle is 32.5 mm up so the wheel stands on the bench; the chassis carries brackets the gearbox bolts to |
| 2207 motor + 5" prop | 27.9 mm bell, 16 x 16 mm M3 base, 5.0" (127 mm) 4.3-pitch tri-blade | Three phase wires toward the frame centre | FPV motor and prop specs | Blades lofted from cambered sections with pitch angle atan(P / 2 pi r); exact blade shape of a given brand not copied |
| 2S Li-ion pack | 2 x 18650 side by side (~37 x 19 x 65 mm) | Red and black leads with tinned ends | 18650 size (18.6 x 65 mm) | Wrap colour and label are generic |
| 6S 1100 mAh LiPo | ~35 x 33 x 69 mm pack; XT60 15.8 x 8.1 x 16 mm | XT60 contacts 7.2 mm apart | XT60 drawing | **XT60 size from general knowledge**. Label is generic (no brand) |
| LM2596 module | 43.2 x 21 mm, blue, two 3 mm holes | IN+, IN-, OUT+, OUT- corner pads | LM2596 datasheet (TO-263-5 10.1 x 8.9 mm); module photos | Part positions and hole positions approximated from photos |
| 1/4 W resistor 10 k | 6.3 x 2.3 mm body, 0.6 mm leads | Two leads | Carbon-film resistor dimensions; IEC 60062 colour code | Bands brown-black-orange-gold (10 k, 5 %) |
| 5 mm LED | 5.0 mm body, 5.8 mm flange with cathode flat, 8.6 mm tall, 2.54 mm lead spacing | Anode (west), cathode (east, flat side) | Generic 5 mm LED drawing | Legs bent into feet at the bench |
| 1000 uF 16 V cap | 10 x 20 mm, 5 mm lead spacing | Pos (west), Neg (east, under the stripe) | Radial electrolytic series sizes (e.g. 1000 uF 16 V = 10 x 20 mm) | Generic black sleeve |
| F7 FC + 45 A 4-in-1 ESC | 36 x 36 mm boards, 30.5 x 30.5 mm holes, grommets | Battery pads at the ESC rear; three phase pads per motor; 5V pad on the FC | Typical 30.5 mm stack layouts | Chip layout is representative, not a specific product |
| 2WD carbon chassis | 144 x 192 x 3 mm deck | — | Project's own part | Carbon weave is 3K 2x2 twill; motor brackets added; the old description's caster was removed (a caster cannot sit under a deck lying on the bench) |
| 5" X frame | Motor mounts on a 243 mm diagonal, 4 mm bottom plate, 2 mm top plate, 25 mm standoffs | — | Typical 5" true-X frames | Unibody outline is representative |
| FPV antenna + TPU mount | ~6 cm tall | 5V, GND leads | Pagoda antenna photos | Representative |
| CAD shapes | Your size | — | — | Printed parts show 0.2 mm layer lines; plate is twill carbon; standoff is 5 mm hex aluminium |

## Extended library (added 2026-11-27)

35 parts in `src/catalog/partsCatalogExtra.ts`, their sizes and pin positions in `src/catalog/moduleGeometry.ts`, the
3D builders in `src/viewport/parts/*Extra*.ts`. All are **wiring only** (see [PARTS_LIBRARY.md](PARTS_LIBRARY.md)).
**None of these numbers was re-checked against a datasheet drawing or a photo in this round**: they come from general
knowledge of the common module layouts and datasheet package sizes. Clone boards vary by a millimetre or two.

| Part | Size used (mm) | Pins / layout | Simplified or inferred |
| --- | --- | --- | --- |
| SG90 servo | case 22.4 x 11.8 x 22.7, tabs 32.2 wide | GND (brown), V+ (red), SIG (orange) on a 3-pin header adapter pointing east | Lead shortened; horn drawn along the case |
| MG996R servo | case 40.7 x 19.7 x 37.2, tabs 54 wide | Same as the SG90 | Brass spline; lead shortened |
| 28BYJ-48 + ULN2003 board | board 35 x 32; motor 28 mm, ears 42 mm apart | IN1-IN4 (west), - / + (south) | Motor lies north of the board with a short lead into the JST XH socket |
| N20 gearmotor | 12 x 10 section, 15 mm can, 9.3 mm gearbox, 3 mm shaft | M+, M- solder tabs (east end) | Gear train simplified |
| Active buzzer (KY-012) | board 18.5 x 15, buzzer 12 x 9.5 | S, +, - (south edge) | |
| 1-channel relay | board 50 x 26, SRD-05VDC 19 x 15.5 x 15.3 | DC+, DC-, IN (west); NO, COM, NC screw terminal (east) | Driver parts placed from typical layouts |
| DHT22 / AM2302 | 15.1 x 25 x 7.7 case | VCC, DATA, NC, GND legs bent into feet (south) | Inside of the grille simplified |
| NEO-6M GPS (GY-NEO6MV2) | board 25 x 35, antenna 25 x 25 x 4 | VCC, RX, TX, GND (south edge) | Antenna lies beside the board on its coax |
| TCRT5000 line sensor | board 32 x 14, sensor 10.2 x 5.8 x 7 | VCC, GND, DO, AO (west) | |
| WS2812B stick (8) | board 53 x 10.2, LEDs 5 x 5 at 5.9 mm | GND, DIN, 5V pads (west); GND, DOUT, 5V pads (east) | |
| L298N | board 43 x 43, heatsink 22 x 22 x 14 | ENA, IN1-IN4, ENB header (south); OUT1/OUT2 west, OUT3/OUT4 east, +12V / GND / +5V south (screw terminals) | ENA/ENB jumpers shown removed; terminal positions moved clear of the corner holes |
| TB6612FNG breakout | 20.5 x 20.5 | 2 x 8, rows 15.24 apart | SSOP-24 drawn with the TSSOP model |
| A4988 carrier | 15.24 x 20.32 | 2 x 8, rows 12.7 apart | No heatsink fitted; pin names are under the real board, shown on hover |
| MT3608 boost | 36 x 17 | VIN+, VIN- pads (west); VOUT+, VOUT- (east) | Shown set to 5.0 V |
| TP4056 (USB-C, protected) | 28 x 17 | OUT+, B+, B-, OUT- pads (east) | |
| AMS1117-3.3 module | 22 x 17 | IN, GND, 3V3 (south) | Tantalum capacitors |
| 4 x AA holder | 62.5 x 57.5 x 15.2 | Red and black leads, tinned ends (south) | Generic NiMH cells |
| Rocker switch (KCD1) in a printed block | block 26 x 22 x 16, bezel 21 x 15 | Two 4.8 mm tabs (south) | The holder is a printed part, not a product |
| Arduino Nano (USB-C clone) | 18 x 45 | 2 x 15, rows 15.24 apart | CH340 and regulator are on the underside and not drawn |
| Raspberry Pi Pico | 21 x 51 | 2 x 20, rows 17.78 apart; castellated edges | Pin names on the underside, shown on hover |
| HC-05 | base 16 x 37, core module 12.7 x 27 | STATE, RXD, TXD, GND, VCC, EN (south) | |
| nRF24L01+ | 29 x 15 | 2 x 4 at the west end | Pin names under the real board |
| DS3231 (ZS-042) | 38 x 22, stands 5 mm up on its coin cell holder | 32K, SQW, SCL, SDA, VCC, GND (west); SCL, SDA, VCC, GND pass-through (east) | Holes moved to x 9 / 29 so the labels stay readable |
| microSD module | 42 x 24 | GND, VCC, MISO, MOSI, SCK, CS (west) | Socket drawn empty |
| GY-BME280 (4 pin) | 11.5 x 14 | VIN, GND, SCL, SDA (south) | 3.3 V-only version |
| GY-VL53L0XV2 | 25 x 10.7 | VIN, GND, SCL, SDA, GPIO1, XSHUT (south) | Protective film left on |
| HC-SR501 PIR | 32.3 x 24.3, dome 23 x 13 | VCC, OUT, GND right-angle header pointing south under the board | Stands on two nylon spacers; underside parts placed from typical layouts |
| KY-023 joystick | 34 x 26 | GND, +5V, VRx, VRy, SW (west) | |
| 10 k pot (9 mm) | 9.7 x 9.7 body, 6 mm shaft | A, W, B legs bent into feet (south) | |
| TM1637 display | 42 x 24, display 30 x 14 x 7.2 | CLK, DIO, VCC, GND (west) | Driver chip is on the underside, not drawn |
| MAX7219 matrix | 50 x 32, matrix 32 x 32 x 8 on 8.5 mm sockets | VCC, GND, DIN, CS, CLK (west); outputs (east) | |
| 1N4007 | DO-41, 5.2 x 2.7 body | A (west), K (east, band) | |
| 2N2222A | TO-92 | E, B, C feet (south), flat face south | |
| IRLZ44N | TO-220 | G, D, S feet (south), marked face south | |
| 100 nF ceramic | 4.2 x 4.6 x 2.6 dipped | Two feet (south), 2.54 mm | |

## Arduino boards (added 2026-12-02)

Three boards on the Uno shield layout: Arduino Uno R3, Arduino Leonardo and Arduino Mega 2560 R3. One geometry constant
each in `src/catalog/moduleGeometry.ts` (`ARDUINO_UNO`, `ARDUINO_LEONARDO`, `ARDUINO_MEGA`), the catalog entries in
`src/catalog/partsCatalogExtra.ts`, the 3D builders in `src/viewport/parts/arduinoBoards.ts`. All three are **wiring
only**: the circuit check knows their pins and ratings, but the simulator runs ESP32 sketches, not AVR code.

**How they are drawn.** USB socket and DC jack on the west edge, digital headers along the north edge, power and analog
headers along the south edge. Coordinates below are millimetres from the north-west corner, x east and y south. The
drawings use the south-west corner with y up, so y here = 53.34 - y there.

**Female headers.** Every header position is a socket (`contact: 'socket'`): the top of an 8.5 mm female header, over
the hole. A wire ends in a male DuPont pin pushed into it, and a socket takes one jumper (`engine/pinCapacity.ts`).

**Sources.**
- Header grid (Uno and Mega): the connector tables of GreenShoeGarage/Fritzing-Parts-Modern-Arduino-Boards on GitHub,
  read on 2026-12-01. Their UNO R4 WiFi and UNO Q parts are "measured out of the Fritzing core arduino_uno(rev3)-icsp
  part", and their GIGA R1 part out of the core "Arduino_MEGA_2560-Rev3" part. That project says it did not open
  Arduino's design files either.
- Outline, holes and the positions of the reset button, LEDs, regulator, USB socket, 16U2 ICSP and the Mega's chip: the
  Arduino Eagle files as listed on boxyourcircuit.com (Uno R3 and Mega 2560 R3 pages). The Eagle files were not opened
  here.
- The 160 mil (4.06 mm) step between D8 and D7: the Arduino Uno datasheet (Mouser copy) and the Fritzing tables.
- Leonardo shares the Uno outline and holes: KapyCAD's Arduino hole table.
- The main ICSP centre (63.63, 22.86): a third-party shield drawing (Wayne and Layne, "2505 x 1200 mil").

| Board | Size (mm) | Sockets (x, y in mm) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| Uno R3 | 68.58 x 53.34; the body ends at 66.04, a tab reaches 68.58 between y 5.08 and 37.85 with 45 degree corners; a 1.524 mm chamfer at the north-east corner | North: SCL, SDA, AREF, GND, D13-D8 from x 18.796; D7-D0 from 45.72 to 63.5. South: NC, IOREF, RESET, 3.3V, 5V, GND, GND, VIN from 27.94; A0-A5 from 50.8. Rows 48.26 apart (y 2.54 and 50.8) | header grid; outline; holes (3.2 mm at (15.24, 2.54), (13.97, 50.8), (66.04, 17.78), (66.04, 45.72)); USB-B centre y 15.24; reset (6.35, 3.94); L, TX, RX LEDs at x 27.94; ON LED (58.42, 16.76); regulator (7.75, 35.94); 16U2 ICSP (18.29, 7.11) | DIP-28 socket centre (48.26, 41.91) and its notch towards the ICSP; the positions of the 16U2, the 16 MHz crystal, the resonator, the LMV358, the LP2985, the capacitors and the diode; DC jack centre (5.2, 44.8); USB-B overhang 6.3 mm; the corner radii (1 mm); idle current 45 mA; the price |
| Leonardo | as the Uno R3 | as the Uno R3 | header grid and outline (shared with the Uno R3) | every part on the board: ATmega32U4 at (46, 29), not turned; micro-USB centre y 13.97; LEDs, regulator and jack placed as on the Uno; idle current 35 mA; the price |
| Mega 2560 R3 | 101.6 x 53.34; the body ends at 99.06, same tab | The Uno rows, then D14-D21 from x 68.58 (north), A8-A15 from 73.66 (south), and the 2 x 18 header at x 93.98 (5V, D22, D24 ... D52, GND) and 96.52 (5V, D23 ... D53, GND) from y 2.54 | header grid; outline; holes (the Uno's four plus (90.17, 2.54) and (96.52, 50.8)); ATmega2560 centre (50.83, 24.98), turned 45 degrees; reset (6.25, 4.56); ON LED (76.23, 16.5); regulator (8.66, 35.55); 16U2 ICSP | the main ICSP placed at the Uno's position; the 16U2, crystal and passive positions; the width (Fritzing's canvas is 101.68, Arduino publishes 101.52; 101.6 used); idle current 70 mA; the price |

**Pins and ratings.** I/O pins are 5 V (5.5 V maximum in the circuit check). VIN is 7-12 V (20 V maximum). 3.3V is a
50 mA output and 5V a 5 V output. The board joins some pins (`internal`):
- SDA/SCL with A4/A5 on the Uno, D2/D3 on the Leonardo and D20/D21 on the Mega;
- 5V with IOREF, and on the Mega with the two 5V pins of the double header.

All GND sockets are one net. Pin labels give the PWM pins, the serial ports and the SPI pins.

**Simplified.**
- The ICSP headers are drawn as male pins but are not wiring points yet. The Leonardo's SPI is only on its ICSP, so it
  cannot be wired there.
- No logo artwork and no "ARDUINO" wordmark; plain silk text only ("UNO", "LEONARDO", "MEGA 2560", the pin labels).
- The traces are a few representative runs, not the real routing. The underside is not drawn.
- The socket mouths are dark squares, not open holes.
- The male jumper housing above the header is drawn 8 mm tall (real ones are about 12-14 mm), so a wire leaves a socket
  at the same height as it leaves a female DuPont on a pin.

## Expansion lane A: platforms

Lane A of the parts expansion (platforms and new infrastructure; `docs/PARTS_BUILD_PLAN.md`). Only lane A edits this section. Code:
`src/schema/kinds/platforms.ts`, `src/catalog/expansion/platforms.ts` and `platformsGeometry.ts`,
`src/viewport/parts/expansion/platforms.ts`. One reference row per part, written before its code, with the source of each
number and "not checked against a source" on every number that could not be confirmed.

No parts in this lane yet.

## Expansion lane B: outputs

Lane B of the parts expansion (outputs, motion and simulation; `docs/PARTS_BUILD_PLAN.md`). Only lane B edits this section. Code:
`src/schema/kinds/outputs.ts`, `src/catalog/expansion/outputs.ts` and `outputsGeometry.ts`,
`src/viewport/parts/expansion/outputs.ts`. One reference row per part, written before its code, with the source of each
number and "not checked against a source" on every number that could not be confirmed.

No parts in this lane yet.

## Expansion lane C: sensors

Lane C of the parts expansion (sensors and power modules; `docs/PARTS_BUILD_PLAN.md`). Only lane C edits this section. Code:
`src/schema/kinds/sensors.ts`, `src/catalog/expansion/sensors.ts` and `sensorsGeometry.ts`,
`src/viewport/parts/expansion/sensors.ts`. One reference row per part, written before its code, with the source of each
number and "not checked against a source" on every number that could not be confirmed.

All parts below are **wiring only** (`simulated: false`): the circuit check inspects pin roles, connections and voltage ratings, while runtime firmware simulation does not drive them yet. Coordinate tables below use millimetres from the north-west corner (`x` east, `y` south) unless noted otherwise.

**Batch 1 sources:**
- `fc51_ir_obstacle`: HandsOn Technology *InfraRed IR Obstacle Detector User Guide* (SKU SSR1017) for board size, mounting hole diameter, 3.3–5 V rating, active-LOW output and pin list; TI `LM393` datasheet (`SLCS005AH`) for SOIC-8 package size; MicrocontrollersLab FC-51 top/pack/pinout photos (`mcl_fc51_top.jpg`, `mcl_fc51_pack.jpg`, `mcl_fc51_pinouts.jpg`) for right-angle header pin order (`OUT`, `GND`, `VCC` left-to-right), blue PCB mask, blue 3362 trimmer, LM393 placement and 5 mm IR LED pair orientation.
- `vl53l1x`: Pololu #3415 VL53L1X Time-of-Flight Distance Sensor Carrier dimension diagram (`0J1194`), schematic (`0J1188`), product photos (`photo_top.jpg`, `photo_bottom.jpg`, `photo_header.jpg`), and ST `VL53L1X` datasheet (`0J1506`) for LGA-12 package dimensions and current draw.
- `bno055`: Adafruit #2472 BNO055 9-DOF Absolute Orientation IMU Fusion Breakout Rev C Eagle PCB file (`Adafruit BNO055.brd`), dimension print (`dim_print.png`), Rev C schematic (`revc_sch.png`), product photos (`repo_image.jpg`, `learn_pinout.jpg`, `2472_10.jpg`, `2472_12.jpg`), and Bosch `BNO055` datasheet (`BST-BNO055-DS000-12`, Table 0-1) for LGA-28 size and supply current.
- `mpu9250`: ProtoSupplies MPU-9250 9-DOF Module photos (`proto_1_MPU-9250-Accel-Gyro-and-Mag-Module-1.jpg`, `proto_3_MPU-9250-Accel-Gyro-and-Mag-Module-Top-1.jpg`, `MPU-9250-Accel-Gyro-and-Mag-Module-Bottom-1.jpg`), schematic (`MPU-9250-Schematic.jpg`), Components101 GY-9250 photo (`c101_mpu9250.jpg`), and InvenSense `MPU-9250` Product Specification (`PS-MPU-9250A-01` Rev 1.0) for QFN-24 size and current draw.
- `qmc5883l`: QST `QMC5883L` datasheet (Rev 1.0) for LGA-16 dimensions, I2C address (`0x0D`) and current draw; Components101 and MicrocontrollersLab 2-hole blue GY-271 photos (`c101_gy271_full.jpg`, `c101_gy271.jpg`, `mcl_gy271_pinout.jpg`) for component layout, pull-up markings (`472`), 3.3 V LDO (`662K`) and 5-pin header order; distributor dimension listings for common GY-271 module sizes (`14.8 x 13.5 mm` compact and `~13.5 x 18 mm` 2-hole variants).

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `fc51_ir_obstacle` (FC-51 blue 3-pin LM393) | PCB `14.0 x 32.0`; LEDs extend north ~12 mm (`~14 x 45` overall) | South right-angle male header pointing south (`2.54 mm` pitch, `dir: [0, 0, 1]`): `OUT`, `GND`, `VCC` (west to east) | PCB size (`32 x 14 mm`), Ø3.0 mm mounting hole diameter, 3.3–5 V input and active-LOW `OUT` (HandsOnTec SSR1017); `OUT / GND / VCC` pin order, blue mask, blue trimmer, LM393 SOIC-8 and clear/dark 5 mm IR LED pair (MicrocontrollersLab photos, TI LM393 datasheet) | exact hole `(x, y)` centre, trimmer/LM393/LED exact `(x, y)` coordinates, IR LED overhang (~12 mm), idle/peak current (~20 / ~40 mA), mass, price |
| `vl53l1x` (Pololu #3415 VL53L1X Carrier) | `12.7 x 17.8` | West upright male header (`x 1.27`, `y` from `1.27` at `2.54 mm` pitch): `VDD`, `VIN`, `GND` (square pad), `SDA`, `SCL`, `XSHUT`, `GPIO1` (north to south) | PCB `12.7 x 17.8 mm`, `2 x Ø2.2 mm` holes at `(10.2, 2.5)` and `(10.2, 15.3)`, all 7 pin positions and order, `SDA`/`SCL` shifted to `VIN` (`vMax: 5.5`), unshifted `XSHUT`/`GPIO1` (`vMax: 3.6`), `VDD` 2.8 V output, mass `0.5 g` (Pololu `0J1194`, `0J1188`); VL53L1X LGA-12 `4.9 x 2.5 x 1.56 mm`, idle `<0.1 mA` / typ `20 mA` / peak `40 mA` (ST datasheet) | exact SOT-23-5 / SOT-23-6 / passive `(x, y)` placement, price |
| `bno055` (Adafruit #2472 Rev C blue) | `26.67 x 20.32` | South upright row (`y 19.05`, `x` from `6.985` at `2.54 mm`): `VIN`, `3VO` (`3vo`), `GND`, `SDA`, `SCL`, `RST`. North upright row (`y 1.27`, `x` from `9.525` at `2.54 mm`): `PS0`, `PS1`, `INT`, `ADR` | PCB `26.67 x 20.32 mm`, `4 x Ø2.5 mm` plated holes at `(2.54, 2.54)`, `(24.13, 2.54)`, `(2.54, 17.78)`, `(24.13, 17.78)`, both headers, BNO055 `(13.335, 10.16)`, 32.768 kHz crystal `(6.096, 8.509)`, MIC5225-3.3 `(7.493, 14.986)`, 2x BSS138 `(20.955, 6.604)` & `(20.701, 15.113)` (Adafruit `.brd` + `dim_print.png`); BSS138 shifted `SDA`/`SCL` & 1N4148 `RST` (`vMax: 5.5`) vs 3.3 V `PS0`/`PS1`/`INT`/`ADR` (`vMax: 3.6`, `revc_sch.png`); mass `3.0 g`, idle `0.4 mA` / normal `12.3 mA` (Bosch datasheet) | exact resistor/capacitor pad coordinates where simplified to 0603/0805 groupings, price |
| `mpu9250` (GY-9250 10-pin blue) | `26.0 x 16.0` | South upright row (`y 14.6`, `x` from `1.57` at `2.54 mm`): `VCC`, `GND`, `SCL`, `SDA`, `EDA`, `ECL`, `AD0`, `INT`, `NCS`, `FSYNC` (west to east) | PCB `26 x 16 mm`, 10-pin order and 3.3 V LDO with no I2C level shifters so signal pins rate `vMax: 3.6` (ProtoSupplies photos & schematic); MPU-9250 QFN-24 `3.0 x 3.0 x 1.0 mm`, idle `0.008 mA` / active 9-axis `3.7 mA` (InvenSense datasheet) | exact mounting hole `(x, y)` centres and diameter (`~Ø3.0 mm` at north corners inferred from photos), exact IC / tantalum `106A` / LDO `(x, y)` coordinates, header row `y` margin, mass, price |
| `qmc5883l` (GY-271 2-hole blue) | `13.5 x 18.0` (2-hole variant; compact no-hole variant is `14.8 x 13.5`) | South upright row (`y 16.6`, `x` from `1.67` at `2.54 mm`): `VCC`, `GND`, `SCL`, `SDA`, `DRDY` (west to east) | QMC5883L LGA-16 `3.0 x 3.0 x 0.92 mm`, `0x0D` I2C address, idle `0.003 mA` / peak `2.6 mA` (QST datasheet); 5-pin order, `662K` 3.3 V LDO on `VCC` (`vMax: 5.5`) and `472` pull-ups with no I2C level shifters (`vMax: 3.6` on `SCL`/`SDA`/`DRDY`) (Components101 & MicrocontrollersLab photos) | exact `13.5 x 18.0 mm` 2-hole PCB dimensions (inferred from photo aspect ratio and 18 mm distributor spec), exact hole `(x, y)` centres and diameter, exact IC/LDO/passive coordinates, mass, price |

**Simplified in Batch 1:**
- Upright male headers are drawn pointing up on `vl53l1x`, `bno055`, `mpu9250` and `qmc5883l` so DuPont sockets attach from above (real breakouts typically ship with unsoldered straight headers). `fc51_ir_obstacle` keeps its right-angle south header pointing sideways (`dir: [0, 0, 1]`).
- Trace artwork, copper pours and underside passives are simplified representations guided by photos rather than verbatim GERBER imports. All models carry plain silkscreen text only with no maker logos.

**Batch 2 sources:**
- `ds18b20`: Analog Devices / Maxim `DS18B20` datasheet (active conversion current up to `1.5 mA`, standby `750 nA`, `3.0–5.5 V` supply); ProtoSupplies *DS18B20 Waterproof Temperature Probe* photos (`proto_0.jpg`, `proto_1.jpg`, `proto_2.jpg`) for `6 x 50 mm` stainless-steel sleeve, heat-shrink neck, PVC cable and `Red = VCC`, `Yellow = DQ`, `Black = GND` tinned wire leads.
- `bmp280`: Bosch Sensortec `BMP280` datasheet (`BST-BMP280-DS001`) for LGA-8 metal-lid package (`2.0 x 2.5 x 0.95 mm`), supply range (`1.71–3.6 V`) and current draw (`0.1 uA` sleep / up to `1.12 mA` peak); ProtoSupplies `GY-BME/P 280` 6-pin purple board photos (`proto_0.jpg`, `proto_2.jpg`, `proto_3.jpg`) and Components101/HandsOnTec `GY-BMP280` dimensions (`11.5 x 15 mm`, `2.54 mm` pitch, `3.3 V` only — no onboard regulator or level shifter).
- `ldr_photoresistor`: Generic `LM393 + GL5528` 4-pin module specifications (`32 x 14 mm` PCB, `Ø3 mm` mounting hole, `5 mm` GL5528 photoresistor, `3.3–5 V` input, `~15 mA` max drive); Makershop `LM393 Lichtsensor Analog + Digital` and digital 3-pin photos (`ms_lm393_1.jpg`, `ms_lm393_2.jpg`, `ms_3.jpg`) for blue PCB mask, `AO / DO / GND / VCC` pin order, blue `3362` trimpot on the `VCC` side, `LM393` SOIC-8 on the `AO`/`DO` side, and `PWR-LED` / `DO-LED`.
- `bh1750`: HandsOn Technology `GY-302 BH1750 Ambient Light Sensor Module` spec & schematic (`BH1750_Light_Sensor.pdf`, SKU `SSR1054`, `13.5 x 18.5 mm` mechanical diagram, `ADDR / SDA / SCL / GND / VCC` pinout and Page 4 wiring view); ROHM `BH1750FVI` specs (`2.4–3.6 V` IC, `0.5 uA` power-down, `120 uA` typ / `190 uA` peak); Robu `GY-302` product photos (`robu_gy302_1.jpg`, `robu_gy302_2.jpg`) for component placement (`WSOF6` optical IC, `662K` 3.3 V LDO, `472` I2C pull-ups without MOSFET shifters, `102` resistors and two gold corner holes).
- `sharp_gp2y0a21`: Sharp `GP2Y0A21YK0F` official datasheet (`E4-A00201EN`, `GP2Y0A21YK_real.pdf`) for case dimensions (`29.5 x 13.0 x 13.5 mm`, `37.0 mm` hole pitch, `Ø3.2 mm` mounting holes, `20.0 mm` lens pitch, `18.9 mm` overall depth with rear connector tab, `3.6 g` mass, `4.5–5.5 V` supply, `30 mA` typ / `40 mA` peak, JST `1=VO, 2=GND, 3=VCC`); Pololu #136 photos (`pololu_front.jpg`, `pololu_cable.jpg`) for housing geometry, two dark domed optical lenses and rear 3-pin JST-PH white socket on phenolic tab.

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `ds18b20` (Waterproof probe on cable) | Stainless tube `Ø6.0 x 50.0`; compact bench PVC cable ~`40 mm` loop | Three tinned `lead` wire ends extending south: `VCC` (red), `DQ` (yellow), `GND` (black) | Probe tube `Ø6 x 50 mm`, `3.0–5.5 V` rating, idle `0.001 mA` / peak `1.5 mA` (Maxim/Analog datasheet, ProtoSupplies); `Red = VCC`, `Yellow = DQ`, `Black = GND` (ProtoSupplies `proto_2.jpg`) | bench-routed compact cable path (~`40 mm` vs real `1 m` cable), mass, price |
| `bmp280` (`GY-BMP280-3.3`, 6-pin purple) | `11.5 x 15.0` | West upright male header (`x 1.27`, `y` from `1.15` at `2.54 mm` pitch): `VCC`, `GND`, `SCL`, `SDA`, `CSB`, `SDO` (north to south) | PCB `11.5 x 15 mm`, `2.54 mm` pitch, 6-pin order, strictly `1.71–3.6 V` (all pins `vMax: 3.6`, no regulator) (Components101, ProtoSupplies `proto_2.jpg`/`proto_3.jpg`); Bosch LGA-8 `2.0 x 2.5 x 0.95 mm`, idle `0.001 mA` / peak `1.12 mA` (`BST-BMP280-DS001`) | exact hole `(x, y)` centres and diameter (~`Ø3.0 mm`), exact `103` resistor / MLCC `(x, y)` coords, mass, price |
| `ldr_photoresistor` (GL5528 + LM393, 4-pin blue) | PCB `14.0 x 32.0`; 5 mm LDR protrudes north ~10 mm | South right-angle male header pointing south (`2.54 mm` pitch, `dir: [0, 0, 1]`): `AO`, `DO`, `GND`, `VCC` (west to east) | PCB `32 x 14 mm`, Ø3 mm hole, `3.3–5 V` rating, `5 mm` GL5528 sensor, `AO/DO/GND/VCC` order, blue `3362` trimpot on `VCC` side, `LM393` SOIC-8 on `AO`/`DO` side, `PWR-LED` and `DO-LED` (Makershop photos, HandsOnTec/distributor specs) | exact hole/IC/trimpot/LDR `(x, y)` coordinates, LDR overhang (~`10 mm`), idle/peak current (~`5 / 15 mA`), mass, price |
| `bh1750` (`GY-302` blue) | `13.5 x 18.5` | South upright male header (`y 17.2`, `x` from `1.67` at `2.54 mm` pitch): `ADDR`, `SDA`, `SCL`, `GND`, `VCC` (west to east) | PCB `13.5 x 18.5 mm`, 5-pin order (`ADDR..VCC` matched across HandsOnTec underside + Page 4 diagram and Robu `robu_gy302_2.jpg` traces), `662K` 3.3 V LDO on `VCC` (`vMax: 5.5`), `472` pull-ups to 3.3 V with no level shifters (`vMax: 3.6` on `SCL`/`SDA`/`ADDR`), idle `0.001 mA` / peak `0.19 mA` (ROHM datasheet, HandsOnTec `SSR1054`) | exact mounting hole `(x, y)` centres and diameter, `BH1750FVI` WSOF6 (`3.0 x 1.6 x 0.7 mm`) exact `(x, y)` pad placement, mass, price |
| `sharp_gp2y0a21` (Sharp `GP2Y0A21YK0F`) | Housing `29.5 x 13.0 x 13.5`, ears `44.5 mm` outer width (`37.0 mm` hole pitch), depth `18.9 mm` w/ rear connector | Rear 3-pin JST-PH (`S3B-PH`, `2.0 mm` pitch) carrying a short bench pigtail to 3 `lead` wire ends pointing south: `VO` (yellow), `GND` (black), `VCC` (red) | Full housing & tab geometry, `Ø3.2 mm` mounting holes, `20.0 mm` dual lens centres, `1=VO, 2=GND, 3=VCC` connector pinout, mass `3.6 g`, `4.5–5.5 V` rating (`vMax: 5.5`), typ `30 mA` / peak `40 mA` (Sharp datasheet `E4-A00201EN`, Pololu #136 photos) | short bench JST cable pigtail length (~`20 mm` instead of bare socket or full 200 mm harness), price |

**Simplified in Batch 2:**
- `ds18b20` draws its `1 m` waterproof cable as a compact coiled/routed `~40 mm` lead bundle so it sits cleanly inside a bench cell and lands three tinned `lead` contacts within its `sizeCm` footprint.
- `sharp_gp2y0a21` includes the rear phenolic tab + white 3-pin `2.0 mm` JST-PH socket plus a short 3-wire pigtail ending in three `lead` wire ends (`VO`, `GND`, `VCC`) so jumpers attach directly without an unsupported JST contact type.
- `bmp280` and `bh1750` draw upright male headers instead of ship-loose headers; `ldr_photoresistor` uses a horizontal south right-angle 4-pin header (`dir: [0, 0, 1]`).

**Batch 3 sources:**
- `mq2_gas`: HandsOn Technology *MQ2 Gas Sensor Module Data Specs* (`SKU MDU-1027`, `handsontec_mq2.pdf`) for board dimensions (`32 x 20 mm`), mounting hole pitch (`27 x 15 mm`), `5 VDC` supply, `~150 mA` working current, `8.5 g` mass, and right-angle 4-pin order (`VCC`, `GND`, `DO`, `AO`); Hanwei `MQ-2` specs for sensor head diameter (`Ø19–20 mm` base flange, `Ø16.8 mm` mesh cap, `~31 Ω` heater at `5 V` ≈ `160 mA`); Makershop `MQ-2` photos (`ms_0.jpg`, `ms_2.jpg`) for steel mesh dome geometry, base ring (`MQ-2` stamped) and underside trimpot / LM393 placement.
- `soil_moisture_cap`: ProtoSupplies *Capacitive Soil Moisture Sensor Module* photos (`proto_0.jpg`, `proto_2.jpg`, `proto_3.jpg`, `proto_4.jpg`, showing identical `HW-390` PCB layout marked `v2.0` vs our `v1.2` silk label) for component layout (`TL555I`/`NE555` SOIC-8, `662K` 3.3 V LDO, glass MELF diode `T4`, MLCCs `C1–C6`, resistors `R1–R4`, white 3-pin JST-PH connector with `GND`, `VCC`, `AOUT`); distributor/DFRobot `v1.2` specs for board size (`98 x 23 mm`), `3.3–5.5 V` supply and `~5 mA` operating current.
- `rain_water_level`: HandsOn Technology *Rain Drop Sensor Module User Guide* (`SKU SSR1031`, `handsontec_rain.pdf`) and Makershop `Regensensor` photos (`ms_0.jpg`, `ms_2.jpg`, `ms_3.jpg`) for the dual-board kit: `FC-37` / `MH-RD` matte-black double-sided PCB rain pad (`40 x 54 mm`, `4 x M3` corner holes, zig-zag HASL/nickel comb traces, 2-pin right-angle header) paired with the `YL-38` blue LM393 comparator board (`31 x 14.2 mm`, `3.3–5 V` rating, `4-pin` MCU header `AO / DO / GND / VCC`, `2-pin` pad header, blue trimpot, `LM393` SOIC-8 and dual LEDs).
- `hx711_loadcell`: Avia Semiconductor `HX711` specs & HandsOn Technology `HX711 Weighing Sensors ADC Module` guide (`SKU SSR-1002`, `handsontec_hx711.pdf`) + Makershop green HX711 photos (`ms_bar_hx711_0.jpg`, `ms_bar_hx711_2.jpg`, `ms_bar_hx711_3.jpg`) for `35 x 20 mm` green PCB, `2.6–5.5 V` input, `< 1.5 mA` active / `< 1 µA` power-down, north `4-pin` digital row (`GND`, `DT`, `SCK`, `VCC`), south `6-pin` bridge holes (`E+`, `E-`, `A-`, `A+`, `B-`, `B+`), `SOIC-16` IC and `Q2` transistor; HTC Sensor `TAL220` Parallel Beam Load Cell datasheet (`TAL220_loadcell.pdf`) for the `80.0 x 12.7 x 12.7 mm` aluminium bar (`2 x M4` at `5 / 20 mm`, `2 x M5` at `60 / 75 mm` from opposite end), center double-bore aperture, white strain-gauge potting coat and 4-wire Wheatstone color mapping (`Red = E+`, `Black = E-`, `Green = A+`, `White = A-`).
- `ina219`: Texas Instruments `INA219` datasheet summary (`1 mA` max supply current, `3.0–5.5 V` supply, `0–26 V` bus voltage, SOT-23-8 package); ProtoSupplies `INA219 DC Current Measurement Module` photos (`proto_0.jpg`, `proto_2.jpg`, `proto_3.jpg`) for blue `GY-219` PCB layout, 6-pin south header (`VCC`, `GND`, `SCL`, `SDA`, `VIN-`, `VIN+`), 2-pin north green `3.5 mm` screw terminal (`VBUS_IN`, `VBUS_OUT` = `VIN-`, `VIN+` up to `26 V`), `R100` (`0.1 Ω` 2512) shunt resistor, 4 corner holes and `A0`/`A1` address pads; distributor `GY-219` size listings (`25.5 x 22.3 mm`).

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `mq2_gas` (`FC-22` + MQ-2 can) | PCB `32.0 x 20.0`, steel mesh head `Ø20.0` base / `Ø16.8` cap (~`22` tall overall) | East right-angle male header pointing east (`2.54 mm` pitch, `dir: [1, 0, 0]`): `VCC`, `GND`, `DO`, `AO` (north to south) | PCB `32 x 20 mm`, holes pitch `27 x 15 mm`, `4-pin` right-angle order `VCC / GND / DO / AO`, `5 VDC` input, `~150 mA` heater current, mass `8.5 g` (HandsOnTec `MDU-1027`), steel mesh cap geometry and `LM393` + trimpot placement (Makershop `ms_0`/`ms_2`) | exact height of heater dome skirt vs mesh cap (~`17–19 mm`), exact underside `LM393`/resistor/LED `(x, y)` coordinates, price |
| `soil_moisture_cap` (Capacitive v1.2, matte black) | PCB `98.0 x 23.0` with tapered spear tip and top 3-pin JST-PH pigtail | North 3-pin `2.0 mm` JST-PH (`GND`, `VCC`, `AOUT`) fitted with a short bench 3-wire cable ending in 3 `lead` wire ends pointing north (`dir: [0, 0, -1]`): `GND` (black), `VCC` (red), `AOUT` (yellow) | PCB `98 x 23 mm`, `3.3–5.5 V` input, `~5 mA` operating current, `3-pin` JST-PH order `GND / VCC / AOUT`, `TL555I`/`662K`/`1N4148` component placement (`proto_0`/`proto_4`) | silk version label `v1.2` (photo shows `v2.0` on identical `HW-390` PCB), exact passive `(x, y)` coordinates, short bench JST cable tail length (~`18 mm`), mass, price |
| `rain_water_level` (`FC-37` pad + `YL-38` LM393 board kit) | Pad `40.0 x 54.0`; comparator PCB `14.2 x 31.0` side-by-side (`~66 x 54` bench footprint) | Comparator north right-angle header pointing north (`2.54 mm` pitch, `dir: [0, 0, -1]`): `AO`, `DO`, `GND`, `VCC` (west to east); pad and comparator 2-pin probe headers joined by 2 kit wires | Pad `40 x 54 mm` w/ `4 x M3` corner holes and zig-zag comb fingers, comparator `14.2 x 31 mm`, `3.3–5 V` rating, `AO/DO/GND/VCC` order, blue trimpot, `LM393` SOIC-8 and dual LEDs (HandsOnTec `SSR1031`, Makershop `ms_0`) | bench spacing between pad and comparator (~`10 mm`) and internal jumper routing, exact hole/part `(x, y)` coords, idle/peak current (~`5 / 15 mA`), mass, price |
| `hx711_loadcell` (Green HX711 PCB + TAL220 aluminium bar) | HX711 `35.0 x 20.0`; aluminium bar `80.0 x 12.7 x 12.7` side-by-side | HX711 north upright header (`2.54 mm` pitch): `GND`, `DT`, `SCK`, `VCC` (west to east). Load cell's 4 wires (`Red`, `Black`, `White`, `Green`) route to HX711 `E+`, `E-`, `A-`, `A+` pads | HX711 `35 x 20 mm`, `2.6–5.5 V` rating, `< 1.5 mA` active / `0.001 mA` standby, `GND / DT / SCK / VCC` header order and `E+..B+` bridge pads (HandsOnTec `SSR-1002`, Makershop `ms_3`); TAL220 bar `80 x 12.7 x 12.7 mm`, `M4`/`M5` hole pitches, wire colors (TAL220 drawing) | bench placement offset between bar and HX711 PCB, exact SMD `(x, y)` placements on HX711, mass, price |
| `ina219` (`GY-219` blue) | PCB `25.5 x 22.3` | South upright header (`2.54 mm` pitch): `VCC`, `GND`, `SCL`, `SDA`, `VIN-`, `VIN+` (west to east). North green `3.5 mm` 2-pin screw terminal (`contact: 'lead'`, `dir: [0, 0, -1]`, `maxVoltage: 26`): `BUS_IN` (`VIN+`), `BUS_OUT` (`VIN-`), internally bridged to header `VIN+` / `VIN-` | Blue `GY-219` size `25.5 x 22.3 mm`, `3.0–5.5 V` supply, `0–26 V` bus rating, `1 mA` max IC current (TI INA219 datasheet), `Vcc/Gnd/Scl/Sda/Vin-/Vin+` pin order, north green 2-pin screw terminal, `R100` shunt resistor, `SOT-23-8` IC and `A0`/`A1` pads (ProtoSupplies `proto_0`/`proto_2`) | exact hole `(x, y)` centres (`~Ø3 mm` corners), `3.5 mm` screw terminal exact pad coords, passive `(x, y)` coords, mass, price |

**Simplified in Batch 3:**
- `soil_moisture_cap` models its 3-pin JST-PH interface with a short 3-wire bench cable terminating in three `lead` wire ends (`GND`, `VCC`, `AOUT`) inside `sizeCm`.
- `rain_water_level` places the `40 x 54 mm` rain plate and `14.2 x 31 mm` LM393 comparator board side by side on the bench with two pre-routed jumper wires joining their 2-pin headers, exposing only the 4-pin comparator interface (`AO`, `DO`, `GND`, `VCC`).
- `hx711_loadcell` places the aluminium `TAL220` flexure bar beside the green HX711 PCB with its Red/Black/White/Green 4-wire cable routed directly into `E+`, `E-`, `A-`, `A+`, exposing the 4-pin digital MCU interface (`GND`, `DT`, `SCK`, `VCC`).
- `ina219` uses `lead` screw-terminal contacts (`BUS_IN`, `BUS_OUT`, `maxVoltage: 26`) internally connected to the `VIN+` / `VIN-` header pins.

**Batch 4 sources:**
- `acs712`: HandsOn Technology *ACS712 Hall Current Sensor Module User Guide* (`SKU MDU-1055`, `handsontec_acs712.pdf`) for mechanical size (`30 x 13 mm`), `5 VDC` input, `185 mV/A` sensitivity (`5 A` variant), `SOIC-8` IC and `3-pin` / `2-pin` layout; Allegro `ACS712` datasheet (`allegro_acs712.pdf`) for supply current (`10 mA` typ / `13 mA` max) and `2.1 kV` isolation; Makershop `ACS712` photo (`ms_0.jpg`) for component placement, `5.08 mm` screw terminal (`IP+`, `IP-`) and upright 3-pin header (`GND`, `OUT`, `VCC`).
- `hall_a3144`: ProtoSupplies *Digital Hall Effect Sensor Module* photos (`proto_digital-hall_0.jpg`, `proto_digital-hall_2.jpg`) and Joy-IT *KY-003* product render (`joyit_ky003.png`) for the `KY-003` black matte `18.5 x 15.0 mm` module (`3144` TO-92S package on 3 formed leads, `R1 681`, indicator LED, 2 mounting holes and right-angle 3-pin header `GND / VCC / OUT`); Allegro `A3144` datasheet specs for supply current (`4–9 mA`).
- `ky038_sound`: Joy-IT *KY-038* render (`joyit_ky038.png`) and MicrocontrollersLab *KY-038* top photo (`mcl_1.png`) & wiring diagram (`mcl_2.jpg`) for the U-notched `34.0 x 16.0 mm` PCB, cylindrical electret condenser mic (`Ø9.7 x 6.7 mm` with black acoustic felt face), blue multi-turn `3296W` trimpot, `LM393` SOIC-8, dual LEDs, center `Ø3 mm` hole and right-angle 4-pin header (`AO`, `GND`, `VCC`, `DO`); datasheet summaries for `3.3–5 V` rating (`vMax: 5.5`) and `4–5 mA` supply current.
- `vs1838b_ir_rx`: Joy-IT *KY-022* render (`joyit_ky022.png`), ProtoSupplies *IR Receiver Module* photos (`proto_ir-receiver-_0.jpg`, `proto_ir-receiver-_2.jpg`) and Makershop `VS1838B` photos (`ms_0.jpg`, `ms_2.jpg`) for the black `18.5 x 15.0 mm` two-hole PCB, silver metal X-cage `1838` IR dome housing, `R1 102` resistor, green SMD LED, and right-angle 3-pin header (`GND`, `VCC`, `OUT`); `VS1838B` datasheet specs for `2.7–5.5 V` rating (`vMax: 5.5`) and `0.4–1.5 mA` current.
- `battery_1s_18650`: SparkFun *Battery Holder - 1x18650 (wire leads)* (`PRT-12899`, photos `12899-01.jpg`, `12899-02.jpg`) for holder body dimensions (`74.5 x 21.5 x 17.7 mm`), mid-span retaining ears, conical spring negative contact, riveted flat positive tab and wire lead exit; standard `18650` cell specs (`Ø18.0 x 65.0 mm`, `3.7 V` nominal, `4.2 V` max charged).

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `acs712` (`ACS712ELCTR-05B-T`, 5 A blue) | PCB `30.0 x 13.0` | East upright male header (`2.54 mm` pitch): `GND`, `OUT`, `VCC` (north to south); West `5.08 mm` 2-pin green screw terminal (`contact: 'lead'`, `dir: [-1, 0, 0]`): `IP+`, `IP-` | PCB `30 x 13 mm`, `5.0 V` supply (`vMax: 5.5`), `10–13 mA` current, `GND / OUT / VCC` header order and `IP+ / IP-` 2-pin screw terminal (HandsOnTec `MDU-1055`, Allegro `ACS712`, Makershop `ms_0.jpg`) | exact screw terminal `(x, y)` pad spacing, exact SMD LED / cap / mounting hole `(x, y)` coordinates, continuous current cap modeled as `maxVoltage: 30` passive terminal rating, mass (`~3 g`), price |
| `hall_a3144` (`KY-003` black 3-pin) | PCB `18.5 x 15.0`; A3144 extends east ~`8 mm` | West right-angle header pointing west (`2.54 mm` pitch, `dir: [-1, 0, 0]`): `GND` (`-`), `VCC` (`+`), `OUT` (`S`) (north to south) | PCB `18.5 x 15 mm`, `3144` TO-92S package on 3 formed leads, `R1 681` + SMD LED, `GND / VCC / OUT` pin order, idle/peak current `4 / 9 mA` (ProtoSupplies `KY-003`, Joy-IT `joyit_ky003.png`, Allegro `A3144`) | exact hole `(x, y)` centres, exact TO-92 lead bend protrusion (`~8 mm`), `VCC` rated `5.5 V` max on module LED/resistor (bare A3144 rates higher), mass, price |
| `ky038_sound` (`KY-038` 4-pin black) | PCB `34.0 x 16.0` | East right-angle header pointing east (`2.54 mm` pitch, `dir: [1, 0, 0]`): `AO`, `GND`, `VCC`, `DO` (north to south) | PCB `34 x 16 mm`, U-notched electret mic fork, `3296W` blue multi-turn trimpot, `LM393` SOIC-8, dual LEDs, center hole, `AO / G / + / DO` pin order, `3.3–5 V` (`vMax: 5.5`), `4–5 mA` (Joy-IT `joyit_ky038.png`, MicrocontrollersLab `mcl_1.png`) | exact mic diameter/depth (`Ø9.7 x 6.7 mm` capsule), exact trimpot/LM393/hole `(x, y)` coords, mass, price |
| `vs1838b_ir_rx` (`KY-022` `VS1838B` black 3-pin) | PCB `18.5 x 15.0` | East right-angle header pointing east (`2.54 mm` pitch, `dir: [1, 0, 0]`): `GND`, `VCC`, `OUT` (north to south) | Metal X-cage `1838` dome package, `R1 102`, green LED, `- / + / S` pin order, `2.7–5.5 V` (`vMax: 5.5`), idle `0.4 mA` / peak `1.5 mA` (Joy-IT `joyit_ky022.png`, ProtoSupplies, Makershop, VS1838B datasheet) | PCB `18.5 x 15.0 mm` (variants range `18.5 x 15` to `21 x 9 mm`), exact hole/passives `(x, y)` coords, mass, price |
| `battery_1s_18650` (1S holder + unbranded cell) | Holder `74.5 x 21.5 x 17.7`; cell `Ø18.0 x 65.0` | Two tinned `lead` wire ends exiting south: `BAT_POS` (red, `3.7 V`), `GND` (black) | Holder `74.5 x 21.5 x 17.7 mm`, cradle geometry, spring `-` and flat `+` contacts (SparkFun `PRT-12899` photos & specs); standard `Ø18 x 65 mm` cell, `3.7 V` nominal | plain unbranded matte teal wrap on cell (no brand artwork), shortened compact bench leads (~`18 mm` south exit instead of `152 mm` opposite-end leads), mass (`~55 g`), price |

**Simplified in Batch 4:**
- `acs712` models the `5 A` variant on the blue `30 x 13 mm` PCB with upright `3-pin` signal header and `5.08 mm` `2-pin` screw terminal (`contact: 'lead'`).
- `hall_a3144` uses the compact `KY-003` 3-pin layout (`GND`, `VCC`, `OUT`), `ky038_sound` uses the U-notched black PCB (`AO`, `GND`, `VCC`, `DO`) matching `joyit_ky038.png`, and `vs1838b_ir_rx` uses the `18.5 x 15.0 mm` `KY-022` PCB with plain silkscreen text and silver X-cage `1838` dome.
- `battery_1s_18650` renders the unbranded `18650` cell seated inside the black ABS cradle with short south-exiting red and black tinned wire leads.

**Batch 5 sources:**
- `battery_9v_snap`: IEC 6LR61 / ANSI 1604 mechanical envelope specs (`48.5 x 26.5 x 17.5 mm` max incl. top snap terminals, `9.0 V` nominal); Adafruit `#80` photos (`ada_80_0.jpg`, `ada_80_1.jpg`) & ProtoSupplies `proto_0.jpg` for the molded vinyl 9 V snap cap, female circular/hex contacts and red/black wire leads.
- `lm7805`: Texas Instruments `LM340/LM7805` datasheet (`ti_lm7805.pdf`) for TO-220 mechanical package (`10.16 x 9.14 mm` body + tab up to `15.2 mm` height, `2.54 mm` pin pitch, `IN / GND / OUT` pinout, `7–35 V` input, `5.0 V` fixed output, `~5–8 mA` quiescent); Adafruit `#2164` photos (`ada_2164_0.jpg`, `ada_2164_1.jpg`) for silver heatsink tab, hole, molded epoxy body and three leads.
- `mp1584_buck`: ProtoSupplies *MP1584 Mini Adjustable DC-DC Step-Down Module* photos (`proto_0.jpg`, `proto_2.jpg`) for green `22.5 x 17.2 mm` PCB, paired edge corner solder pads (`IN+`, `IN-`, `OUT+`, `OUT-`), `MP1584EN` SOIC-8, `4R7` shielded inductor, `SS34` SMA Schottky diode, mini rotary SMD trimpot and MLCC/0603 passives; MPS `MP1584` specs for `4.5–28 V` input (`vMax: 28`), `~0.15 mA` idle quiescent current and up to `3 A` peak output (shown set to `5.0 V`).
- `dc_barrel_jack`: Adafruit `#368` *2.1 mm DC Barrel Jack to Terminal Block* photos (`ada_368_0.jpg`, `ada_368_1.jpg`) & distributor dimensions (`~37.0 x 14.0 x 12.5 mm`, `5.0 mm` pitch green 2-pin terminal with `-` / `+` molded markings, center-positive cylindrical metal sleeve `Ø5.5 mm` outer / `Ø2.1 mm` inner); shared kit `barrelJack` dimensions (`thruhole.ts`) inspected for compatibility.
- `rcwl0516_radar`: HandsOn Technology *RCWL-0516 Microwave Radar Motion Detector* guide (`SKU SSR1018`, `handsontec_rcwl0516.pdf`, Page 2 CAD drawing + Page 5 schematic) and Makershop `RCWL-0516` photos (`ms_rcwl_0.jpg`, `ms_rcwl_2.jpg`) for exact `35.9 x 17.3 mm` green PCB, corner antenna loop / meander traces, `RCWL-9196` 16-pin IC, `BFR520`/`S` SOT-23 RF transistor, optional `CDS` / `R-GN` / `C-TM` pads, `5-pin` `2.54 mm` header (`3V3`, `GND`, `OUT`, `VIN`, `CDS`), `4–28 V` input (`vMax: 28`) and `2.8–3.0 mA` current.

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `battery_9v_snap` (PP3 9 V cell + snap clip) | Body `48.5 x 26.5 x 17.5` (incl. clip height ~`52`) | Two tinned `lead` wire ends exiting south from snap cap: `BAT_POS` (red, `9.0 V`), `GND` (black) | IEC `48.5 x 26.5 x 17.5 mm` PP3 cell envelope, `9.0 V` nominal, black molded snap cap geometry and red/black wires (IEC 6LR61, Adafruit `#80`) | unbranded matte cell jacket styling (no brand artwork), exact shortened bench wire lead length (~`20 mm`), mass (`~45 g`), price |
| `lm7805` (TO-220 loose regulator w/ feet) | TO-220 body `10.16 x 4.5 x 15.2` (bent leads as feet) | Three formed `lead` feet facing south (`2.54 mm` pitch): `IN` (`power_in`, `vMax: 35`), `GND` (`gnd`), `OUT` (`power_out`, `vNom: 5.0`, `vMax: 5.5`) (west to east, marked face south) | TO-220 mechanical package, `1=IN, 2=GND, 3=OUT` pinout, `35 V` max input, `5.0 V` output (TI `LM340/LM7805` datasheet, Adafruit `#2164`) | `~5–8 mA` quiescent idle current summary, leg bend geometry copied from `mosfet_irlz44n`, mass (`~2 g`), price |
| `mp1584_buck` (Green MP1584EN mini buck, set to 5.0 V) | PCB `22.5 x 17.2` | Four corner solder pad pairs (`contact: 'lead'`): West corners `OUT+` (`power_out`, `vNom: 5.0`, `vMax: 5.5`), `OUT-` (`gnd`); East corners `IN+` (`power_in`, `vMax: 28`), `IN-` (`gnd`) | Board `~22 x 17 mm`, `4.5–28 V` input, `0.8–20 V` adjustable output (shown set to `5.0 V`), `IN+`/`IN-`/`OUT+`/`OUT-` corner pads, `MP1584EN` SOIC-8, `4R7` inductor, `SS34` diode and rotary trimpot (ProtoSupplies `proto_0`/`proto_2`, MPS specs) | exact pad `(x, y)` center spacings, exact SMD resistor/MLCC coordinates, `~0.15 mA` idle quiescent current, mass (`~2.5 g`), price |
| `dc_barrel_jack` (5.5 x 2.1 mm DC jack to screw terminal) | Body `~37.0 x 14.0 x 12.5` (cylindrical barrel + green 2-pin terminal) | East 2-pin green screw terminal (`contact: 'lead'`, `dir: [1, 0, 0]`): `POS` (`+`, `vMax: 30`), `NEG` (`-`, `gnd`) | Molded grip body, chrome `5.5 x 2.1 mm` coaxial barrel sleeve on west end, green 2-pin `5.0 mm` terminal block on east end, center-positive `+` / `-` molded markings (Adafruit `#368` photos, distributor dims) | exact overall molded body length/height (`37 x 14 x 12.5 mm`), max passive terminal voltage (`30 V`), mass (`~7 g`), price |
| `rcwl0516_radar` (RCWL-0516 green Doppler radar) | PCB `35.9 x 17.3` | West upright male header (`2.54 mm` pitch): `3V3` (`power_out`, `vNom: 3.3`, `vMax: 3.6`), `GND` (`gnd`), `OUT` (`gpio`, `vMax: 3.6`), `VIN` (`power_in`, `vMax: 28`), `CDS` (`gpio`, `vMax: 3.6`) (north to south) | PCB `35.9 x 17.3 mm`, `2.54 mm` header coordinates, `3V3 / GND / OUT / VIN / CDS` pin order, `4–28 V` supply, `2.8–3.0 mA` current, `RCWL-9196` SOIC-16 and antenna copper traces (HandsOnTec `SSR1018`, Makershop photos) | exact SMD passive `(x, y)` coordinates, vertical orientation of upright header instead of unpopulated pins, mass (`~2 g`), price |

**Simplified in Batch 5:**
- `battery_9v_snap` draws an unbranded matte 9 V cell shell with the vinyl snap cap snapped onto its top terminals and shortened south-facing red/black tinned `lead` wires.
- `lm7805` reuses the loose TO-220 bent-foot stance (`mosfet_irlz44n`) so the pins meet bench height and take wires directly.
- `mp1584_buck` uses one `lead` pad contact per corner net (joining each dual-hole corner visually with tin solder pads) and documents its trimpot setting at `5.0 V`.
- `rcwl0516_radar` draws upright `2.54 mm` pins on its west header holes so DuPont sockets land vertically, and approximates the spiral/loop microwave antenna artwork cleanly via `BoardPainter`.

**Batch 6 sources:**
- `am312_pir`: PinoutHub *AM312 PIR Motion Sensor* product & pinout photos (`pinouthub.com/wp-content/uploads/2026/06/AM312-sensor.jpg`, `am312-pinout.jpg`) and `web_0_0.jpg` for the green mini PCB (`10.0 x 14.0 mm` in our model; vendor datasheets list `10 x 8 mm` sensor core / `~12 x 18 x 14 mm` overall with lens & header), white Fresnel dome (`Ø10 mm` dome on `Ø12 mm` cylindrical shroud/brim, `~12 mm` above PCB), `7533` SOT-23 3.3 V LDO + MLCC cap, and 3-pin right-angle header (`+ / VCC`, `OUT`, `- / GND`); AM312 module specs for `2.7–12 V` input (`vMax: 12`), `3.3 V` output (`vMax: 3.6`), and `~0.1 mA` draw.
- `jsn_sr04t`: ProtoSupplies *JSN-SR04T V3.0* photos (`proto_0..4.jpg`) and module mechanical specs (`41.0 x 28.5 mm` blue driver PCB, 4x corner mounting holes, `Ø23.0 mm` sealed waterproof ultrasonic bumper probe on coaxial cable, `5V / TRIG / ECHO / GND` 4-pin header, `LM324` + `STM8S003` + `8.000 MHz` crystal + tunable IF transformer + 2x radial electrolytics, `3.0–5.5 V` supply, `~6 mA` idle / `~30 mA` peak).
- `tfluna_lidar`: Benewake `TF-Luna` datasheet (`SJ-PM-TF-Luna A03`, pp. 2–3) for housing width (`35.0 mm` across `R2.25` ears at `30.5 mm` hole pitch, `26.5 x 21.25 x 13.5 mm` optical body), dual `Ø10.5 mm` lenses at `10.5 mm` center spacing, `< 5 g` mass, `6-pin` `1.25 mm` interface (`1=+5V`, `2=RXD_SDA`, `3=TXD_SCL`, `4=GND`, `5=CONFIG`, `6=OUT_IO`), `3.7–5.2 V` input (`vMax: 5.5`), `3.3 V` logic (`vMax: 3.6`), and `70 mA` avg / `150 mA` peak; DFRobot `TF-Luna` product photo (`dfrobot_tfluna.jpg`) for chassis & cable visual.
- `adxl345`: HandsOn Technology *GY-291 ADXL345 User Guide* (`handsontec_adxl345.pdf`, p. 2) and MicrocontrollersLab `GY-291` photo (`teyleten-gy-291-adxl345-accelerometer-module.jpg`) for `16.0 x 20.0 mm` blue PCB (2x east mounting holes, `ADXL345` LGA-14, `5333` SOT-23 LDO, yellow `106A` tantalum, 3x `472` direct pull-ups with no FET level shifters on board, axis arrows, and `GND / VCC / CS / INT1 / INT2 / SDO / SDA / SCL` 8-pin upright header).
- `sw420_vibration`: HandsOn Technology *SW-420 Vibration Sensor User Guide* (`handsontec_sw420.pdf`, pp. 1–2) and MicrocontrollersLab `SW-420` photos (`mcl_0.jpg`, `mcl_1.jpg`) for `32.0 x 14.0 mm` blue `FC-01` PCB, cylindrical blue SW-420 spring switch on west end, `LM393` SOIC-8, `3362` blue trimpot, center-east mounting hole, dual LEDs, east 3-pin right-angle header (`DO / GND / VCC`), `3.3–5.0 V` supply (`vMax: 5.5`), and `~15 mA` current.

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `am312_pir` (AM312 mini PIR module) | PCB `10.0 x 14.0`; dome brim `Ø12.0` | South right-angle male header (`2.54 mm` pitch, W to E, `dir: [0, 0, 1]`): `VCC` (`+`, `vMax: 12`), `OUT` (`vMax: 3.6`), `GND` (`-`) | White `Ø10 mm` Fresnel dome (`Ø12 mm` brim, `~12 mm` tall above PCB), `7533` 3.3 V LDO + MLCC, `+ / OUT / -` right-angle header, `2.7–12 V` input and `3.3 V` output (PinoutHub photos, AM312 specs) | exact PCB length (`14.0 mm` modeled to seat dome + LDO + header without collision; vendor notes list `10 x 8 mm` core), `~0.1 mA` current, mass (`~2 g`), price |
| `jsn_sr04t` (JSN-SR04T V3.0 waterproof ultrasonic) | PCB `41.0 x 28.5`; probe `Ø23.0` | South right-angle male header (`2.54 mm` pitch, W to E, `dir: [0, 0, 1]`): `5V` (`vMax: 5.5`), `TRIG` (`vMax: 5.5`), `ECHO` (`vMax: 5.5`), `GND` | Driver PCB `41.0 x 28.5 mm`, 4x corner holes, `Ø23.0 mm` black probe housing, `5V / TRIG / ECHO / GND` pinout, `3.0–5.5 V`, V3.0 `LM324` + `STM8S003` + IF transformer + crystal layout (ProtoSupplies V3.0 photos & specs) | shortened coaxial probe cable for bench view instead of `2.5 m` cable, `6 mA` idle / `30 mA` peak draw estimates, mass (`~45 g`), price |
| `tfluna_lidar` (Benewake TF-Luna LiDAR) | Body `35.0 x 21.25 x 13.5` (ears `30.5 mm` pitch) | Rear 6-wire pigtail (`contact: 'lead'`, `dir: [0, 0, -1]`): `VCC_5V` (`+5V`, `vMax: 5.5`), `RXD_SDA` (`vMax: 3.6`), `TXD_SCL` (`vMax: 3.6`), `GND`, `CONFIG` (`vMax: 3.6`), `OUT_IO` (`vMax: 3.6`) | `35.0 mm` ear span / `30.5 mm` hole pitch / `21.25 x 13.5 mm` body, dual `Ø10.5 mm` lenses at `10.5 mm` spacing, `< 5 g` mass, 6-pin UART/I2C order & limits, `70 mA` avg / `150 mA` peak (Benewake `SJ-PM-TF-Luna A03`, DFRobot photo) | inner body width (`26.5 mm` derived from `35.0 mm` minus `R2.25` ears), compact bench wire length (~`12 mm` pigtail extension), price |
| `adxl345` (GY-291 ADXL345 3-axis accelerometer) | PCB `16.0 x 20.0` | West upright male header (`2.54 mm` pitch, N to S): `GND`, `VCC` (`vMax: 5.5`), `CS` (`vMax: 3.6`), `INT1` (`vMax: 3.6`), `INT2` (`vMax: 3.6`), `SDO` (`vMax: 3.6`), `SDA` (`vMax: 3.6`), `SCL` (`vMax: 3.6`) | PCB `16 x 20 mm`, 8-pin N-to-S order, `ADXL345` LGA-14 (`3 x 5 mm`), `5333` LDO, yellow `106A` tantalum, 3x `472` direct pull-ups with no FET shifters (HandsOnTec `GY-291`, MicrocontrollersLab photo) | exact mounting hole `(x, y)` centres, `0.04–0.14 mA` sensor current rounded up (`0.1 / 0.2 mA` with LDO quiescent), mass (`~2 g`), price |
| `sw420_vibration` (SW-420 / FC-01 vibration module) | PCB `32.0 x 14.0` | East right-angle male header (`2.54 mm` pitch, N to S, `dir: [1, 0, 0]`): `DO` (`vMax: 5.5`), `GND`, `VCC` (`vMax: 5.5`) | PCB `32 x 14 mm`, blue SW-420 cylinder at west end, `LM393` SOIC-8, `3362` trimpot, mounting hole, dual LEDs, `DO / GND / VCC` pin order, `3.3–5.0 V`, `~15 mA` (HandsOnTec `SW-420`, MicrocontrollersLab `mcl_0.jpg`) | exact cylinder / trimpot / hole `(x, y)` coordinates, peak LED+comparator current (`~20 mA`), mass (`~4 g`), price |

**Simplified in Batch 6:**
- `am312_pir` models the green mini PCB (`10 x 14 mm`) carrying the `Ø10 mm` / `Ø12 mm` brim white geodesic Fresnel shroud upright on its north half, `7533` LDO + MLCC on the south top face, and a 3-pin right-angle header exiting south.
- `jsn_sr04t` places the `Ø23 mm` sealed probe on the bench west of the blue `41 x 28.5 mm` V3.0 driver PCB joined by a short coaxial loop instead of the full `2.5 m` cord.
- `tfluna_lidar` fans its 6-pin rear `1.25 mm` harness out cleanly behind the black chassis into six tinned `lead` wire ends (`VCC_5V`, `RXD_SDA`, `TXD_SCL`, `GND`, `CONFIG`, `OUT_IO`).
- `adxl345` reflects the real `GY-291` board inspection (`5333` LDO on `VCC` allows up to `5.5 V`, while `CS/INT1/INT2/SDO/SDA/SCL` remain strictly `3.6 V` max due to direct `472` pull-ups).
- `sw420_vibration` renders the blue SW-420 spring cylinder transversely on the west end with axial leads into the PCB, `LM393` comparator, `3362` trimpot, and east right-angle header.

**Batch 7 sources:**
- `aht20`: ASAIR `AHT20` V1.1 datasheet (`aht20_seeed.pdf`, pp. 1–2, 6) for native `2.0–5.5 V` operating voltage, `23 µA` measuring / `< 0.25 µA` dormant current, I2C `0x38`, and `3.0 x 3.0 x 1.0 mm` DFN-6 package; Adafruit PID `4566` photos (`ada_0.jpg`, `ada_2.jpg`) for `25.4 x 17.7 mm` black STEMMA QT PCB, 4x M2.5 corner mounting holes, U-shaped thermal-isolation cutout slot around AHT20, dual 4-pin JST-SH sockets, `103` pull-ups (no LDO and no FET level shifters), and `VIN / GND / SCL / SDA` 4-pin header.
- `mlx90614`: Melexis `MLX90614` datasheet (`melexis_mlx90614.pdf`, `DOC#3901090614`, pp. 1, 6, 9, 47) for stepped TO-39 metal can (`Ø8.2 mm` body, `Ø9.1 mm` brim, `4.1 mm` height), IR optical silicon window, I2C/SMBus `0x5A`, and `~1.3 mA` typ / `2.5 mA` max current; ProtoSupplies `GY-906` front/back/schematic photos (`proto_u_0..3.jpg`) for `11.5 x 17.0 mm` blue PCB, 2x north holes, `662K` 3.3 V LDO on `VIN`, direct `472` pull-ups to `3.3 V` on `SCL/SDA` (no level shifters -> `vMax: 3.6`), and `VIN / GND / SCL / SDA` south header.
- `max6675_thermocouple`: ProtoSupplies `MAX6675 HW-550` kit photos (`proto_full_0..3.jpg`) and MakerBazar photo (`makerbazar_max6675.jpg`) for `32.0 x 15.0 mm` blue PCB, center mounting hole, west 5-pin right-angle header (`GND / VCC / SCK / CS / SO`), `MAX6675` SOIC-8, east `5.08 mm` 2-pin green screw terminal (`+` north red / `-` south blue spade leads), braided stainless-steel flex cable, and threaded M6 probe barrel; MAX6675 specs (`3.0–5.5 V`, `~1.5 mA` typ).
- `tcs3200_color`: ams OSRAM `TCS3200` datasheet (`ams_tcs3200.pdf`, `v1-01`, pp. 1, 3, 6, 15) for `2.7–5.5 V` supply, `1.4 mA` typ IC current, and clear SOIC-8 optical package (`5.0 x 6.2 mm`); Open Impulse `GY-31` top photo (`openimpulse_tcs3200.jpg`) & Joy-IT `SEN-Color` render for `28.4 x 28.4 mm` square blue PCB, 4x M3 corner holes, black optical lens shroud ring, 4x 5 mm white dome LEDs, south 5-pin header (`GND / OUT / S2 / S3 / VCC`) and north 5-pin header (`VCC2 / S1 / S0 / LED / GND2`, W to E).
- `mq135_air`: Hanwei `MQ-135` datasheet (`hanwei_mq135.pdf`, p. 1) for `5.0 V ± 0.1` heater (`33 Ω ± 5%`, `~150–160 mA`), sensitivity to NH3/NOx/benzene/smoke/CO2; Components101 `MQ-135` & Joy-IT `SEN-MQ` family photos confirming identical `32.0 x 20.0 mm` FC-22 carrier and `Ø19 / 16.8 x 23 mm` steel mesh can shared with `mq2_gas`.

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `aht20` (Adafruit PID 4566 STEMMA QT, black) | PCB `25.4 x 17.7` | South upright male header (`2.54 mm` pitch, W to E): `VIN` (`vMax: 5.5`), `GND`, `SCL` (`vMax: 5.5`), `SDA` (`vMax: 5.5`) | PCB `25.4 x 17.7 mm`, 4x M2.5 corners, `AHT20` DFN-6 (`3 x 3 mm`), U-shaped thermal slot, dual JST-SH sockets, native `2.0–5.5 V` rating with no LDO/shifter, `VIN/GND/SCL/SDA` order (ASAIR V1.1, Adafruit `4566` photos) | unbranded plain silkscreen (`AHT20` only, Adafruit logo omitted), exact JST-SH/resistor `(x, y)` coordinates, mass (`~2 g`), price |
| `mlx90614` (GY-906 MLX90614ESF-BAA blue) | PCB `11.5 x 17.0` | South upright male header (`2.54 mm` pitch, W to E): `VIN` (`vMax: 5.5`), `GND`, `SCL` (`vMax: 3.6`), `SDA` (`vMax: 3.6`) | `11.5 x 17 mm` blue carrier, 2x north holes, TO-39 can (`Ø9.1 mm` brim, `Ø8.2 x 4.1 mm` body), `662K` 3.3 V LDO + direct `472` pull-ups (3.3 V logic), `1.3 / 2.5 mA` current (Melexis datasheet, ProtoSupplies `GY-906`) | exact hole `(x, y)` coordinates, underside LDO/passives omitted on top render, mass (`~2.5 g`), price |
| `max6675_thermocouple` (HW-550 + K-type M6 probe) | PCB `32.0 x 15.0` + bench M6 probe | West right-angle male header (`2.54 mm` pitch, N to S, `dir: [-1, 0, 0]`): `GND`, `VCC` (`vMax: 5.5`), `SCK` (`vMax: 5.5`), `CS` (`vMax: 5.5`), `SO` (`vMax: 5.5`) | `32 x 15 mm` blue `HW-550` PCB, center hole, `MAX6675` SOIC-8, green `5.08 mm` 2-pin terminal, red/blue fork leads, stainless braided cable, M6 threaded probe, `3.0–5.5 V`, `~1.5 mA` (ProtoSupplies `HW-550`, MAX6675 specs) | shortened braided cable for bench display, exact probe M6 thread pitch/length (`~24 mm`), mass (`~22 g`), price |
| `tcs3200_color` (GY-31 TCS3200 blue) | PCB `28.4 x 28.4` | Dual upright male headers (`2.54 mm` pitch, W to E): South `GND`, `OUT`, `S2`, `S3`, `VCC`; North `VCC2`, `S1`, `S0`, `LED`, `GND2` (all `vMax: 5.5`; `GND`/`VCC` rails internally bridged) | `28.4 x 28.4 mm` square blue PCB, 4x M3 holes, clear SOIC-8 (`5.0 x 6.2 mm`), optical shroud ring, 4x white 5 mm LEDs, both 5-pin header orders, `2.7–5.5 V` (ams `TCS3200`, Open Impulse `GY-31`) | exact shroud/LED `(x, y)` coordinates, total current with 4 white LEDs (`~25 mA` peak), mass (`~5 g`), price |
| `mq135_air` (MQ-135 FC-22 blue) | PCB `32.0 x 20.0`; mesh can `Ø19 x 23` | East right-angle male header (`2.54 mm` pitch, N to S, `dir: [1, 0, 0]`): `VCC` (`vMax: 5.5`), `GND`, `DO` (`vMax: 5.5`), `AO` (`vMax: 5.5`) | Shared `32 x 20 mm` FC-22 carrier and `Ø19 / 16.8 x 23 mm` steel mesh can with `mq2_gas`, `5 V` heater (`33 Ω`, `~150–160 mA`), `VCC / GND / DO / AO` order (Hanwei `MQ-135`, Joy-IT `SEN-MQ`) | exact SMD passive `(x, y)` coordinates, mass (`~7 g`), price |

**Simplified in Batch 7:**
- `aht20` draws the U-shaped thermal-isolation cutout slot graphically on the black PCB around the white DFN-6 sensor and leaves the two decorative JST-SH side sockets unpinned while exposing the 4-pin upright header.
- `mlx90614` shows the stepped nickel TO-39 IR sensor can and two north mounting holes on the compact `11.5 x 17.0 mm` blue PCB with upright south pins (`SCL`/`SDA` strictly `3.6 V` max).
- `max6675_thermocouple` pre-clamps the red (`+`) and blue (`-`) thermocouple spade leads into the east `5.08 mm` screw terminal with a short braided stainless loop to the M6 threaded probe, exposing only the 5-pin SPI header.
- `tcs3200_color` models the 4 white 5 mm illumination LEDs around a matte black circular lens shroud framing the clear SOIC-8 photodiode die, bridging `VCC`/`VCC2` and `GND`/`GND2` internally.
- `mq135_air` shares `mqModuleGeom` and `buildMqGasModule` directly with `mq2_gas` (`MQ-135` label and `150/165 mA` heater budget).

**Batch 8 sources:**
- `ccs811_voc`: ams `CCS811` datasheet (`ams_ccs811.pdf`, `v1-06`, pp. 1, 4–6, 28) for `1.8–3.3 V` supply (`3.6 V` abs max), `26 mA` avg / `54 mA` peak heater/sense current, `2.7 x 4.0 x 1.1 mm` 10-LGA package, and I2C `0x5A`/`0x5B`; ESPBoards purple `CJMCU-811` photo (`esp_0.jpg`) & MicrocontrollersLab (`mcl_0.jpg`) for `15.0 x 21.0 mm` purple PCB, 2x east holes, `4701` resistor array, no LDO/level shifters, and 8-pin west upright header (`VCC / GND / SCL / SDA / WAK / INT / RST / ADD`).
- `fsr402`: Interlink `FSR 402` datasheet (`sf_fsr402.pdf`, `P/N 30-81794`, pp. 1–2, 4) for `Ø18.28 mm` circular head, `Ø12.7 mm` active sensing circle, `7.62 mm` tail width, `56.3 mm` total length, `0.55 mm` nominal thickness, and `2.54 mm` pitch crimp prongs; Adafruit `166` front & rear photos (`ada_0.jpg`, `ada_1.jpg`) for black outer collar, interdigitated silver traces, translucent teal tail, and flat crimp prongs.
- `inmp441_mic`: MicrocontrollersLab `inmp441` photo (`mcl_0.png`), Compoden photo (`comp_0.jpg`), and TDK/InvenSense `INMP441` specs for `Ø14.0 x 1.6 mm` round black PCB, gold perimeter ring, `4.72 x 3.76 x 1.0 mm` metallic LGA mic, dual 3-pin upright headers (`SCK / WS / SD` west; `VDD / GND / L_R` east), `1.62–3.63 V` rating (`vMax: 3.6`), and `1.4 mA` current.
- `battery_3s_lipo`: Standard 3S 2200 mAh soft-case LiPo pack mechanical envelope (`105.0 x 34.0 x 24.0 mm`, `~170 g`, `11.1 V` nominal / `12.6 V` charged, `24.4 Wh`); `grobotronics_3s.jpg` referenced for physical 12 AWG silicone leads, yellow XT60 plug, and 4-pin JST-XH balance lead layout (brand artwork omitted).
- `bms_2s_3s`: ElectronicsPanga `HX-3S-FL25A-A` top photo (`ep_full.jpg`) and HandsOn Technology `MDU1108` summary specs (`56.0 x 45.0 mm` green 3S 25 A Li-ion BMS PCB, `B- / B1 / B2 / B+ / P- / P+` heavy tinned pads, 2 rows of 4 DPAK power MOSFETs, dual `R005` shunts, `101` balance resistors, and cell-protection ICs).

| Part | Size (mm) | Pins (physical order) | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `ccs811_voc` (`CJMCU-811` purple, 3.3 V) | PCB `15.0 x 21.0` | West upright male header (`2.54 mm` pitch, N to S): `VCC`, `GND`, `SCL`, `SDA`, `WAK`, `INT`, `RST`, `ADD` (all non-GND `vMax: 3.6`) | `15 x 21 mm` purple PCB, 8-pin order, `CCS811` LGA (`2.7 x 4.0 mm`), `4701` array, strictly `3.3 V` (`vMax: 3.6`), `26 / 54 mA` current (ams `CCS811`, `esp_0.jpg`) | exact mounting hole `(x, y)` centres, mass (`~2 g`), price |
| `fsr402` (Interlink FSR 402 film) | Head `Ø18.28`, tail `7.62`, total len `56.3`, thick `0.55` | Two flat south crimp prongs (`contact: 'lead'`, `2.54 mm` pitch, `dir: [0, 0, 1]`): `PIN1`, `PIN2` (`passive`, `vMax: 5.5`) | `Ø18.28 mm` head, `Ø12.7 mm` active circle, `7.62 mm` tail, `56.3 mm` length, `0.55 mm` thick, `2.54 mm` pitch prongs (Interlink `P/N 30-81794`, Adafruit `166`) | unbranded translucent tail (no vendor print), bench `5.5 V` passive rating, mass (`~0.5 g`), price |
| `inmp441_mic` (INMP441 round black, 3.3 V) | Round PCB `Ø14.0 x 1.6` | Two upright 3-pin male headers (`2.54 mm` pitch, N to S): West `SCK`, `WS`, `SD`; East `VDD`, `GND`, `L_R` (all non-GND `vMax: 3.6`) | `Ø14 mm` round black PCB, gold perimeter trace, `4.72 x 3.76 mm` LGA mic, dual 3-pin layout, `1.62–3.63 V` (`vMax: 3.6`), `1.4 mA` (InvenSense specs, `mcl_0.png`, `comp_0.jpg`) | circular outline omits tiny radial side notches, exact resistor/cap `(x, y)` coords, mass (`~1 g`), price |
| `battery_3s_lipo` (3S 2200 mAh LiPo, XT60) | Pouch `105.0 x 34.0 x 24.0` + leads | Yellow XT60 output (`contact: 'lead'`, `dir: [1, 0, 0]`): `BAT_POS` (`power_out`, `vNom: 11.1`, `vMax: 12.6`), `GND` | `105 x 34 x 24 mm` envelope, `~170 g` mass, `11.1 V` nominal / `2200 mAh` / `24.4 Wh`, yellow XT60 + 4-pin balance plug form factor (hobby 3S specs, `grobotronics_3s.jpg`) | unbranded matte charcoal wrap with plain rating label (no brand artwork), shortened compact bench leads, price |
| `bms_2s_3s` (`HX-3S-FL25A-A` 3S 25 A green) | PCB `56.0 x 45.0` | Six heavy tinned solder pads (`contact: 'lead'`, `dir: [0, 1, 0]`): West `B2` (`vMax: 9.0`), `B_MINUS` (`gnd`); East `B_PLUS` (`vMax: 13.5`), `P_PLUS` (`power_out`, `vNom: 11.1`, `vMax: 12.6`), `P_MINUS` (`gnd`), `B1` (`vMax: 5.0`) | Explicitly modeled 3S `HX-3S-FL25A-A` variant: `56 x 45 mm` green PCB, `B-/B1/B2/B+/P-/P+` pad layout, 8x DPAK MOSFETs, dual `R005` shunts, `101` balance resistors, `25 A` rating (`ep_full.jpg`, HandsOnTec `MDU1108`) | exact pad/MOSFET `(x, y)` coordinates, `0.05 mA` quiescent / `56 mA` balance draw summary, mass (`~12 g`), price |

**Simplified in Batch 8:**
- `ccs811_voc` enforces strict `3.6 V` limits on `VCC` and all 6 logic/control pins to match the regulator-free purple `CJMCU-811`.
- `fsr402` renders the concentric/interdigitated silver traces onto a thin `0.55 mm` flexible disc-and-tail body ending in two flat tinned `lead` prongs (`PIN1`, `PIN2`).
- `inmp441_mic` uses a 32-vertex circular `outline` (`Ø14 mm`) with gold rim artwork, upright dual 3-pin headers, and strict `3.6 V` limits.
- `battery_3s_lipo` uses an unbranded charcoal wrap with plain technical markings (`3S 11.1V 2200mAh 24.4Wh`), compact 12 AWG silicone leads to a yellow XT60 connector (`BAT_POS`, `GND`), and a decorative 4-pin balance plug.
- `bms_2s_3s` explicitly models the 3S `HX-3S-FL25A-A` 25 A board with all six cell/pack solder pads exposed as `lead` contacts.

## Expansion lane D: inputs

Lane D of the parts expansion (inputs, communication, logic and small drivers; `docs/PARTS_BUILD_PLAN.md`). Only lane D edits this section. Code:
`src/schema/kinds/inputs.ts`, `src/catalog/expansion/inputs.ts` and `inputsGeometry.ts`,
`src/viewport/parts/expansion/inputs.ts`. One reference row per part, written before its code, with the source of each
number and "not checked against a source" on every number that could not be confirmed.

No parts in this lane yet.

## Known differences from the real parts

- The Arduino Uno R3, Leonardo and Mega have female headers, as the real boards do; a wire ends in a male DuPont pin
  pushed into the socket (`contact: 'socket'`).
- Header pins point up on every module so DuPont sockets can be pushed on from above; real modules usually ship with
  the header pointing down. The HC-SR04 uses a straight header pointing back.
- Parts are procedural models from datasheet numbers and photos, not manufacturer CAD files; hidden details
  (underside parts, internal structure) are simplified.
- Values marked "from general knowledge" above were not re-checked against a source in this round.
