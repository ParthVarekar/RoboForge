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

**Batch 1 (2026-12-04): breadboards and the MB102.** All wiring only (no behaviour beyond the joined strips and
the voltage ratings in the circuit check).

Sources:
- BusBoard BB830 datasheet (Rev 7, busboard.com) and the BB830/BB830T sheet on octopart.com: 830 tie-points (63
  columns of 2 x 5, four 50-hole rails), 165.1 x 54.6 x 8.5 mm, 2.54 mm pitch, square holes, rails in groups of five
  with a space, white ABS, red and black rail lines, rated 36 V 2 A, rails "positioned an additional 0.05 inch further
  outwards" than on BusBoard's solderable boards (which keep every hole on the 0.1 in grid).
- BusBoard BB400 datasheet (Rev 7): 400 tie-points (30 columns, four 25-hole rails), 3.30 x 2.10 in, 54.3 mm wide,
  8.5 mm thick.
- blindmakers.net (BB830 layout described by touch): the rails run the whole length; reading across the board the
  rails are +, -, (circuit area), +, -.
- MB102: the Handson Technology MB102 datasheet (with the Addicore YwRobot schematic), petervis.com, fredscave.com,
  the YwRobot MB-V2 sheet (sayal.com): 5.3 x 3.5 cm, 6.5-12 V in on a 5.5 x 2.1 mm jack, AMS1117-5.0 and -3.3
  (SOT-223), 1N4007 on the input, about 700 mA, a latching push switch and a green LED, two voltage selectors (5 V /
  OFF / 3.3 V), a 2 x 4 output header (one row of GND, one row of 3.3 V, 3.3 V, 5 V, 5 V), two sets of pins underneath
  per end that plug into the rails, yellow jumpers, USB-A socket.

| Part | Size used (mm) | Pins / layout | Not checked against a source | Simplified |
| --- | --- | --- | --- | --- |
| Breadboard 830 (`breadboard_830`, BB830 layout) | 165.1 x 54.6 x 8.5 | 830 sockets: A1-J63 (columns of A-E and F-J joined), rails TP1-TP50 (north +), TN (north -), BP (south +), BN (south -), each joined end to end. Rows across the board from the centre line: F/E at -3.81/+3.81 (7.62 apart), J/A at -13.97/+13.97, rails at -20.32/-22.86 and +20.32/+22.86. Rail holes line up with columns 3-7, 9-13, ... 57-61 | the rails sitting 6.35 mm out from rows J and A (derived from BusBoard's 0.05 in note, and it is what lets a 53 mm MB102 span both rail pairs); the rails lining up with columns 3-61; the 2 mm width of the channel's groove; which edge has + outside (taken from the blindmakers description); mass 60 g; price | holes drawn on the top texture, not cut; no dovetail tabs or slots; no adhesive backing or metal plate; parts cannot be pushed into it yet (jumpers only) |
| Breadboard 400 (`breadboard_400`, BB400 layout) | 83.82 x 54.3 x 8.5 | 400 sockets: A1-J30 and four 25-hole rails, joined as above | the rail position across the board (as the 830); the 25-hole rails centred along the 30 columns (1.27 mm off the column grid); mass 30 g; price | as the 830 |
| MB102 power supply (`mb102_breadboard_psu`, YwRobot MB V2) | board 53 x 35, standing 8.5 mm up on its pins | 2 x 4 output header on top (GND x 4; 3V3, 3V3, 5V, 5V), VIN and GND_IN as leads at the DC jack (a wire there stands for a barrel-plug lead); 8 pins underneath (drawn, not wiring points) | every position on the board (jack, USB-A, switch, LED, regulators, selectors, header, pins underneath); which end of the output header is pin 1; the red mask colour; the 8.5 mm the pins stand it up; mass, price and idle current | pins underneath only hold it up (wire the header to the rails instead); shown with both selectors on 5 V; the USB-A socket is not a wiring point |

**Batch 2 (2026-12-04): six controller boards.** All wiring only. **No `gpioNumber` or `bootStrapping` on these
boards' pins:** the circuit check reads `gpioNumber` as "driven by the simulated ESP32 sketch" (motor, OLED and HC-SR04
wiring), so a number on a board that runs nothing would make its wiring look live. The GPIO number and any strapping
note are in each pin's id and label instead. If one of these boards is simulated later, add the numbers then.

Sources:
- ESP32-S3-DevKitC-1 v1.1: Espressif's user guide (J1 and J3 header tables, pin functions, RGB LED on GPIO38) and the
  PCB drawing (`PCB_ESP32-S3-DevKitC-1_V1.1_20220429.pdf`: 62.74 x 25.40 mm, 2.54 mm pitch, an 8.00 mm figure).
- ESP32-C3 SuperMini: olerast.com (from the maker's datasheet and schematic: 18.00 x 22.52 mm, rows 15.24 mm apart,
  pin nets, GPIO8 LED lighting LOW, BOOT on GPIO9, ME6211), the NuttX board page (V1601 silkscreen order), mokxi.com.
- NodeMCU V2 (Amica): make-it.ca and etechnophiles.com (49 x 26 mm, rows 0.9 in apart, CP2102, VIN 4.5-10 V, D-pin to
  GPIO table), speakcad.com (48.5 x 26 mm, rows 22.9 mm, four corner holes); the V3 (LoLin) rows are 1.1 in apart
  (Fritzing forum), which is why the narrow V2 was chosen.
- Wemos / LOLIN D1 mini: the LOLIN docs (34.2 x 25.6 mm, A0 3.2 V max), xemstudio.com (drawing 34.3 x 25.4 mm, rows
  22.86 mm, two 2.0 mm holes on the top edge 20.4 mm apart), mokxi.com (pin order and GPIO numbers).
- Pro Mini and Pro Micro: SparkFun's layouts as widely published (0.7 x 1.3 in boards, rows 0.6 in apart, pin order,
  the Pro Mini's 6-pin FTDI header). Not re-read from SparkFun's own files in this round.

| Part | Size used (mm) | Pins / layout | Not checked against a source | Simplified |
| --- | --- | --- | --- | --- |
| ESP32-S3-DevKitC-1 v1.1 (`esp32_s3_devkit`) | 62.74 x 25.40, black | J1 (west, from the antenna end): 3V3, 3V3, RST, GPIO4-7, 15-18, 8, 3, 46, 9-14, 5V, GND; J3 (east): GND, GPIO43 (TX), 44 (RX), 1, 2, 42-35, 0, 45, 48, 47, 21, 20, 19, GND, GND | rows 22.86 mm apart (from the 25.40 mm width); first pin 8.0 mm from the antenna end (read from the drawing's 8.00 mm figure); every part position (CP2102N, LDO, RGB LED, buttons, which USB-C is "UART"); mass, price, idle current | module drawn as a can and a printed antenna; the WROOM-1 module size 18 x 25.5 x 3.1 is the datasheet's but its can size is estimated |
| ESP32-C3 SuperMini (`esp32_c3_supermini`) | 22.52 x 18.0, black | west: GPIO5, 6, 7, 8, 9, 10, 20, 21; east: 5V, GND, 3V3, GPIO4, 3, 2, 1, 0 (USB-C at the north end) | rows centred along the board; part positions; the mask colour (clones vary) | top silk shows only 5V, G, 3.3, 0 and 21, as on the board |
| NodeMCU V2, Amica (`esp8266_nodemcu`) | 48.5 x 26.0, black | west: A0, RSV, RSV, SD3, SD2, SD1, CMD, SD0, CLK, GND, 3V3, EN, RST, GND, VIN; east: D0-D4, 3V3, GND, D5-D8, RX, TX, GND, 3V3 | rows centred along the board; corner hole positions and size (3.0 mm); part positions; the mask colour | ESP-12E drawn as a module with a can |
| Wemos D1 mini v3 (`wemos_d1_mini`) | 34.2 x 25.6, blue | west: RST, A0, D0, D5-D8, 3V3; east: TX, RX, D1-D4, G, 5V | the first pin 13.97 mm from the antenna end; part positions; the 5V pin's 6.0 V rating (the ME6211 regulator's recommended limit) | the v3 board (ESP-12F, micro-USB, CH340G) rather than the current v4 |
| Arduino Pro Mini 5 V (`arduino_pro_mini`) | 33.02 x 17.78, blue copy of SparkFun's layout | FTDI header (north): BLK, GND, VCC, RXI, TXO, GRN; west: TXO, RXI, RST, GND, 2-9; east: RAW, GND, RST, VCC, A3-A0, 13-10; A4-A7 on four inner holes (`lead`) | the inner holes' positions; the FTDI pin order; part positions | |
| SparkFun Pro Micro 5 V (`arduino_pro_micro`) | 33.02 x 17.78, red | west: TX, RX, GND, GND, 2-9; east: RAW, GND, RST, VCC, A3-A0, 15, 14, 16, 10 (micro-USB at the north end) | part positions; the regulator marking | |

**Batch 3 (2026-12-04): Pico W, ESP-01S, ESP32-C6 DevKitC, a WS2812B strip piece, the pan-tilt bracket.** All wiring
only; the boards again carry no `gpioNumber` (see batch 2).

Sources:
- Raspberry Pi Pico W: Raspberry Pi's datasheet (release 7): 51 x 21 x 1 mm, the Pico's 40-pin layout, four 2.1 mm holes,
  antenna on the edge away from the USB with a 14 x 9 mm cut-out, GPIO23/24/25/29 used inside, the LED on WL_GPIO0,
  VSYS 1.8-5.5 V, 3V3 load under 300 mA; picockpit.com and circuitbase.tech for the SWD holes sitting between the RP2040
  and the shield can in the order SWCLK, GND, SWDIO.
- ESP-01S: Ai-Thinker's specification V1.1 and the ESP-01/07/12 user manual (24.7 x 14.4 mm in the drawing, 24.6 in the
  text; pin numbers and names; 3.0-3.6 V; EN, RST and IO0 pulled up on the S version), olerast.com (header at x
  3.5-11.12 mm, rows y 20.66 and 23.2 mm, from the drawing; blue LED on GPIO2 lighting LOW; no front labels).
- ESP32-C6-DevKitC-1 v1.2: Espressif's user guide (J1 and J3 tables, strapping pins, RGB LED on GPIO8), its PCB layout
  plot (51.8 x 25.4 mm, rows 1.27 mm in from each edge, 22.86 mm apart), the Adom wiki part page built from Espressif's
  drawing (pin 1 at the module end, the module overhanging the board edge by 6.35 mm); Conrad's 58.15 mm overall length
  agrees (51.8 + 6.35).
- WS2812B strip: the common 60 LEDs per metre, 10 mm wide strip (16.67 mm pitch, +5V / data / GND pads at every cut
  line); the about 60 mA per LED at full white is the usual figure, as on the existing 8-LED stick.
- Pan-tilt bracket: Adafruit's mini pan-tilt listing (base 37 x 33 x 3 mm, holes 30 x 26 mm, 67 mm tall at zero tilt,
  38 x 36 mm top plate, 37 g with servos), Leobot's bracket (the same base), ProtoSupplies (60 x 40 x 73 mm assembled
  for its kit). The bracket shape itself is drawn generically, not copied from one maker's parts.

| Part | Size used (mm) | Pins / layout | Not checked against a source | Simplified |
| --- | --- | --- | --- | --- |
| Raspberry Pi Pico W (`rpi_pico_w`) | 51 x 21, green | the Pico's 40 pins at the Pico's positions (a test checks they match), plus SWCLK, GND, SWDIO as three soldered holes (`lead`) | the SWD holes' position (y 31.8 mm); the shield can's size and position; every other part position | the antenna is a plain meander: the real pattern is licensed and not published |
| ESP-01S (`esp01s`) | 24.7 x 14.4, black | rows of four at the south end: GND, IO2, IO0, RX (inner row) and TX, EN, RST, 3V3 (outer row) | which row is inner and which end is GND (read from published top-view pinouts, not off Ai-Thinker's drawing); part positions; the flash marking | pins drawn pointing up so jumpers plug on from above (on the real module they point down from the underside), as on the existing nRF24L01 |
| ESP32-C6-DevKitC-1 v1.2 (`esp32_c6_devkit`) | 51.8 x 25.4, black, module 6.35 past the north edge | J1 (west, from the module end): 3V3, RST, GPIO4-7, 0, 1, 8, 10, 11, 2, 3, 5V, GND, NC; J3 (east): GND, GPIO16 (TX), 17 (RX), 15, 23-18, 9, GND, 13, 12, GND, NC | pin 1 2.0 mm from the north edge; every part position (LDO, USB-UART bridge, RGB LED, J5, buttons); mass, price, idle current | the USB-UART bridge has no marking (the chip changed between revisions); J5 is drawn with its jumper but is not a wiring point |
| WS2812B strip, 10 LEDs (`ws2812_strip`) | 166.7 x 10, white, 0.25 board on 0.15 tape | +5V, DIN, GND at the west end and +5V, DOUT, GND at the east end, 1.3 mm in from each cut, soldered pads (`lead`); the two +5V ends are joined, data in and out are not | the pad size and the 1.3 mm inset; the mass and price | a fixed 10-LED piece: a length per instance needs a component setting the schema does not have yet (changing `WS2812_STRIP.leds` changes everything at once) |
| Pan-tilt bracket with two SG90s (`pan_tilt_bracket`) | base 37 x 33 x 3, 67 tall, top plate 38 x 36 | two servo plugs east of the base, PAN at z -6.5 mm and TILT at z +6.5 mm: GND, V+, signal at 2.54 mm | every bracket size other than the base, top plate and height; where the leads run | the servos do not move (wiring only); the bracket is plain blocks, not one maker's moulding |

**Batch 4 (2026-12-04): Uno R4 WiFi, Blue Pill, Black Pill, Digispark.** All wiring only, no `gpioNumber`. On the two
STM32 boards each port pin's rating follows its 5 V tolerance: 5.5 V on a tolerant (FT) pin, 3.6 V on any other, so
the circuit check flags 5 V on a pin that cannot take it (a test covers both).

Sources:
- Arduino Uno R4 WiFi: Arduino's datasheet ABX00087 (VIN 6-24 V, USB-C 5 V only, 8 mA per pin, the pin list with BOOT
  as the power header's first pin, the OFF / VRTC header, the ESP header pins, the 12 x 8 red matrix, Qwiic on a second
  3.3 V I2C bus), the store page and Waveshare's interface page. The outline, holes and header grid are the Uno R3's
  (`ARDUINO_UNO`).
- STM32F103C8T6 Blue Pill: stm32-base.org (23 x 53 mm, both 20-pin rows and the SWD header in order, 5V straight to
  USB with no diode), mcauser's notes (53.0 x 22.5 mm), chiptron.eu and ST's datasheet table (the FT pins: PA8-PA15,
  PB2-PB4, PB6-PB15).
- WeAct Black Pill STM32F411CEU6 v3.1: stm32-base and mcauser (52.81 x 20.78 mm, SWD order GND, SWCLK, SWDIO, 3V3),
  mokxi.com (both rows in order with the USB-C at the top), olerast.com (every header GPIO 5 V tolerant except PA0 and
  PB5, KEY on PA0 without a pull-up, LED on PC13 lighting LOW).
- Digispark: olerast.com from the Digistump Eagle file (26.5 x 19.0 mm with a 9.0 x 12.03 mm USB-A tab; P0-P5 and 5V,
  GND, VIN; VIN 7-12 V recommended) and Digistump's product page as quoted by tinkered.ai (7-35 V into a 500 mA 78M05).

| Part | Size used (mm) | Pins / layout | Not checked against a source | Simplified |
| --- | --- | --- | --- | --- |
| Arduino Uno R4 WiFi (`arduino_uno_r4_wifi`) | 68.58 x 53.34, teal | the Uno R3's 32 sockets at the R3's positions (BOOT where the R3 has NC; a test checks they match), plus VRTC, OFF, GND as three bare holes (`lead`) | the OFF holes' position and order; every part position (module, RA4M1, matrix, Qwiic, buck converter, LEDs); mass and idle current | the ICSP and ESP headers and the Qwiic socket are drawn but are not wiring points; the matrix is 96 tiny LEDs at a 2.0 mm pitch |
| STM32 Blue Pill (`stm32_blue_pill`) | 53.0 x 22.5, blue | west (USB end first): PB12-PB15, PA8-PA12, PA15, PB3-PB9, 5V, GND, 3.3; east: GND, GND, 3.3, NRST, PB11, PB10, PB1, PB0, PA7-PA0, PC15-PC13, VBAT; SWD across the south end | the row spacing (15.24 mm) and the rows centred along the board; which end of the SWD header is 3.3 V; part positions | the BOOT jumpers are drawn on 0 and are not wiring points |
| WeAct Black Pill v3.1 (`stm32_black_pill`) | 52.81 x 20.78, black | west: PB12-PB15, PA8-PA12, PA15, PB3-PB9, 5V, GND, 3V3; east: 5V, GND, 3V3, PB10, PB2, PB1, PB0, PA7-PA0, NRST, PC15-PC13, VBAT; SWD across the south end | as for the Blue Pill; the SWD order is drawn 3V3, SWDIO, SWCLK, GND from west to east | the optional SPI flash is an empty footprint, as shipped |
| Digispark (`attiny85_digispark`) | 26.5 x 19.0 with the 9.0 x 12.03 USB tab, blue copy | P5-P0 down the east edge, 5V, GND, VIN along the south edge, bare holes (`lead`) | every hole position (not measured off the Eagle file); part positions | the ATtiny85 is drawn as a 3.9 mm SOIC-8 (the real one is the 5.3 mm wide SOIC); the zeners are drawn as small chips |

**Batch 5 (2026-12-04): Teensy 4.0, Raspberry Pi 4, mecanum wheels, RPLIDAR A1.** All wiring only (the wheels have no
wiring at all). Lane A is complete with this batch: 22 parts.

Sources:
- Teensy 4.0: PJRC's product page and pinout card (1.4 x 0.7 in, 24 edge I/O and 16 underside pads, 3.3 V and not 5 V
  tolerant, 4 mA per pin, VIN joined to VUSB, 3.3V up to 250 mA, LED on pin 13), circuitlens.app (edge pin order,
  VIN 3.6-5.5 V).
- Raspberry Pi 4 Model B: Raspberry Pi's mechanical drawing as re-keyed by xemstudio.com and boxyourcircuit.com (85 x
  56 mm, 3.0 mm corners, 2.7 mm holes on 58 x 49 mm, header centred 32.5 mm from the west edge on the hole line,
  USB-C / micro-HDMI / A/V centres 11.2, 26.0, 39.5 and 54.0 mm, the east-edge stacks at 9, 27 and 45.75 mm from the
  south edge, the two ribbon sockets, the SoC centre, the heights), the Pi 4 datasheet (5 V 3 A, the 40-pin pinout).
- Mecanum wheels: Nexus Robot 14144, Seeed's kit and Mecawheel MM102, the same design (60 mm, 31 mm wide, 8 rollers 30
  mm long, two aluminium plates, 86 g each).
- RPLIDAR A1M8: Slamtec's spec page (96.8 x 70.3 x 55 mm, 170 g, 5.5 Hz, 0.15-12 m, 8 k samples a second, 5 V 100 mA),
  the A1M8 datasheet and kit manual (core 4.9-5.5 V, motor 5-9 V, CTRL_MOTO up to VMOTO, 3.3 V UART at 115200, the
  PH1.25 3-pin and 4-pin connectors), the kit drawing (pin order TX, RX, VCC_5V, GND, GND_MOTO, CTRL_MOTO, 5V_MOTO).

| Part | Size used (mm) | Pins / layout | Not checked against a source | Simplified |
| --- | --- | --- | --- | --- |
| Teensy 4.0 (`teensy_40`) | 35.56 x 17.78, green | west (USB end first): GND, 0-12; east: VIN, GND, 3.3V, 23-13 | part positions (BGA, flash, bootloader chip, regulator, button); mass and price | the 16 underside pads are not drawn and are not wiring points; the BGA has no visible leads |
| Raspberry Pi 4 Model B (`rpi_4_5`) | 85 x 56, green | the 40-pin header, odd pins on the inner row with pin 1 at the west end; labels "Pin n: GPIOk (job)" | the east stacks' overhang (2.9 mm); which stack is USB 3 (blue tongues drawn on the middle one); the PoE pins, RAM, USB chip, wireless can, power chip and LED positions | the microSD socket underneath is not drawn; ribbon sockets and the PoE pins are not wiring points; the Pi 5 is not drawn (the kind is named `rpi_4_5` as in the list) |
| 60 mm mecanum pair (`mecanum_wheel_set`) | two wheels 60 x 31, 9 apart | no pins | the plate radius (22 mm), hub size, lug shape; which way the rollers lean on the wheel called left-hand | rollers are barrels whose outline keeps the 60 mm circle, drawn as one instanced mesh; no motor hub |
| RPLIDAR A1 (`rplidar_a1`) | 96.8 x 70.3 x 55, black | one 7-pin plug east of the base: TX, RX, VCC_5V, GND, GND_MOTO, CTRL_MOTO, 5V_MOTO | the base's shape, the head's diameter (64 mm) and window, the motor and belt positions; the motor's current (350 mA peak used) | the two PH1.25 connectors are drawn as one cable to a 2.54 mm plug so jumpers fit; the head is its own group (it does not spin yet) |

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

No parts in this lane yet.

## Expansion lane D: inputs

Lane D of the parts expansion (inputs, communication, logic and small drivers; `docs/PARTS_BUILD_PLAN.md`). Only lane D edits this section. Code:
`src/schema/kinds/inputs.ts`, `src/catalog/expansion/inputs.ts` and `inputsGeometry.ts`,
`src/viewport/parts/expansion/inputs.ts`. One reference row per part, written before its code, with the source of each
number and "not checked against a source" on every number that could not be confirmed.

| Part | Real size used (mm) | Pins / layout | Checked against a source | Not checked against a source |
| --- | --- | --- | --- | --- |
| `resistor_220_330` — 220 Ω 1/4 W carbon-film resistor (5%, axial) | 6.3 x 2.3 dog-bone body, 0.6 lead dia, leads trimmed to +-10.5 (`AXIAL_LEAD_END`) | `A` (west), `B` (east), `contact: 'lead'`, `dir` [-1,0,0] / [1,0,0] | IEC 60062 colour code for 220 Ω 5% (red, red, brown, gold); standard 1/4 W axial carbon-film dimensions (matches existing `resistor_10k`) | Lacquer beige hex (`#d6bd8f`, reused from `resistor_10k`); band widths and axial offsets; trimmed lead length; mass (1 g); price ($0.05) |
| `diode_1n5819` — 1N5819 Schottky barrier diode (Vishay / onsemi DO-41 / DO-204AL) | 5.2 x 2.7 black axial body, 0.8 lead dia, leads trimmed to +-10.5 (`AXIAL_LEAD_END`) | `A` (Anode, west), `K` (Cathode, east, grey band), `contact: 'lead'`, `maxVoltage: 40` | Vishay 1N5817-1N5819 datasheet (DO-204AL / DO-41: length 4.10-5.21 mm, dia 2.00-2.70 mm, lead dia 0.71-0.86 mm; VRRM 40 V, IF(AV) 1.0 A; cathode colour band) | Exact grey band width (0.9 mm) and offset (1.75 mm); trimmed lead length (21 mm total vs 25.4 mm min untrimmed per side); marking font; mass (0.4 g); price ($0.08) |
| `level_shifter_4ch` — 4-ch bi-directional BSS138 level shifter (SparkFun BOB-12009 layout) | 16.05 x 13.33 red PCB (`#b3262a`), 1.6 thick, no mounting holes | Two 1 x 6 rows at 2.54 pitch along X (x from 1.675), rows 10.16 apart (y = 1.585 and 11.745). North (HV): `HV1`, `HV2`, `HV`, `GND_HV` (silk `GND`), `HV3`, `HV4`. South (LV): `LV1`, `LV2`, `LV`, `GND_LV` (silk `GND`), `LV3`, `LV4`. `HV` max 5.5 V; `LV` max 3.6 V | SparkFun BOB-12009 product page and Mouser listing (16.05 x 13.33 mm / 0.63" x 0.52", 1.23 g, 2 x 6 pin order `HV1, HV2, HV, GND, HV3, HV4` and `LV1, LV2, LV, GND, LV3, LV4`, 4 x BSS138 SOT-23, 8 x 10 kΩ pull-ups per NXP AN10441); ON Semi BSS138 datasheet (SOT-23, VDS 50 V, ID 0.22 A) | Exact row spacing 10.16 mm / 0.400" (inferred from 13.33 mm width and breadboard centre-gap fit; Fab Academy cites ~10 mm / 400 mil); exact SMD x/y positions; resistor package code (0603); idle/peak current (0.5 / 5 mA); price ($2.50); not compared side-by-side with photos |
| `shift_reg_74hc595` — SN74HC595N 8-bit shift register (TI PDIP-16, loose) | 19.31 x 6.35 moulded body, 3.3 thick seated 1.6 above bench, 7.62 row spacing (0.300"), 2.54 pitch, loose legs splayed to +-5.0 at y = 0.35 | 16 loose leads (`contact: 'lead'`), notch north (-Z). West (pins 1-8, N->S): `QB`, `QC`, `QD`, `QE`, `QF`, `QG`, `QH`, `GND`. East (pins 16-9, N->S): `VCC`, `QA`, `SER`, `OE`, `RCLK`, `SRCLK`, `SRCLR`, `QH_PRIME`. `VCC` 2.0-6.0 V (`maxVoltage: 6.0`) | TI SN74HC595N datasheet (`N (R-PDIP-T16)` / JEDEC MS-001: body length 19.31 mm nom, body width 6.35 mm nom, row spacing 7.62 mm, pitch 2.54 mm, max height 5.08 mm; pinout 1-16; VCC 2.0-6.0 V) | Loose-leg bench bend geometry (splayed to +-5.0 mm at y = 0.35 mm so wires attach cleanly); exact body standoff and bevel radius; idle/peak current (0.1 / 35 mA); mass (1.0 g); price ($0.40); not compared side-by-side with photos |
| `adc_ads1115` — ADS1115 16-bit 4-ch I2C ADC breakout (generic blue GY-ADS1115 / HW-198 10-pin) | 28.0 x 17.0 blue PCB (`#1d55b0`), 1.6 thick, two 2.5 mm mounting holes near north corners; TI ADS1115 in VSSOP-10 (3.0 x 3.0 mm) | 1 x 10 row at 2.54 pitch along south edge (x from 2.57, y = 14.8): `VDD`, `GND`, `SCL`, `SDA`, `ADDR`, `ALRT`, `A0`, `A1`, `A2`, `A3`. `VDD` 2.0-5.5 V (`maxVoltage: 5.5`) | TI ADS1115 datasheet (VSSOP-10 3.0 x 3.0 mm body, VDD 2.0-5.5 V, I2C, 4 analog channels); Components101 / Addicore / Tinkered.ai GY-ADS1115 listings (28 x 17 mm blue board, 1 x 10 2.54 mm header in exact order `VDD, GND, SCL, SDA, ADDR, ALRT, A0, A1, A2, A3`, 10 kΩ pull-ups on SDA/SCL/ALRT and ADDR pull-down, 2 mounting holes 2.5-3 mm on blue variant) | Exact mounting hole coordinates ((3.0, 3.0) and (25.0, 3.0) mm) and exact diameter (2.5 mm); exact SMD positions and 0603 sizes; board thickness (1.6 mm); idle/peak current (0.2 / 1 mA); mass (2.0 g); price ($2.50); not compared side-by-side with photos |
| `drv8825` — Pololu DRV8825 stepper motor driver carrier (purple) | 15.24 x 20.32 purple PCB (`#5b2d91`), shares `A4988_MODULE` footprint and 12.7 mm row spacing; HTSSOP-28 DRV8825 | 2 x 8 at 2.54 pitch, rows 12.7 apart (x = 1.27 and 13.97, y from 1.27). West (N->S): `EN`, `M0`, `M1`, `M2`, `RST`, `SLP`, `STEP`, `DIR`. East (N->S): `VMOT`, `GND`, `B2`, `B1`, `A1`, `A2`, `FAULT`, `GND_2` (silk `GND`). `VMOT` 8.2-45 V (`maxVoltage: 45`), logic max 5.5 V | Pololu DRV8825 carrier page and Tinkered.ai / MakerGuides pinouts (0.6" x 0.8" = 15.24 x 20.32 mm, 2 x 8 at 0.1", exact 16-pin order with `FAULT` in A4988's VDD slot, VMOT 8.2-45 V); TI DRV8825 datasheet (HTSSOP-28) | Exact trimmer pot and passive x/y placements; purple mask hex (`#5b2d91`); no heatsink fitted; idle/peak current (5 / 2200 mA); mass (1.6 g); price ($2.00); not compared side-by-side with photos |
| `tmc2209` — TMC2209 SilentStepStick (BigTreeTech V1.3 / Watterott StepStick, black) | 15.24 x 20.32 black PCB (`#18191c`), shares `A4988_MODULE` footprint and 12.7 mm row spacing; QFN-28 TMC2209 (5 x 5 mm) | 2 x 8 at 2.54 pitch, rows 12.7 apart (A4988 socket orientation). West (N->S): `EN`, `MS1`, `MS2`, `CLK`, `UART`, `PDN`, `STEP`, `DIR`. East (N->S): `VM`, `GND`, `2B`, `2A`, `1A`, `1B`, `VIO`, `GND_2` (silk `GND`). `VM` 4.75-28 V (`maxVoltage: 28`), `VIO` 3.3-5.5 V (`maxVoltage: 5.5`) | Watterott SilentStepStick / BigTreeTech Wiki / Mouser / Tinkered.ai (0.6" x 0.8" = 15.24 x 20.32 mm, 2 x 8 A4988-compatible footprint, exact left/right pin mapping, VM 4.75-28 V, VIO 3.3-5 V); Analog Devices / Trinamic TMC2209 datasheet (QFN-28) | Extra top-edge `DIAG` / `INDEX` pins omitted (standard 16-pin StepStick footprint only); exact trimmer and sense-resistor positions; no heatsink fitted; idle/peak current (10 / 2000 mA); mass (1.8 g); price ($4.50); not compared side-by-side with photos |
| `l9110s` — L9110S dual H-bridge motor driver module (blue) | 29.0 x 23.0 blue PCB (`#1d55b0`), 4 corner holes (3.0 mm dia), two 2-pin 5.08 mm screw terminals (north edge) + two SOIC-8 L9110S chips | South 1 x 6 header at 2.54 pitch: `B_1A` (silk `B-1A`), `B_1B` (`B-1B`), `GND`, `VCC`, `A_1A` (`A-1A`), `A_1B` (`A-1B`). North screw terminals (`contact: 'lead'`, facing north): `OB1`, `OB2`, `OA1`, `OA2`. `VCC` 2.5-12 V (`maxVoltage: 12`), logic max 5.5 V | LaskaKit / iFutureTech / Mokxi listings (29 x 23 mm blue board, 4 M3 holes, 6-pin header `B-1A, B-1B, GND, VCC, A-1A, A-1B`, dual L9110S SOIC-8 chips, two 2-way screw terminals, 2.5-12 V, 800 mA/ch) | Exact mounting hole insets (2.4 mm), screw terminal x/y offsets, SOIC-8 and LED coordinates; idle/peak current (5 / 1600 mA); mass (5.5 g); price ($1.50); not compared side-by-side with photos |
| `mosfet_driver_pwm` — Dual AOD4184 / D4184 MOSFET PWM trigger switch module (blue) | 34.0 x 17.0 blue PCB (`#1d55b0`), two TO-252 (DPAK) AOD4184 MOSFETs in parallel, two 2-pin 5.08 mm screw terminals | West screw terminals (`contact: 'lead'`, facing west): `VIN_POS` (`DC+`), `VIN_NEG` (`DC-`). East screw terminals (`contact: 'lead'`, facing east): `OUT_POS` (`OUT+`), `OUT_NEG` (`OUT-`). South 1 x 2 header: `TRIG` (`PWM`), `GND`. `internal: [['VIN_POS', 'OUT_POS'], ['VIN_NEG', 'GND']]`. Load 5-36 V (`maxVoltage: 36`), trigger 3.3-20 V (`maxVoltage: 20`) | Mokxi / Vanderwulp / ElectroLark specs (34 x 17 mm, dual parallel AOD4184, 5-36 V load, 3.3-20 V trigger, 15 A cont, low-side switching with VIN+ tied to OUT+ and GND tied to VIN-) | Exact terminal block and header coordinates, TO-252 positions, LED/resistor positions; no mounting holes drawn; idle/peak current (2 / 15000 mA); mass (6.0 g); price ($1.20); not compared side-by-side with photos |
| `rotary_encoder_ky040` — KY-040 EC11 rotary encoder module (black) | 31.0 x 19.0 black PCB (`#18191c`), EC11 encoder (12 x 12 x 6.5 mm body, M7 threaded bushing, 6 mm knurled D-shaft, ~30 mm total height) | West 1 x 5 header at 2.54 pitch (N->S): `CLK`, `DT`, `SW`, `VCC` (silk `+`), `GND`. `VCC` 3.3-5.5 V (`maxVoltage: 5.5`) | Joy-IT / iFutureTech / CirkitDesigner / 4dvolt specs (31 x 19 mm PCB, EC11 20-detent encoder, 6 mm shaft, ~30 mm total height, 5-pin silk order `CLK, DT, SW, +, GND`) | Exact EC11 base/bushing dimensions, mounting hole coordinates (two 3.0 mm holes at east corners), 10 kΩ pull-up resistor positions; idle/peak current (1 / 5 mA); mass (10 g); price ($1.50); not compared side-by-side with photos |
| `keypad_4x4` — 4 x 4 membrane matrix keypad (generic 69 x 76 mm) | Keypad 69.0 x 76.0 x 1.0 matte black membrane, 20.5 mm wide x 26 mm ribbon tail ending in 8-way 2.54 mm female housing (`contact: 'socket'`) | 8 female sockets (`contact: 'socket'`) at 2.54 pitch along X (W->E): `R1`, `R2`, `R3`, `R4`, `C1`, `C2`, `C3`, `C4` | SparkFun / CirkitDesigner / LastMinuteEngineers / Arduino docs (69 x 76 mm, 0.8-1.0 mm thick, 8-pin 2.54 mm female connector, exact order `R1, R2, R3, R4, C1, C2, C3, C4`) | Ribbon tail shortened to 26 mm (real ribbon is ~60-85 mm) to fit on the bench; exact key cap emboss height and colours; mass (7 g); price ($1.80); not compared side-by-side with photos |
| `touch_ttp223` — TTP223 capacitive touch switch module (red mini 15 x 11 mm) | 11.0 x 15.0 red PCB (`#b3262a`), 1.6 thick, circular touch pad on north half, SOT-23-6 TTP223 + A/B mode pads + status LED | South 1 x 3 header at 2.54 pitch (W->E): `VCC`, `IO` (silk `I/O`), `GND`. `VCC` 2.0-5.5 V (`maxVoltage: 5.5`) | Indiamart / HandsOnTec / Seeed / Robocraze TTP223 specs (15 x 11 mm red mini PCB, 2.0-5.5 V, `VCC, I/O, GND`, SOT-23-6 TTP223, A/B solder jumpers, active-high momentary default) | Exact touch pad diameter (7.6 mm), exact SMD component positions, pin order left-to-right; idle/peak current (0.01 / 5 mA); mass (1.0 g); price ($0.50); not compared side-by-side with photos |
| `limit_switch_kw11` — KW11-3Z roller-lever micro limit switch | 20.0 x 10.2 x 6.4 black PBT housing lying flat on bench, ~21 mm stainless hinge lever with 5 mm white roller on north edge, 3 flat solder tabs on south edge | 3 flat solder tabs (`contact: 'lead'`, `dir: [0, 0, 1]`): `COM` (x = -6.5), `NO` (x = 0.8), `NC` (x = 6.5). Resting closed: `internal: [['COM', 'NC']]` | Farnell / NZN Electronics / Harfington KW11-3Z specs (19.8-20.0 x 6.4 x 10.2 mm body, 5 mm roller, `C / NO / NC` flat solder lugs, ~4 mm tab length) | Exact tab x offsets (span 13 mm inside 20 mm body), lever rest angle, mounting hole positions; mass (2.0 g); price ($0.60); not compared side-by-side with photos |
| `slide_switch_spdt` — SS12D00G3 SPDT vertical miniature slide switch | 8.5 x 3.7 x 7.2 steel-framed body, 3.0 mm black handle (2 mm travel), 3 legs at 2.54 mm pitch bent into south bench feet | 3 loose legs (`contact: 'lead'`, `dir: [0, 0, 1]`) at 2.54 mm pitch: `A` (west), `COM` (centre), `B` (east). Shown switched to `A` (`internal: [['A', 'COM']]`) | Vimex / JLCPCB / Mouser SS12D00G3 specs (8.0-8.8 x 3.5-3.9 x 7.2 mm body, 3 mm handle, 2 mm travel, 2.54 mm pitch, 3 pins) | Bent-foot geometry on bench and shell crimp detail; mass (0.5 g); price ($0.20); not compared side-by-side with photos |
| `ir_remote_nec` — 21-key NEC IR remote transmitter (Arduino starter-kit style) | 40.0 x 86.0 x 6.5 matte dark-charcoal ABS shell, 5 mm IR LED recessed at north edge, 21 printed dome keys (7 x 3 grid) | No pins (hand-held 38 kHz NEC transmitter, CR2025 cell) | KitsGuru / RhydoLabz / ElectroPi / Robu specs (86 x 40 x 6.5 mm, 21-key NEC uPD6122 38 kHz, CR2025 coin cell) | Exact button legend grid, bezel curvature, underside battery tray seam; mass (15 g); price ($1.50); not compared side-by-side with photos |
| `trimpot_10k` — 10 kΩ single-turn trimmer potentiometer (Bourns 3362P style) | 6.6 x 6.6 x 4.6 blue body (`trimpot3362` from kit), white cross rotor, 3 legs formed into south feet at 2.54 mm pitch | `A` (CCW, west), `W` (Wiper, centre), `B` (CW, east), `contact: 'lead'`, `dir: [0, 0, 1]` | Existing `trimpot3362` in `src/viewport/kit/thruhole.ts` (6.6 x 6.6 x 4.6 mm); Bourns 3362P datasheet (2.54 mm pin spacing, 3 leads) | Bench leg bend out to inline south feet (real 3362P wiper pin is offset 2.54 mm back); mass (0.5 g); price ($0.25) |
| `rgb_led_5mm` — 5 mm RGB LED, common cathode (4 legs, clear/frosted dome) | 5.0 dia body, 5.8 flange with flat on red side (-x), 8.6 tall, 4 leads at 1.27 mm fanned to 2.54 mm bench feet; common cathode leg visibly longest (+1.7 mm) | `R` (Red anode, west), `GND` (Common cathode, longest leg), `G` (Green anode), `B` (Blue anode, east), `contact: 'lead'`, `dir: [0, 0, 1]` | Standard 5 mm 4-pin common-cathode RGB LED pinout (R, CC-longest, G, B; flat adjacent to R); matches existing `led_5mm` dome dimensions | Internal 3-die lead-frame simplified; fanned bench foot positions; mass (0.4 g); price ($0.20); not compared side-by-side with photos |
| `seg7_1digit` — 5161AS 0.56" single-digit 7-segment LED display (Common Cathode) | 12.6 x 19.0 x 8.0 black-top / light-grey-side body, 0.56" (14.2 mm) digit face with RDP, 2 x 5 pins at 2.54 pitch, 15.24 mm row spacing | 10 loose legs (`contact: 'lead'`). South row (pins 1-5, W->E, `dir: [0,0,1]`): `E`, `D`, `CC1`, `C`, `DP`. North row (pins 10-6, W->E, `dir: [0,0,-1]`): `G`, `F`, `CC2`, `A`, `B`. `internal: [['CC1', 'CC2']]` | 5161AS datasheet (12.6 x 19.0 x 8.0 mm, 14.2 mm digit height, 2.54 pitch, 15.24 row spacing, exact pins 1-10 mapping, common cathode pins 3 and 8 internally connected, Vf ~2.1-2.5 V) | Segment slant/stroke width on canvas decal; loose leg outward feet on bench; mass (2.0 g); price ($0.50); not compared side-by-side with photos |
| `rc522_rfid` — MFRC522 13.56 MHz RFID reader module (blue, 60 x 40 mm) | 60.0 x 40.0 blue PCB (`#1d55b0`), 1.6 thick, 4-turn rectangular copper loop antenna on east half, NXP MFRC522 QFN-32 + 27.12 MHz crystal | West 1 x 8 header at 2.54 pitch (N->S): `SDA`, `SCK`, `MOSI`, `MISO`, `IRQ`, `GND`, `RST`, `VCC_3V3` (silk `3.3V`). `VCC_3V3` strictly 2.5-3.6 V (`maxVoltage: 3.6`) | DigiKey / Osoyoo / Tinkered.ai / MicrocontrollersLab specs (59.9 x 39.7 mm ≈ 60 x 40 mm blue PCB, 8-pin exact order `SDA, SCK, MOSI, MISO, IRQ, GND, RST, 3.3V`, strict 3.3 V supply, NXP MFRC522 QFN-32, 27.12 MHz crystal) | Loop antenna turn geometry (4 concentric traces); exact passive coordinates; mounting holes omitted; idle/peak current (13 / 30 mA); mass (10 g); price ($2.50); not compared side-by-side with photos |
| `hm10_ble` — HM-10 BLE 4.0 module on 6-pin base board (blue, like HC-05) | 37.0 x 16.0 blue base PCB (`#1d55b0`), 27.0 x 13.0 x 0.8 castellated CC2541 core daughterboard with PCB meander antenna on north end | South 1 x 6 header at 2.54 pitch (W->E): `STATE`, `RXD`, `TXD`, `GND`, `VCC`, `BRK`. `VCC` 3.6-6.0 V (`maxVoltage: 6.0`, onboard 3.3 V LDO), `RXD`/`TXD` 3.3 V logic (`maxVoltage: 3.6`) | Mouser / iFutureTech / Tinkered.ai / Yavilevich HM-10 specs (37 x 16 mm base, 27 x 13 mm core, 6-pin order `STATE, RXD, TXD, GND, VCC, BRK`, 3.6-6 V supply via base LDO, 3.3 V UART logic) | Exact SMD part positions on base board and daughterboard; idle/peak current (9 / 30 mA); mass (4.0 g); price ($4.50); not compared side-by-side with photos |
| `lora_sx1278` — Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa module on 2.54 mm breadboard adapter | 32.0 x 24.0 blue adapter PCB (`#1d55b0`) carrying 17.0 x 16.0 x 3.2 castellated metal-shielded Ra-02 core with IPEX connector and soldered brass helical spring antenna at north-east edge | Two 1 x 8 headers at 2.54 pitch, rows 27.94 apart (W and E). West (N->S, pins 1-8): `GND`, `VCC_3V3` (`3.3V`), `RST`, `DIO0`, `DIO1`, `DIO2`, `DIO3`, `GND_2` (`GND`). East (N->S, pins 16-9): `NSS`, `MOSI`, `MISO`, `SCK`, `DIO5`, `DIO4`, `GND_3` (`GND`), `ANT`. `VCC_3V3` and SPI pins strictly 3.3 V (`maxVoltage: 3.6`) | Ai-Thinker Ra-02 datasheet / DigiKey / iFutureTech / Tinkered.ai (Ra-02 core 17.0 x 16.0 x 3.2 mm, 16 castellated pins 2.0 mm pitch, exact pin 1-16 mapping, 2.5-3.7 V non-5V-tolerant, IPEX + ANT pad) | Adapter PCB outer size (32 x 24 mm, 27.94 mm row spacing — generic breakout size varies by vendor); spring antenna coil diameter/length; idle/peak current (12 / 120 mA); mass (5.0 g); price ($5.00); not compared side-by-side with photos |
| `rf433_tx_rx` — 433 MHz ASK RF TX/RX pair (FS1000A + XY-MK-5V) | One combined kind holding both boards side by side (12 mm gap) so one catalog entry matches the 42-part lane list: FS1000A TX (19.0 x 19.0 mm green PCB, west) + XY-MK-5V RX (30.0 x 14.0 mm green PCB, east) | TX south 1 x 3 header (W->E): `TX_DATA` (`DATA`), `TX_VCC` (`VCC`, 3-12 V, `maxVoltage: 12`), `TX_GND` (`GND`). RX south 1 x 4 header (W->E): `RX_VCC` (`VCC`, 5 V, `maxVoltage: 5.5`), `RX_DATA1` (`DATA`), `RX_DATA2` (`DATA`), `RX_GND` (`GND`). `internal: [['RX_DATA1', 'RX_DATA2']]` | BerryBase / iFutureTech / Datasheethub / KitsGuru (FS1000A 19 x 19 mm, `DATA, VCC, GND`, 3-12 V; XY-MK-5V 30 x 14 mm, `VCC, DATA, DATA, GND`, 5 V, dual tied DATA pins) | Combined two-board spacing (12 mm gap); exact SAW resonator, coil, and LM358 SOIC-8 placements; note `circuit.ts` joins all `gnd`-role pins on a single component so TX_GND and RX_GND share a net when placed as one part; mass (6.0 g); price ($1.80); not compared side-by-side with photos |
| `ft232rl_usb_ttl` — Red FT232RL Mini-USB to TTL serial adapter (jumper set to 3.3 V) | 36.0 x 18.0 red PCB (`#b3262a`), Mini-USB B receptacle west, SSOP-28 FT232RL IC, 3-pin 3.3 V / 5 V selector jumper shown bridged on 3.3 V, PWR/TX/RX SMD LEDs | East 1 x 6 header at 2.54 pitch (N->S): `DTR`, `RX` (`RXD`), `TX` (`TXD`), `VCC` (`power_out`, 3.3 V nominal with jumper on 3.3 V, `maxVoltage: 3.6`), `CTS`, `GND` | WatElectronics / Robu / Manuals.plus / iFutureTech (36 x 18 mm red PCB, Mini-USB, 6-pin exact order `DTR, RX, TX, VCC, CTS, GND`, 3.3 V / 5 V selector jumper); FTDI FT232RL datasheet (SSOP-28) | Jumper shown set to 3.3 V; Mini-USB shell dimensions simplified; exact LED and passive coordinates; idle/peak current (15 / 50 mA); mass (5.0 g); price ($2.50); not compared side-by-side with photos |
| `ball_caster` — Pololu 1/2" metal ball caster wheel (#953) | 12.7 mm (1/2") chrome steel ball held in black ABS retainer housing on a 22.0 x 16.0 mm mounting flange (13.5 mm total height), two 2.2 mm M2 mounting holes 14.7 mm apart | No pins (mechanical part for 2WD/3WD chassis; drawn flange-down on bench so steel ball and mounting holes stay visible) | Pololu #953 product page and TME (12.7 mm ball, 13.5 mm height without spacers, 14.7 mm / 0.58" mounting hole centre spacing, M2/#2 holes) | Exact flange outer contour and three retainer clip tabs; mass (8.0 g); price ($2.50); not compared side-by-side with photos |
| `uln2003_array` — ULN2003 Darlington transistor array breakout board (blue, standalone) | 35.0 x 32.0 blue PCB (`#1d55b0`), shares `ULN2003_BOARD` outline and 4 corner M3 holes, DIP-16 ULN2003APG, 4 red phase LEDs A-D, power jumper cap, open-top white 5-pin JST XH output header north | West 1 x 4 header: `IN1`, `IN2`, `IN3`, `IN4`. South 1 x 2 power header: `GND` (`-`), `VCC` (`+`, 5-12 V, `maxVoltage: 12`). North 5-pin JST XH header at 2.5 mm pitch (`contact: 'header'`): `OUT1`, `OUT2`, `OUT3`, `OUT4`, `COM`. `internal: [['VCC', 'COM']]` | Tinkered.ai / StemVolt / iFutureTech / existing `ULN2003_BOARD` (35 x 32 mm board, DIP-16 ULN2003, `IN1-IN4`, `+/-` 5-12 V, 4 LEDs, 5-pin JST XH 2.5 mm pitch `OUT1-OUT4 + COM`) | Blue mask hex (`#1d55b0`); JST XH pin tips raised to standard 8.5 mm above board inside open white shroud so DuPont sockets land without clipping walls; idle/peak current (5 / 500 mA); mass (6.0 g); price ($1.20); not compared side-by-side with photos |
| `toggle_switch_spdt` — MTS-102 SPDT mini toggle switch | 13.0 x 10.0 x 8.0 blue bakelite body resting flat on bench, M6x0.75 threaded bushing (9.0 mm long) + hex panel nut + washer north, 10.5 mm chrome bat lever tilted 18 deg toward `A`, 3 flat solder lugs south | 3 flat solder lugs (`contact: 'lead'`, `dir: [0, 0, 1]`) at 4.7 mm pitch: `A` (west), `COM` (centre), `B` (east). Shown switched to `A` (`internal: [['A', 'COM']]`) | AgElectronica / Microscale / Probots / GME MTS-102 datasheets (13 x 8 x 10 mm body, M6x0.75 bushing 9-9.5 mm, 10.4-10.7 mm lever 3 mm dia, 3 pins at 4.7-4.8 mm pitch, 6 A 125 VAC) | Drawn lying flat on its 8 mm thick side so lugs point straight south for clean bench wiring; exact hex nut thickness; mass (5.5 g); price ($0.80); not compared side-by-side with photos |
| `dip_switch_4` — 4-position through-hole DIP switch (CTS 206-4 style, red) | 9.8 x 12.5 x 6.5 red housing seated 1.6 mm above bench with 4 white recessed slide actuators + silk `ON / 1 2 3 4`, 2.54 mm pitch, 7.62 mm row spacing, bench feet at +-5.8 mm | 8 loose legs (`contact: 'lead'`). West (N->S): `SW1A`, `SW2A`, `SW3A`, `SW4A`. East (N->S): `SW1B`, `SW2B`, `SW3B`, `SW4B` (all shown OFF) | DigiKey / CTS 206-4 / Switches.in datasheets (12.34-12.70 x 9.7-10.0 x 7.5 mm, 2.54 mm pitch, 7.62 mm row spacing) | Loose-leg bench splay geometry; exact actuator recess depth; mass (1.2 g); price ($0.40); not compared side-by-side with photos |
| `reed_switch` — Magnetic reed switch sensor module (blue LM393) | 32.0 x 14.0 blue PCB (`#1d55b0`), 3.1 mm mounting hole, glass-encapsulated NO reed switch (13.0 x 2.2 mm) mounted across east edge, LM393 SOIC-8 + blue 3296W trimmer + 2 LEDs | West 1 x 4 header at 2.54 pitch (N->S): `VCC` (3.3-5.5 V, `maxVoltage: 5.5`), `GND`, `DO`, `AO` | Components101 / HandsOnTec / Robu / Shokitech specs (32 x 14 mm blue PCB, M3 hole, LM393 comparator, glass reed tube, trimmer pot, `VCC, GND, DO, AO`, 3.3-5 V) | Exact glass tube dimensions (13 x 2.2 mm) and mounting orientation across east edge; mounting hole coordinate; idle/peak current (5 / 15 mA); mass (3.5 g); price ($1.20); not compared side-by-side with photos |
| `touch_mpr121` — Adafruit MPR121 12-key capacitive touch breakout (black) | 33.0 x 19.2 black PCB (`#18191c`), two 2.5 mm north corner holes, QFN-20 MPR121 + SOT-23 3.3 V regulator + two I2C level-shift FETs | North 1 x 7 header (W->E): `VIN` (`maxVoltage: 5.5`), `V3O` (silk `3Vo`, `power_out` 3.3 V), `GND`, `ADDR`, `SDA`, `SCL`, `IRQ`. South 1 x 12 electrode header (W->E): `E0`..`E11` (silk `0`..`11`) | Adafruit / Arrow / Pinout.cc / Mouser MPR121 specs (33.0 x 19.2 mm black PCB, two 2.5 mm holes, 3-5 V VIN with onboard 3.3 V reg, QFN-20 MPR121, 12 electrodes 0-11 + 7 control pins) | Exact header x offsets and hole coordinates; STEMMA QT side connectors omitted (original 1982 layout); idle/peak current (1 / 5 mA); mass (2.5 g); price ($7.95); not compared side-by-side with photos |
| `led_bargraph_10` — 10-segment LED bar graph (Broadcom HDSP-48xx 20-pin DIP, red) | 10.16 x 25.40 x 6.10 matte dark-grey housing seated 1.6 mm above bench with 10 stacked frosted red diffuser bars, 2.54 mm pitch, 7.62 mm row spacing, bench feet at +-6.0 mm | 20 loose legs (`contact: 'lead'`). West (N->S, pins 1-10): `A1`..`A10` (anodes). East (N->S, pins 20-11): `K1`..`K10` (cathodes) | Broadcom HDSP-48xx datasheet (25.40 x 10.16 x 6.10 mm, 2.54 mm pitch, 7.62 mm row spacing, 20-pin DIP, 10 stacked bars) | Exact diffuser bar cutout dimensions; loose bench leg bend; mass (3.0 g); price ($0.90); not compared side-by-side with photos |
| `nrf24l01_palna` — nRF24L01+ PA+LNA 2.4 GHz transceiver with SMA whip antenna | 41.0 x 15.5 black PCB (`#18191c`) with nickel RF shield can, edge-mounted gold SMA jack east, articulated matte-black 2.4 GHz whip antenna hinged upright (~46 mm tall) | West 2 x 4 header at 2.54 pitch (matches `NRF24_MODULE` order): Row 1 (`GND`, `CE`, `SCK`, `MISO`), Row 2 (`VCC`, `CSN`, `MOSI`, `IRQ`). `VCC` strictly 1.9-3.6 V (`maxVoltage: 3.6`), SPI pins 5 V tolerant (`maxVoltage: 5.25`) | HandsOnTec / Mantech / Sharvielectronics / Elechouse specs (41 x 15.5 mm PCB, SMA connector, exact 2 x 4 nRF24L01+ pinout, strict 3.3 V VCC, 5 V tolerant SPI, RF shield can) | Exact shield can size (16.5 x 11.8 x 2.6 mm), SMA overhang (8 mm), shortened whip length (~46 mm vs ~95 mm) for bench framing; idle/peak current (15 / 115 mA); mass (14 g); price ($4.50); not compared side-by-side with photos |
| `hc12_433` — HC-12 433 MHz SI4463 UART transceiver with helical spring antenna | 27.8 x 14.4 green PCB (`#1a7a3a`), Si4463 QFN-20 + STM8S003 TSSOP-20 + SMD crystal + brass helical spring antenna soldered upright at east `ANT` pad | West 1 x 5 header at 2.54 pitch (N->S): `VCC` (3.2-5.5 V, `maxVoltage: 5.5`), `GND`, `RXD`, `TXD`, `SET` | Elecrow / HC-12 official datasheet (27.8 x 14.4 mm, 5-pin 2.54 mm pitch `VCC, GND, RXD, TXD, SET`, 3.2-5.5 V, up to 100 mA TX, spring antenna at ANT pad) | Exact IC and passive positions on PCB; spring antenna coil turns/dimensions; idle/peak current (16 / 100 mA); mass (3.5 g); price ($4.50); not compared side-by-side with photos |
| `pn532_nfc` — Elechouse PN532 NFC RFID module V3 (red board) | 42.7 x 40.4 red PCB (`#b3262a`), 4 corner 2.2 mm holes, 4-turn copper loop antenna on east/south zone, QFN-40 PN532 + SMD crystal + 2-pos SMD DIP switch (shown in I2C mode: SW1 ON, SW2 OFF) | West 1 x 4 header (I2C/HSU, N->S): `GND`, `VCC` (3.3-5.5 V, `maxVoltage: 5.5`), `SDA` (`SDA/TX`), `SCL` (`SCL/RX`). North 1 x 6 SPI/aux header (W->E): `SCK`, `MISO`, `MOSI`, `SS`, `IRQ`, `RSTO` | Elechouse PN532 V3 manual (42.7 x 40.4 mm red PCB, 2-pos DIP switch `SW1/SW2` for HSU/I2C/SPI, 4-pin `GND, VCC, SDA/TX, SCL/RX`, SPI pins `SCK, MISO, MOSI, SS` + `IRQ, RSTO`, 3.3-5 V) | Exact header positions, 4 mounting hole coordinates, antenna loop turns and passive positions; idle/peak current (25 / 120 mA); mass (8.0 g); price ($6.50); not compared side-by-side with photos |
| `mcp2515_can` — MCP2515 + TJA1050 CAN bus module (blue) | 40.0 x 28.0 blue PCB (`#1d55b0`), 4 corner M3 holes, SOIC-18 wide MCP2515 + SOIC-8 TJA1050 + 8 MHz HC-49S crystal + J1 120 ohm jumper + east 2-pin 5.08 mm screw terminal | West 1 x 7 header at 2.54 pitch (N->S): `INT`, `SCK`, `SI`, `SO`, `CS`, `GND`, `VCC` (5 V, `maxVoltage: 5.5`). East 2-pin screw terminal (`contact: 'lead'`, facing east): `CANH` (`H`), `CANL` (`L`) | HandsOnTec / Components101 / CircuitLens / KitsGuru specs (40 x 28 mm blue PCB, 8 MHz crystal, SOIC-18 MCP2515, SOIC-8 TJA1050, 7-pin exact order `INT, SCK, SI, SO, CS, GND, VCC`, 5 V supply, 2-pin `CANH/CANL` screw terminal, J1 120 ohm jumper) | Exact hole coordinates (3 mm at corners inset 2.8 mm), exact IC/crystal coordinates; idle/peak current (10 / 50 mA); mass (8.5 g); price ($2.50); not compared side-by-side with photos |
| `max485_rs485` — MAX485 TTL-to-RS485 transceiver module (blue) | 44.0 x 14.0 blue PCB (`#1d55b0`), SOIC-8 MAX485 + east 2-pin 5.08 mm screw terminal + 4 resistors + power LED | West 1 x 4 header (N->S): `RO`, `RE`, `DE`, `DI`. East-mid 1 x 4 header (N->S): `VCC` (5 V, `maxVoltage: 5.5`), `B`, `A`, `GND`. East screw terminal (`contact: 'lead'`, facing east): `BUS_A` (`A`), `BUS_B` (`B`). `internal: [['A', 'BUS_A'], ['B', 'BUS_B']]` | FactoryForward / Robu / CirkitDesigner / ElectroBoat specs (44 x 14 mm blue PCB, SOIC-8 MAX485, west `RO, RE, DE, DI`, east `VCC, B, A, GND` + 2-pin 5.08 mm screw terminal for A/B, 5 V supply) | Exact header and screw terminal x offsets and passive coordinates; idle/peak current (5 / 60 mA); mass (5.0 g); price ($1.20); not compared side-by-side with photos |
| `w5500_ethernet` — W5500 hardware TCP/IP Ethernet module (blue, 55 x 28 mm) | 55.0 x 28.0 blue PCB (`#1d55b0`), 4 corner M3 holes, shielded RJ45 MagJack overhanging west edge (21.2 x 16.0 x 13.5 mm) with green/yellow LED windows, LQFP-48 W5500 + 25 MHz crystal + AMS1117-3.3 SOT-223 | East 2 x 5 header at 2.54 pitch: Row W (`NC`, `INT`, `RST`, `GND`, `V5`), Row E (`SCLK`, `SCS`, `MOSI`, `MISO`, `V33`). `V5` (`maxVoltage: 5.5`), `V33` (`maxVoltage: 3.6`), SPI pins 5 V tolerant (`maxVoltage: 5.5`) | Nettigo / Components101 / Merkles / WIZnet W5500 specs (55 x 28 mm blue PCB, RJ45 jack, LQFP-48 W5500, onboard AMS1117-3.3, 2 x 5 header `NC/SCLK, INT/SCS, RST/MOSI, GND/MISO, 5V/3V3`, 5 V tolerant SPI) | Exact RJ45 jack outer dimensions and LED window positions; exact crystal/IC/hole positions; idle/peak current (130 / 180 mA); mass (16 g); price ($5.50); not compared side-by-side with photos |
| `i2c_expander_pcf8574` — PCF8574 8-bit I2C I/O expander module (red, 48 x 16 mm) | 48.0 x 16.0 red PCB (`#b3262a`), SOIC-16 PCF8574T + 3 x 3-pin address jumpers (`A0-A2`) + red power LED | West 1 x 4 I2C header (N->S): `VCC` (2.5-6.0 V, `maxVoltage: 6.0`), `GND`, `SDA`, `SCL`. East 1 x 4 pass-through I2C header: `VCC_OUT`, `GND_OUT`, `SDA_OUT`, `SCL_OUT` (`internal` bridged to west). South 1 x 9 I/O header (W->E): `P0`..`P7`, `INT` | TI PCF8574 datasheet (SOIC-16, 2.5-6.0 V, 8 I/O `P0-P7` + `INT`); KitsGuru / Technolab / Waveshare specs (48 x 16 mm red PCB, I2C pass-through headers + `P0-P7` + `A0-A2` address jumpers) | Exact jumper block coordinates and south header offset; idle/peak current (1 / 25 mA); mass (4.5 g); price ($1.80); not compared side-by-side with photos |
| `mux_cd74hc4067` — CD74HC4067 16-ch analog/digital mux breakout (blue, 41 x 18 mm) | 41.0 x 18.0 blue PCB (`#1d55b0`), 24-pin SSOP/TSSOP CD74HC4067 IC, decoupling cap | North 1 x 16 channel row at 2.54 pitch (W->E): `C0`..`C15`. South 1 x 8 control row at 2.54 pitch (W->E): `GND`, `VCC` (2.0-6.0 V, `maxVoltage: 6.0`), `EN`, `S0`, `S1`, `S2`, `S3`, `SIG` | SparkFun BOB-09056 / Bastelgarage / EngineersToy / PinoutDB (41 x 18 mm, 24 pins as 1 x 16 `C0-C15` + 1 x 8 `GND, VCC, EN, S0, S1, S2, S3, SIG`, 2.0-6.0 V) | Exact row-to-row spacing (14.4 mm inside 18 mm width); exact chip orientation and cap position; idle/peak current (0.1 / 10 mA); mass (3.5 g); price ($1.50); not compared side-by-side with photos |
| `optocoupler_pc817` — PC817 1-channel optocoupler isolation module (green) | 38.0 x 16.5 green PCB (`#1a7a3a`), DIP-4 PC817/EL817 optocoupler, input LED + resistors, west 2-pin and east 3-pin 5.08 mm screw terminals | West 2-pin screw terminal (`contact: 'lead'`, facing west): `IN` (`IN+`, 3.3-5.5 V, `passive`), `GND_IN` (`IN-`, `passive` so `circuit.ts` keeps input side galvanically isolated from output `GND_OUT`). East 3-pin screw terminal (facing east): `V1` (`VCC`, 1.8-24 V, `maxVoltage: 24`), `OUT`, `GND_OUT` (`GND`, `gnd`) | Robu / iFutureTech / CirkitDesigner specs (green 1-ch PC817 board, DIP-4 PC817, 3-5 V input, 1.8-24 V output, screw terminals `IN+, IN-` and `V1, OUT, GND`) | Board widened to 38 x 16.5 mm so the 3-way 5.08 mm terminal (15.24 mm) sits cleanly inside the board edges; exact terminal/DIP coordinates; `GND_IN` typed `passive` to preserve isolation in circuit analysis; idle/peak current (5 / 20 mA); mass (5.5 g); price ($1.20); not compared side-by-side with photos |
| `screw_terminal_2p` — 2-pin 5.08 mm PCB screw terminal block (KF301, standalone) | 10.16 x 7.5 x 10.0 blue PBT block (`screwTerminal` from kit), 5.08 mm pitch, wire entries facing south (+Z) | 2 wire entries (`contact: 'lead'`, `dir: [0, 0, 1]`): `T1` (west, x = -2.54), `T2` (east, x = +2.54) at y = 3.4 mm | Existing `screwTerminal` in `src/viewport/kit/thruhole.ts` (5.08 mm pitch, 7.5 mm deep, 10 mm tall, KF301 style) | Bottom soldered PCB pin stubs omitted so block sits flush on bench; mass (2.5 g); price ($0.20) |
| `ultrasonic_mount` — HC-SR04 L-mounting bracket (blue acrylic) | 50.0 wide x 26.0 tall vertical face (3.0 mm thick) + 50.0 x 15.0 base foot with side gussets, two 16.5 mm transducer cutouts 26.0 mm centre-to-centre + four 1.8 mm HC-SR04 corner holes, two M3 base holes 30.0 mm apart | No pins (mechanical bracket; transducer cutout spacing and corner holes read directly from `HCSR04` in `boardGeometry.ts`) | Existing `HCSR04` in `src/catalog/boardGeometry.ts` (45 x 20 mm board, 16 mm transducers 26 mm apart, 1.6 mm corner holes at +-20.9 x +-8.4 mm) | Bracket outer wall thickness (3 mm), base depth (15 mm), corner radii, gussets, translucent blue acrylic colour; mass (5.0 g); price ($1.00) |
| `sim800l_gsm` — SIM800L red mini GSM/GPRS module with helical spring antenna | 25.0 x 23.0 red PCB (`#b3262a`) raised 3.5 mm above bench over underside micro-SIM metal tray, SIM800L nickel RF shield can, IPEX socket + brass helical spring antenna at north-west `NET`, tantalum bulk cap + status LED | Two 1 x 6 headers at 2.54 pitch, rows 20.32 apart (W and E). West (N->S): `NET`, `VCC` (strictly 3.4-4.4 V, `maxVoltage: 4.4`, 2 A bursts), `RST`, `RXD` (`maxVoltage: 3.6`), `TXD` (`maxVoltage: 3.6`), `GND`. East (N->S): `RING`, `DTR`, `MICP` (`MIC+`), `MICN` (`MIC-`), `SPKP` (`SPK+`), `SPKN` (`SPK-`) | Tinkered.ai / Nettigo / e-Gizmo / KitsGuru specs (25 x 23 mm red PCB, 2 x 6 pins in exact order `NET, VCC, RST, RXD, TXD, GND` and `RING, DTR, MIC+, MIC-, SPK+, SPK-`, strictly 3.4-4.4 V supply, 2 A burst current, spring antenna) | Exact row spacing (20.32 mm inside 25 mm width), underside micro-SIM cage simplified as low metal box holding board up, shield can trimmed to 11.6 x 13.8 mm to clear pin labels, exact SMD cap/LED/antenna positions; idle/peak current (20 / 2000 mA); mass (5.0 g); price ($6.50); not compared side-by-side with photos |

## Known differences from the real parts

- The Arduino Uno R3, Leonardo and Mega have female headers, as the real boards do; a wire ends in a male DuPont pin
  pushed into the socket (`contact: 'socket'`).
- Header pins point up on every module so DuPont sockets can be pushed on from above; real modules usually ship with
  the header pointing down. The HC-SR04 uses a straight header pointing back.
- Parts are procedural models from datasheet numbers and photos, not manufacturer CAD files; hidden details
  (underside parts, internal structure) are simplified.
- Values marked "from general knowledge" above were not re-checked against a source in this round.
