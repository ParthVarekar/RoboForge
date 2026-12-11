import type { PartCategory } from '../partsCatalog';
import type { Feature, ModuleOpts } from './core';
import { mod } from './modules';

/**
 * Development boards and single-board computers. Header rows follow the board's silkscreen order with the USB
 * connector at the north end; W and E rows run north to south. Boards whose real pin layout has more than two
 * rows (BeagleBone, Nucleo, Jetson carrier) are simplified to the signals a DIY project usually wires, which
 * their descriptions say.
 */

const C: PartCategory = 'Controllers';
const B5 = { vmax: 5.5, vio: 5.5 };
const B3 = { vmax: 5.5, vio: 3.6 };

const chipF = (w: number, d: number, label?: string, color?: string): Feature => ({ f: 'chip', w, d, label, color });

function board(id: string, name: string, description: string, aliases: readonly string[], o: ModuleOpts): void {
  mod(id, name, C, description, aliases, o);
}

/* -------------------------------------------------------------- ESP32 / ESP8266 */

function espressif(): void {
  board('esp32_devkitc_38', 'ESP32-DevKitC V4 (38-pin, ESP32-WROOM-32E)', 'Dual-core 240 MHz ESP32 with Wi-Fi and Bluetooth, 38-pin breadboard board, 3.3 V logic, USB 5 V input, AMS1117 3.3 V regulator',
    ['esp32 devkitc', 'esp32 38 pin', 'esp32 devkit 38', 'esp32 wroom devkit', 'esp32 dev board'],
    { w: 28, d: 55, color: '#1a1a1a', ...B3, W: '3V3>3.3 EN VP VN IO34 IO35 IO32 IO33 IO25 IO26 IO27 IO14 IO12 GND IO13 SD2 SD3 CMD 5V>5', E: 'GND IO23 IO22 TX RX IO21 GND IO19 IO18 IO5 IO17 IO16 IO4 IO0 IO2 IO15 SD1 SD0 CLK', feature: { f: 'shield', w: 18, d: 25 } });
  board('esp32_c3_devkitm', 'ESP32-C3-DevKitM-1', 'Single-core RISC-V ESP32-C3 with Wi-Fi and BLE 5, 30 pins, 3.3 V logic', ['esp32 c3', 'esp32-c3', 'esp32c3', 'esp32 c3 devkit'],
    { w: 25, d: 50, color: '#1a1a1a', ...B3, W: 'GND 3V3>3.3 3V3>3.3 IO2 IO3 GND RST GND IO0 IO1 IO10 GND 5V>5 5V>5 GND', E: 'GND TX RX GND IO9 IO8 GND IO7 IO6 IO5 IO4 GND IO18 IO19 GND', feature: { f: 'shield', w: 13, d: 16 } });
  board('esp32_h2_devkitm', 'ESP32-H2-DevKitM-1', 'ESP32-H2 with BLE 5 and IEEE 802.15.4 (Thread, Zigbee), no Wi-Fi; 3.3 V logic. Simplified pin order', ['esp32 h2', 'esp32-h2'],
    { w: 25, d: 50, color: '#1a1a1a', ...B3, W: '3V3>3.3 RST IO0 IO1 IO2 IO3 IO4 IO5 IO10 IO11 IO12 IO13 IO14 5V>5 GND', E: 'GND TX RX IO8 IO9 IO22 IO25 IO26 IO27 NC IO23 IO24 GND IO15 GND', feature: { f: 'shield', w: 13, d: 16 } });
  board('esp32_cam', 'ESP32-CAM (AI-Thinker, OV2640)', 'ESP32 with OV2640 camera, microSD slot and flash LED; programmed through a USB-serial adapter (IO0 to GND to flash). 5 V input, 3.3 V logic',
    ['esp32 cam', 'esp32-cam', 'esp32cam', 'ai thinker cam', 'camera wifi module'],
    { w: 27, d: 40, color: '#1a1a1a', ...B3, W: '5V<5.5 GND IO12 IO13 IO15 IO14 IO2 IO4', E: '3V3>3.3 IO16 IO0 GND VCC_OUT>3.3 U0R U0T GND', feature: { f: 'lens', dia: 8 } });
  board('esp32_cam_mb', 'ESP32-CAM-MB Programmer Base', 'Micro-USB (CH340) programmer that the ESP32-CAM plugs onto, with reset and IO0 buttons', ['esp32 cam mb', 'esp32 cam programmer'],
    { w: 27, d: 40, color: '#1a1a1a', ...B3, female: true, W: '5V>5 GND IO12 IO13 IO15 IO14 IO2 IO4', E: '3V3~ IO16 IO0 GND VCC~ U0R U0T GND', feature: chipF(5, 5, 'CH340') });
  board('esp32_wrover_kit_lite', 'ESP32-WROVER-E DevKit (PSRAM)', 'ESP32 with 8 MB PSRAM on a 38-pin DevKitC layout', ['esp32 wrover', 'wrover'],
    { w: 28, d: 58, color: '#1a1a1a', ...B3, W: '3V3>3.3 EN VP VN IO34 IO35 IO32 IO33 IO25 IO26 IO27 IO14 IO12 GND IO13 SD2 SD3 CMD 5V>5', E: 'GND IO23 IO22 TX RX IO21 GND IO19 IO18 IO5 NC NC IO4 IO0 IO2 IO15 SD1 SD0 CLK', feature: { f: 'shield', w: 18, d: 31 } });
  board('ttgo_t_display', 'LilyGO TTGO T-Display ESP32 (1.14" TFT)', 'ESP32 with a 135 x 240 ST7789 colour display, two buttons and a LiPo charger', ['ttgo t display', 't display', 'lilygo t display'],
    { w: 25, d: 51, color: '#1a1a1a', ...B3, W: 'GND GND IO21 IO22 IO17 IO2 IO15 IO13 IO12 GND GND 3V3>3.3', E: '3V3>3.3 IO36 IO37 IO38 IO39 IO32 IO33 IO25 IO26 IO27 GND 5V>5', feature: { f: 'screen', w: 14, d: 25, color: '#0b0d12' } });
  board('m5stack_atom_lite', 'M5Stack ATOM Lite', '24 x 24 mm ESP32 controller with RGB LED, button and Grove port', ['m5 atom', 'atom lite', 'm5stack atom'],
    { w: 24, d: 24, color: '#e0e0e0', ...B3, S: '3V3>3.3 IO22 IO19 IO23 IO33', E: '5V>5 GND IO26 IO32', feature: chipF(8, 8) });
  board('m5stickc_plus', 'M5StickC PLUS2', 'ESP32 stick computer with 1.14" display, IMU, IR, buzzer, battery and Grove port. Header simplified to the 8-pin hat connector', ['m5stick', 'm5stickc', 'm5stick c plus'],
    { w: 25, d: 55, color: '#ff6d00', ...B3, S: 'GND 5V>5 IO26 IO36 IO0 BAT>4.2 3V3>3.3 5VIN<5.5', feature: { f: 'screen', w: 15, d: 26, color: '#0b0d12' }, tall: 14 });
  board('nodemcu_v3', 'NodeMCU ESP8266 V3 (LoLin, CH340)', 'ESP8266 Wi-Fi board, 80/160 MHz, 4 MB flash, one 1 V analog input, 3.3 V logic, USB 5 V or VIN input',
    ['nodemcu', 'nodemcu v3', 'node mcu', 'esp8266', 'esp8266 board', 'lolin nodemcu'],
    { w: 31, d: 58, color: '#1a1a1a', ...B3, W: 'A0 RSV RSV SD3 SD2 SD1 CMD SD0 CLK GND 3V3>3.3 EN RST GND VIN<12', E: 'D0 D1 D2 D3 D4 3V3>3.3 GND D5 D6 D7 D8 RX TX GND 3V3>3.3', feature: { f: 'shield', w: 16, d: 24 } });
  board('wemos_d1_mini_esp32', 'WeMos D1 Mini ESP32', 'ESP32 in the D1 Mini footprint (double row), simplified to the outer D1 Mini compatible row', ['d1 mini esp32', 'mini32'],
    { w: 31, d: 39, color: '#1565c0', ...B3, W: 'RST SVP IO26 IO18 IO19 IO23 IO5 3V3>3.3', E: 'TXD RXD IO22 IO21 IO17 IO16 GND 5V>5', feature: { f: 'shield', w: 16, d: 18 } });
  board('wemos_d1_r2', 'WeMos D1 R2 (ESP8266, Uno form factor)', 'ESP8266 on an Arduino Uno sized board with Uno style headers; only one analog input and 3.3 V logic',
    ['wemos d1', 'wemos d1 r2', 'd1 r2', 'esp8266 uno'],
    { w: 53, d: 69, color: '#1565c0', ...B3, female: true, W: 'RX_D0 TX_D1 D2 D3_D15 D4_D14 D5_D13 D6_D12 D7_D11 D8 D9_D4 D10_D15 D11_D7 D12_D6 D13_D5 GND SDA SCL', E: 'NC IOREF RST 3V3>3.3 5V>5 GND GND VIN<24 A0', feature: chipF(16, 24) });
}

/* -------------------------------------------------------------- Arduino */

function arduino(): void {
  const unoE = 'NC IOREF>5 RESET 3V3>3.3 5V>5 GND GND VIN<12 A0 A1 A2 A3 A4 A5';
  const unoW = 'SCL SDA AREF GND D13 D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 D1_TX D0_RX';
  const uno = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts> = {}) =>
    board(id, name, desc, aliases, { w: 53, d: 69, color: '#00796b', ...B5, female: true, W: unoW, E: unoE, feature: chipF(10, 10), ...o });
  uno('arduino_uno_r4_minima', 'Arduino Uno R4 Minima (Renesas RA4M1)', '48 MHz Arm Cortex-M4 Uno with 256 KB flash, 32 KB RAM, 14-bit ADC, 12-bit DAC, CAN, USB-C; 5 V logic, 6–24 V VIN',
    ['uno r4', 'uno r4 minima', 'arduino r4', 'ra4m1'], { E: 'NC IOREF>5 RESET 3V3>3.3 5V>5 GND GND VIN<24 A0 A1 A2 A3 A4 A5' });
  uno('arduino_uno_wifi_r2', 'Arduino Uno WiFi Rev2 (ATmega4809)', 'ATmega4809 Uno with u-blox NINA-W102 Wi-Fi/BLE and an IMU', ['uno wifi rev2', 'uno wifi r2']);
  uno('arduino_uno_smd', 'Arduino Uno R3 SMD / CH340 Clone', 'ATmega328P Uno compatible with CH340 USB-serial; same headers as the Uno R3', ['uno clone', 'uno ch340', 'arduino uno ch340', 'uno smd']);
  uno('arduino_leonardo_eth', 'Arduino Ethernet (ATmega328P + W5100)', 'Uno-format board with built-in W5100 Ethernet and microSD; programmed with a USB-serial adapter', ['arduino ethernet'], { feature: { f: 'shield', w: 16, d: 21 } });
  uno('arduino_zero', 'Arduino Zero (SAMD21)', '48 MHz Arm Cortex-M0+ SAMD21 in the Uno footprint, 3.3 V logic, native USB and debugger', ['arduino zero', 'samd21 board'], { ...B3, E: 'NC IOREF>3.3 RESET 3V3>3.3 5V>5 GND GND VIN<12 A0 A1 A2 A3 A4 A5' });
  uno('arduino_uno_q', 'Arduino Uno Q (Qualcomm QRB2210 + STM32U585)', 'Uno-format board pairing a Linux-capable Qualcomm processor with an STM32U585 microcontroller, Wi-Fi and Bluetooth, LED matrix. Simplified to the Uno headers', ['uno q', 'arduino uno q'], { ...B3, E: 'NC IOREF>3.3 RESET 3V3>3.3 5V>5 GND GND VIN<24 A0 A1 A2 A3 A4 A5' });
  uno('arduino_motor_shield_r3', 'Arduino Motor Shield Rev3 (L298P)', 'Dual 2 A L298P shield for two DC motors or one stepper; uses D3, D8, D9, D11, D12, D13 and A0/A1 for current sensing. Motor terminals shown as pads', ['arduino motor shield', 'l298p shield', 'motor shield r3'],
    { female: false, W: unoW, E: unoE, pads: [['N', 'VIN~ GND~ A+~ A-~ B+~ B-~']], feature: { f: 'heatsink', w: 16, d: 10, h: 10 }, tall: 12 });
  uno('arduino_l293d_shield', 'L293D Motor Driver Shield (Adafruit v1 style)', 'Two L293D drivers and a 74HC595: four DC motors or two steppers plus two servo headers. Motor terminals as pads', ['l293d shield', 'motor shield l293d', 'afmotor shield', 'adafruit motor shield v1'],
    { female: false, W: unoW, E: unoE, pads: [['N', 'M1A~ M1B~ M2A~ M2B~ EXT_PWR~ GND~ M3A~ M3B~ M4A~ M4B~']], feature: { f: 'blocks', color: '#1a1a1a', n: 3, h: 4 }, tall: 8 });
  uno('arduino_cnc_shield_v3', 'Arduino CNC Shield V3 (GRBL)', 'Takes four StepStick drivers (A4988 / DRV8825) for a GRBL CNC or laser; 12–36 V motor supply, end-stop and spindle headers. Driver and motor pins simplified to pads', ['cnc shield', 'grbl shield', 'cnc shield v3'],
    { female: false, W: unoW, E: unoE, pads: [['N', 'VMOT~ GND~ X_STEP~ Y_STEP~ Z_STEP~ A_STEP~ X+~ Y+~ Z+~ SPN_EN~']], feature: { f: 'blocks', color: '#1565c0', n: 4, h: 6 }, tall: 10 });
  uno('arduino_sensor_shield_v5', 'Sensor Shield V5.0', 'Breaks every Uno pin out to signal / 5 V / GND triples for servos and sensors, plus I2C, Bluetooth and SD headers. Simplified to the Uno headers', ['sensor shield', 'sensor shield v5', 'io shield']);
  uno('arduino_proto_shield', 'Arduino Proto Shield + Mini Breadboard', 'Prototyping shield with a 170-point breadboard, reset button and LED', ['proto shield', 'prototype shield']);
  uno('arduino_ethernet_shield_w5100', 'Ethernet Shield W5100', 'W5100 Ethernet shield with microSD slot; uses SPI (D10–D13) and D4 for SD', ['ethernet shield', 'w5100 shield'], { female: false, feature: { f: 'shield', w: 16, d: 21 }, tall: 14 });
  uno('arduino_data_logger_shield', 'Data Logging Shield (SD + DS1307 RTC)', 'SD card slot, DS1307 real-time clock and prototyping area; SD on SPI with D10 chip select', ['data logger shield', 'datalogger shield', 'sd rtc shield'], { female: false });
  uno('arduino_lcd_keypad_shield', '16x2 LCD Keypad Shield', 'HD44780 16x2 LCD on D4–D9 with five buttons on A0 through a resistor ladder', ['lcd keypad shield', 'lcd shield'], { female: false, feature: { f: 'screen', w: 64, d: 14, color: '#1d4ed8' } });
  uno('arduino_relay_shield_4ch', '4-Channel Relay Shield', 'Four 5 V relays driven from D4–D7, screw terminals for the contacts (simplified)', ['relay shield'], { female: false, feature: { f: 'relay', n: 4 }, tall: 16 });
  uno('arduino_multi_function_shield', 'Multi-Function Shield (4-digit display, buzzer, buttons)', 'Learning shield: 4-digit 7-segment via 74HC595, 4 LEDs, 3 buttons, buzzer, pot, LM35/DS18B20 and IR sockets', ['multi function shield', 'multifunction shield'], { female: false, feature: { f: 'blocks', color: '#b71c1c', n: 4, h: 7 } });

  const nanoW = 'D13 3V3>3.3 AREF A0 A1 A2 A3 A4 A5 A6 A7 5V>5 RST GND VIN<12';
  const nanoE = 'D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 GND RST D0_RX D1_TX';
  const nano = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts> = {}) =>
    board(id, name, desc, aliases, { w: 18, d: 45, color: '#00796b', ...B5, W: nanoW, E: nanoE, feature: chipF(7, 7), ...o });
  nano('arduino_nano_every', 'Arduino Nano Every (ATmega4809)', '20 MHz ATmega4809 Nano, 48 KB flash, 6 KB RAM, 5 V logic, VIN 7–21 V', ['nano every', 'atmega4809'], { W: 'D13 3V3>3.3 AREF A0 A1 A2 A3 A4 A5 A6 A7 5V>5 RST GND VIN<21' });
  nano('arduino_nano_33_iot', 'Arduino Nano 33 IoT (SAMD21 + NINA-W102)', 'SAMD21 Nano with Wi-Fi, Bluetooth and a 6-axis IMU; 3.3 V logic only, VIN up to 21 V', ['nano 33 iot', 'nano iot'], { ...B3, W: 'D13 3V3>3.3 AREF A0 A1 A2 A3 A4 A5 A6 A7 VUSB>5 RST GND VIN<21' });
  nano('arduino_nano_33_ble_sense', 'Arduino Nano 33 BLE Sense Rev2 (nRF52840)', 'nRF52840 Nano with BLE 5, 9-axis IMU, microphone, gesture/colour/proximity, pressure, humidity and temperature sensors; 3.3 V logic. Popular for TinyML',
    ['nano 33 ble', 'nano 33 ble sense', 'nano ble sense', 'tinyml board', 'nrf52840 nano'], { ...B3, W: 'D13 3V3>3.3 AREF A0 A1 A2 A3 A4 A5 A6 A7 VUSB>5 RST GND VIN<21' });
  nano('arduino_nano_esp32', 'Arduino Nano ESP32 (ESP32-S3)', 'ESP32-S3 in the Nano footprint with Wi-Fi and Bluetooth LE, USB-C, 3.3 V logic', ['nano esp32', 'arduino esp32'], { ...B3, W: 'D13 3V3>3.3 B0 A0 A1 A2 A3 A4 A5 A6 A7 VBUS>5 B1 GND VIN<21' });
  nano('arduino_nano_rp2040_connect', 'Arduino Nano RP2040 Connect', 'RP2040 Nano with Wi-Fi/BLE (NINA-W102), 6-axis IMU and microphone; 3.3 V logic', ['nano rp2040', 'nano rp2040 connect'], { ...B3, W: 'D13 3V3>3.3 AREF A0 A1 A2 A3 A4 A5 A6 A7 VUSB>5 RST GND VIN<21' });
  nano('arduino_nano_matter', 'Arduino Nano Matter (MGM240S)', 'Silicon Labs MGM240S Nano for Matter over Thread and BLE; 3.3 V logic', ['nano matter'], { ...B3 });
  nano('arduino_nano_old_bootloader', 'Arduino Nano V3 (Mini-USB, CH340, ATmega328P)', 'Classic mini-USB Nano clone with CH340 and the old bootloader option', ['nano mini usb', 'nano ch340', 'nano old bootloader']);
  nano('lgt8f328p_nano', 'LGT8F328P Nano (LQFP32)', '32 MHz ATmega328P-compatible Nano clone with a 12-bit ADC and DAC', ['lgt8f328p', 'lgt nano']);

  board('arduino_micro', 'Arduino Micro (ATmega32U4)', 'Breadboard ATmega32U4 board with micro-USB and native HID', ['arduino micro'],
    { w: 18, d: 48, color: '#00796b', ...B5, W: 'D13 3V3>3.3 AREF A0 A1 A2 A3 A4 A5 NC NC 5V>5 RST GND VIN<12 MISO SCK', E: 'D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 GND RST RX TX SS MOSI', feature: chipF(7, 7) });
  board('arduino_due', 'Arduino Due (SAM3X8E)', '84 MHz Arm Cortex-M3 Mega-format board, 54 digital I/O, 12 analog inputs, two DACs, CAN; 3.3 V logic ONLY. Double-row header simplified to the main Mega rows',
    ['arduino due', 'due', 'sam3x8e'], { w: 53, d: 102, color: '#00796b', ...B3, female: true, W: 'SCL1 SDA1 AREF GND D13 D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 D1 D0 D14 D15 D16 D17 D18 D19 D20 D21', E: 'NC IOREF>3.3 RESET 3V3>3.3 5V>5 GND GND VIN<12 A0 A1 A2 A3 A4 A5 A6 A7 A8 A9 A10 A11 DAC0 DAC1 CANRX CANTX', feature: chipF(14, 14) });
  board('arduino_giga_r1', 'Arduino GIGA R1 WiFi (STM32H747)', 'Dual-core 480/240 MHz STM32H747 Mega-format board with Wi-Fi/BLE, camera and display connectors, audio jack; 3.3 V logic. Simplified to the Mega main rows',
    ['giga r1', 'arduino giga'], { w: 53, d: 102, color: '#00796b', ...B3, female: true, W: 'SCL SDA AREF GND D13 D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 D1 D0 D14 D15 D16 D17 D18 D19 D20 D21', E: 'NC IOREF>3.3 RESET 3V3>3.3 5V>5 GND GND VIN<24 A0 A1 A2 A3 A4 A5 A6 A7 A8 A9 A10 A11 DAC0 DAC1 CANRX CANTX', feature: { f: 'shield', w: 18, d: 18 } });
  board('arduino_mega_pro_mini', 'Mega 2560 Pro Mini (Embed)', 'Compact 38 x 55 mm ATmega2560 board with CH340, 70 I/O. Simplified to two rows', ['mega pro mini', 'mega 2560 pro', 'mega embed'],
    { w: 38, d: 55, color: '#1a1a1a', ...B5, W: 'VIN<12 GND 5V>5 3V3>3.3 A0 A1 A2 A3 A4 A5 A6 A7 A8 A9 A10 A11 A12 A13 A14 A15', E: 'D0 D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 D20_SDA D21_SCL D50 D51 D52 D53', feature: chipF(12, 12) });
  board('arduino_mkr_wifi_1010', 'Arduino MKR WiFi 1010 (SAMD21 + NINA-W102)', 'MKR-format SAMD21 with Wi-Fi, BLE, LiPo charger and crypto chip; 3.3 V logic', ['mkr wifi 1010', 'mkr 1010', 'arduino mkr'],
    { w: 25, d: 61.5, color: '#00796b', ...B3, W: 'AREF A0 A1 A2 A3 A4 A5 A6 D0 D1 D2 D3 D4 D5', E: '5V>5 VIN<6 VCC>3.3 GND RESET D14_TX D13_RX D12_SCL D11_SDA D10_MISO D9_SCK D8_MOSI D7 D6', feature: { f: 'shield', w: 12, d: 18 } });
  board('arduino_mkr_wan_1310', 'Arduino MKR WAN 1310 (LoRa)', 'MKR-format SAMD21 with a Murata LoRa module for LoRaWAN; 3.3 V logic', ['mkr wan 1310', 'mkr wan', 'arduino lora'],
    { w: 25, d: 67.6, color: '#00796b', ...B3, W: 'AREF A0 A1 A2 A3 A4 A5 A6 D0 D1 D2 D3 D4 D5', E: '5V>5 VIN<6 VCC>3.3 GND RESET D14_TX D13_RX D12_SCL D11_SDA D10_MISO D9_SCK D8_MOSI D7 D6', feature: { f: 'shield', w: 12, d: 13 } });
  board('arduino_mkr_zero', 'Arduino MKR Zero (SAMD21, I2S, SD)', 'MKR-format SAMD21 with microSD and I2S audio; 3.3 V logic', ['mkr zero'],
    { w: 25, d: 61.5, color: '#00796b', ...B3, W: 'AREF A0 A1 A2 A3 A4 A5 A6 D0 D1 D2 D3 D4 D5', E: '5V>5 VIN<6 VCC>3.3 GND RESET D14_TX D13_RX D12_SCL D11_SDA D10_MISO D9_SCK D8_MOSI D7 D6' });
  board('arduino_portenta_h7', 'Arduino Portenta H7', 'Dual-core STM32H747 industrial module with Wi-Fi/BLE; high-density connectors simplified to the MKR-style edge pins', ['portenta h7', 'portenta'],
    { w: 25, d: 66, color: '#1a1a1a', ...B3, W: 'AREF A0 A1 A2 A3 A4 A5 A6 D0 D1 D2 D3 D4 D5', E: '5V>5 VIN<6 VCC>3.3 GND RESET D14 D13 D12_SCL D11_SDA D10 D9 D8 D7 D6', feature: { f: 'shield', w: 12, d: 12 } });
  board('arduino_nicla_vision', 'Arduino Nicla Vision', '22.9 x 22.9 mm STM32H747 board with 2 MP camera, ToF sensor, IMU, microphone, Wi-Fi/BLE; 3.3 V logic. Simplified pads', ['nicla vision', 'nicla'],
    { w: 23, d: 23, color: '#1a1a1a', ...B3, pads: [['W', 'VIN<5.5 GND 3V3>3.3 SCL SDA GPIO1 GPIO2'], ['E', 'TX RX MOSI MISO SCK CS A0']], feature: { f: 'lens', dia: 5 } });
}

/* -------------------------------------------------------------- RP2040 / RP2350 */

function raspberryMcu(): void {
  const picoW = 'GP0 GP1 GND GP2 GP3 GP4 GP5 GND GP6 GP7 GP8 GP9 GND GP10 GP11 GP12 GP13 GND GP14 GP15';
  const picoE = 'VBUS>5 VSYS<5.5 GND 3V3_EN 3V3>3.3 ADC_VREF GP28 AGND GP27 GP26 RUN GP22 GND GP21 GP20 GP19 GP18 GND GP17 GP16';
  const pico = (id: string, name: string, desc: string, aliases: string[], color = '#2e7d32', o: Partial<ModuleOpts> = {}) =>
    board(id, name, desc, aliases, { w: 21, d: 51, color, ...B3, W: picoW, E: picoE, feature: chipF(7, 7, 'RP'), ...o });
  pico('pico_2', 'Raspberry Pi Pico 2 (RP2350)', 'RP2350 dual Cortex-M33 or RISC-V Hazard3 at 150 MHz, 520 KB RAM, 4 MB flash; 3.3 V logic', ['pico 2', 'pico2', 'rp2350', 'raspberry pi pico 2']);
  pico('pico_2_w', 'Raspberry Pi Pico 2 W (RP2350 + Wi-Fi)', 'RP2350 Pico 2 with Wi-Fi and Bluetooth 5.2; 3.3 V logic', ['pico 2 w', 'pico2 w', 'pico 2w']);
  pico('pico_h', 'Raspberry Pi Pico H (pre-soldered headers)', 'Pico with headers and a 3-pin debug connector fitted', ['pico h']);
  pico('rp2040_zero_like_pico_clone', 'RP2040 Pico Clone (USB-C, 16 MB)', 'Purple Pico-compatible board with USB-C and larger flash', ['pico clone', 'rp2040 usb c'], '#6a1b9a');
  board('rp2040_zero', 'Waveshare RP2040-Zero', 'Tiny 23.5 x 18 mm RP2040 board with USB-C and WS2812 RGB LED; 3.3 V logic', ['rp2040 zero', 'rp2040-zero', 'waveshare rp2040'],
    { w: 18, d: 23.5, color: '#1a1a1a', ...B3, W: '5V>5 GND 3V3>3.3 GP29 GP28 GP27 GP26 GP15 GP14', E: 'GP0 GP1 GP2 GP3 GP4 GP5 GP6 GP7 GP8', feature: chipF(6, 6, 'RP') });
  board('tiny2040', 'Pimoroni Tiny 2040', '22.9 x 18 mm RP2040 with RGB LED and USB-C; 3.3 V logic', ['tiny 2040', 'tiny2040'],
    { w: 18, d: 23, color: '#1a1a1a', ...B3, W: 'VBUS>5 GND 3V3>3.3 GP29 GP28 GP27 GP26 GP7', E: 'GP0 GP1 GP2 GP3 GP4 GP5 GP6 RUN', feature: chipF(6, 6, 'RP') });
  board('pimoroni_pico_lipo', 'Pimoroni Pico LiPo', 'Pico-pinout RP2040 with LiPo charging, USB-C, Qwiic and 16 MB flash', ['pico lipo'],
    { w: 21, d: 51, color: '#1a1a1a', ...B3, W: picoW, E: picoE, feature: chipF(7, 7, 'RP') });
}

/* -------------------------------------------------------------- Seeed XIAO */

function xiao(): void {
  const x = (id: string, name: string, desc: string, aliases: string[], W = 'D0_A0 D1_A1 D2_A2 D3_A3 D4_SDA D5_SCL D6_TX', E = '5V>5 GND 3V3>3.3 D10_MOSI D9_MISO D8_SCK D7_RX', o: Partial<ModuleOpts> = {}) =>
    board(id, name, desc, aliases, { w: 18, d: 21, color: '#1a1a1a', ...B3, W, E, feature: { f: 'shield', w: 10, d: 10 }, ...o });
  x('xiao_samd21', 'Seeed Studio XIAO SAMD21', 'Thumb-size 48 MHz SAMD21 board, 11 I/O, USB-C, 3.3 V logic, 21 x 17.5 mm', ['xiao', 'seeeduino xiao', 'xiao samd21']);
  x('xiao_rp2040', 'Seeed Studio XIAO RP2040', 'RP2040 in the XIAO footprint with RGB LED, 3.3 V logic', ['xiao rp2040']);
  x('xiao_esp32c3', 'Seeed Studio XIAO ESP32C3', 'RISC-V ESP32-C3 with Wi-Fi, BLE 5 and LiPo charging in the XIAO footprint', ['xiao esp32c3', 'xiao c3']);
  x('xiao_esp32s3', 'Seeed Studio XIAO ESP32S3', 'ESP32-S3 with Wi-Fi, BLE 5, 8 MB PSRAM and LiPo charging; the Sense version adds a camera and microphone', ['xiao esp32s3', 'xiao s3', 'xiao esp32s3 sense', 'xiao sense camera']);
  x('xiao_esp32c6', 'Seeed Studio XIAO ESP32C6', 'ESP32-C6 with Wi-Fi 6, BLE 5, Thread and Zigbee in the XIAO footprint', ['xiao esp32c6', 'xiao c6']);
  x('xiao_nrf52840', 'Seeed Studio XIAO nRF52840 (Sense)', 'nRF52840 with BLE 5 and LiPo charging; the Sense version adds an IMU and microphone', ['xiao nrf52840', 'xiao ble', 'xiao ble sense']);
  x('xiao_ra4m1', 'Seeed Studio XIAO RA4M1', 'Renesas RA4M1 (same MCU as the Uno R4) in the XIAO footprint', ['xiao ra4m1']);
  x('xiao_rp2350', 'Seeed Studio XIAO RP2350', 'RP2350 in the XIAO footprint, 3.3 V logic', ['xiao rp2350']);
  board('xiao_expansion_board', 'Seeed XIAO Expansion Board', 'Carrier for any XIAO with 0.96" OLED, RTC, microSD, buzzer, button and Grove ports. Simplified', ['xiao expansion board', 'xiao base'],
    { w: 57, d: 40, color: '#1a1a1a', ...B3, female: true, W: 'D0_A0 D1_A1 D2_A2 D3_A3 D4_SDA D5_SCL D6_TX', E: '5V>5 GND 3V3>3.3 D10_MOSI D9_MISO D8_SCK D7_RX', feature: { f: 'screen', w: 22, d: 12, color: '#0b0d12' } });
}

/* -------------------------------------------------------------- Adafruit Feather / others */

const FEATHER_W = 'RST 3V>3.3 AREF GND A0 A1 A2 A3 A4 A5 SCK MOSI MISO RX TX D4';
const FEATHER_E = 'VBAT>4.2 EN USB>5 D13 D12 D11 D10 D9 D6 D5 SCL SDA';

function feathers(): void {
  const f = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts> = {}) =>
    board(id, name, desc, aliases, { w: 23, d: 51, color: '#1a1a1a', ...B3, W: FEATHER_W, E: FEATHER_E, feature: { f: 'shield', w: 12, d: 14 }, ...o });
  f('feather_esp32_s3', 'Adafruit Feather ESP32-S3', 'ESP32-S3 Feather with Wi-Fi, BLE, LiPo charger, STEMMA QT and NeoPixel; 3.3 V logic', ['feather esp32 s3', 'feather s3', 'adafruit feather']);
  f('feather_esp32_v2', 'Adafruit Feather ESP32 V2', 'ESP32-PICO Feather with 8 MB flash, 2 MB PSRAM, Wi-Fi, Bluetooth, LiPo charger', ['feather esp32', 'huzzah32']);
  f('feather_rp2040', 'Adafruit Feather RP2040', 'RP2040 Feather with 8 MB flash, LiPo charger, STEMMA QT', ['feather rp2040']);
  f('feather_m4_express', 'Adafruit Feather M4 Express (SAMD51)', '120 MHz Cortex-M4F Feather with 2 MB SPI flash, DAC, LiPo charger', ['feather m4', 'feather m4 express', 'samd51']);
  f('feather_m0_lora', 'Adafruit Feather M0 RFM95 LoRa', 'SAMD21 Feather with a 868/915 MHz RFM95 LoRa radio', ['feather lora', 'feather m0 lora', 'rfm95 feather']);
  f('feather_nrf52840', 'Adafruit Feather nRF52840 Express', 'nRF52840 Feather with Bluetooth LE 5, LiPo charger, NeoPixel', ['feather nrf52840', 'feather bluefruit']);
  f('feather_huzzah_esp8266', 'Adafruit Feather HUZZAH ESP8266', 'ESP8266 Feather with Wi-Fi and LiPo charger', ['feather huzzah', 'huzzah esp8266']);
  f('feather_32u4', 'Adafruit Feather 32u4 Basic', 'ATmega32U4 Feather with native USB and LiPo charger', ['feather 32u4']);
  f('qtpy_esp32_s3', 'Adafruit QT Py ESP32-S3', 'XIAO-size ESP32-S3 with STEMMA QT and NeoPixel', ['qt py', 'qtpy', 'qt py esp32'], { w: 18, d: 21, W: 'A0 A1 A2 A3 SDA SCL TX', E: '5V>5 GND 3V>3.3 MOSI MISO SCK RX', feature: chipF(6, 6) });
  f('itsybitsy_m4', 'Adafruit ItsyBitsy M4 Express', 'Small SAMD51 board, 120 MHz, 3.3 V logic', ['itsybitsy', 'itsybitsy m4'], { w: 18, d: 36, W: 'RST 3V>3.3 AREF A0 A1 A2 A3 A4 A5 SCK MOSI MISO D2 D3', E: 'VBAT>5 GND USB>5 D13 D12 D11 D10 D9 D7 D5 SCL SDA D1 D0', feature: chipF(7, 7) });
  board('trinket_m0', 'Adafruit Trinket M0', '27 x 15 mm SAMD21 with five I/O and an RGB LED', ['trinket', 'trinket m0'],
    { w: 15, d: 27, color: '#1a1a1a', ...B3, W: 'USB>5 BAT<6 GND D4 D3', E: 'D0 D1 D2 RST 3V>3.3', feature: chipF(5, 5) });
  board('gemma_m0', 'Adafruit Gemma M0 (wearable)', 'Round 28 mm sew-on SAMD21 board with three pads for conductive thread', ['gemma', 'gemma m0', 'wearable board'],
    { w: 28, d: 28, color: '#1a1a1a', ...B3, pads: [['W', 'D2 D0 GND'], ['E', 'D1 3Vo>3.3 VOUT>5']], feature: chipF(5, 5) });
  board('circuit_playground_express', 'Adafruit Circuit Playground Express', 'Round 50 mm learning board: 10 NeoPixels, motion, light, sound and temperature sensors, IR, speaker, capacitive touch pads; SAMD21. Simplified to the alligator pads',
    ['circuit playground', 'circuit playground express', 'cpx'], { w: 50, d: 50, color: '#1a1a1a', ...B3, pads: [['W', 'A1 A2 A3 GND 3V3>3.3'], ['E', 'A4 A5 A6 A7 VOUT>5'], ['S', 'A0 GND']], feature: { f: 'blocks', color: '#f5f5f5', n: 10, h: 1 } });
  board('nrf52840_promicro', 'nice!nano / nRF52840 Pro Micro', 'nRF52840 in the Pro Micro footprint with BLE and LiPo charging, popular for wireless keyboards', ['nice nano', 'nicenano', 'nrf52840 pro micro', 'wireless keyboard board'],
    { w: 18, d: 33, color: '#1a1a1a', ...B3, W: 'D1 D0 GND GND D2 D3 D4 D5 D6 D7 D8 D9', E: 'BAT+>4.2 GND RST VCC>3.3 D21 D20 D19 D18 D15 D14 D16 D10', feature: chipF(7, 7) });
}

/* -------------------------------------------------------------- STM32 / Teensy / others */

function otherMcus(): void {
  board('nucleo_f401re', 'STM32 Nucleo-64 F401RE', 'ST Nucleo-64 with 84 MHz STM32F401RE and on-board ST-Link. Morpho headers simplified to the Arduino Uno headers', ['nucleo', 'nucleo f401re', 'nucleo 64', 'nucleo f446re'],
    { w: 70, d: 82, color: '#f5f5f5', ...B3, female: true, W: 'D15_SCL D14_SDA AVDD GND D13 D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 D1 D0', E: 'NC IOREF>3.3 RESET 3V3>3.3 5V>5 GND GND VIN<12 A0 A1 A2 A3 A4 A5', feature: chipF(10, 10, 'STM32') });
  board('nucleo_32_l432kc', 'STM32 Nucleo-32 L432KC', 'Nano-footprint Nucleo with 80 MHz low-power STM32L432 and ST-Link', ['nucleo 32', 'nucleo l432kc'],
    { w: 18, d: 50, color: '#f5f5f5', ...B3, W: 'D1 D0 RST GND D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12', E: 'VIN<12 GND RST 5V>5 A7 A6 A5 A4 A3 A2 A1 A0 AREF 3V3>3.3 D13', feature: chipF(6, 6) });
  board('teensy_41', 'Teensy 4.1 (iMXRT1062)', '600 MHz Cortex-M7, 8 MB flash, 1 MB RAM, Ethernet PHY pads, microSD, USB host; 3.3 V logic, NOT 5 V tolerant. Outer rows shown',
    ['teensy', 'teensy 4.1', 'teensy41'], { w: 18, d: 61, color: '#2e7d32', ...B3, W: 'GND 0 1 2 3 4 5 6 7 8 9 10 11 12 3V3>3.3 24 25 26 27 28 29 30 31 32', E: 'VIN<5.5 GND 3V3>3.3 23 22 21 20 19 18 17 16 15 14 13 GND 41 40 39 38 37 36 35 34 33', feature: chipF(10, 10) });
  board('teensy_32', 'Teensy 3.2 / LC', '72 MHz Cortex-M4 (3.2, 5 V tolerant) or 48 MHz Cortex-M0+ (LC) 35 x 18 mm board', ['teensy 3.2', 'teensy lc'],
    { w: 18, d: 36, color: '#2e7d32', ...B3, W: 'GND 0 1 2 3 4 5 6 7 8 9 10 11 12', E: 'VIN<5.5 AGND 3V3>3.3 23 22 21 20 19 18 17 16 15 14 13', feature: chipF(7, 7) });
  board('microbit_v2', 'BBC micro:bit V2', 'nRF52833 learning board with 5x5 LED matrix, buttons, accelerometer, magnetometer, microphone, speaker and BLE. Edge connector simplified to the five big rings', ['microbit', 'micro bit', 'micro:bit', 'bbc microbit'],
    { w: 52, d: 42, color: '#1a1a1a', ...B3, pads: [['S', 'P0 P1 P2 3V>3.3 GND']], feature: { f: 'blocks', color: '#e53935', n: 5, h: 1 } });
  board('microbit_edge_breakout', 'micro:bit Edge Connector Breakout', 'Breaks the micro:bit edge connector out to 2.54 mm headers', ['microbit breakout', 'micro bit breakout'],
    { w: 60, d: 25, color: '#1a1a1a', ...B3, N: 'GND GND 3V>3.3 3V>3.3 P0 P1 P2 P3 P4 P5 P6 P7 P8 P9 P10 P11 P12 P13 P14 P15 P16 P19 P20', feature: chipF(20, 4) });
  board('attiny_programmer_usbasp', 'USBasp AVR Programmer', 'USB programmer for AVR chips (ATmega, ATtiny) with a 10-pin ISP cable; simplified to the 6-pin ISP signals', ['usbasp', 'avr programmer', 'isp programmer'],
    { w: 20, d: 70, color: '#1565c0', ...B5, S: 'MOSI VCC>5 SCK GND MISO RST', feature: chipF(7, 7) });
  board('stlink_v2', 'ST-Link V2 Clone (SWD programmer)', 'USB stick programmer/debugger for STM32 (SWD) and STM8 (SWIM)', ['st link', 'stlink', 'st-link v2', 'swd programmer'],
    { w: 20, d: 52, color: '#9e9e9e', ...B3, S: 'RST SWCLK SWDIO GND 3V3>3.3 5V>5', feature: chipF(7, 7) });
  board('pyboard_esp32_wroom_kit', 'MicroPython pyboard v1.1', 'STM32F405 board that runs MicroPython natively. Simplified to two rows', ['pyboard'],
    { w: 33, d: 43, color: '#1a1a1a', ...B3, W: 'Y1 Y2 Y3 Y4 Y5 Y6 Y7 Y8 Y9 Y10 Y11 Y12 GND 3V3>3.3 V+<10', E: 'X1 X2 X3 X4 X5 X6 X7 X8 X9 X10 X11 X12 GND 3V3>3.3 VIN<10', feature: chipF(9, 9) });
  board('wio_terminal', 'Seeed Wio Terminal', 'SAMD51 device with 2.4" LCD, Wi-Fi/BLE, buttons, IMU, microphone, buzzer and a Raspberry Pi compatible 40-pin header (simplified)', ['wio terminal'],
    { w: 72, d: 57, color: '#1a1a1a', ...B3, female: true, S: '3V3>3.3 5V>5 SDA SCL GND TX RX A0 A1 A2 A3 A4 GND D0 D1 D2 D3', feature: { f: 'screen', w: 50, d: 38, color: '#0b0d12' }, tall: 12 });
  board('lilygo_t_beam', 'LilyGO T-Beam (ESP32 + LoRa + GPS)', 'ESP32 with SX1276/SX1262 LoRa, NEO-6M/M8N GPS and 18650 holder; popular for Meshtastic. Simplified header', ['t beam', 'tbeam', 'meshtastic', 'lora gps board'],
    { w: 32, d: 100, color: '#1a1a1a', ...B3, W: 'GND 5V>5 3V3>3.3 IO36 IO39 IO34 IO35 IO32 IO33 IO25 IO14 IO13 IO2', E: 'GND 3V3>3.3 IO21 IO22 IO23 IO4 IO0 RST IO15 IO12 RXD TXD GND', feature: { f: 'can', dia: 18, h: 18 }, tall: 20 });
  board('heltec_wifi_lora_32_v3', 'Heltec WiFi LoRa 32 V3 (ESP32-S3 + SX1262)', 'ESP32-S3 with SX1262 LoRa radio, 0.96" OLED and LiPo connector. Simplified pin order', ['heltec lora', 'heltec v3', 'wifi lora 32'],
    { w: 25, d: 51, color: '#f5f5f5', ...B3, W: 'GND 3V3>3.3 3V3>3.3 IO37 IO46 IO45 IO42 IO41 IO40 IO39 IO38 IO1 IO2 IO3 IO4 IO5 IO6 IO7', E: 'GND 5V>5 Ve>3.3 RX TX RST IO0 IO36 IO35 IO34 IO33 IO47 IO48 IO26 IO21 IO20 IO19 NC', feature: { f: 'screen', w: 22, d: 12, color: '#0b0d12' } });
}

/* -------------------------------------------------------------- single-board computers */

const PI40_W = '3V3>3.3 GPIO2_SDA GPIO3_SCL GPIO4 GND GPIO17 GPIO27 GPIO22 3V3>3.3 GPIO10_MOSI GPIO9_MISO GPIO11_SCLK GND GPIO0_ID_SD GPIO5 GPIO6 GPIO13 GPIO19 GPIO26 GND';
const PI40_E = '5V>5 5V>5 GND GPIO14_TXD GPIO15_RXD GPIO18 GND GPIO23 GPIO24 GND GPIO25 GPIO8_CE0 GPIO7_CE1 GPIO1_ID_SC GND GPIO12 GND GPIO16 GPIO20 GPIO21';

function sbcs(): void {
  // Two rows of 20 along the north edge: odd pins (3V3 side) on the inner row, even pins (5V side) on the edge row.
  const piRows = (w: number): ModuleOpts['rows'] => [[PI40_W, w / 2 - 19 * 1.27, 6.04, 'x'], [PI40_E, w / 2 - 19 * 1.27, 3.5, 'x']];
  const pi = (id: string, name: string, desc: string, aliases: string[], w: number, d: number, o: Partial<ModuleOpts> = {}) =>
    board(id, name, desc, aliases, { w, d, color: '#2e7d32', ...B3, rows: piRows(w), feature: { f: 'shield', w: 15, d: 15 }, tall: 16, ...o });
  pi('rpi_5', 'Raspberry Pi 5 (4/8/16 GB)', 'Quad Cortex-A76 2.4 GHz single-board computer, PCIe, dual 4K HDMI, two camera/display ports, RTC, power button; 40-pin GPIO at 3.3 V. Needs a 5 V 5 A USB-C supply',
    ['raspberry pi 5', 'pi 5', 'rpi5', 'raspberry pi'], 85, 56, { tall: 18 });
  pi('rpi_3b_plus', 'Raspberry Pi 3 Model B+', 'Quad Cortex-A53 1.4 GHz, 1 GB RAM, Wi-Fi, Bluetooth, Ethernet; 40-pin GPIO at 3.3 V', ['raspberry pi 3', 'pi 3', 'rpi3', 'raspberry pi 3b+'], 85, 56, { tall: 18 });
  pi('rpi_zero_2w', 'Raspberry Pi Zero 2 W', 'Quad Cortex-A53 1 GHz, 512 MB RAM, Wi-Fi and Bluetooth, 65 x 30 mm; 40-pin GPIO at 3.3 V', ['pi zero 2', 'pi zero 2 w', 'raspberry pi zero 2w', 'zero 2w'], 65, 30, { tall: 6, feature: chipF(12, 12) });
  pi('rpi_zero_w', 'Raspberry Pi Zero W / WH', 'Single-core 1 GHz, 512 MB RAM, Wi-Fi and Bluetooth, 65 x 30 mm; 40-pin GPIO at 3.3 V', ['pi zero', 'pi zero w', 'raspberry pi zero', 'zero w'], 65, 30, { tall: 6, feature: chipF(12, 12) });
  pi('rpi_400_gpio', 'Raspberry Pi 500 / 400 (keyboard computer)', 'Raspberry Pi built into a keyboard with the 40-pin GPIO on the rear edge', ['raspberry pi 400', 'raspberry pi 500', 'pi 400', 'pi 500'], 286, 122, { color: '#e0e0e0', tall: 20, feature: { f: 'blocks', color: '#f5f5f5', n: 12, h: 4 } });
  pi('rpi_cm4_io', 'Raspberry Pi Compute Module 4 IO Board', 'Carrier board for the CM4 with PCIe, dual HDMI, Gigabit Ethernet and the 40-pin GPIO', ['cm4', 'compute module 4', 'cm4 io board', 'cm5'], 160, 90, { tall: 16 });
  pi('orange_pi_5', 'Orange Pi 5 (RK3588S)', 'Octa-core RK3588S SBC with 6 TOPS NPU, 4–16 GB RAM; 26-pin GPIO shown on a Pi-style 40-pin row (simplified)', ['orange pi', 'orange pi 5', 'rk3588'], 100, 62, { color: '#1a1a1a', tall: 18 });
  pi('rock_pi_4', 'Radxa ROCK 4 / ROCK 5B', 'Rockchip SBC with a Raspberry Pi compatible 40-pin GPIO', ['rock pi', 'rock 5b', 'radxa'], 85, 54, { color: '#1a1a1a', tall: 18 });
  pi('banana_pi_m5', 'Banana Pi M5', 'Amlogic S905X3 SBC with a Raspberry Pi compatible 40-pin GPIO', ['banana pi'], 92, 60, { color: '#1a1a1a', tall: 18 });
  pi('libre_le_potato', 'Libre Computer Le Potato (AML-S905X-CC)', 'Raspberry Pi 3 form-factor SBC with a compatible 40-pin GPIO', ['le potato', 'libre computer'], 85, 56, { tall: 18 });
  pi('jetson_orin_nano', 'NVIDIA Jetson Orin Nano Developer Kit', 'Edge-AI computer: 6-core Arm A78AE, 1024-core Ampere GPU, up to 67 TOPS, 8 GB; 40-pin Pi-style expansion header at 3.3 V. Needs a 9–19 V supply',
    ['jetson', 'jetson nano', 'jetson orin nano', 'nvidia jetson', 'ai computer'], 100, 79, { color: '#1a1a1a', tall: 30, feature: { f: 'heatsink', w: 60, d: 50, h: 28 } });
  pi('coral_dev_board_mini', 'Google Coral Dev Board Mini (Edge TPU)', 'MediaTek board with a 4 TOPS Edge TPU and a 40-pin GPIO header', ['coral', 'coral dev board', 'edge tpu'], 64, 48, { color: '#1a1a1a', tall: 10 });
  pi('kendryte_k230_canmv', 'CanMV-K230 AI Board', 'Kendryte K230 RISC-V vision board with KPU, Pi-style 40-pin header', ['k230', 'canmv'], 90, 60, { color: '#1a1a1a', tall: 12 });
  board('beaglebone_black', 'BeagleBone Black', 'AM335x 1 GHz Linux SBC with two 46-pin headers (P8, P9), PRUs and 7 analog inputs (1.8 V). Simplified to the commonly used P9 signals; 3.3 V logic',
    ['beaglebone', 'beaglebone black', 'bbb'], { w: 55, d: 86, color: '#1a1a1a', ...B3, female: true, W: 'GND VDD_3V3>3.3 VDD_5V>5 SYS_5V>5 PWR_BUT SYS_RESET UART4_RX GPIO_60 UART4_TX EHRPWM1A GPIO_48 EHRPWM1B GPIO_49 I2C2_SCL I2C2_SDA UART2_TX UART2_RX GPIO_115 SPI1_D1 GPIO_112', E: 'GND AIN4 AIN6 AIN5 AIN2 AIN3 AIN0 AIN1 GPIO_20 GPIO_7 GND GND GPIO_66 GPIO_67 GPIO_69 GPIO_68 GPIO_45 GPIO_44 GPIO_23 GPIO_26', feature: chipF(14, 14) });
  board('pocketbeagle', 'PocketBeagle', 'Key-fob sized AM335x Linux board (OSD3358 SiP). Simplified header', ['pocketbeagle', 'pocket beagle'],
    { w: 35, d: 56, color: '#1a1a1a', ...B3, W: 'VIN<5.5 VOUT>5 3V3>3.3 GND GPIO_89 GPIO_87 SCL SDA UART0_RX UART0_TX AIN0 AIN1 AIN2', E: 'GND 3V3>3.3 GPIO_57 GPIO_59 GPIO_58 GPIO_52 PWM0A PWM0B SPI0_CS SPI0_SCLK SPI0_D0 SPI0_D1 GPIO_23', feature: chipF(21, 21) });
  board('milkv_duo', 'Milk-V Duo (CV1800B RISC-V Linux)', 'Tiny RISC-V Linux board in a Pico-like footprint; 3.3 V logic', ['milk v duo', 'milkv duo', 'risc-v linux board'],
    { w: 21, d: 51, color: '#1a1a1a', ...B3, W: 'GP0 GP1 GND GP2 GP3 GP4 GP5 GND GP6 GP7 GP8 GP9 GND GP10 GP11 GP12 GP13 GND GP14 GP15', E: 'VBUS>5 VSYS<5.5 GND 3V3_EN 3V3>3.3 NC GP28 GND GP27 GP26 RUN GP22 GND GP21 GP20 GP19 GP18 GND GP17 GP16', feature: chipF(7, 7) });
  board('latte_panda', 'LattePanda V1 / Delta (x86 Windows SBC)', 'Intel x86 SBC running Windows or Linux with an on-board ATmega32U4 (Leonardo) header. Simplified to the Arduino header', ['lattepanda', 'latte panda'],
    { w: 88, d: 70, color: '#1a1a1a', ...B5, female: true, W: 'D0 D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 GND SDA SCL', E: '5V>5 3V3>3.3 GND GND A0 A1 A2 A3 A4 A5', feature: { f: 'heatsink', w: 30, d: 30, h: 10 }, tall: 14 });
}

/* -------------------------------------------------------------- Upside Down Labs NPG Lite */

function npg(): void {
  const note = 'Upside Down Labs open-source hardware (docs.upsidedownlabs.tech).';
  // Feather form factor: 16-pin and 12-pin rows. The NPG Lite's documented features are below; its exact header
  // assignment is published only as a pinout image, so the rows follow the Feather convention and the three
  // BioAmp channel electrode inputs plus the reference are shown as pads on the south edge.
  board('udl_npg_lite', 'Upside Down Labs NPG Lite (Neuro PlayGround Lite, ESP32-C6)',
    `${note} Pocket-sized neuro playground for BCI and HCI projects: ESP32-C6 (RISC-V, Wi-Fi 6, BLE 5, Thread, Zigbee) with 4 MB flash, 3-channel BioAmp front end for ECG, EMG, EOG and EEG (6 channels with the VibZ+ Playmate), 6 addressable RGB LEDs, user and charge LEDs, Reset and Boot/User buttons, USB-C, PicoBlade LiPo connector (no reverse-polarity protection) and a 600 mA 3.3 V LDO. Feather-format headers; pin assignment simplified, check the official pinout`,
    ['npg lite', 'npg light', 'npg', 'neuro playground', 'neuro play ground', 'neuro playground lite', 'npg light neuro playground', 'npg lite neuro playground', 'upside down labs npg', 'upside down labs', 'bci board', 'brain computer interface board', 'eeg board', 'emg board', 'ecg board'],
    { w: 23, d: 51, color: '#1a1a1a', ...B3, W: FEATHER_W, E: FEATHER_E, pads: [['S', 'CH1+~ CH1-~ CH2+~ CH2-~ CH3+~ CH3-~ REF~']], feature: { f: 'blocks', color: '#e91e63', n: 6, h: 1 } });
}

export function registerBoards(): void {
  espressif();
  arduino();
  raspberryMcu();
  xiao();
  feathers();
  otherMcus();
  sbcs();
  npg();
  npgPlaymates();
}

function npgPlaymates(): void {
  const note = 'Upside Down Labs Playmate expansion for the NPG Lite.';
  board('udl_npg_lite_proto', 'NPG Lite Proto Playmate', `${note} Prototyping board that stacks on the NPG Lite Feather headers`, ['npg proto', 'npg lite proto', 'proto playmate'],
    { w: 23, d: 51, color: '#1a1a1a', ...B3, female: true, W: FEATHER_W, E: FEATHER_E, feature: { f: 'none' } });
  board('udl_npg_lite_vibz', 'NPG Lite VibZ Playmate', `${note} Adds a vibration motor and buzzer for haptic and audio feedback`, ['npg vibz', 'vibz playmate', 'vibz'],
    { w: 23, d: 51, color: '#1a1a1a', ...B3, female: true, W: FEATHER_W, E: FEATHER_E, feature: { f: 'dome', dia: 10 } });
  board('udl_npg_lite_vibz_plus', 'NPG Lite VibZ+ Playmate', `${note} Adds haptic and audio feedback plus three more BioAmp channels (six in total)`, ['npg vibz+', 'vibz plus', 'vibz+ playmate', 'npg 6 channel'],
    { w: 23, d: 51, color: '#1a1a1a', ...B3, female: true, W: FEATHER_W, E: FEATHER_E, pads: [['S', 'CH4+~ CH4-~ CH5+~ CH5-~ CH6+~ CH6-~ REF~']], feature: { f: 'dome', dia: 10 } });
}
