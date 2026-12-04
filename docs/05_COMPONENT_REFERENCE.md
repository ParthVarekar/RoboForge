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

Dimensions are in millimetres. Board coordinates run east and south from the north-west PCB corner. Header order is given from the component side. Values estimated from images are identified as estimates. Values still missing are marked **not checked against a source** and can be filled in when a dimension is selected for the model.

| Part and version | Outline, mounting and appearance | Connections in physical order | Electrical reference and proposed simulation |
| --- | --- | --- | --- |
| `oled_sh1106_13` — ETT OLED 1.3 I2C WHITE, blue PCB marked `1.30"IIC` | The ETT drawing gives a 35.50 × 33.70 PCB and four Ø3.00 holes. Hole centres are at x = 2.00 and 33.50, y = 3.00 and 31.70, using the drawing's symmetric x positions. The south cutout clears the folded amber flex. The black panel occupies most of the face. The rear photo shows the flex fanout, a diode and a strip of passives. [ETT manufacturer guide, photos p. 1 and drawing p. 3][ett] | North row, west to east: `VDD`, `GND`, `SCK`, `SDA`, starting at (13.94, 1.30) with 2.54 pitch, per the ETT drawing and the four joints counted in the photos. `SCK` is I²C clock. Use upright `header` contacts in the bench model. | ETT specifies 3.3–5 V and 8 mA in operation. The panel is white on black at 128 × 64. The SH1106 has 132 × 64 display RAM. Model the two-column offset by displaying RAM columns 2–129, then test the visible edges. Planned scope is I²C drawing and the visible monochrome pixels. Other interface modes and charge-pump behaviour are outside that scope. [ETT manufacturer guide][ett] [Sino Wealth SH1106 datasheet][sh1106] |
| `relay_2ch` — SainSmart 101-70-100, black PCB with two blue SRD-05VDC-SL-C relays and a three-way coil jumper header | SainSmart's introductory sheet gives 50.5 × 38.5 × 18.5 overall and 31 g. With terminals north, the PCB is 38.5 wide and 50.5 deep. Four corner holes, blue screw blocks and top-side optocouplers, glass diodes and status LEDs are visible in the photos. The rear shows solder joints and traces. The Songle package drawing gives a relay case of 19 × 15.5 × 15.3 max. [SainSmart introductory sheet][relay2-intro] [Top][relay2-top] [Side][relay2-side] [Underside][relay2-rear] [Songle package drawing][srd] | South edge, west bank west to east: `JD-VCC`, `VCC`, `GND`. East bank west to east: `GND`, `IN1`, `IN2`, `VCC`. North edge: K1 then K2, each `NC`, `COM`, `NO` west to east, as read from the switch symbols. The photos and schematic account for 7 `header` and 6 `lead` contacts. Screw wire entries face north. The photo shows the jumper installed across `JD-VCC` and `VCC`. [SainSmart top photo][relay2-top] [SainSmart schematic archive][relay2-sch] | 5 V version with active-low inputs. SainSmart quotes 15–20 mA per input and the Songle sheet gives a 0.36 W nominal coil, equivalent to 72 mA at 5 V per energized coil. Plan independent SPDT state and channel indicators, with the pictured jumper configuration documented. Scope excludes mains load, contact bounce and coil transients. [SainSmart module specification][relay2] [Songle datasheet][srd] |
| `relay_4ch` — SainSmart 101-70-101, blue/teal PCB with four blue SRD-05VDC-SL-C relays and a two-way coil jumper header | The top photograph shows a PCB approximately 75 × 50 by scaling the screw row with nominal 5.08 pitch. This is a working estimate for the photographed version. Four corner holes, two pairs of blue screw blocks, four top-side drivers, diodes, optocouplers and LEDs. The gallery's blue underside shows solder joints, heavy contact traces and isolation slots. The Songle package is 19 × 15.5 × 15.3 max. [Straight-on top][relay4-top] [Terminal side][relay4-side] [Underside][relay4-rear] [Songle package drawing][srd] | South logic header, west to east: `GND`, `IN1`, `IN2`, `IN3`, `IN4`, `VCC`. East coil jumper, north to south: `JD-VCC`, `VCC`. North edge, west to east: K1, K2, K3, K4. Each group is `NC`, `COM`, `NO` in this view, as shown by the switch symbols. The photos and schematic account for 8 `header` and 12 `lead` contacts. Screw wire entries face north. [SainSmart top photo][relay4-top] [SainSmart schematic archive][relay4-sch] | 5 V version with active-low inputs. SainSmart quotes 15–20 mA per input. Songle's 0.36 W nominal coil is equivalent to 72 mA at 5 V per energized coil. Plan independent SPDT state and indicator per channel. Scope excludes mains load, contact bounce and coil transients. [SainSmart module specification][relay4] [Songle datasheet][srd] |
| `buzzer_passive` — Joy-IT SensorKit KY-006, black right-angle-header PCB with the `S` mark | Joy-IT lists 18.5 × 15. The product photos show a black can with a circular sound port and a black PCB with two circular plated features on the edge opposite the header. The photos show the board edge and connector bend. [Joy-IT current product photo and data][ky-doc] [Joy-IT older product photo and pinout, pp. 34–35][ky-old] | Orient the header east. North to south: `GND`, `+V`, `S`. Three `header` contacts, tips pointing east. The centre terminal appears in Joy-IT's pinout. Its electrical connection on this PCB revision is unverified. Joy-IT's Pico example leaves it open, so the tone path should work from `S` and `GND`. [Joy-IT pinout and Pico connection table][ky-doc] | Joy-IT lists 3.3–5 V and a 1.5–2.5 kHz tone generation range. In simulation, pitch follows `tone()` and stops on `noTone()` or expiry. A static HIGH should produce no sustained pitch. The piezo response curve and loudness are outside the model. [Joy-IT product data][ky-doc] |
| `servo_fs90r` — FEETECH FS90R analog original V1.0, translucent blue housing and white double-arm horn | Drawing gives 22.5 × 12.1 body, 23.4 to the lid, 27.7 to the boss and 30.7 to the spline tip before adding the horn. Tab span 32.3, mounting holes Ø2.2 at 27.7 spacing, tab height 16.7–19.2, shaft 8.7 from the nearest tab hole, spline Ø4.86 with 21 teeth. Photo shows the base adjustment recess and screws, with the shell resting on its base. [FEETECH drawing, p. 2][fs-doc] [Angled and side photos][fs-pics] [V1.0 base view][fs-base] | Three sockets in the black JR-style lead connector. From the brown-wire end toward the orange-wire end: GND (brown), V+ (red), signal (orange). Use `socket` at the mating face. Source lists a 250 ± 5 cable. A shortened bench cable is planned. [FEETECH specifications, p. 1][fs-doc] [Pololu connector photo][fs-pics] | FEETECH V1.0 lists 4.8–6 V, 5–6 mA stopped, 700–800 mA stalled and 80–100 rpm unloaded across the two listed supplies. Pololu's current listing quotes different speeds, so use the V1.0 datasheet for the model. Pulses span 700–2300 µs, with a 1500 µs stop point and a 90 µs deadband. Seen from above the output shaft, shorter pulses turn clockwise and longer pulses counterclockwise. Plan signed speed and rotation over time, omitting stall and load dynamics and trim adjustment. [FEETECH V1.0 specification][fs-doc] [Pololu listing][fs-list] |
| `dht11` — older Aosong four-lead resistive DHT11, loose blue package | The older Aosong drawing shows a 12 × 15.5 × 5.5 case with four straight leads, each extending 8 mm below the body. The front, side and rear photos show the vented blue shell, plain base and exposed leads. No board, connector or mounting holes. The bench model uses bent solder feet so the package can stand by itself. [Aosong drawing and specification][dht-doc] [Front, rear and side photos][dht-pics] | Facing the grille, left to right: power (`VDD` in Aosong's drawing), `DATA`, `NC`, `GND`. Pitch 2.54, four `lead` contacts. Pin 3 is physically present and has no electrical function. [Aosong pin description and drawing][dht-pins] | The older resistive-element datasheet gives 3.3–5.5 V, 0–50 °C and 20–90% RH, at 1 °C and 1% RH resolution. Plan to reuse library reads with these limits and whole values. Physical bus timing, checksum and sensor lag are outside the model. [Aosong older English datasheet][dht-doc] |

### Values still to verify

| Part | **Not checked against a source** |
| --- | --- |
| `oled_sh1106_13` | PCB and glass thickness, glass and visible-window placement and dimensions, exact flex width and cutout dimensions, component package dimensions and centres, foot clearance, connector overhang in the supplied assembly, measured idle and peak current, mass and price. The ETT photos are face and underside views. A same-version side photograph is still missing. |
| `relay_2ch` | Nominal 2.54 header and 5.08 screw pitch are proposed using common kit geometry and image scale. Board thickness, corner radii, hole centres and diameters, bank spacing, connector coordinates and overhang, LED colour when lit, assembled idle and peak draw, and maximum coil and logic input voltages are unverified. |
| `relay_4ch` | Approximate 75 × 50 PCB is scaled from the top photo and has no same-revision dimensioned drawing. An older write-up gives 75 × 55 × 20, which remains unverified for the pictured top revision. Also unverified are 2.54 header and 5.08 screw pitch, PCB thickness, hole positions and diameters, isolation slot dimensions, connector coordinates and overhang, mask finish, lit LED colour, mass, assembled idle and peak current, and maximum coil and logic input voltages. [Older SainSmart board notes at BYU][relay4-size] |
| `buzzer_passive` | Nominal 2.54 pitch, header pin height and overhang, PCB thickness, whether the two plated features are open mounting holes and their positions and diameters, can diameter, height and port diameter, underside layout and whether the centre `+V` terminal is electrically connected on this revision, idle and peak draw, mass and price. |
| `servo_fs90r` | Proposed 2.54 JR socket pitch, housing dimensions and overhang, shortened lead length and routing, boss's second lobe, shell radius, horn hole pattern and horn dimensions, screw and trim recess dimensions, and whether the published deadband tolerance is symmetric on each unit. |
| `dht11` | Pin cross section and depth offset, bent-foot reach and lift, grille openings and wall thickness, case corner radius, internal sensing element dimensions, mass, and the exact resistive revision's idle and peak draw. The front, rear and side photos establish shape and counts. |

**SH1106 bench model.** Wiring only. The I²C pins and VDD voltage rating are in the circuit check. The screen stays dark pending a shared runtime display route. The upright headers use the studio's standard 8.5 mm tip height above the PCB for jumpers. The source photos show the original headers on the rear side.

**SH1106 model dimensions not checked against a source.** The model uses the kit's 1.6 mm PCB and rests on 1.4 mm trimmed header tails. The south cutout is 14.5 × 4 mm. The panel is 34.5 × 23 mm, with its north edge at 6.2 mm, a 0.2 mm tape layer, 0.7 mm substrate and 0.65 mm cover. The cover is 18.2 mm deep with 0.15 mm corner radii. The flex is 13.8 mm across and 0.12 mm thick, with a 2.2 mm bend reach and a 22 × 1.6 mm bond area centred 23.7 mm from the north edge. Its dark front cover is 11.5 mm across and 0.1 mm thick. The 30 bond fingers, rear passives and diode footprint, routes, pads and their positions are approximations from the rear photo. The 6 g, $4.50 and 0 mA idle entries are estimates. The budget uses ETT's 8 mA operating figure as the peak because a separate peak figure is unavailable.

[ett]: https://www.ktron.in/wp-content/uploads/2024/08/1.3-Inch-I2C-IIC-Blue-1.pdf
[sh1106]: https://www.sino-lcd.com/upload/default/20231213/845d5fa7135c349d3be244fecf4c41ec.pdf
[relay2]: https://www.sainsmart.com/products/2-channel-5v-relay-module?variant=45100777236
[relay2-intro]: https://s3.amazonaws.com/s3.image.smart/download/101-70-100/101-70-100.docx
[relay2-sch]: https://s3.amazonaws.com/s3.image.smart/download/101-70-100/2%2Brelay.rar
[relay2-top]: https://www.sainsmart.com/cdn/shop/products/img_6246_1.jpg?v=1502520094&width=1000
[relay2-side]: https://www.sainsmart.com/cdn/shop/products/02_68_1.jpg?v=1502520094&width=1000
[relay2-rear]: https://www.sainsmart.com/cdn/shop/products/04_65_1.jpg?v=1502520094&width=1000
[relay4]: https://www.sainsmart.com/products/4-channel-5v-relay-module?variant=45099713556
[relay4-sch]: https://s3.amazonaws.com/s3.image.smart/download/101-70-101/4%2BRelay%2BModule.rar
[relay4-top]: https://www.sainsmart.com/cdn/shop/files/4-Channel_5V_Relay_Module.jpg?v=1762540105&width=1000
[relay4-side]: https://www.sainsmart.com/cdn/shop/products/4-Channel_5V_Relay_Module-4.jpg?v=1724985185&width=1000
[relay4-rear]: https://www.sainsmart.com/cdn/shop/products/4-Channel_5V_Relay_Module-2.jpg?v=1724985155&width=1000
[relay4-size]: https://psc.byu.edu/00000194-99c1-da65-ab95-b9f1c4850001/relay-board
[srd]: https://www.circuitbasics.com/wp-content/uploads/2015/11/SRD-05VDC-SL-C-Datasheet.pdf
[ky-doc]: https://sensorkit.joy-it.net/en/sensors/ky-006
[ky-old]: https://asset.conrad.com/media10/add/160267/c1/-/en/001695708ML01/upute-za-rukovanje-1695708-joy-it-sen-ky039hs-senzor-otkucaja-srca-1-st.pdf#page=34
[fs-doc]: https://www.feetechrc.com/Data/feetechrc/upload/file/20200612/6372758615125319884103824.pdf
[fs-pics]: https://www.pololu.com/product/2820/pictures
[fs-base]: https://a.pololu-files.com/picture/0J6047.1200.jpg?103257b449a739b62ad56a84a3b3a04b
[fs-list]: https://www.pololu.com/product/2820/specs
[dht-doc]: https://www.electronicoscaldas.com/datasheet/DHT11_Aosong.pdf
[dht-pins]: https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/854/DHT11_ProdManual.pdf#page=3
[dht-pics]: https://www.adafruit.com/product/386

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

No parts in this lane yet.

## Known differences from the real parts

- The Arduino Uno R3, Leonardo and Mega have female headers, as the real boards do; a wire ends in a male DuPont pin
  pushed into the socket (`contact: 'socket'`).
- Header pins point up on every module so DuPont sockets can be pushed on from above; real modules usually ship with
  the header pointing down. The HC-SR04 uses a straight header pointing back.
- Parts are procedural models from datasheet numbers and photos, not manufacturer CAD files; hidden details
  (underside parts, internal structure) are simplified.
- Values marked "from general knowledge" above were not re-checked against a source in this round.
