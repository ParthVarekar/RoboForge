# RoboForge Parts Catalog Expansion Plan (Target: 200 Parts)

> **Date:** 2026-12-04  
> **Scope:** Planning list only — no catalog code or 3D models modified yet.  
> **Sources audited:** `src/schema/projectSchema.ts`, `src/catalog/partsCatalog.ts`, `src/catalog/partsCatalogExtra.ts`, `docs/PARTS_LIBRARY.md`.

---

## 1. Current Inventory vs. Target Summary

RoboForge currently has **64 parts** registered in `ComponentKindSchema` / `PARTS_CATALOG`:
- **27 Simulated** (22 core + 5 extended: SG90, MG996R, active buzzer, 1-ch relay, DHT22)
- **33 Wiring-only** (real pins, footprints, and electrical checks; no runtime simulation yet)
- **4 Mechanical CAD shapes** (`cad_box`, `cad_cylinder`, `cad_standoff`, `cad_plate`)

Adding the **136 parts** proposed below brings the library to **200 parts total**.

| Category (`PartCategory`) | Already Listed | To Add | Target Total |
| --- | ---: | ---: | ---: |
| **Controllers** | 7 | 15 | 22 |
| **Sensors** | 11 | 36 | 47 |
| **Actuators** | 8 | 15 | 23 |
| **Drivers** | 4 | 9 | 13 |
| **Displays** | 6 | 12 | 18 |
| **Input** | 2 | 11 | 13 |
| **Communication** | 3 | 12 | 15 |
| **Power** | 8 | 11 | 19 |
| **Passives** *(+ Discretes, ICs & Prototyping)* | 8 | 11 | 19 |
| **Drone / Frame** *(+ Mechanics)* | 3 | 4 | 7 |
| **CAD Shapes** | 4 | 0 | 4 |
| **Total** | **64** | **136** | **200** |

**Priority legend:**
- **P1** — Essential Arduino / ESP32 starter-kit and robotics staples (implement first)
- **P2** — Widely used IoT, sensing, display, and motor-control modules
- **P3** — Specialized, industrial, or advanced robotics parts

---

## 2. Already Listed in RoboForge (64 Parts)

| Category | Count | Existing `ComponentKind` IDs |
| --- | ---: | --- |
| **Controllers** | 7 | `esp32_devkit`, `fc_esc_stack`, `arduino_nano`, `arduino_uno`, `arduino_leonardo`, `arduino_mega`, `rpi_pico` |
| **Sensors** | 11 | `mpu6050`, `hcsr04`, `esp32_cam`, `tactile_button`, `dht22`, `bme280`, `vl53l0x`, `pir_hcsr501`, `line_tcrt5000`, `gps_neo6m`, `rtc_ds3231` |
| **Actuators** | 8 | `dc_motor`, `brushless_2207`, `servo_sg90`, `servo_mg996r`, `n20_motor`, `relay_1ch`, `buzzer_active`, `stepper_28byj48` |
| **Drivers** | 4 | `drv8833`, `l298n`, `tb6612fng`, `a4988` |
| **Displays** | 6 | `oled_ssd1306`, `lcd1602_i2c`, `lcd2004_i2c`, `ws2812_stick8`, `tm1637_4digit`, `max7219_matrix` |
| **Input** | 2 | `joystick_ky023`, `pot_10k` |
| **Communication** | 3 | `hc05_bt`, `nrf24l01`, `microsd_module` |
| **Power** | 8 | `battery_2s`, `battery_6s_lipo`, `lm2596_buck`, `rocker_switch`, `mt3608_boost`, `tp4056_charger`, `ams1117_3v3`, `battery_4aa` |
| **Passives** | 8 | `resistor_10k`, `led_5mm`, `wire_splice`, `cap_1000uf`, `diode_1n4007`, `npn_2n2222`, `mosfet_irlz44n`, `cap_100nf` |
| **Drone / Frame** | 3 | `chassis_2wd`, `frame_quad_5in`, `vtx_antenna` |
| **CAD Shapes** | 4 | `cad_box`, `cad_cylinder`, `cad_standoff`, `cad_plate` |

---

## 3. Parts to Add (136 New Parts)

### 3.1 Controllers (+15 → 22 total)

| # | Proposed ID | Part Name | Logic / Supply | Priority | Notes |
| ---: | --- | --- | --- | :---: | --- |
| 1 | `esp32_s3_devkit` | ESP32-S3 DevKitC-1 | 3.3 V / 5 V USB-C | P1 | Dual USB-C, PSRAM, popular modern ESP32 |
| 2 | `esp32_c3_supermini` | ESP32-C3 SuperMini | 3.3 V / 5 V USB-C | P1 | Ultra-compact RISC-V Wi-Fi/BLE board |
| 3 | `esp8266_nodemcu` | ESP8266 NodeMCU (V2/V3) | 3.3 V / 5 V USB | P1 | Classic Wi-Fi IoT dev board (30-pin) |
| 4 | `wemos_d1_mini` | Wemos / Lolin D1 Mini (ESP8266) | 3.3 V / 5 V USB | P1 | Compact 16-pin ESP8266 with shield ecosystem |
| 5 | `arduino_pro_mini` | Arduino Pro Mini (ATmega328P) | 5 V or 3.3 V | P1 | Breadboard-friendly, no onboard USB |
| 6 | `arduino_pro_micro` | Arduino Pro Micro (ATmega32U4) | 5 V / USB | P1 | Native USB HID (keyboards, gamepads) |
| 7 | `rpi_pico_w` | Raspberry Pi Pico W / Pico 2 W | 3.3 V / 5 V USB | P1 | RP2040/RP2350 with CYW43439 Wi-Fi/BLE |
| 8 | `esp32_c6_devkit` | ESP32-C6 DevKitC-1 | 3.3 V / 5 V USB-C | P2 | Wi-Fi 6, Zigbee 3.0, Thread, Matter |
| 9 | `esp01s` | ESP-01S Wi-Fi Module | 3.3 V only | P2 | 2×4 header; classic Arduino Wi-Fi add-on |
| 10 | `arduino_uno_r4_wifi` | Arduino Uno R4 WiFi | 5 V / USB-C | P2 | RA4M1 + ESP32-S3 + 12×8 LED matrix |
| 11 | `stm32_blue_pill` | STM32F103C8T6 "Blue Pill" | 3.3 V / 5 V USB | P2 | Popular ARM Cortex-M3 board |
| 12 | `stm32_black_pill` | STM32F411CEU6 "Black Pill" | 3.3 V / 5 V USB-C | P2 | Faster Cortex-M4 upgrade to Blue Pill |
| 13 | `attiny85_digispark` | ATtiny85 / Digispark Module | 5 V / USB | P2 | Tiny 6-I/O microcontroller for minimal builds |
| 14 | `teensy_40` | Teensy 4.0 (IMXRT1062) | 3.3 V / 5 V USB | P3 | 600 MHz Cortex-M7 for audio/DSP/fast robotics |
| 15 | `rpi_4_5` | Raspberry Pi 4 / 5 (40-pin GPIO) | 3.3 V / 5 V USB-C | P3 | Companion Linux SBC (wiring-only) |

---

### 3.2 Sensors (+36 → 47 total)

#### Distance, Presence & Optical (8)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 16 | `vl53l1x` | VL53L1X Long-Range ToF Sensor | I2C | 3.3–5 V | P1 | Up to 4 m laser ranging |
| 17 | `fc51_ir_obstacle` | IR Obstacle Avoidance Module (FC-51) | Digital | 3.3–5 V | P1 | LM393 comparator + sensitivity pot |
| 18 | `sharp_gp2y0a21` | Sharp GP2Y0A21YK0F IR Distance | Analog | 5 V | P1 | 10–80 cm analog distance sensor |
| 19 | `jsn_sr04t` | JSN-SR04T Waterproof Ultrasonic | Trig/Echo | 5 V | P2 | Sealed probe + driver PCB |
| 20 | `rcwl0516_radar` | RCWL-0516 Microwave Radar Motion | Digital | 4–28 V | P2 | Detects motion through thin walls/enclosures |
| 21 | `am312_pir` | AM312 Mini PIR Motion Sensor | Digital | 3.3 V | P2 | Compact low-power alternative to HC-SR501 |
| 22 | `tfluna_lidar` | Benewake TF-Luna Micro LiDAR | UART / I2C | 5 V | P2 | 0.2–8 m single-point LiDAR |
| 23 | `rplidar_a1` | Slamtec RPLIDAR A1 360° LiDAR | UART | 5 V | P3 | 2D rotating laser scanner for SLAM |

#### Motion, Orientation & Position (5)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 24 | `bno055` | BNO055 9-DOF Absolute IMU | I2C / UART | 3.3–5 V | P1 | Built-in sensor fusion (quaternions/Euler) |
| 25 | `mpu9250` | MPU-9250 / ICM-20948 9-DOF IMU | I2C / SPI | 3.3–5 V | P1 | Accel + gyro + magnetometer |
| 26 | `qmc5883l` | QMC5883L / HMC5883L Compass (GY-271) | I2C | 3.3–5 V | P1 | 3-axis magnetometer for rover heading |
| 27 | `adxl345` | ADXL345 3-Axis Accelerometer | I2C / SPI | 3.3–5 V | P2 | Tap/freefall detection, low power |
| 28 | `sw420_vibration` | SW-420 Vibration / Tilt Sensor Module | Digital | 3.3–5 V | P2 | Shock/impact trigger with LM393 |

#### Environment: Temperature, Humidity, Pressure, Light & Color (9)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 29 | `dht11` | DHT11 Temperature & Humidity Sensor | 1-Wire (custom) | 3.3–5 V | P1 | Cheapest starter-kit temp/humidity module |
| 30 | `ds18b20` | DS18B20 Waterproof Temp Probe | 1-Wire | 3.3–5 V | P1 | Stainless probe; needs 4.7 kΩ pull-up |
| 31 | `bmp280` | BMP280 Barometric Pressure Sensor | I2C / SPI | 3.3 V | P1 | Altitude & pressure (no humidity) |
| 32 | `ldr_photoresistor` | LDR Photoresistor Light Module | Analog / Digital | 3.3–5 V | P1 | GL5528 + LM393 breakout |
| 33 | `bh1750` | BH1750 Digital Lux Sensor (GY-302) | I2C | 3.3–5 V | P1 | Direct digital illuminance (lux) |
| 34 | `aht20` | AHT20 / SHT31 Temp & Humidity | I2C | 3.3–5 V | P2 | Accurate I2C replacement for DHT series |
| 35 | `mlx90614` | MLX90614 IR Non-Contact Thermometer | I2C | 3.3–5 V | P2 | GY-906 thermal object temperature |
| 36 | `max6675_thermocouple` | MAX6675 + K-Type Thermocouple | SPI | 3.3–5 V | P2 | High-temp sensing (0–1024 °C) |
| 37 | `tcs3200_color` | TCS3200 / TCS34725 RGB Color Sensor | Freq / I2C | 3.3–5 V | P2 | Color sorting & line/marker recognition |

#### Gas, Air Quality, Water & Soil (5)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 38 | `mq2_gas` | MQ-2 Smoke & Flammable Gas Sensor | Analog / Digital | 5 V | P1 | LPG, propane, methane, smoke (~150 mA heater) |
| 39 | `soil_moisture_cap` | Capacitive Soil Moisture Sensor v1.2 | Analog | 3.3–5 V | P1 | Corrosion-resistant plant watering sensor |
| 40 | `rain_water_level` | Raindrop / Water Level Depth Sensor | Analog / Digital | 3.3–5 V | P1 | Exposed trace PCB; common in starter kits |
| 41 | `mq135_air` | MQ-135 Air Quality Gas Sensor | Analog / Digital | 5 V | P2 | NH3, NOx, benzene, smoke |
| 42 | `ccs811_voc` | CCS811 / SGP30 eCO2 & TVOC Sensor | I2C | 3.3 V | P2 | Digital indoor air quality sensor |

#### Force, Current, Magnetic, Sound & Biometric (9)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 43 | `hx711_loadcell` | HX711 24-Bit Load Cell Amp + Bar | 2-Wire Digital | 3.3–5 V | P1 | Digital scales and force measurement |
| 44 | `ina219` | INA219 High-Side Current/Power Sensor | I2C | 3.3–5 V | P1 | Battery voltage & current telemetry (up to 26 V) |
| 45 | `acs712` | ACS712 Hall Current Sensor (5A/20A/30A) | Analog | 5 V | P1 | Inline motor/load current sensing |
| 46 | `hall_a3144` | A3144 Hall-Effect Magnetic Sensor | Digital | 3.3–5 V | P1 | RPM tachometers, endstops, magnet detection |
| 47 | `ky038_sound` | KY-038 / MAX4466 Sound Sensor Module | Analog / Digital | 3.3–5 V | P1 | Clap switches, noise detection |
| 48 | `vs1838b_ir_rx` | VS1838B 38 kHz IR Receiver (KY-022) | Digital | 3.3–5 V | P1 | IR remote decoding (`IRremote` library) |
| 49 | `fsr402` | FSR402 Force Sensitive Resistor | Analog | 3.3–5 V | P2 | Touch/grip pressure sensing (with pull-down) |
| 50 | `inmp441_mic` | INMP441 I2S MEMS Microphone | I2S | 3.3 V | P2 | Digital audio capture on ESP32 |
| 51 | `max30102` | MAX30102 Pulse Oximeter & Heart Rate | I2C | 3.3–5 V | P3 | Wearable/biometric projects |

---

### 3.3 Actuators (+15 → 23 total)

| # | Proposed ID | Part Name | Control | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 52 | `servo_fs90r` | FS90R Continuous-Rotation Micro Servo | PWM | 4.8–6 V | P1 | 360° wheel-drive servo |
| 53 | `stepper_nema17` | NEMA 17 Bipolar Stepper Motor | 4-Wire Bipolar | 12–24 V | P1 | Pairs with A4988 / DRV8825 / TMC2209 |
| 54 | `relay_2ch` | 2-Channel 5 V Opto-Isolated Relay | Digital (2×) | 5 V | P1 | Dual AC/DC load switching |
| 55 | `relay_4ch` | 4-Channel 5 V Opto-Isolated Relay | Digital (4×) | 5 V | P1 | Home automation staple |
| 56 | `buzzer_passive` | Passive Piezo Buzzer Module (KY-006) | PWM (`tone()`) | 3.3–5 V | P1 | Plays melodies/variable frequencies |
| 57 | `dc_motor_encoder` | JGA25-370 / N20 Gearmotor + Encoder | 2× Motor + AB | 6–12 V | P1 | Quadrature Hall encoder for odometry/PID |
| 58 | `dc_motor_130` | 130-Size Brushed Hobby DC Motor | 2-Wire DC | 3–6 V | P1 | Classic starter-kit motor |
| 59 | `vibration_motor` | Coin Vibration Motor (ERM Disc) | PWM / MOSFET | 3 V | P2 | Haptic feedback for wearables/controllers |
| 60 | `solenoid_5v` | Mini Push-Pull Solenoid / Lock | MOSFET / Relay | 5 V / 12 V | P2 | Needs flyback diode (1N4007/1N5819) |
| 61 | `water_pump_5v` | Mini 5 V Submersible Water Pump | Relay / MOSFET | 5 V | P2 | Smart plant watering staple |
| 62 | `cooling_fan_5v` | 40×40 mm Brushless Cooling Fan | DC / PWM | 5 V / 12 V | P2 | Enclosure thermal management |
| 63 | `servo_ds3218` | DS3218 20 kg·cm Digital Servo | PWM | 4.8–6.8 V | P2 | Robot arms, walkers, steering |
| 64 | `speaker_pam8403` | 3 W 8 Ω Speaker + PAM8403 / MAX98357A | Analog / I2S | 5 V | P2 | Audio output for ESP32 / DFPlayer |
| 65 | `dfplayer_mini` | DFPlayer Mini MP3 Audio Module | UART | 3.3–5 V | P2 | Plays MP3s from microSD directly to speaker |
| 66 | `ssr_g3mb` | Solid-State Relay Module (G3MB-202P) | Digital | 5 V | P3 | Silent zero-cross AC switching |

---

### 3.4 Drivers (+9 → 13 total)

| # | Proposed ID | Part Name | Interface | Rating | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 67 | `pca9685` | PCA9685 16-Ch 12-Bit PWM / Servo Driver | I2C | 5–6 V servo rail | P1 | Essential for hexapods, robot arms, multi-servo |
| 68 | `drv8825` | DRV8825 Stepper Driver Carrier | STEP / DIR | 8.2–45 V, 2.2 A | P1 | Drop-in upgrade to A4988 (1/32 microstep) |
| 69 | `tmc2209` | TMC2209 SilentStepStick Stepper Driver | STEP/DIR/UART | 4.75–28 V, 2 A | P1 | Quiet StealthChop driver; A4988 footprint |
| 70 | `l9110s` | L9110S Dual Mini H-Bridge Driver | 4× Digital/PWM | 2.5–12 V, 0.8 A | P1 | Ultra-cheap compact 2-motor driver |
| 71 | `mosfet_driver_pwm` | Dual MOSFET PWM Trigger Module | Digital / PWM | 5–36 V, 15 A | P1 | High-power LED strips, pumps, solenoids |
| 72 | `bts7960` | BTS7960 43 A H-Bridge Driver (IBT-2) | PWM (R/L) | 6–27 V, 43 A | P2 | Heavy rovers and wheelchair/drill motors |
| 73 | `uln2003_array` | ULN2003 / ULN2803 Darlington Breakout | 7/8× Digital | 50 V, 500 mA/ch | P2 | General-purpose inductive/relay/LED sink |
| 74 | `esc_30a_single` | Standalone 30 A Brushless ESC (w/ BEC) | Servo PWM | 2S–4S LiPo | P2 | Single BLDC motor control for rovers/boats/planes |
| 75 | `cytron_mdd10a` | Cytron MDD10A Dual 10 A Motor Driver | DIR + PWM | 5–30 V, 10 A/ch | P3 | Clean, no-heatsink mid-size robot driver |

---

### 3.5 Displays (+12 → 18 total)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 76 | `oled_sh1106_13` | 1.3" SH1106 Monochrome OLED (128×64) | I2C | 3.3–5 V | P1 | Larger sibling to 0.96" SSD1306 |
| 77 | `tft_st7735_18` | 1.8" ST7735 Color TFT LCD (128×160) | SPI | 3.3–5 V | P1 | Entry-level color graphics screen |
| 78 | `tft_ili9341_24` | 2.4" / 2.8" ILI9341 TFT + Touch | SPI | 3.3–5 V | P1 | 240×320 color UI + XPT2046 resistive touch |
| 79 | `ws2812_ring12` | WS2812B NeoPixel 12-LED / 16-LED Ring | 1-Wire Data | 5 V | P1 | Status halos, robot eyes, clocks |
| 80 | `ws2812_strip` | WS2812B Addressable RGB LED Strip | 1-Wire Data | 5 V | P1 | Configurable LED count segment |
| 81 | `rgb_led_5mm` | 5 mm RGB LED (4-Pin / KY-016 Module) | 3× PWM | 3.3–5 V | P1 | Starter-kit color indicator |
| 82 | `seg7_1digit` | Single-Digit 7-Segment LED Display | 8× Digital | 3.3–5 V | P1 | Classic shift-register / GPIO exercise |
| 83 | `max7219_4in1` | MAX7219 4-in-1 32×8 LED Matrix | SPI | 5 V | P2 | Scrolling text banners & clocks |
| 84 | `tft_gc9a01_round` | 1.28" GC9A01 Round IPS TFT (240×240) | SPI | 3.3–5 V | P2 | Gauges, smartwatches, animated robot eyes |
| 85 | `led_bargraph_10` | 10-Segment LED Bar Graph | 10× Digital | 3.3–5 V | P2 | Battery meter / VU meter |
| 86 | `epaper_29` | 2.9" E-Paper / E-Ink Display | SPI | 3.3 V | P2 | Ultra-low-power persistent dashboards |
| 87 | `nokia_5110` | Nokia 5110 PCD8544 LCD (84×48) | SPI | 3.3 V | P3 | Classic retro daylight-readable LCD |

---

### 3.6 Input (+11 → 13 total)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 88 | `rotary_encoder_ky040` | KY-040 Rotary Encoder + Push Button | CLK/DT/SW | 3.3–5 V | P1 | Menu navigation & value tuning |
| 89 | `keypad_4x4` | 4×4 Membrane Matrix Keypad | 8-Pin Matrix | Passive | P1 | PIN locks, calculators, robot command pads |
| 90 | `touch_ttp223` | TTP223 Capacitive Touch Switch | Digital | 2.5–5.5 V | P1 | No-moving-parts touch button |
| 91 | `limit_switch_kw11` | Micro Limit Switch (Roller Lever, SPDT) | Mechanical | Passive | P1 | Homing endstops & rover bumpers |
| 92 | `slide_switch_spdt` | SPDT Breadboard Slide Switch | Mechanical | Passive | P1 | Mode selectors & low-current power |
| 93 | `ir_remote_nec` | 17/21-Key NEC IR Remote Transmitter | IR (38 kHz) | 3 V coin | P1 | Pairs with VS1838B IR receiver |
| 94 | `trimpot_10k` | 10 kΩ Breadboard Trimmer Pot (3362P) | Analog | Passive | P1 | LCD contrast, threshold tuning |
| 95 | `toggle_switch_spdt` | Panel-Mount Toggle Switch (MTS-102) | Mechanical | Passive | P2 | Arming switches & control panels |
| 96 | `dip_switch_4` | 4-Position / 8-Position DIP Switch | Mechanical | Passive | P2 | Hardware address / mode config |
| 97 | `reed_switch` | Magnetic Reed Switch Module | Digital | 3.3–5 V | P2 | Door/window open sensor |
| 98 | `touch_mpr121` | MPR121 12-Channel Capacitive Touch | I2C | 3.3 V | P2 | Multi-pad touch interfaces |

---

### 3.7 Communication (+12 → 15 total)

| # | Proposed ID | Part Name | Interface | Supply | Priority | Notes |
| ---: | --- | --- | --- | --- | :---: | --- |
| 99 | `rc522_rfid` | MFRC522 13.56 MHz RFID Reader | SPI | 3.3 V | P1 | Access control & smart-card starter-kit staple |
| 100 | `hm10_ble` | HM-10 Bluetooth 4.0 BLE Module | UART | 3.3–5 V | P1 | BLE serial for iOS/Android apps |
| 101 | `lora_sx1278` | LoRa SX1278 / RFM95W (Ra-02) | SPI | 3.3 V | P1 | Multi-km low-power telemetry (433/915 MHz) |
| 102 | `rf433_tx_rx` | 433 MHz ASK RF TX/RX Pair (FS1000A) | Digital | 3.3–5 V | P1 | Simple wireless triggers & remotes |
| 103 | `ft232rl_usb_ttl` | FT232RL / CP2102 USB-to-TTL Adapter | UART / USB | 3.3 / 5 V | P1 | Programming Pro Mini, ESP-01, serial debug |
| 104 | `nrf24l01_palna` | nRF24L01+ PA+LNA Long-Range (SMA) | SPI | 3.3 V | P2 | High-power RC link (needs clean 3.3 V + cap) |
| 105 | `hc12_433` | HC-12 433 MHz Serial Transceiver | UART | 3.2–5.5 V | P2 | Transparent long-range UART radio |
| 106 | `pn532_nfc` | PN532 NFC / RFID Module | I2C/SPI/UART | 3.3–5 V | P2 | Phone NFC tap & card emulation |
| 107 | `mcp2515_can` | MCP2515 + TJA1050 CAN Bus Module | SPI | 5 V | P2 | Automotive OBD-II & multi-node robotics |
| 108 | `max485_rs485` | MAX485 TTL-to-RS485 Transceiver | UART | 5 V | P2 | Long-distance Modbus / industrial serial |
| 109 | `w5500_ethernet` | W5500 Hardware TCP/IP Ethernet | SPI | 3.3–5 V | P2 | Wired LAN for Arduino/ESP32 |
| 110 | `sim800l_gsm` | SIM800L / A7670 GSM/4G Cellular | UART | 3.7–4.2 V | P3 | SMS/GPS trackers (high 2 A burst current) |

---

### 3.8 Power (+11 → 19 total)

| # | Proposed ID | Part Name | Specs | Priority | Notes |
| ---: | --- | --- | --- | :---: | --- |
| 111 | `battery_1s_18650` | 1S 18650 Li-Ion Cell Holder | 3.7 V (3.0–4.2 V) | P1 | Pairs with TP4056 + MT3608 for compact builds |
| 112 | `battery_9v_snap` | 9 V Battery + Snap Clip | 9 V (~500 mAh) | P1 | Classic Arduino Uno/Nano beginner power |
| 113 | `lm7805` | LM7805 Linear 5 V Regulator (TO-220) | 7–35 V in → 5 V 1 A | P1 | Fundamental breadboard voltage regulator |
| 114 | `mp1584_buck` | MP1584EN Mini Adjustable Buck | 4.5–28 V → 0.8–20 V (3 A) | P1 | Tiny efficient replacement for LM2596 |
| 115 | `mb102_breadboard_psu` | MB102 Breadboard Power Supply | 6.5–12 V → 3.3 V / 5 V | P1 | Clips directly onto 400/830 breadboard rails |
| 116 | `dc_barrel_jack` | 5.5×2.1 mm DC Barrel Jack Adapter | Up to 24 V / 5 A | P1 | Wall-adapter power entry with screw terminals |
| 117 | `battery_3s_lipo` | 3S LiPo Battery Pack (XT60) | 11.1 V (2200 mAh) | P2 | Mid-size rovers, NEMA 17 steppers, 12 V loads |
| 118 | `bms_2s_3s` | 2S / 3S Li-Ion BMS Protection Board | 7.4 V / 11.1 V, 20 A | P2 | Overcharge/overdischarge/short protection |
| 119 | `xl4015_buck` | XL4015 5 A High-Current Buck | 4–38 V → 1.25–36 V (5 A) | P2 | Heavy servo rails and high-draw actuators |
| 120 | `xl6009_buckboost` | XL6009 Buck-Boost Converter | 5–32 V → 1.25–35 V | P2 | Keeps output steady as battery drains |
| 121 | `xt60_pdb` | XT60 Power Distribution Board + Fuse | Multi-rail + blade fuse | P2 | Clean multi-ESC / multi-driver power bus |

---

### 3.9 Passives, Discretes, Logic ICs & Prototyping (+11 → 19 total)

| # | Proposed ID | Part Name | Type / Specs | Priority | Notes |
| ---: | --- | --- | --- | :---: | --- |
| 122 | `breadboard_830` | Solderless Breadboard (830 Tie-Points) | Prototyping (sockets) | P1 | Needs internal row/rail connectivity |
| 123 | `breadboard_400` | Solderless Breadboard (400 Tie-Points) | Prototyping (sockets) | P1 | Half-size bench breadboard |
| 124 | `level_shifter_4ch` | 4-Ch Bidirectional Level Shifter (BSS138) | 3.3 V ↔ 5 V | P1 | Essential for mixing ESP32/Pico with 5 V parts |
| 125 | `shift_reg_74hc595` | 74HC595 8-Bit Shift Register (DIP-16) | SPI / 3-Wire | P1 | Expands 3 GPIO pins to 8 outputs (LEDs/7-seg) |
| 126 | `resistor_220_330` | 220 Ω / 330 Ω Resistor (1/4 W) | Passive | P1 | Standard LED current-limiting resistor |
| 127 | `diode_1n5819` | 1N5819 Schottky Diode | 40 V, 1 A | P1 | Low-drop reverse-polarity & flyback protection |
| 128 | `adc_ads1115` | ADS1115 16-Bit 4-Ch ADC Module | I2C | P1 | Precision analog input for ESP32/ESP8266 |
| 129 | `i2c_expander_pcf8574` | PCF8574 / MCP23017 I2C GPIO Expander | I2C | P2 | Adds 8 or 16 extra GPIOs over 2 wires |
| 130 | `mux_cd74hc4067` | CD74HC4067 16-Ch Analog/Digital Mux | 4-Bit Select + SIG | P2 | Reads 16 sensors from 1 ADC pin |
| 131 | `optocoupler_pc817` | PC817 Optocoupler Isolation Module | 4-Pin / 1-Ch | P2 | Galvanic isolation between MCU and noisy loads |
| 132 | `screw_terminal_2p` | 2-Pin / 3-Pin Screw Terminal & JST-XH | Connector | P2 | Clean multi-wire / battery / harness junctions |

---

### 3.10 Drone / Frame & Mechanics (+4 → 7 total)

| # | Proposed ID | Part Name | Priority | Notes |
| ---: | --- | --- | :---: | --- |
| 133 | `ball_caster` | Metal Ball Caster Wheel | P1 | 3rd balance point for 2WD rovers |
| 134 | `pan_tilt_bracket` | 2-Axis Pan-Tilt Servo Bracket | P1 | Mounts ultrasonic or ESP32-CAM on 2× SG90 |
| 135 | `ultrasonic_mount` | HC-SR04 Mounting Bracket | P2 | Front bumper bracket for ultrasonic sensor |
| 136 | `mecanum_wheel_set` | 60 mm Mecanum Wheel (L/R) | P2 | Omnidirectional 4WD rover builds |

---

## 4. Suggested Implementation Waves

When ready to implement these in RoboForge (`projectSchema.ts`, `partsCatalogExtra.ts`, `moduleGeometry.ts`, `src/viewport/parts/`):

1. **Wave 1 — Core Starter-Kit & Breadboard Essentials (~35 parts, P1):** Breadboards (400/830), MB102 PSU, BSS138 level shifter, 220 Ω resistor, 74HC595, DHT11, DS18B20, LDR, FC-51 IR, KY-040 encoder, 4×4 keypad, TTP223 touch, passive buzzer, 2-ch/4-ch relay, PCA9685, ESP8266 NodeMCU, Wemos D1 Mini, ESP32-S3, ESP32-C3, 1.3" SH1106 OLED, WS2812B ring, RGB LED, 9 V snap, 1S 18650, LM7805, MP1584 buck.
2. **Wave 2 — Robotics, Sensing & Comms (~55 parts, P1/P2):** VL53L1X, Sharp IR, BNO055, MPU-9250, QMC5883L, BMP280, BH1750, MQ-2, capacitive soil moisture, HX711 + load cell, INA219, ACS712, A3144 hall, KY-038 sound, VS1838B + NEC remote, FS90R, NEMA 17, DRV8825, TMC2209, L9110S, encoder gearmotor, RC522 RFID, HM-10 BLE, LoRa SX1278, ADS1115, ST7735/ILI9341 TFTs, pan-tilt bracket, ball caster.
3. **Wave 3 — Advanced IoT, Audio, Industrial & Specialized (~46 parts, P2/P3):** TF-Luna, RPLIDAR A1, JSN-SR04T, RCWL-0516, MLX90614, MAX6675, TCS3200, CCS811, INMP441, MAX30102, DFPlayer Mini, PAM8403 speaker, BTS7960, Cytron MDD10A, 30 A single ESC, e-paper, GC9A01 round TFT, MCP2515 CAN, MAX485 RS485, W5500 Ethernet, SIM800L, STM32 Blue/Black Pill, Teensy 4.0, Raspberry Pi 4/5.
