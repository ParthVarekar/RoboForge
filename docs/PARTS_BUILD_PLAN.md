# Parts build plan: 136 new parts in four lanes

> 2026-12-04. Plan only: no part code was written for it. The list is `docs/PARTS_EXPANSION_LIST.md` (64 parts now, 136 to add, 200 in all). How each part is built is `docs/PARTS_STYLE_GUIDE.md`.

Lanes A and B take the parts that change shared code, need new geometry or touch the simulator. Lanes C and D take boards and loose parts that fit the existing module kit. A short scaffold (step 0, lane A) gives every lane its own files first, so the four never edit the same file.

## Lanes

| Lane | Model | Machine | Parts | Effort points | Hard parts | What it covers |
| --- | --- | --- | ---: | ---: | ---: | --- |
| A: Platforms and new infrastructure | Claude Opus 5.5 (extra) | Machine 1: the owner's desktop | 22 | 61 | 9 | Breadboards, the lane scaffold and every new microcontroller board: the work that changes shared code, adds a new kind of connectivity or needs exact GPIO numbers and boot-pin flags. |
| B: Outputs, motion and simulation | GPT 6.2 Sol (extra) | Machine 2: friend 1 | 28 | 65 | 6 | Screens, motors, big drivers and the parts that can reuse the existing simulation (OLED painter, servo, tone, relay, DHT): the work that touches the engine and the display painter. |
| C: Sensors and power modules | Gemini Neon 4 (extra high) | Machine 1: the owner's desktop | 44 | 62 | 0 | Breakout boards with a row of pins and a few chips, plus power modules: work that fits the existing module kit (`moduleBoard`) without engine changes. Wiring only. |
| D: Inputs, communication, logic and small drivers | Gemini Neon 4 (extra) | Machine 3: friend 2 | 42 | 58 | 0 | Switches, radio and interface boards, logic chips, small motor drivers, LEDs and two brackets: mostly small boards and loose parts with existing patterns to copy. Wiring only. |

Effort points: easy 1, medium 2, hard 4. A and B have fewer parts but about as much work as C and D, because their parts are harder and they carry the scaffold and the simulation work.

## Machines

| Machine | Lane | Model | Folder | Branch | Dev server |
| --- | --- | --- | --- | --- | --- |
| Machine 1: the owner's desktop | A | Claude Opus 5.5 (extra) | `C:\Users\Parth\Desktop\phaltan4_similator\lanes\A-platforms` | `parts/platforms` | 8071 |
| Machine 2: friend 1 | B | GPT 6.2 Sol (extra) | own clone | `parts/outputs` | 8070 |
| Machine 1: the owner's desktop | C | Gemini Neon 4 (extra high) | `C:\Users\Parth\Desktop\phaltan4_similator\lanes\C-sensors` | `parts/sensors` | 8072 |
| Machine 3: friend 2 | D | Gemini Neon 4 (extra) | own clone | `parts/inputs` | 8070 |

Lanes A and C share the owner's desktop: each has its own git worktree folder, branch and port, and neither may touch the other's. Lanes B and D run on their own machines and meet the others only through GitHub.

### What the owner does

1. Add both friends to github.com/ParthVarekar/RoboForge as collaborators with write access (Settings, Collaborators).
2. Protect `main` (Settings, Branches, add a rule for `main`): require a pull request before merging, and leave force pushes and deletion blocked. Then nobody's agent can overwrite `main` or another person's merged work.
3. Start lane A first. When its scaffold pull request (`parts/scaffold`) is open, check it and merge it; then tell the other three to run `git fetch origin` and `git merge origin/main` on their branches.
4. Merge each lane's pull request when a batch is ready, then update `docs/PARTS_LIBRARY.md`, `HANDOFF.md` and the status log.

## Step 0: the lane scaffold (lane A, before the others write code)

- Kind lists: `src/schema/kinds/{platforms,outputs,sensors,inputs}.ts`, each `export const <LANE>_KINDS = [] as const;`. `ComponentKindSchema` in `src/schema/projectSchema.ts` becomes the existing list plus the four arrays spread in.
- Catalog records: `src/catalog/expansion/{platforms,outputs,sensors,inputs}.ts`, each exporting `<LANE>_PARTS: Record<LaneKind, PartSpec>` (empty), spread into `PARTS_CATALOG` after `EXTRA_PARTS`.
- Geometry: `src/catalog/expansion/{lane}Geometry.ts` (empty), on the pattern of `moduleGeometry.ts`.
- Builders: `src/viewport/parts/expansion/{lane}.ts`, each exporting `<LANE>_BUILDERS`, spread into `PART_BUILDERS`.
- Lane kit files: `src/viewport/kit/expansion/{lane}.ts` for packages a lane adds.
- Tests: `src/engine/__tests__/expansion/{lane}.test.ts`, and the footprint check in `partsLibrary.test.ts` widened from `EXTRA_PARTS` to all expansion records.
- Docs: four headings in `docs/05_COMPONENT_REFERENCE.md`, one per lane ("Expansion lane A: platforms" and so on), far apart, each with one placeholder line.
- Commit "Parts expansion: lane scaffold" on a branch; the owner merges it into `main` before the lanes open pull requests.

## Who may edit what

- **Lane A** (Claude Opus 5.5 extra): the files below, and the shared files when a change is needed by everyone: `src/schema/projectSchema.ts`, `src/catalog/partsCatalog.ts`, `src/catalog/moduleGeometry.ts` (helpers only), `src/engine/pinCapacity.ts`, `src/viewport/wireGeometry.ts`, `src/viewport/kit/{pcb,headers,packages,thruhole,pbr}.ts`, `src/viewport/parts/{index,moduleKit}.ts`, `src/viewport/WorkbenchScene.ts`, `src/components/PartsPanel.tsx`, `src/engine/__tests__/partsLibrary.test.ts`.
- **Lane B** (GPT 6.2 Sol extra): the files below, and the simulation files: `src/engine/actuators.ts`, `src/engine/actuatorLibs.ts`, `src/viewport/displayPainter.ts`, the behaviour parts of `src/engine/circuit.ts`, and their tests.
- **Lane C** (Gemini Neon 4 extra high): only the files below.
- **Lane D** (Gemini Neon 4 extra): only the files below.
- `docs/PARTS_LIBRARY.md`, `HANDOFF.md` and `docs/11_STATUS_AND_ROADMAP.md`: the owner, when merging (the lanes put their status in their pull request text).

## Lane A: Platforms and new infrastructure (Claude Opus 5.5 (extra))

| Part id | Part | Priority | Difficulty | Watch for |
| --- | --- | --- | --- | --- |
| `breadboard_830` | Solderless breadboard, 830 tie-points | P1 | hard | 830 sockets: rows of 5 joined with `internal`, 4 rails split or joined as on the real board; check pin picking and hover speed with this many pins |
| `breadboard_400` | Solderless breadboard, 400 tie-points | P1 | hard | Same code as the 830 with other counts; one geometry function for both |
| `mb102_breadboard_psu` | MB102 breadboard power supply | P1 | medium | Sits on the breadboard rails; 3.3 V / 5 V jumpers per side (pick one setting and say which) |
| `esp32_s3_devkit` | ESP32-S3 DevKitC-1 | P1 | hard | 2 x 22 pins, two USB-C, real GPIO numbers and strapping pins (`gpioNumber`, `bootStrapping`); wiring only |
| `esp32_c3_supermini` | ESP32-C3 SuperMini | P1 | medium | 2 x 8 pins, strapping pins GPIO2/8/9 |
| `esp8266_nodemcu` | ESP8266 NodeMCU (state V2 or V3) | P1 | medium | V2 and V3 differ in width (rows 22.86 vs 27.94 mm): model one and name it |
| `wemos_d1_mini` | Wemos / Lolin D1 Mini | P1 | medium | 2 x 8 pins, D-names and GPIO numbers |
| `arduino_pro_mini` | Arduino Pro Mini (state 5 V or 3.3 V) | P1 | medium | Male pins like the Nano; FTDI header at the end; A4-A7 inner pads |
| `arduino_pro_micro` | Arduino Pro Micro (ATmega32U4) | P1 | medium | 2 x 12 pins, micro-USB or USB-C clone: say which |
| `rpi_pico_w` | Raspberry Pi Pico W | P1 | medium | Reuse the Pico geometry; add the CYW43439 shield can and the antenna end |
| `ws2812_strip` | WS2812B LED strip segment | P1 | hard | The list asks for a configurable LED count: either a fixed segment (say how many LEDs) or a length per instance with the end pads still from one function |
| `pan_tilt_bracket` | Two-axis pan-tilt bracket (for 2 x SG90) | P1 | hard | Mechanical: a bracket that holds two SG90s; decide if it includes the servos or mounts the existing `servo_sg90` |
| `esp32_c6_devkit` | ESP32-C6 DevKitC-1 | P2 | medium | Same family as the S3 board |
| `esp01s` | ESP-01S Wi-Fi module | P2 | easy | 2 x 4 male header, 3.3 V only |
| `arduino_uno_r4_wifi` | Arduino Uno R4 WiFi | P2 | hard | Reuse the Uno grid and `arduinoBoards.ts`; 12 x 8 LED matrix, USB-C, Qwiic; headers are 5 V |
| `stm32_blue_pill` | STM32F103C8T6 "Blue Pill" | P2 | medium | 2 x 20 pins, 3.3 V logic, some pins 5 V tolerant (FT): say which in the labels |
| `stm32_black_pill` | STM32F411CEU6 "Black Pill" | P2 | medium | WeAct board, USB-C |
| `attiny85_digispark` | ATtiny85 Digispark | P2 | medium | The USB plug is the PCB edge itself; 6 I/O pads |
| `mecanum_wheel_set` | 60 mm mecanum wheel (left and right) | P2 | hard | Rollers at 45 degrees, left and right hand; instanced rollers |
| `teensy_40` | Teensy 4.0 | P3 | medium | 2 x 14 edge pins plus underside pads (say which are drawn) |
| `rpi_4_5` | Raspberry Pi 4 Model B (or 5: pick one) | P3 | hard | 85 x 56 board, 40-pin header with GPIO numbers, USB / Ethernet stack, many connectors; wiring only |
| `rplidar_a1` | Slamtec RPLIDAR A1 | P3 | hard | Base, belt-driven rotating head as a separate object, UART connector |

## Lane B: Outputs, motion and simulation (GPT 6.2 Sol (extra))

| Part id | Part | Priority | Difficulty | Watch for |
| --- | --- | --- | --- | --- |
| `oled_sh1106_13` | 1.3" SH1106 OLED 128 x 64 (I2C) | P1 | hard | Simulate it with the OLED painter (`displayPainter.ts`): the SH1106 has a 132-column RAM, so the image is offset by 2 |
| `relay_2ch` | 2-channel 5 V relay module | P1 | medium | Reuse the relay model in `engine/actuators.ts` for each channel; simulate |
| `relay_4ch` | 4-channel 5 V relay module | P1 | medium | As the 2-channel; simulate |
| `buzzer_passive` | Passive buzzer module (KY-006) | P1 | medium | `tone()` already exists: the pitch follows the sketch; simulate |
| `servo_fs90r` | FS90R continuous-rotation servo | P1 | hard | Servo pulse sets speed and direction, not angle: extend the servo model; simulate |
| `dht11` | DHT11 temperature and humidity sensor | P1 | medium | The DHT library supports DHT22: add DHT11 (whole-degree values, its own ranges); simulate |
| `tft_st7735_18` | 1.8" ST7735 TFT 128 x 160 | P1 | medium | Screen drawn dark (wiring only) unless a colour painter fits in a day |
| `tft_ili9341_24` | 2.4"/2.8" ILI9341 TFT with XPT2046 touch | P1 | hard | Red board, 14 + 5 + 4 pins (display, touch, SD): say which size |
| `ws2812_ring12` | WS2812B ring, 12 LEDs | P1 | medium | Reuse the `ws2812` package; pads on the back |
| `stepper_nema17` | NEMA 17 bipolar stepper (state length) | P1 | medium | 4-wire lead with its connector; coil pairs labelled |
| `dc_motor_encoder` | JGA25-370 gearmotor with Hall encoder | P1 | hard | 6-wire lead (M+, M-, VCC, GND, A, B); encoder disc and board on the back |
| `dc_motor_130` | 130-size hobby DC motor | P1 | easy | Two solder tabs (`lead`) |
| `pca9685` | PCA9685 16-channel PWM / servo driver | P1 | hard | 16 x 3 servo headers plus two 6-pin input rows and a screw terminal: about 60 pins |
| `max7219_4in1` | MAX7219 4-in-1 32 x 8 LED matrix | P2 | medium | Four of the existing matrix side by side; in and out headers |
| `tft_gc9a01_round` | 1.28" GC9A01 round TFT | P2 | medium | Round glass on a round or square board: say which |
| `epaper_29` | 2.9" e-paper module (state the maker) | P2 | medium | Matte grey panel, FPC to the driver board |
| `vibration_motor` | Coin vibration motor (ERM, 10 mm) | P2 | easy | Two thin wire leads |
| `solenoid_5v` | Mini push-pull solenoid (state voltage) | P2 | medium | Plunger as a separate object |
| `water_pump_5v` | Mini 5 V submersible pump | P2 | medium | Outlet spout, two leads |
| `cooling_fan_5v` | 40 x 40 mm fan (5 V) | P2 | medium | Blades as a separate object (spin like the props) |
| `servo_ds3218` | DS3218 20 kg digital servo | P2 | medium | Same pins as the MG996R; reuse the servo model |
| `speaker_pam8403` | 3 W 8 ohm speaker + PAM8403 amp board | P2 | medium | One kind or two: decide and say why |
| `dfplayer_mini` | DFPlayer Mini MP3 module | P2 | easy | 2 x 8 pins, microSD slot |
| `bts7960` | BTS7960 43 A H-bridge (IBT-2) | P2 | hard | Big heatsink, 8-pin header, screw terminals (`lead`) |
| `esc_30a_single` | 30 A brushless ESC with BEC | P2 | medium | Heat-shrink body, three motor leads, battery leads, servo lead |
| `ssr_g3mb` | G3MB-202P solid-state relay module | P3 | medium | AC side as screw terminals |
| `nokia_5110` | Nokia 5110 PCD8544 LCD | P3 | medium | Red or blue board: say which |
| `cytron_mdd10a` | Cytron MDD10A dual 10 A driver | P3 | medium | Screw terminals and a 2.54 mm control header |

## Lane C: Sensors and power modules (Gemini Neon 4 (extra high))

| Part id | Part | Priority | Difficulty | Watch for |
| --- | --- | --- | --- | --- |
| `fc51_ir_obstacle` | FC-51 IR obstacle module | P1 | easy | LM393, trimmer, IR LED pair |
| `vl53l1x` | VL53L1X ToF breakout (state the maker) | P1 | easy | Like the existing `vl53l0x` |
| `bno055` | BNO055 9-DOF IMU breakout (state the maker) | P1 | easy |  |
| `mpu9250` | MPU-9250 breakout (GY-9250) | P1 | easy | Like the GY-521 |
| `qmc5883l` | GY-271 compass (QMC5883L) | P1 | easy |  |
| `ds18b20` | DS18B20 waterproof probe | P1 | medium | Steel probe on a cable with three wire ends (`lead`) |
| `bmp280` | BMP280 breakout (GY-BMP280) | P1 | easy | 3.3 V version: rate VIN at 3.6 V |
| `ldr_photoresistor` | LDR light module (GL5528 + LM393) | P1 | easy |  |
| `bh1750` | BH1750 lux sensor (GY-302) | P1 | easy |  |
| `sharp_gp2y0a21` | Sharp GP2Y0A21YK0F | P1 | medium | Moulded case with lens windows, JST 3-pin lead |
| `mq2_gas` | MQ-2 gas sensor module | P1 | medium | Steel mesh can; heater draws about 150 mA |
| `soil_moisture_cap` | Capacitive soil moisture sensor v1.2 | P1 | easy | Long board, JST 3-pin |
| `rain_water_level` | Raindrop sensor pad + comparator board | P1 | medium | Two boards in one kind: the pad and the LM393 board |
| `hx711_loadcell` | HX711 board + bar load cell | P1 | medium | Board and the aluminium bar with its four wires |
| `ina219` | INA219 current sensor breakout | P1 | easy | Screw terminal for the measured line (`lead`) |
| `acs712` | ACS712 current sensor module (state 5/20/30 A) | P1 | easy | Screw terminal for the measured line |
| `hall_a3144` | A3144 Hall sensor module | P1 | easy |  |
| `ky038_sound` | KY-038 sound sensor module | P1 | easy | Electret mic, trimmer |
| `vs1838b_ir_rx` | VS1838B IR receiver (KY-022) | P1 | easy |  |
| `battery_1s_18650` | 1S 18650 cell in a holder | P1 | medium | Holder with leads; cell sleeve without brand artwork |
| `battery_9v_snap` | 9 V battery with snap clip | P1 | medium | Snap clip with red and black leads |
| `lm7805` | LM7805 regulator (TO-220) | P1 | medium | Loose TO-220 with feet like the IRLZ44N |
| `mp1584_buck` | MP1584EN mini buck module | P1 | easy | Pads; state the output voltage it is shown set to |
| `dc_barrel_jack` | 5.5 x 2.1 mm DC jack to screw terminal adapter | P1 | medium | Reuse `barrelJack` from the kit if the size matches |
| `rcwl0516_radar` | RCWL-0516 microwave radar | P2 | easy | VIN rated 4-28 V |
| `am312_pir` | AM312 mini PIR | P2 | easy | Small dome |
| `jsn_sr04t` | JSN-SR04T waterproof ultrasonic | P2 | medium | Sealed probe on a cable plus the driver board |
| `tfluna_lidar` | Benewake TF-Luna | P2 | medium | Small housing with a 6-pin lead |
| `adxl345` | ADXL345 breakout (GY-291) | P2 | easy |  |
| `sw420_vibration` | SW-420 vibration module | P2 | easy |  |
| `aht20` | AHT20 breakout (state the maker) | P2 | easy |  |
| `mlx90614` | MLX90614 (GY-906) | P2 | easy | TO-39 can on the board |
| `max6675_thermocouple` | MAX6675 board + K-type thermocouple | P2 | medium | Screw terminals and the probe |
| `tcs3200_color` | TCS3200 colour sensor module | P2 | easy | Four white LEDs around the sensor |
| `mq135_air` | MQ-135 air quality module | P2 | medium | Same shape as the MQ-2: share the geometry |
| `ccs811_voc` | CCS811 breakout (CJMCU-811) | P2 | easy | 3.3 V |
| `fsr402` | FSR402 force sensor | P2 | medium | Thin round film with a tail and two leads |
| `inmp441_mic` | INMP441 I2S microphone | P2 | easy | Round board, 6 pins |
| `battery_3s_lipo` | 3S LiPo pack 2200 mAh (XT60) | P2 | medium | Like the existing packs; no brand artwork |
| `bms_2s_3s` | 2S / 3S BMS board (state which) | P2 | easy | Pads (`lead`) |
| `xl4015_buck` | XL4015 5 A buck module | P2 | medium | Heatsink, trimmer, pads or terminals |
| `xl6009_buckboost` | XL6009 buck-boost module | P2 | medium | State the output it is shown set to |
| `xt60_pdb` | XT60 power distribution board with fuse | P2 | medium | Solder pads (`lead`), blade fuse |
| `max30102` | MAX30102 pulse sensor breakout | P3 | easy |  |

## Lane D: Inputs, communication, logic and small drivers (Gemini Neon 4 (extra))

| Part id | Part | Priority | Difficulty | Watch for |
| --- | --- | --- | --- | --- |
| `resistor_220_330` | 220 ohm resistor, 1/4 W | P1 | easy | Copy `resistor_10k`; correct colour bands |
| `diode_1n5819` | 1N5819 Schottky diode | P1 | easy | Copy `diode_1n4007`; DO-41, grey band |
| `level_shifter_4ch` | 4-channel BSS138 level shifter | P1 | easy | Two rows: LV side and HV side |
| `shift_reg_74hc595` | 74HC595 (DIP-16, loose) | P1 | medium | Loose DIP: legs are soldered points (`lead`) until breadboards exist |
| `adc_ads1115` | ADS1115 breakout | P1 | easy |  |
| `drv8825` | DRV8825 stepper carrier | P1 | easy | Same footprint as the `a4988`: share its geometry |
| `tmc2209` | TMC2209 SilentStepStick | P1 | easy | Same footprint as the `a4988` |
| `l9110s` | L9110S dual H-bridge module | P1 | easy | Screw terminals for the motors |
| `mosfet_driver_pwm` | Dual MOSFET PWM trigger module | P1 | easy | Screw terminals |
| `rotary_encoder_ky040` | KY-040 rotary encoder | P1 | easy | Knob shaft, 5 pins |
| `keypad_4x4` | 4 x 4 membrane keypad | P1 | medium | Flat membrane, ribbon tail, 8-way female connector (`socket` contacts) |
| `touch_ttp223` | TTP223 touch module | P1 | easy |  |
| `limit_switch_kw11` | KW11 roller-lever micro switch | P1 | medium | Three tabs: COM, NO, NC (`lead`) |
| `slide_switch_spdt` | SPDT slide switch (SS12D00) | P1 | easy | Three legs (`lead`) |
| `ir_remote_nec` | NEC IR remote (17 or 21 keys: state which) | P1 | medium | Hand-held, no pins |
| `trimpot_10k` | 10 k trimmer (3362P) | P1 | easy | Reuse `trimpot3362` from the kit |
| `rgb_led_5mm` | 5 mm RGB LED, common cathode (4 legs) | P1 | medium | Longest leg is the common one; legs as `lead` |
| `seg7_1digit` | Single 7-segment display (0.56", state CC or CA) | P1 | medium | 10 legs |
| `rc522_rfid` | MFRC522 RFID reader | P1 | easy | Antenna coil as copper traces; 8 pins |
| `hm10_ble` | HM-10 BLE module on its base board | P1 | easy | Like the HC-05 |
| `lora_sx1278` | LoRa Ra-02 (SX1278) on an adapter | P1 | medium | Castellated module, spring antenna or IPEX: say which |
| `rf433_tx_rx` | 433 MHz TX/RX pair (FS1000A + XY-MK-5V) | P1 | medium | Two boards: one kind or two, decide and say why |
| `ft232rl_usb_ttl` | FT232RL USB-TTL adapter | P1 | easy | 5 V / 3.3 V jumper: state its setting |
| `ball_caster` | Metal ball caster | P1 | medium | Mechanical: no pins |
| `uln2003_array` | ULN2003 breakout | P2 | easy |  |
| `toggle_switch_spdt` | MTS-102 toggle switch | P2 | medium | Panel nut and three tabs (`lead`) |
| `dip_switch_4` | 4-position DIP switch | P2 | easy | Legs as `lead` |
| `reed_switch` | Reed switch module | P2 | easy |  |
| `touch_mpr121` | MPR121 breakout | P2 | easy |  |
| `led_bargraph_10` | 10-segment LED bar graph | P2 | medium | 20 legs |
| `nrf24l01_palna` | nRF24L01+ PA+LNA with SMA antenna | P2 | medium | Same 2 x 4 header as the `nrf24l01` |
| `hc12_433` | HC-12 433 MHz transceiver | P2 | easy | Spring antenna |
| `pn532_nfc` | PN532 NFC module (red board) | P2 | easy |  |
| `mcp2515_can` | MCP2515 + TJA1050 CAN module | P2 | medium | Screw terminal, 8 MHz crystal |
| `max485_rs485` | MAX485 RS-485 module | P2 | easy |  |
| `w5500_ethernet` | W5500 Ethernet module | P2 | medium | RJ45 jack |
| `i2c_expander_pcf8574` | PCF8574 I/O expander module | P2 | easy |  |
| `mux_cd74hc4067` | CD74HC4067 16-channel mux breakout | P2 | easy | 24 pins |
| `optocoupler_pc817` | PC817 optocoupler module (1 channel) | P2 | easy |  |
| `screw_terminal_2p` | 2-pin screw terminal (5.08 mm) | P2 | easy | Reuse `screwTerminal` from the kit |
| `ultrasonic_mount` | HC-SR04 mounting bracket | P2 | medium | Mechanical: no pins; holes match the HC-SR04 |
| `sim800l_gsm` | SIM800L GSM module | P3 | medium | Spring antenna; 3.7-4.2 V supply, 2 A bursts |

## Start prompts

Paste one into each person's model. Each prompt names the instruction sheets to read first. The same prompts are in `docs/parts_prompts/` as one file per lane.

### Lane A: Claude Opus 5.5 (extra)

````text
You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane A: platforms and new infrastructure, 22 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 1: the owner's desktop)
- You run on the owner's desktop, which also runs lane C (another AI agent) at the same time. Each lane has its own folder (a git worktree), its own branch and its own dev server port.
- Open a PowerShell terminal. If `C:\Users\Parth\Desktop\phaltan4_similator\lanes\A-platforms` already exists, `cd` into it and skip to the next line. Otherwise: `cd C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target`, then `git fetch origin`, then `git worktree add ..\lanes\A-platforms -b parts/platforms origin/main`, then `cd ..\lanes\A-platforms`.
- Install: `bun install`. If the download is too slow, link the modules the owner already has instead: `cmd /c mklink /J node_modules C:\Users\Parth\Desktop\phaltan4_similator\studio_trial\node_modules` (this works because no lane adds npm packages).
- Dev server: `npx vite --port 8071 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8071/#app`. Before every check script, in the same terminal: `$env:STUDIO_URL = "http://127.0.0.1:8071"`.
- **Never touch lane C:** do not open, edit, build in, copy from or delete `C:\Users\Parth\Desktop\phaltan4_similator\lanes\C-sensors`; never switch branches there or touch branch `parts/sensors`; never stop the dev server on port 8072; never run `git worktree remove`, `git worktree prune`, `git gc` or `git clean`. The two folders share one git store, so `git fetch` is fine.
- Also never use the owner's folders `C:\Users\Parth\Desktop\phaltan4_similator\studio_trial` and `C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target` for work (only for the two set-up lines above), and never use ports 8000, 8001, 8060 or 8070.
- The browser checks need Chrome and Playwright at `%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright` (already installed on this machine), and bun for `jumper_every_pin.cjs`.
- Baseline before any change: `bun run typecheck`, `bun run lint`, `npx vitest run` and `bun run build` all pass.

## 2. Read first, in this order
1. `HANDOFF.md`: "Start here" and section 2 (the owner's rules).
2. `docs/PARTS_STYLE_GUIDE.md`, all of it. It is the instruction sheet for every part: sourcing (section 2), one source of truth (3), construction (4), registering (5), verification (6), anti-patterns (7), definition of done (9) and "Added 2026-12-01".
3. `docs/05_COMPONENT_REFERENCE.md`: the "Extended library" and "Arduino boards" sections are the model for your reference rows (sources named, unchecked numbers marked).
4. `docs/03_WIRING.md`, sections 4.3 and 11.7: the three pin contacts (`header` = male pin, `socket` = hole in a female header, `lead` = soldered point, wire end or screw terminal) and one jumper per pin.
5. `docs/10_TESTING.md`: the checks and how to run them.
6. `docs/PARTS_EXPANSION_LIST.md`: the full 136-part list. `docs/PARTS_BUILD_PLAN.md`, if it is on `main`: who builds what.
Code to copy from: `src/catalog/moduleGeometry.ts` and `src/catalog/partsCatalogExtra.ts` (geometry constant, pin tips, `modulePins`, `spec`), `src/viewport/parts/moduleKit.ts` (`moduleBoard`), `src/viewport/parts/controllersExtra.ts` (Nano, Pico), `src/viewport/parts/arduinoBoards.ts` (female headers, board outline), `src/viewport/kit/{packages,thruhole,headers}.ts` (packages), `src/engine/__tests__/partsLibrary.test.ts` (tests).

## 3. Step 0 first: the lane scaffold (the other three lanes wait for it)
Skip this if `src/schema/kinds/` already exists on `origin/main`. It gives each lane its own files so four people never edit the same file:
- Kind lists: `src/schema/kinds/{platforms,outputs,sensors,inputs}.ts`, each `export const <LANE>_KINDS = [] as const;`. `ComponentKindSchema` in `src/schema/projectSchema.ts` becomes the existing list plus the four arrays spread in.
- Catalog records: `src/catalog/expansion/{platforms,outputs,sensors,inputs}.ts`, each exporting `<LANE>_PARTS: Record<LaneKind, PartSpec>` (empty), spread into `PARTS_CATALOG` after `EXTRA_PARTS`.
- Geometry: `src/catalog/expansion/{lane}Geometry.ts` (empty), on the pattern of `moduleGeometry.ts`.
- Builders: `src/viewport/parts/expansion/{lane}.ts`, each exporting `<LANE>_BUILDERS`, spread into `PART_BUILDERS`.
- Lane kit files: `src/viewport/kit/expansion/{lane}.ts` for packages a lane adds.
- Tests: `src/engine/__tests__/expansion/{lane}.test.ts`, and the footprint check in `partsLibrary.test.ts` widened from `EXTRA_PARTS` to all expansion records.
- Docs: four headings in `docs/05_COMPONENT_REFERENCE.md`, one per lane ("Expansion lane A: platforms" and so on), far apart, each with one placeholder line.
- Commit "Parts expansion: lane scaffold" on a branch; the owner merges it into `main` before the lanes open pull requests.
- After it, nothing changes for the user: still 64 kinds, all checks pass. Push branch `parts/scaffold`, open a pull request, and tell the owner it blocks lanes B, C and D.

## 4. Your files
You may edit: the files below, and the shared files when a change is needed by everyone: `src/schema/projectSchema.ts`, `src/catalog/partsCatalog.ts`, `src/catalog/moduleGeometry.ts` (helpers only), `src/engine/pinCapacity.ts`, `src/viewport/wireGeometry.ts`, `src/viewport/kit/{pcb,headers,packages,thruhole,pbr}.ts`, `src/viewport/parts/{index,moduleKit}.ts`, `src/viewport/WorkbenchScene.ts`, `src/components/PartsPanel.tsx`, `src/engine/__tests__/partsLibrary.test.ts`.
- `src/schema/kinds/platforms.ts`
- `src/catalog/expansion/platforms.ts`
- `src/catalog/expansion/platformsGeometry.ts`
- `src/viewport/parts/expansion/platforms.ts` (split into more files under src/viewport/parts/expansion/platforms/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/platforms.ts`
- `src/engine/__tests__/expansion/platforms.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane A: platforms")
Do not edit other lanes' files. When another lane asks for a shared change in its pull request, make it in a small separate pull request.

## 5. Your parts, in build order (P1 first)
- `breadboard_830`: Solderless breadboard, 830 tie-points (P1, hard). 830 sockets: rows of 5 joined with `internal`, 4 rails split or joined as on the real board; check pin picking and hover speed with this many pins.
- `breadboard_400`: Solderless breadboard, 400 tie-points (P1, hard). Same code as the 830 with other counts; one geometry function for both.
- `mb102_breadboard_psu`: MB102 breadboard power supply (P1, medium). Sits on the breadboard rails; 3.3 V / 5 V jumpers per side (pick one setting and say which).
- `esp32_s3_devkit`: ESP32-S3 DevKitC-1 (P1, hard). 2 x 22 pins, two USB-C, real GPIO numbers and strapping pins (`gpioNumber`, `bootStrapping`); wiring only.
- `esp32_c3_supermini`: ESP32-C3 SuperMini (P1, medium). 2 x 8 pins, strapping pins GPIO2/8/9.
- `esp8266_nodemcu`: ESP8266 NodeMCU (state V2 or V3) (P1, medium). V2 and V3 differ in width (rows 22.86 vs 27.94 mm): model one and name it.
- `wemos_d1_mini`: Wemos / Lolin D1 Mini (P1, medium). 2 x 8 pins, D-names and GPIO numbers.
- `arduino_pro_mini`: Arduino Pro Mini (state 5 V or 3.3 V) (P1, medium). Male pins like the Nano; FTDI header at the end; A4-A7 inner pads.
- `arduino_pro_micro`: Arduino Pro Micro (ATmega32U4) (P1, medium). 2 x 12 pins, micro-USB or USB-C clone: say which.
- `rpi_pico_w`: Raspberry Pi Pico W (P1, medium). Reuse the Pico geometry; add the CYW43439 shield can and the antenna end.
- `ws2812_strip`: WS2812B LED strip segment (P1, hard). The list asks for a configurable LED count: either a fixed segment (say how many LEDs) or a length per instance with the end pads still from one function.
- `pan_tilt_bracket`: Two-axis pan-tilt bracket (for 2 x SG90) (P1, hard). Mechanical: a bracket that holds two SG90s; decide if it includes the servos or mounts the existing `servo_sg90`.
- `esp32_c6_devkit`: ESP32-C6 DevKitC-1 (P2, medium). Same family as the S3 board.
- `esp01s`: ESP-01S Wi-Fi module (P2, easy). 2 x 4 male header, 3.3 V only.
- `arduino_uno_r4_wifi`: Arduino Uno R4 WiFi (P2, hard). Reuse the Uno grid and `arduinoBoards.ts`; 12 x 8 LED matrix, USB-C, Qwiic; headers are 5 V.
- `stm32_blue_pill`: STM32F103C8T6 "Blue Pill" (P2, medium). 2 x 20 pins, 3.3 V logic, some pins 5 V tolerant (FT): say which in the labels.
- `stm32_black_pill`: STM32F411CEU6 "Black Pill" (P2, medium). WeAct board, USB-C.
- `attiny85_digispark`: ATtiny85 Digispark (P2, medium). The USB plug is the PCB edge itself; 6 I/O pads.
- `mecanum_wheel_set`: 60 mm mecanum wheel (left and right) (P2, hard). Rollers at 45 degrees, left and right hand; instanced rollers.
- `teensy_40`: Teensy 4.0 (P3, medium). 2 x 14 edge pins plus underside pads (say which are drawn).
- `rpi_4_5`: Raspberry Pi 4 Model B (or 5: pick one) (P3, hard). 85 x 56 board, 40-pin header with GPIO numbers, USB / Ethernet stack, many connectors; wiring only.
- `rplidar_a1`: Slamtec RPLIDAR A1 (P3, hard). Base, belt-driven rotating head as a separate object, UART connector.

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Extra checks for your lane:
- With a breadboard on the bench, hovering pins and drawing a wire stay responsive. Note the frame time in `docs/10_TESTING.md`.
- The Parts panel renders a thumbnail for every part: with the library near 200, check it still opens quickly and make the thumbnails lazy if it does not.
- Each board's GPIO numbers and strapping pins match its datasheet (the circuit check uses them).
- Breadboard tests: every socket in a row of 5 is one net, rails as on the real board, one jumper per socket.

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 4 to 6 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/platforms`. Lane A also uses `parts/scaffold` for step 0. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/platforms`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files and the shared files lane A owns. If any other file shows, undo that change first.
- After your first push, open a draft pull request from your branch into `main` and keep it updated; say in it what is done and what is not.
- Commit under your own name. No AI co-author line and no "Generated with" line in commits or pull request text.
- Do not add npm packages or change `package.json` or `bun.lock`.

## 8. Rules that are easy to break
- Never touch the owner's running dashboards on ports 8000 and 8001, or port 8060. Use 8070 (or any free port above 8050).
- Never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or Wi-Fi names and passwords (`config.local.h`, `config/wifi.json`). Do not commit `node_modules`, `dist` or `part_shots`.
- No "safe", "guaranteed" or "proven" in app text or docs (a test checks the app text). Plain words. Say what was not checked.
- Never invent a number silently. Mark it "not checked against a source".
- Never reuse another part's model when the real shapes differ, and never fall back to a look-alike.
- Do not edit files outside your lane. If you need a shared change, stop, write what and why in your pull request text, and carry on with other parts.
- Parts are wiring only (`simulated: false`) unless your lane list says simulate.

## 9. Report after each batch
- The pull request link and the parts in this batch.
- For each part, the style guide's section 9 checklist with every line ticked or explained.
- Every number marked "not checked against a source".
- What you could not check (for example: not compared with photos side by side, behaviour not simulated).
- Shared changes you need from lane A or the owner.
````

### Lane B: GPT 6.2 Sol (extra)

````text
You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane B: outputs, motion and simulation, 28 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 2: friend 1)
- You run on your own computer; the other lanes run on other computers and reach you only through GitHub.
- The owner adds you to the GitHub repository first (write access). Then: `git clone https://github.com/ParthVarekar/RoboForge.git`, `cd RoboForge`, `git switch -c parts/outputs origin/main`, `bun install`.
- Set your own git name and email in this clone (`git config user.name "..."`, `git config user.email "..."`).
- Dev server: `npx vite --port 8070 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8070/#app`. If 8070 is taken, use any free port and set `$env:STUDIO_URL = "http://127.0.0.1:<port>"` before the check scripts.
- The browser checks need Google Chrome and Playwright: `npm i -g @playwright/mcp` (the scripts load it from `%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright`; on macOS or Linux change that path in the scripts locally and do not commit the change). Set `CHROME_PATH` if Chrome is not in the default place. `jumper_every_pin.cjs` also needs bun.
- Baseline before any change: `bun run typecheck`, `bun run lint`, `npx vitest run` and `bun run build` all pass.

## 2. Read first, in this order
1. `HANDOFF.md`: "Start here" and section 2 (the owner's rules).
2. `docs/PARTS_STYLE_GUIDE.md`, all of it. It is the instruction sheet for every part: sourcing (section 2), one source of truth (3), construction (4), registering (5), verification (6), anti-patterns (7), definition of done (9) and "Added 2026-12-01".
3. `docs/05_COMPONENT_REFERENCE.md`: the "Extended library" and "Arduino boards" sections are the model for your reference rows (sources named, unchecked numbers marked).
4. `docs/03_WIRING.md`, sections 4.3 and 11.7: the three pin contacts (`header` = male pin, `socket` = hole in a female header, `lead` = soldered point, wire end or screw terminal) and one jumper per pin.
5. `docs/10_TESTING.md`: the checks and how to run them.
6. `docs/PARTS_EXPANSION_LIST.md`: the full 136-part list. `docs/PARTS_BUILD_PLAN.md`, if it is on `main`: who builds what.
Code to copy from: `src/catalog/moduleGeometry.ts` and `src/catalog/partsCatalogExtra.ts` (geometry constant, pin tips, `modulePins`, `spec`), `src/viewport/parts/moduleKit.ts` (`moduleBoard`), `src/viewport/parts/controllersExtra.ts` (Nano, Pico), `src/viewport/parts/arduinoBoards.ts` (female headers, board outline), `src/viewport/kit/{packages,thruhole,headers}.ts` (packages), `src/engine/__tests__/partsLibrary.test.ts` (tests).

## 3. Wait for the scaffold, then your files
Lane A first adds a scaffold that gives each lane its own files. Check it is on `main`: `git fetch origin` then `git ls-tree origin/main src/schema/kinds/`. Until it is there, do the sourcing and write the reference rows for your first batch in a local notes file; paste them into your section once it lands, and rebase your branch on `main`.

## 4. Your files
You may edit: the files below, and the simulation files: `src/engine/actuators.ts`, `src/engine/actuatorLibs.ts`, `src/viewport/displayPainter.ts`, the behaviour parts of `src/engine/circuit.ts`, and their tests.
- `src/schema/kinds/outputs.ts`
- `src/catalog/expansion/outputs.ts`
- `src/catalog/expansion/outputsGeometry.ts`
- `src/viewport/parts/expansion/outputs.ts` (split into more files under src/viewport/parts/expansion/outputs/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/outputs.ts`
- `src/engine/__tests__/expansion/outputs.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane B: outputs")
Do not edit the schema, the catalog merge, the shared kit files or other lanes' files: ask lane A in your pull request text.

## 5. Your parts, in build order (P1 first)
- `oled_sh1106_13`: 1.3" SH1106 OLED 128 x 64 (I2C) (P1, hard). Simulate it with the OLED painter (`displayPainter.ts`): the SH1106 has a 132-column RAM, so the image is offset by 2. **Simulate.**
- `relay_2ch`: 2-channel 5 V relay module (P1, medium). Reuse the relay model in `engine/actuators.ts` for each channel; simulate. **Simulate.**
- `relay_4ch`: 4-channel 5 V relay module (P1, medium). As the 2-channel; simulate. **Simulate.**
- `buzzer_passive`: Passive buzzer module (KY-006) (P1, medium). `tone()` already exists: the pitch follows the sketch; simulate. **Simulate.**
- `servo_fs90r`: FS90R continuous-rotation servo (P1, hard). Servo pulse sets speed and direction, not angle: extend the servo model; simulate. **Simulate.**
- `dht11`: DHT11 temperature and humidity sensor (P1, medium). The DHT library supports DHT22: add DHT11 (whole-degree values, its own ranges); simulate. **Simulate.**
- `tft_st7735_18`: 1.8" ST7735 TFT 128 x 160 (P1, medium). Screen drawn dark (wiring only) unless a colour painter fits in a day.
- `tft_ili9341_24`: 2.4"/2.8" ILI9341 TFT with XPT2046 touch (P1, hard). Red board, 14 + 5 + 4 pins (display, touch, SD): say which size.
- `ws2812_ring12`: WS2812B ring, 12 LEDs (P1, medium). Reuse the `ws2812` package; pads on the back.
- `stepper_nema17`: NEMA 17 bipolar stepper (state length) (P1, medium). 4-wire lead with its connector; coil pairs labelled.
- `dc_motor_encoder`: JGA25-370 gearmotor with Hall encoder (P1, hard). 6-wire lead (M+, M-, VCC, GND, A, B); encoder disc and board on the back.
- `dc_motor_130`: 130-size hobby DC motor (P1, easy). Two solder tabs (`lead`).
- `pca9685`: PCA9685 16-channel PWM / servo driver (P1, hard). 16 x 3 servo headers plus two 6-pin input rows and a screw terminal: about 60 pins.
- `max7219_4in1`: MAX7219 4-in-1 32 x 8 LED matrix (P2, medium). Four of the existing matrix side by side; in and out headers.
- `tft_gc9a01_round`: 1.28" GC9A01 round TFT (P2, medium). Round glass on a round or square board: say which.
- `epaper_29`: 2.9" e-paper module (state the maker) (P2, medium). Matte grey panel, FPC to the driver board.
- `vibration_motor`: Coin vibration motor (ERM, 10 mm) (P2, easy). Two thin wire leads.
- `solenoid_5v`: Mini push-pull solenoid (state voltage) (P2, medium). Plunger as a separate object.
- `water_pump_5v`: Mini 5 V submersible pump (P2, medium). Outlet spout, two leads.
- `cooling_fan_5v`: 40 x 40 mm fan (5 V) (P2, medium). Blades as a separate object (spin like the props).
- `servo_ds3218`: DS3218 20 kg digital servo (P2, medium). Same pins as the MG996R; reuse the servo model.
- `speaker_pam8403`: 3 W 8 ohm speaker + PAM8403 amp board (P2, medium). One kind or two: decide and say why.
- `dfplayer_mini`: DFPlayer Mini MP3 module (P2, easy). 2 x 8 pins, microSD slot.
- `bts7960`: BTS7960 43 A H-bridge (IBT-2) (P2, hard). Big heatsink, 8-pin header, screw terminals (`lead`).
- `esc_30a_single`: 30 A brushless ESC with BEC (P2, medium). Heat-shrink body, three motor leads, battery leads, servo lead.
- `ssr_g3mb`: G3MB-202P solid-state relay module (P3, medium). AC side as screw terminals.
- `nokia_5110`: Nokia 5110 PCD8544 LCD (P3, medium). Red or blue board: say which.
- `cytron_mdd10a`: Cytron MDD10A dual 10 A driver (P3, medium). Screw terminals and a 2.54 mm control header.

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Simulation: parts marked "Simulate" reuse the existing models (servo, relay and `tone` in `src/engine/actuators.ts` and `src/engine/actuatorLibs.ts`, the OLED painter in `src/viewport/displayPainter.ts`, the DHT class). Each needs an engine test, a browser check (run a sketch, see the result) and a line in `docs/05_COMPONENT_REFERENCE.md` on what is and is not simulated. If a model does not fit in about a day, ship the part wiring only and say so. Screens that stay wiring only are drawn dark, with the reflection kept low (style guide M4).

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 4 to 6 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/outputs`. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/outputs`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files. If any other file shows, undo that change first.
- After your first push, open a draft pull request from your branch into `main` and keep it updated; say in it what is done and what is not.
- Commit under your own name. No AI co-author line and no "Generated with" line in commits or pull request text.
- Do not add npm packages or change `package.json` or `bun.lock`.

## 8. Rules that are easy to break
- Never touch the owner's running dashboards on ports 8000 and 8001, or port 8060. Use 8070 (or any free port above 8050).
- Never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or Wi-Fi names and passwords (`config.local.h`, `config/wifi.json`). Do not commit `node_modules`, `dist` or `part_shots`.
- No "safe", "guaranteed" or "proven" in app text or docs (a test checks the app text). Plain words. Say what was not checked.
- Never invent a number silently. Mark it "not checked against a source".
- Never reuse another part's model when the real shapes differ, and never fall back to a look-alike.
- Do not edit files outside your lane. If you need a shared change, stop, write what and why in your pull request text, and carry on with other parts.
- Parts are wiring only (`simulated: false`) unless your lane list says simulate.

## 9. Report after each batch
- The pull request link and the parts in this batch.
- For each part, the style guide's section 9 checklist with every line ticked or explained.
- Every number marked "not checked against a source".
- What you could not check (for example: not compared with photos side by side, behaviour not simulated).
- Shared changes you need from lane A or the owner.
````

### Lane C: Gemini Neon 4 (extra high)

````text
You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane C: sensors and power modules, 44 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 1: the owner's desktop)
- You run on the owner's desktop, which also runs lane A (another AI agent) at the same time. Each lane has its own folder (a git worktree), its own branch and its own dev server port.
- Open a PowerShell terminal. If `C:\Users\Parth\Desktop\phaltan4_similator\lanes\C-sensors` already exists, `cd` into it and skip to the next line. Otherwise: `cd C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target`, then `git fetch origin`, then `git worktree add ..\lanes\C-sensors -b parts/sensors origin/main`, then `cd ..\lanes\C-sensors`.
- Install: `bun install`. If the download is too slow, link the modules the owner already has instead: `cmd /c mklink /J node_modules C:\Users\Parth\Desktop\phaltan4_similator\studio_trial\node_modules` (this works because no lane adds npm packages).
- Dev server: `npx vite --port 8072 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8072/#app`. Before every check script, in the same terminal: `$env:STUDIO_URL = "http://127.0.0.1:8072"`.
- **Never touch lane A:** do not open, edit, build in, copy from or delete `C:\Users\Parth\Desktop\phaltan4_similator\lanes\A-platforms`; never switch branches there or touch branch `parts/platforms`; never stop the dev server on port 8071; never run `git worktree remove`, `git worktree prune`, `git gc` or `git clean`. The two folders share one git store, so `git fetch` is fine.
- Also never use the owner's folders `C:\Users\Parth\Desktop\phaltan4_similator\studio_trial` and `C:\Users\Parth\Desktop\phaltan4_similator\roboforge-target` for work (only for the two set-up lines above), and never use ports 8000, 8001, 8060 or 8070.
- The browser checks need Chrome and Playwright at `%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright` (already installed on this machine), and bun for `jumper_every_pin.cjs`.
- Baseline before any change: `bun run typecheck`, `bun run lint`, `npx vitest run` and `bun run build` all pass.

## 2. Read first, in this order
1. `HANDOFF.md`: "Start here" and section 2 (the owner's rules).
2. `docs/PARTS_STYLE_GUIDE.md`, all of it. It is the instruction sheet for every part: sourcing (section 2), one source of truth (3), construction (4), registering (5), verification (6), anti-patterns (7), definition of done (9) and "Added 2026-12-01".
3. `docs/05_COMPONENT_REFERENCE.md`: the "Extended library" and "Arduino boards" sections are the model for your reference rows (sources named, unchecked numbers marked).
4. `docs/03_WIRING.md`, sections 4.3 and 11.7: the three pin contacts (`header` = male pin, `socket` = hole in a female header, `lead` = soldered point, wire end or screw terminal) and one jumper per pin.
5. `docs/10_TESTING.md`: the checks and how to run them.
6. `docs/PARTS_EXPANSION_LIST.md`: the full 136-part list. `docs/PARTS_BUILD_PLAN.md`, if it is on `main`: who builds what.
Code to copy from: `src/catalog/moduleGeometry.ts` and `src/catalog/partsCatalogExtra.ts` (geometry constant, pin tips, `modulePins`, `spec`), `src/viewport/parts/moduleKit.ts` (`moduleBoard`), `src/viewport/parts/controllersExtra.ts` (Nano, Pico), `src/viewport/parts/arduinoBoards.ts` (female headers, board outline), `src/viewport/kit/{packages,thruhole,headers}.ts` (packages), `src/engine/__tests__/partsLibrary.test.ts` (tests).

## 3. Wait for the scaffold, then your files
Lane A first adds a scaffold that gives each lane its own files. Check it is on `main`: `git fetch origin` then `git ls-tree origin/main src/schema/kinds/`. Until it is there, do the sourcing and write the reference rows for your first batch in a local notes file; paste them into your section once it lands, and rebase your branch on `main`.

## 4. Your files
You may edit: only the files below.
- `src/schema/kinds/sensors.ts`
- `src/catalog/expansion/sensors.ts`
- `src/catalog/expansion/sensorsGeometry.ts`
- `src/viewport/parts/expansion/sensors.ts` (split into more files under src/viewport/parts/expansion/sensors/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/sensors.ts`
- `src/engine/__tests__/expansion/sensors.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane C: sensors")
Every other file is read-only for you, including the shared kit files, the engine, the schema and other lanes' files. New packages go in your lane kit file. Do not change an existing kit function.

## 5. Your parts, in build order (P1 first)
- `fc51_ir_obstacle`: FC-51 IR obstacle module (P1, easy). LM393, trimmer, IR LED pair.
- `vl53l1x`: VL53L1X ToF breakout (state the maker) (P1, easy). Like the existing `vl53l0x`.
- `bno055`: BNO055 9-DOF IMU breakout (state the maker) (P1, easy).
- `mpu9250`: MPU-9250 breakout (GY-9250) (P1, easy). Like the GY-521.
- `qmc5883l`: GY-271 compass (QMC5883L) (P1, easy).
- `ds18b20`: DS18B20 waterproof probe (P1, medium). Steel probe on a cable with three wire ends (`lead`).
- `bmp280`: BMP280 breakout (GY-BMP280) (P1, easy). 3.3 V version: rate VIN at 3.6 V.
- `ldr_photoresistor`: LDR light module (GL5528 + LM393) (P1, easy).
- `bh1750`: BH1750 lux sensor (GY-302) (P1, easy).
- `sharp_gp2y0a21`: Sharp GP2Y0A21YK0F (P1, medium). Moulded case with lens windows, JST 3-pin lead.
- `mq2_gas`: MQ-2 gas sensor module (P1, medium). Steel mesh can; heater draws about 150 mA.
- `soil_moisture_cap`: Capacitive soil moisture sensor v1.2 (P1, easy). Long board, JST 3-pin.
- `rain_water_level`: Raindrop sensor pad + comparator board (P1, medium). Two boards in one kind: the pad and the LM393 board.
- `hx711_loadcell`: HX711 board + bar load cell (P1, medium). Board and the aluminium bar with its four wires.
- `ina219`: INA219 current sensor breakout (P1, easy). Screw terminal for the measured line (`lead`).
- `acs712`: ACS712 current sensor module (state 5/20/30 A) (P1, easy). Screw terminal for the measured line.
- `hall_a3144`: A3144 Hall sensor module (P1, easy).
- `ky038_sound`: KY-038 sound sensor module (P1, easy). Electret mic, trimmer.
- `vs1838b_ir_rx`: VS1838B IR receiver (KY-022) (P1, easy).
- `battery_1s_18650`: 1S 18650 cell in a holder (P1, medium). Holder with leads; cell sleeve without brand artwork.
- `battery_9v_snap`: 9 V battery with snap clip (P1, medium). Snap clip with red and black leads.
- `lm7805`: LM7805 regulator (TO-220) (P1, medium). Loose TO-220 with feet like the IRLZ44N.
- `mp1584_buck`: MP1584EN mini buck module (P1, easy). Pads; state the output voltage it is shown set to.
- `dc_barrel_jack`: 5.5 x 2.1 mm DC jack to screw terminal adapter (P1, medium). Reuse `barrelJack` from the kit if the size matches.
- `rcwl0516_radar`: RCWL-0516 microwave radar (P2, easy). VIN rated 4-28 V.
- `am312_pir`: AM312 mini PIR (P2, easy). Small dome.
- `jsn_sr04t`: JSN-SR04T waterproof ultrasonic (P2, medium). Sealed probe on a cable plus the driver board.
- `tfluna_lidar`: Benewake TF-Luna (P2, medium). Small housing with a 6-pin lead.
- `adxl345`: ADXL345 breakout (GY-291) (P2, easy).
- `sw420_vibration`: SW-420 vibration module (P2, easy).
- `aht20`: AHT20 breakout (state the maker) (P2, easy).
- `mlx90614`: MLX90614 (GY-906) (P2, easy). TO-39 can on the board.
- `max6675_thermocouple`: MAX6675 board + K-type thermocouple (P2, medium). Screw terminals and the probe.
- `tcs3200_color`: TCS3200 colour sensor module (P2, easy). Four white LEDs around the sensor.
- `mq135_air`: MQ-135 air quality module (P2, medium). Same shape as the MQ-2: share the geometry.
- `ccs811_voc`: CCS811 breakout (CJMCU-811) (P2, easy). 3.3 V.
- `fsr402`: FSR402 force sensor (P2, medium). Thin round film with a tail and two leads.
- `inmp441_mic`: INMP441 I2S microphone (P2, easy). Round board, 6 pins.
- `battery_3s_lipo`: 3S LiPo pack 2200 mAh (XT60) (P2, medium). Like the existing packs; no brand artwork.
- `bms_2s_3s`: 2S / 3S BMS board (state which) (P2, easy). Pads (`lead`).
- `xl4015_buck`: XL4015 5 A buck module (P2, medium). Heatsink, trimmer, pads or terminals.
- `xl6009_buckboost`: XL6009 buck-boost module (P2, medium). State the output it is shown set to.
- `xt60_pdb`: XT60 power distribution board with fuse (P2, medium). Solder pads (`lead`), blade fuse.
- `max30102`: MAX30102 pulse sensor breakout (P3, easy).

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Patterns to copy (open the existing part first, then copy its structure):
- breakout boards with one pin row: `bme280`, `vl53l0x`, `mpu6050` (GY-521)
- modules with screw terminals: `relay_1ch`, `l298n`
- batteries and cells with leads: `battery_4aa`, `battery_2s`
- loose TO-220 with feet: `mosfet_irlz44n`
- converter modules with pads: `mt3608_boost`, `lm2596_buck`, `ams1117_3v3`
- probes and parts on a cable: the `battery_4aa` leads (wire ends are `lead`)

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 5 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/sensors`. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/sensors`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files. If any other file shows, undo that change first.
- After your first push, open a draft pull request from your branch into `main` and keep it updated; say in it what is done and what is not.
- Commit under your own name. No AI co-author line and no "Generated with" line in commits or pull request text.
- Do not add npm packages or change `package.json` or `bun.lock`.
- Do not start the next batch until every check passes and you have looked at every image.

## 8. Rules that are easy to break
- Never touch the owner's running dashboards on ports 8000 and 8001, or port 8060. Use 8070 (or any free port above 8050).
- Never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or Wi-Fi names and passwords (`config.local.h`, `config/wifi.json`). Do not commit `node_modules`, `dist` or `part_shots`.
- No "safe", "guaranteed" or "proven" in app text or docs (a test checks the app text). Plain words. Say what was not checked.
- Never invent a number silently. Mark it "not checked against a source".
- Never reuse another part's model when the real shapes differ, and never fall back to a look-alike.
- Do not edit files outside your lane. If you need a shared change, stop, write what and why in your pull request text, and carry on with other parts.
- Parts are wiring only (`simulated: false`) unless your lane list says simulate.
- Stop and write it in your pull request instead of working around it if: you need a file outside your lane, a new pin contact type, or behaviour in the simulator; or you cannot find a datasheet and two photos.

## 9. Report after each batch
- The pull request link and the parts in this batch.
- For each part, the style guide's section 9 checklist with every line ticked or explained.
- Every number marked "not checked against a source".
- What you could not check (for example: not compared with photos side by side, behaviour not simulated).
- Shared changes you need from lane A or the owner.
````

### Lane D: Gemini Neon 4 (extra)

````text
You are building new bench parts for RoboForge Studio, a browser simulator for small robots (React 18, three.js, TypeScript). Four people build 136 new parts at the same time, each in their own lane. You are lane D: inputs, communication, logic and small drivers, 42 parts. The instruction sheets named below are binding.

## 1. Set up (Machine 3: friend 2)
- You run on your own computer; the other lanes run on other computers and reach you only through GitHub.
- The owner adds you to the GitHub repository first (write access). Then: `git clone https://github.com/ParthVarekar/RoboForge.git`, `cd RoboForge`, `git switch -c parts/inputs origin/main`, `bun install`.
- Set your own git name and email in this clone (`git config user.name "..."`, `git config user.email "..."`).
- Dev server: `npx vite --port 8070 --strictPort --host 127.0.0.1`, then open `http://127.0.0.1:8070/#app`. If 8070 is taken, use any free port and set `$env:STUDIO_URL = "http://127.0.0.1:<port>"` before the check scripts.
- The browser checks need Google Chrome and Playwright: `npm i -g @playwright/mcp` (the scripts load it from `%APPDATA%\npm\node_modules\@playwright\mcp\node_modules\playwright`; on macOS or Linux change that path in the scripts locally and do not commit the change). Set `CHROME_PATH` if Chrome is not in the default place. `jumper_every_pin.cjs` also needs bun.
- Baseline before any change: `bun run typecheck`, `bun run lint`, `npx vitest run` and `bun run build` all pass.

## 2. Read first, in this order
1. `HANDOFF.md`: "Start here" and section 2 (the owner's rules).
2. `docs/PARTS_STYLE_GUIDE.md`, all of it. It is the instruction sheet for every part: sourcing (section 2), one source of truth (3), construction (4), registering (5), verification (6), anti-patterns (7), definition of done (9) and "Added 2026-12-01".
3. `docs/05_COMPONENT_REFERENCE.md`: the "Extended library" and "Arduino boards" sections are the model for your reference rows (sources named, unchecked numbers marked).
4. `docs/03_WIRING.md`, sections 4.3 and 11.7: the three pin contacts (`header` = male pin, `socket` = hole in a female header, `lead` = soldered point, wire end or screw terminal) and one jumper per pin.
5. `docs/10_TESTING.md`: the checks and how to run them.
6. `docs/PARTS_EXPANSION_LIST.md`: the full 136-part list. `docs/PARTS_BUILD_PLAN.md`, if it is on `main`: who builds what.
Code to copy from: `src/catalog/moduleGeometry.ts` and `src/catalog/partsCatalogExtra.ts` (geometry constant, pin tips, `modulePins`, `spec`), `src/viewport/parts/moduleKit.ts` (`moduleBoard`), `src/viewport/parts/controllersExtra.ts` (Nano, Pico), `src/viewport/parts/arduinoBoards.ts` (female headers, board outline), `src/viewport/kit/{packages,thruhole,headers}.ts` (packages), `src/engine/__tests__/partsLibrary.test.ts` (tests).

## 3. Wait for the scaffold, then your files
Lane A first adds a scaffold that gives each lane its own files. Check it is on `main`: `git fetch origin` then `git ls-tree origin/main src/schema/kinds/`. Until it is there, do the sourcing and write the reference rows for your first batch in a local notes file; paste them into your section once it lands, and rebase your branch on `main`.

## 4. Your files
You may edit: only the files below.
- `src/schema/kinds/inputs.ts`
- `src/catalog/expansion/inputs.ts`
- `src/catalog/expansion/inputsGeometry.ts`
- `src/viewport/parts/expansion/inputs.ts` (split into more files under src/viewport/parts/expansion/inputs/ if it grows past ~1500 lines)
- `src/viewport/kit/expansion/inputs.ts`
- `src/engine/__tests__/expansion/inputs.test.ts`
- your own section of docs/05_COMPONENT_REFERENCE.md ("Expansion lane D: inputs")
Every other file is read-only for you, including the shared kit files, the engine, the schema and other lanes' files. New packages go in your lane kit file. Do not change an existing kit function.

## 5. Your parts, in build order (P1 first)
- `resistor_220_330`: 220 ohm resistor, 1/4 W (P1, easy). Copy `resistor_10k`; correct colour bands.
- `diode_1n5819`: 1N5819 Schottky diode (P1, easy). Copy `diode_1n4007`; DO-41, grey band.
- `level_shifter_4ch`: 4-channel BSS138 level shifter (P1, easy). Two rows: LV side and HV side.
- `shift_reg_74hc595`: 74HC595 (DIP-16, loose) (P1, medium). Loose DIP: legs are soldered points (`lead`) until breadboards exist.
- `adc_ads1115`: ADS1115 breakout (P1, easy).
- `drv8825`: DRV8825 stepper carrier (P1, easy). Same footprint as the `a4988`: share its geometry.
- `tmc2209`: TMC2209 SilentStepStick (P1, easy). Same footprint as the `a4988`.
- `l9110s`: L9110S dual H-bridge module (P1, easy). Screw terminals for the motors.
- `mosfet_driver_pwm`: Dual MOSFET PWM trigger module (P1, easy). Screw terminals.
- `rotary_encoder_ky040`: KY-040 rotary encoder (P1, easy). Knob shaft, 5 pins.
- `keypad_4x4`: 4 x 4 membrane keypad (P1, medium). Flat membrane, ribbon tail, 8-way female connector (`socket` contacts).
- `touch_ttp223`: TTP223 touch module (P1, easy).
- `limit_switch_kw11`: KW11 roller-lever micro switch (P1, medium). Three tabs: COM, NO, NC (`lead`).
- `slide_switch_spdt`: SPDT slide switch (SS12D00) (P1, easy). Three legs (`lead`).
- `ir_remote_nec`: NEC IR remote (17 or 21 keys: state which) (P1, medium). Hand-held, no pins.
- `trimpot_10k`: 10 k trimmer (3362P) (P1, easy). Reuse `trimpot3362` from the kit.
- `rgb_led_5mm`: 5 mm RGB LED, common cathode (4 legs) (P1, medium). Longest leg is the common one; legs as `lead`.
- `seg7_1digit`: Single 7-segment display (0.56", state CC or CA) (P1, medium). 10 legs.
- `rc522_rfid`: MFRC522 RFID reader (P1, easy). Antenna coil as copper traces; 8 pins.
- `hm10_ble`: HM-10 BLE module on its base board (P1, easy). Like the HC-05.
- `lora_sx1278`: LoRa Ra-02 (SX1278) on an adapter (P1, medium). Castellated module, spring antenna or IPEX: say which.
- `rf433_tx_rx`: 433 MHz TX/RX pair (FS1000A + XY-MK-5V) (P1, medium). Two boards: one kind or two, decide and say why.
- `ft232rl_usb_ttl`: FT232RL USB-TTL adapter (P1, easy). 5 V / 3.3 V jumper: state its setting.
- `ball_caster`: Metal ball caster (P1, medium). Mechanical: no pins.
- `uln2003_array`: ULN2003 breakout (P2, easy).
- `toggle_switch_spdt`: MTS-102 toggle switch (P2, medium). Panel nut and three tabs (`lead`).
- `dip_switch_4`: 4-position DIP switch (P2, easy). Legs as `lead`.
- `reed_switch`: Reed switch module (P2, easy).
- `touch_mpr121`: MPR121 breakout (P2, easy).
- `led_bargraph_10`: 10-segment LED bar graph (P2, medium). 20 legs.
- `nrf24l01_palna`: nRF24L01+ PA+LNA with SMA antenna (P2, medium). Same 2 x 4 header as the `nrf24l01`.
- `hc12_433`: HC-12 433 MHz transceiver (P2, easy). Spring antenna.
- `pn532_nfc`: PN532 NFC module (red board) (P2, easy).
- `mcp2515_can`: MCP2515 + TJA1050 CAN module (P2, medium). Screw terminal, 8 MHz crystal.
- `max485_rs485`: MAX485 RS-485 module (P2, easy).
- `w5500_ethernet`: W5500 Ethernet module (P2, medium). RJ45 jack.
- `i2c_expander_pcf8574`: PCF8574 I/O expander module (P2, easy).
- `mux_cd74hc4067`: CD74HC4067 16-channel mux breakout (P2, easy). 24 pins.
- `optocoupler_pc817`: PC817 optocoupler module (1 channel) (P2, easy).
- `screw_terminal_2p`: 2-pin screw terminal (5.08 mm) (P2, easy). Reuse `screwTerminal` from the kit.
- `ultrasonic_mount`: HC-SR04 mounting bracket (P2, medium). Mechanical: no pins; holes match the HC-SR04.
- `sim800l_gsm`: SIM800L GSM module (P3, medium). Spring antenna; 3.7-4.2 V supply, 2 A bursts.

## 6. How to build each part
1. Sourcing (style guide S1-S5): a datasheet or drawing and at least two photos; name the exact version you model. Never copy a maker's CAD file, photos or logo into the repo.
2. Reference row in your lane's section of `docs/05_COMPONENT_REFERENCE.md`, before any code: size, pin list in physical order, pitch, holes, connectors, colour, the source of each number, and "not checked against a source" on every number you could not confirm.
3. One geometry constant and pin-tip function in your lane geometry file. The catalog and the builder both read it.
4. Catalog entry: pin ids, labels in the real board's words, roles, `nominalVoltage` / `maxVoltage`, `contact` and `dir`. `simulated: false` unless your lane list says simulate.
5. Builder: `moduleBoard` / `buildPcb` and the kit packages, shared PBR materials, rounded edges, real thickness, nothing floating or sinking, plain silkscreen text only.
6. Register the kind in your lane's kind list, catalog record and builder record.
7. Check: `bun run typecheck`; `node scripts/checks/part_sheet.cjs <kinds>`, then look at every image next to the photos and fix what differs; `node scripts/checks/jumper_every_pin.cjs <kinds>`: every wire end must sit on its drawn pin.
8. Tests in your lane test file: pin count and order, contacts, key pitches, and for each power input a case where too high a voltage is flagged and the right one is not.

Patterns to copy (open the existing part first, then copy its structure):
- resistors and diodes: `resistor_10k`, `diode_1n4007`
- loose parts with legs: `npn_2n2222`, `pot_10k`, `led_5mm`
- stepper carriers: `a4988`
- radio and interface boards: `nrf24l01`, `hc05_bt`, `microsd_module`
- a female connector (`socket` contacts): `arduino_uno`
- switches with tabs: `rocker_switch`
- mechanical parts with no pins: `chassis_2wd` and the CAD shapes

## 7. Batches, commits and GitHub (other people's work must never be overwritten)
- Work in batches of 5 parts. After each batch run `bun run typecheck`, `bun run lint`, `npx vitest run`, `bun run build`, `part_sheet.cjs` and `jumper_every_pin.cjs` on the batch, and look at every shot.
- Work only on your branch `parts/inputs`. Never commit to `main`, never push to `main`; the owner merges pull requests.
- Push often so nothing is lost: after every finished part, and always before you stop: `git push -u origin parts/inputs`.
- Never force-push (`--force`, `--force-with-lease`), never `git rebase` a branch you have pushed, never `git reset --hard`. To take in new work from `main`: `git fetch origin` then `git merge origin/main` (a merge commit is fine).
- Never check out, commit to, push to or delete another lane's branch.
- Stage files by name (`git add <paths>`), never `git add -A` or `git add .`.
- Before each push, `git diff --stat origin/main...HEAD` must list only your lane's files. If any other file shows, undo that change first.
- After your first push, open a draft pull request from your branch into `main` and keep it updated; say in it what is done and what is not.
- Commit under your own name. No AI co-author line and no "Generated with" line in commits or pull request text.
- Do not add npm packages or change `package.json` or `bun.lock`.
- Do not start the next batch until every check passes and you have looked at every image.

## 8. Rules that are easy to break
- Never touch the owner's running dashboards on ports 8000 and 8001, or port 8060. Use 8070 (or any free port above 8050).
- Never write, print or commit an API key (`OPENROUTER_API_KEY`, `config/llm.json`) or Wi-Fi names and passwords (`config.local.h`, `config/wifi.json`). Do not commit `node_modules`, `dist` or `part_shots`.
- No "safe", "guaranteed" or "proven" in app text or docs (a test checks the app text). Plain words. Say what was not checked.
- Never invent a number silently. Mark it "not checked against a source".
- Never reuse another part's model when the real shapes differ, and never fall back to a look-alike.
- Do not edit files outside your lane. If you need a shared change, stop, write what and why in your pull request text, and carry on with other parts.
- Parts are wiring only (`simulated: false`) unless your lane list says simulate.
- Stop and write it in your pull request instead of working around it if: you need a file outside your lane, a new pin contact type, or behaviour in the simulator; or you cannot find a datasheet and two photos.

## 9. Report after each batch
- The pull request link and the parts in this batch.
- For each part, the style guide's section 9 checklist with every line ticked or explained.
- Every number marked "not checked against a source".
- What you could not check (for example: not compared with photos side by side, behaviour not simulated).
- Shared changes you need from lane A or the owner.
````

## Not checked in this plan

- The difficulty of each part is a judgement from the list and the existing code, not from sourcing; some will move.
- The scaffold design is a proposal: lane A may adjust names, as long as each lane keeps its own files.
- The model names are as given by the owner; how each model handles the long style guide was not tried.
- The browser checks assume Chrome and a global Playwright install as on the owner's machine.
