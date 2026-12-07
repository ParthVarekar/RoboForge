# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> @visual viewport and theme matrix preserves emergency stop and avoids document overflow
- Location: e2e\studio.spec.ts:72:1

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: page.screenshot: Test timeout of 240000ms exceeded.
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to workspace" [ref=e4] [cursor=pointer]:
    - /url: "#studio-workspace"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - button "RoboForge Studio Trial" [ref=e7] [cursor=pointer]:
        - generic [ref=e11]: RoboForge Studio
        - generic [ref=e12]: Trial
      - button "Undo (Ctrl+Z)" [disabled] [ref=e13]
      - button "Redo (Ctrl+Y)" [disabled] [ref=e17]
      - combobox "Starter Preset" [ref=e21]:
        - option "RoboForge 2WD Rover (Wired)" [selected]
        - option "Autonomous 360° Room Mapper"
        - option "5-Inch Freestyle Quadcopter"
        - option "Circuit Fault Diagnostics Lab"
        - 'option "Display Lab: OLED + 16x2 LCD"'
        - 'option "Actuator Lab: servo, buzzer, relay, DHT22"'
        - option "Blank Workbench"
      - group "Workspace mode" [ref=e22]:
        - button "Bench" [pressed] [ref=e23] [cursor=pointer]
        - button "Arena" [ref=e27] [cursor=pointer]
    - group "Simulation controls" [ref=e31]:
      - button "Run" [ref=e32] [cursor=pointer]
      - button "E-STOP" [ref=e35] [cursor=pointer]
    - generic [ref=e38]:
      - 'button "Guard: ON" [ref=e39] [cursor=pointer]'
      - button "Build it for real" [ref=e44] [cursor=pointer]
      - button "Projects" [ref=e47] [cursor=pointer]
      - generic [ref=e48] [cursor=pointer]:
        - text: Import
        - button "Import" [ref=e52]
      - button "Toggle Light or Dark Theme" [ref=e53] [cursor=pointer]
  - main [ref=e60]:
    - complementary "Parts library" [ref=e61]:
      - group "Parts library panels" [ref=e62]:
        - button "Parts" [pressed] [ref=e63] [cursor=pointer]
        - button "Shapes" [ref=e64] [cursor=pointer]
        - button "Tasks 8/8" [ref=e65] [cursor=pointer]:
          - text: Tasks
          - generic [ref=e66]: 8/8
      - generic [ref=e67]:
        - generic [ref=e68]: Click a component to add it, or drag it onto the 3D bench.
        - textbox "Search parts" [ref=e69]:
          - /placeholder: "Search parts: ESP32, OLED, motor..."
        - generic [ref=e70]:
          - button "All 180" [ref=e71] [cursor=pointer]
          - button "Controllers" [ref=e72] [cursor=pointer]
          - button "Drivers" [ref=e73] [cursor=pointer]
          - button "Sensors" [ref=e74] [cursor=pointer]
          - button "Displays" [ref=e75] [cursor=pointer]
          - button "Input" [ref=e76] [cursor=pointer]
          - button "Communication" [ref=e77] [cursor=pointer]
          - button "Actuators" [ref=e78] [cursor=pointer]
          - button "Power" [ref=e79] [cursor=pointer]
          - button "Passives" [ref=e80] [cursor=pointer]
          - button "Drone / Frame" [ref=e81] [cursor=pointer]
        - generic [ref=e82]:
          - checkbox "Modeled behavior only" [ref=e83]
          - text: Modeled behavior only
        - generic [ref=e84]:
          - button "Previous" [disabled] [ref=e85]
          - status [ref=e86]: 1–32 of 180
          - button "Next" [ref=e87] [cursor=pointer]
        - button "SG90 Micro Servo (9 g) SG90 Micro Servo (9 g) 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. Servo angle behavior ₹168 · 9g" [ref=e88] [cursor=pointer]:
          - img "SG90 Micro Servo (9 g)" [ref=e90]
          - generic [ref=e91]: SG90 Micro Servo (9 g)
          - generic [ref=e94]: 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3.
          - generic [ref=e95]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e96]: Servo angle behavior
            - generic [ref=e97]: ₹168 · 9g
        - 'button "MG996R Metal-Gear Servo MG996R Metal-Gear Servo Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. Servo angle behavior ₹462 · 55g" [ref=e98] [cursor=pointer]':
          - img "MG996R Metal-Gear Servo" [ref=e100]
          - generic [ref=e101]: MG996R Metal-Gear Servo
          - generic [ref=e104]: "Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND."
          - generic [ref=e105]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e106]: Servo angle behavior
            - generic [ref=e107]: ₹462 · 55g
        - button "28BYJ-48 Stepper + ULN2003 Driver 28BYJ-48 Stepper + ULN2003 Driver 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. Wiring only ₹252 · 45g" [ref=e108] [cursor=pointer]:
          - img "28BYJ-48 Stepper + ULN2003 Driver" [ref=e110]
          - generic [ref=e111]: 28BYJ-48 Stepper + ULN2003 Driver
          - generic [ref=e114]: 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V.
          - generic [ref=e115]:
            - generic [ref=e116]: Wiring only
            - generic [ref=e117]: ₹252 · 45g
        - button "N20 Micro Gearmotor (6 V) N20 Micro Gearmotor (6 V) Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. Wiring only ₹294 · 10g" [ref=e118] [cursor=pointer]:
          - img "N20 Micro Gearmotor (6 V)" [ref=e120]
          - generic [ref=e121]: N20 Micro Gearmotor (6 V)
          - generic [ref=e124]: Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running.
          - generic [ref=e125]:
            - generic [ref=e126]: Wiring only
            - generic [ref=e127]: ₹294 · 10g
        - button "3D preview Active Buzzer Module (KY-012) Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. Buzzer output behavior ₹67 · 2g" [ref=e128] [cursor=pointer]:
          - generic [ref=e129]: 3D preview
          - generic [ref=e131]: Active Buzzer Module (KY-012)
          - generic [ref=e134]: Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V.
          - generic [ref=e135]:
            - generic "GPIO and tone commands drive synthetic audio." [ref=e136]: Buzzer output behavior
            - generic [ref=e137]: ₹67 · 2g
        - button "3D preview 1-Channel 5 V Relay Module SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. Relay output behavior ₹134 · 15g" [ref=e138] [cursor=pointer]:
          - generic [ref=e139]: 3D preview
          - generic [ref=e141]: 1-Channel 5 V Relay Module
          - generic [ref=e144]: SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay.
          - generic [ref=e145]:
            - generic "Coil input switches the supported contact model." [ref=e146]: Relay output behavior
            - generic [ref=e147]: ₹134 · 15g
        - button "3D preview DHT22 / AM2302 Temperature & Humidity Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. Temperature and humidity behavior ₹294 · 3g" [ref=e148] [cursor=pointer]:
          - generic [ref=e149]: 3D preview
          - generic [ref=e151]: DHT22 / AM2302 Temperature & Humidity
          - generic [ref=e154]: Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s.
          - generic [ref=e155]:
            - generic "Bench inputs feed the DHT library subset." [ref=e156]: Temperature and humidity behavior
            - generic [ref=e157]: ₹294 · 3g
        - button "3D preview NEO-6M GPS Module (GY-NEO6MV2) u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. Wiring only ₹588 · 18g" [ref=e158] [cursor=pointer]:
          - generic [ref=e159]: 3D preview
          - generic [ref=e161]: NEO-6M GPS Module (GY-NEO6MV2)
          - generic [ref=e164]: u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix.
          - generic [ref=e165]:
            - generic [ref=e166]: Wiring only
            - generic [ref=e167]: ₹588 · 18g
        - 'button "3D preview TCRT5000 IR Line / Obstacle Sensor Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. Wiring only ₹59 · 3g" [ref=e168] [cursor=pointer]':
          - generic [ref=e169]: 3D preview
          - generic [ref=e171]: TCRT5000 IR Line / Obstacle Sensor
          - generic [ref=e174]: "Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor."
          - generic [ref=e175]:
            - generic [ref=e176]: Wiring only
            - generic [ref=e177]: ₹59 · 3g
        - 'button "3D preview BME280 Temp / Humidity / Pressure (3.3 V) Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. Wiring only ₹336 · 1g" [ref=e178] [cursor=pointer]':
          - generic [ref=e179]: 3D preview
          - generic [ref=e181]: BME280 Temp / Humidity / Pressure (3.3 V)
          - generic [ref=e184]: "Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only."
          - generic [ref=e185]:
            - generic [ref=e186]: Wiring only
            - generic [ref=e187]: ₹336 · 1g
        - button "3D preview VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. Wiring only ₹319 · 1g" [ref=e188] [cursor=pointer]:
          - generic [ref=e189]: 3D preview
          - generic [ref=e191]: VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)
          - generic [ref=e194]: Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus.
          - generic [ref=e195]:
            - generic [ref=e196]: Wiring only
            - generic [ref=e197]: ₹319 · 1g
        - button "3D preview HC-SR501 PIR Motion Sensor Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. Wiring only ₹126 · 7g" [ref=e198] [cursor=pointer]:
          - generic [ref=e199]: 3D preview
          - generic [ref=e201]: HC-SR501 PIR Motion Sensor
          - generic [ref=e204]: Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V.
          - generic [ref=e205]:
            - generic [ref=e206]: Wiring only
            - generic [ref=e207]: ₹126 · 7g
        - button "3D preview WS2812B RGB LED Stick (8 LEDs) Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. Wiring only ₹168 · 3g" [ref=e208] [cursor=pointer]:
          - generic [ref=e209]: 3D preview
          - generic [ref=e211]: WS2812B RGB LED Stick (8 LEDs)
          - generic [ref=e214]: Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V.
          - generic [ref=e215]:
            - generic [ref=e216]: Wiring only
            - generic [ref=e217]: ₹168 · 3g
        - button "3D preview TM1637 4-Digit 7-Segment Display 0.36\" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. Wiring only ₹126 · 6g" [ref=e218] [cursor=pointer]:
          - generic [ref=e219]: 3D preview
          - generic [ref=e221]: TM1637 4-Digit 7-Segment Display
          - generic [ref=e224]: 0.36" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V.
          - generic [ref=e225]:
            - generic [ref=e226]: Wiring only
            - generic [ref=e227]: ₹126 · 6g
        - button "3D preview MAX7219 8x8 LED Matrix Module 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. Wiring only ₹210 · 15g" [ref=e228] [cursor=pointer]:
          - generic [ref=e229]: 3D preview
          - generic [ref=e231]: MAX7219 8x8 LED Matrix Module
          - generic [ref=e234]: 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V.
          - generic [ref=e235]:
            - generic [ref=e236]: Wiring only
            - generic [ref=e237]: ₹210 · 15g
        - button "3D preview Analog Joystick (KY-023) Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. Wiring only ₹126 · 12g" [ref=e238] [cursor=pointer]:
          - generic [ref=e239]: 3D preview
          - generic [ref=e241]: Analog Joystick (KY-023)
          - generic [ref=e244]: Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet.
          - generic [ref=e245]:
            - generic [ref=e246]: Wiring only
            - generic [ref=e247]: ₹126 · 12g
        - 'button "3D preview 10 kOhm Potentiometer (9 mm) Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. Wiring only ₹34 · 2g" [ref=e248] [cursor=pointer]':
          - generic [ref=e249]: 3D preview
          - generic [ref=e251]: 10 kOhm Potentiometer (9 mm)
          - generic [ref=e254]: "Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet."
          - generic [ref=e255]:
            - generic [ref=e256]: Wiring only
            - generic [ref=e257]: ₹34 · 2g
        - 'button "3D preview Rocker Power Switch (KCD1) Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. Wiring only ₹42 · 6g" [ref=e258] [cursor=pointer]':
          - generic [ref=e259]: 3D preview
          - generic [ref=e261]: Rocker Power Switch (KCD1)
          - generic [ref=e264]: "Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined."
          - generic [ref=e265]:
            - generic [ref=e266]: Wiring only
            - generic [ref=e267]: ₹42 · 6g
        - button "3D preview L298N Dual H-Bridge Motor Driver Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. Wiring only ₹252 · 30g" [ref=e268] [cursor=pointer]:
          - generic [ref=e269]: 3D preview
          - generic [ref=e271]: L298N Dual H-Bridge Motor Driver
          - generic [ref=e274]: Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction.
          - generic [ref=e275]:
            - generic [ref=e276]: Wiring only
            - generic [ref=e277]: ₹252 · 30g
        - button "3D preview TB6612FNG Dual Motor Driver Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. Motor output behavior ₹210 · 2g" [ref=e278] [cursor=pointer]:
          - generic [ref=e279]: 3D preview
          - generic [ref=e281]: TB6612FNG Dual Motor Driver
          - generic [ref=e284]: Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run.
          - generic [ref=e285]:
            - generic "The TT motor model follows direction, PWM and standby. Braking current, thermal protection and load are outside this model." [ref=e286]: Motor output behavior
            - generic [ref=e287]: ₹210 · 2g
        - button "3D preview A4988 Stepper Driver Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. Wiring only ₹126 · 2g" [ref=e288] [cursor=pointer]:
          - generic [ref=e289]: 3D preview
          - generic [ref=e291]: A4988 Stepper Driver
          - generic [ref=e294]: Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first.
          - generic [ref=e295]:
            - generic [ref=e296]: Wiring only
            - generic [ref=e297]: ₹126 · 2g
        - button "3D preview MT3608 Boost Converter (set to 5.0 V) Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. Wiring only ₹76 · 3g" [ref=e298] [cursor=pointer]:
          - generic [ref=e299]: 3D preview
          - generic [ref=e301]: MT3608 Boost Converter (set to 5.0 V)
          - generic [ref=e304]: Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V.
          - generic [ref=e305]:
            - generic [ref=e306]: Wiring only
            - generic [ref=e307]: ₹76 · 3g
        - button "3D preview TP4056 Li-ion Charger with Protection (USB-C) Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. Wiring only ₹50 · 2g" [ref=e308] [cursor=pointer]:
          - generic [ref=e309]: 3D preview
          - generic [ref=e311]: TP4056 Li-ion Charger with Protection (USB-C)
          - generic [ref=e314]: Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-.
          - generic [ref=e315]:
            - generic [ref=e316]: Wiring only
            - generic [ref=e317]: ₹50 · 2g
        - 'button "3D preview AMS1117-3.3 Regulator Module Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. Wiring only ₹42 · 2g" [ref=e318] [cursor=pointer]':
          - generic [ref=e319]: 3D preview
          - generic [ref=e321]: AMS1117-3.3 Regulator Module
          - generic [ref=e324]: "Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat."
          - generic [ref=e325]:
            - generic [ref=e326]: Wiring only
            - generic [ref=e327]: ₹42 · 2g
        - 'button "3D preview 4 x AA Battery Holder (NiMH, 4.8 V) Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. Wiring only ₹504 · 120g" [ref=e328] [cursor=pointer]':
          - generic [ref=e329]: 3D preview
          - generic [ref=e331]: 4 x AA Battery Holder (NiMH, 4.8 V)
          - generic [ref=e334]: "Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator."
          - generic [ref=e335]:
            - generic [ref=e336]: Wiring only
            - generic [ref=e337]: ₹504 · 120g
        - 'button "3D preview Arduino Nano V3 (ATmega328P, USB-C clone) 5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹336 · 7g" [ref=e338] [cursor=pointer]':
          - generic [ref=e339]: 3D preview
          - generic [ref=e341]: Arduino Nano V3 (ATmega328P, USB-C clone)
          - generic [ref=e344]: "5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e345]:
            - generic [ref=e346]: Wiring only
            - generic [ref=e347]: ₹336 · 7g
        - 'button "3D preview Arduino Uno R3 (ATmega328P) 5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,318 · 25g" [ref=e348] [cursor=pointer]':
          - generic [ref=e349]: 3D preview
          - generic [ref=e351]: Arduino Uno R3 (ATmega328P)
          - generic [ref=e354]: "5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e355]:
            - generic [ref=e356]: Wiring only
            - generic [ref=e357]: ₹2,318 · 25g
        - 'button "3D preview Arduino Leonardo (ATmega32U4) 5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,092 · 20g" [ref=e358] [cursor=pointer]':
          - generic [ref=e359]: 3D preview
          - generic [ref=e361]: Arduino Leonardo (ATmega32U4)
          - generic [ref=e364]: "5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e365]:
            - generic [ref=e366]: Wiring only
            - generic [ref=e367]: ₹2,092 · 20g
        - 'button "3D preview Arduino Mega 2560 R3 (ATmega2560) 5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹4,066 · 37g" [ref=e368] [cursor=pointer]':
          - generic [ref=e369]: 3D preview
          - generic [ref=e371]: Arduino Mega 2560 R3 (ATmega2560)
          - generic [ref=e374]: "5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e375]:
            - generic [ref=e376]: Wiring only
            - generic [ref=e377]: ₹4,066 · 37g
        - button "3D preview Raspberry Pi Pico (RP2040) Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. Wiring only ₹336 · 3g" [ref=e378] [cursor=pointer]:
          - generic [ref=e379]: 3D preview
          - generic [ref=e381]: Raspberry Pi Pico (RP2040)
          - generic [ref=e384]: Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator.
          - generic [ref=e385]:
            - generic [ref=e386]: Wiring only
            - generic [ref=e387]: ₹336 · 3g
        - 'button "3D preview HC-05 Bluetooth Serial Module Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. Wiring only ₹336 · 4g" [ref=e388] [cursor=pointer]':
          - generic [ref=e389]: 3D preview
          - generic [ref=e391]: HC-05 Bluetooth Serial Module
          - generic [ref=e394]: "Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode."
          - generic [ref=e395]:
            - generic [ref=e396]: Wiring only
            - generic [ref=e397]: ₹336 · 4g
        - button "3D preview nRF24L01+ 2.4 GHz Transceiver 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND. Wiring only ₹126 · 2g" [ref=e398] [cursor=pointer]:
          - generic [ref=e399]: 3D preview
          - generic [ref=e401]: nRF24L01+ 2.4 GHz Transceiver
          - generic [ref=e404]: 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND.
          - generic [ref=e405]:
            - generic [ref=e406]: Wiring only
            - generic [ref=e407]: ₹126 · 2g
    - generic [ref=e408]:
      - toolbar "CAD Workbench Tools" [ref=e409]:
        - button "Box" [ref=e410] [cursor=pointer]
        - button "Cylinder" [ref=e415] [cursor=pointer]
        - button "Standoff" [ref=e420] [cursor=pointer]
        - button "CF Plate" [ref=e424] [cursor=pointer]
        - button "Select" [ref=e431] [cursor=pointer]
        - button "Wire" [ref=e435] [cursor=pointer]
        - button "Move" [ref=e443] [cursor=pointer]
        - button "Lift" [ref=e450] [cursor=pointer]
        - button "Turn" [ref=e455] [cursor=pointer]
        - button "+15°" [disabled] [ref=e461]
        - button "Copy" [disabled] [ref=e466]
        - button "Delete" [disabled] [ref=e471]
        - button "Measure" [ref=e477] [cursor=pointer]
        - button "CoM" [ref=e485] [cursor=pointer]
      - generic [ref=e489]:
        - generic [ref=e492]:
          - button "Browser 20 items" [ref=e494] [cursor=pointer]:
            - strong [ref=e498]: Browser
            - generic [ref=e499]: 20 items
          - generic [ref=e502]:
            - generic [ref=e503]:
              - generic [ref=e504]: HC-SR04 TARGET
              - generic [ref=e505]: 85 cm
            - slider "Ultrasonic target distance in centimeters" [ref=e506]: "85"
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e508] [cursor=pointer]:
          - img [ref=e509]:
            - generic [ref=e513]: X
            - generic [ref=e515]: "Y"
            - generic [ref=e517]: Z
        - generic [ref=e518]:
          - button "Iso" [ref=e519] [cursor=pointer]
          - button "Top" [ref=e520] [cursor=pointer]
          - button "Front" [ref=e521] [cursor=pointer]
          - button "Right" [ref=e522] [cursor=pointer]
          - button "Fit" [ref=e523] [cursor=pointer]
          - button "Mat" [ref=e524] [cursor=pointer]
          - button "Zoom out" [ref=e525] [cursor=pointer]
          - button "Zoom in" [ref=e527] [cursor=pointer]
    - region "Project tools" [ref=e529]:
      - separator "Resize the side panel" [ref=e530]
      - group "Project panels" [ref=e531]:
        - button "Inspect" [pressed] [ref=e532] [cursor=pointer]
        - button "Design" [ref=e535] [cursor=pointer]
        - button "Code" [ref=e538] [cursor=pointer]
        - button "Serial" [ref=e543] [cursor=pointer]
        - button "Scope" [ref=e546] [cursor=pointer]
        - button "Map" [ref=e549] [cursor=pointer]
        - button "Twin" [ref=e552] [cursor=pointer]
        - button "Nets" [ref=e554] [cursor=pointer]
      - generic [ref=e555]:
        - group [ref=e556]:
          - generic "Wire by pin" [ref=e557]
          - option "Choose a part" [selected]
          - option "ESP32 Main"
          - option "DRV8833 Driver"
          - option "MPU6050 IMU"
          - option "0.96\" OLED"
          - option "HC-SR04 Front"
          - option "R1 10k (ECHO)"
          - option "R2 10k (GND)"
          - option "2S Li-Ion 7.4V"
          - option "LM2596 5.2V"
          - option "1000uF Bulk Cap"
          - option "Left Motor"
          - option "Right Motor"
          - option "ESP32-CAM"
          - option "R3 LED Res"
          - option "Status LED"
          - option "Splice 3V3"
          - option "Splice GND"
          - option "Splice SDA"
          - option "Splice SCL"
          - option "Choose a pin" [selected]
          - option "Choose a part" [selected]
          - option "ESP32 Main"
          - option "DRV8833 Driver"
          - option "MPU6050 IMU"
          - option "0.96\" OLED"
          - option "HC-SR04 Front"
          - option "R1 10k (ECHO)"
          - option "R2 10k (GND)"
          - option "2S Li-Ion 7.4V"
          - option "LM2596 5.2V"
          - option "1000uF Bulk Cap"
          - option "Left Motor"
          - option "Right Motor"
          - option "ESP32-CAM"
          - option "R3 LED Res"
          - option "Status LED"
          - option "Splice 3V3"
          - option "Splice GND"
          - option "Splice SDA"
          - option "Splice SCL"
          - option "Choose a pin" [selected]
        - generic [ref=e558]: Select a part or a wire on the 3D bench to inspect cable cut-length, color, mm coordinates, or pins.
        - generic [ref=e559]:
          - button "Circuit checks All clear" [ref=e560] [cursor=pointer]:
            - generic [ref=e561]: Circuit checks
            - generic [ref=e564]: All clear
          - generic [ref=e565]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e571]:
    - generic [ref=e572]:
      - generic [ref=e573]:
        - text: Units
        - strong [ref=e574]: mm
      - generic [ref=e575]:
        - text: Snap
        - strong [ref=e576]: "1"
      - generic [ref=e577]:
        - text: Turn
        - strong [ref=e578]: 15°
      - generic [ref=e579]: X 0.0 · Y 0.0
      - generic [ref=e580]:
        - text: Parts
        - strong [ref=e581]: "20"
      - generic [ref=e582]: Nothing selected
    - generic [ref=e583]:
      - generic [ref=e584]:
        - text: Mass
        - strong [ref=e585]: 373 g
      - generic [ref=e586]:
        - text: Est.
        - strong [ref=e587]: ₹5,729
      - generic [ref=e588]: No problems
```

# Test source

```ts
  1   | import AxeBuilder from '@axe-core/playwright';
  2   | import { expect, test, type Page } from '@playwright/test';
  3   | import { STUDIO_PRESETS } from '../src/catalog/presets';
  4   | 
  5   | function observePage(page: Page) {
  6   |   const issues: string[] = [];
  7   |   page.on('console', (message) => {
  8   |     if (message.type() === 'error') issues.push(`console: ${message.text()}`);
  9   |   });
  10  |   page.on('pageerror', (error) => issues.push(`page: ${error.message}`));
  11  |   page.on('requestfailed', (request) => {
  12  |     const error = request.failure()?.errorText ?? '';
  13  |     if (!/ABORT|CANCEL/i.test(error)) issues.push(`request: ${new URL(request.url()).pathname} ${error}`);
  14  |   });
  15  |   page.on('response', (response) => {
  16  |     if (response.status() >= 400) issues.push(`http: ${new URL(response.url()).pathname} ${response.status()}`);
  17  |   });
  18  |   return issues;
  19  | }
  20  | 
  21  | test('@e2e landing can launch the bench and the emergency stop remains available', async ({ page, browser }, info) => {
  22  |   const issues = observePage(page);
  23  |   await page.goto('/');
  24  |   const launch = page.getByRole('button', { name: 'Open Studio', exact: true }).first();
  25  |   await expect(launch).toBeVisible();
  26  |   await launch.focus();
  27  |   await page.keyboard.press('Enter');
  28  |   await expect(page.getByLabel('Starter Preset')).toBeVisible();
  29  |   await expect(page.locator('.toolbar .btn-estop')).toBeInViewport();
  30  |   await info.attach('browser', { body: browser.version(), contentType: 'text/plain' });
  31  |   expect(issues).toEqual([]);
  32  | });
  33  | 
  34  | test('@e2e every preset can be opened and fitted', async ({ page }, info) => {
  35  |   test.setTimeout(240_000);
  36  |   const issues = observePage(page);
  37  |   await page.goto('/#app');
  38  |   const preset = page.getByLabel('Starter Preset');
  39  |   const confirm = page.getByRole('button', { name: 'Replace my build' });
  40  |   const fit = page.getByRole('button', { name: 'Fit', exact: true });
  41  |   const canvas = page.locator('.viewport-canvas canvas').first();
  42  |   const fallback = page.getByRole('region', { name: '3D graphics fallback' });
  43  |   const rendering = [];
  44  |   for (const { id } of STUDIO_PRESETS) {
  45  |     if (await preset.inputValue() !== id) {
  46  |       await preset.selectOption(id);
  47  |       await expect.poll(async () => (await preset.inputValue()) === id || (await confirm.isVisible())).toBe(true);
  48  |       if (await confirm.isVisible()) await confirm.click();
  49  |     }
  50  |     await expect(preset).toHaveValue(id);
  51  |     await expect(canvas.or(fallback).first()).toBeVisible();
  52  |     if (await fallback.isVisible()) {
  53  |       expect(info.project.name).not.toBe('chromium');
  54  |       await expect(fallback.getByRole('button', { name: 'Retry 3D' })).toBeVisible();
  55  |       rendering.push({ preset: id, renderer: 'fallback' });
  56  |     } else {
  57  |       await fit.click({ timeout: 15_000 });
  58  |       await expect(canvas).toBeVisible();
  59  |       rendering.push({ preset: id, renderer: 'webgl' });
  60  |     }
  61  |     if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`preset-${id}.png`) });
  62  |   }
  63  |   await info.attach('preset-renderers', { body: JSON.stringify(rendering, null, 2), contentType: 'application/json' });
  64  |   expect(issues).toEqual([]);
  65  | });
  66  | 
  67  | const viewports = [
  68  |   [320, 568], [360, 800], [390, 844], [430, 932], [768, 1024],
  69  |   [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
  70  | ] as const;
  71  | 
  72  | test('@visual viewport and theme matrix preserves emergency stop and avoids document overflow', async ({ page }, info) => {
  73  |   test.setTimeout(240_000);
  74  |   const issues = observePage(page);
  75  |   await page.goto('/#app');
  76  |   await expect(page.getByLabel('Starter Preset')).toBeVisible();
  77  |   const themeToggle = page.getByRole('button', { name: 'Toggle Light or Dark Theme' });
  78  |   const emergencyStop = page.getByRole('button', { name: 'E-STOP', exact: true });
  79  |   const measurements = [];
  80  |   for (const theme of ['light', 'dark']) {
  81  |     for (const [width, height] of viewports) {
  82  |       await page.setViewportSize({ width, height });
  83  |       const dimensions = await page.evaluate(() => ({
  84  |         width: innerWidth,
  85  |         scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  86  |       }));
  87  |       const stop = await emergencyStop.boundingBox();
  88  |       const emergencyVisible = stop !== null && stop.x >= 0 && stop.y >= 0 && stop.x + stop.width <= width + 1 && stop.y + stop.height <= height + 1;
  89  |       measurements.push({ ...dimensions, height, theme, emergencyVisible });
> 90  |       if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`${width}x${height}-${theme}.png`) });
      |                                                        ^ Error: page.screenshot: Test timeout of 240000ms exceeded.
  91  |     }
  92  |     if (theme === 'light') await themeToggle.click();
  93  |   }
  94  |   await info.attach('viewport-matrix', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
  95  |   expect(issues).toEqual([]);
  96  |   expect(measurements.filter(({ scrollWidth, width, emergencyVisible }) => scrollWidth > width + 1 || !emergencyVisible)).toEqual([]);
  97  | });
  98  | 
  99  | test('@visual landing and bench accessibility', async ({ page }, info) => {
  100 |   const findings = [];
  101 |   for (const route of ['/', '/#app']) {
  102 |     await page.goto(route);
  103 |     if (route === '/') await expect(page.getByRole('button', { name: 'Open Studio' }).first()).toBeVisible();
  104 |     else await expect(page.getByLabel('Starter Preset')).toBeVisible();
  105 |     const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  106 |     findings.push(...result.violations.map(({ id, impact, nodes }) => ({ route, id, impact, targets: nodes.map(({ target }) => target) })));
  107 |   }
  108 |   await info.attach('axe', { body: JSON.stringify(findings, null, 2), contentType: 'application/json' });
  109 |   expect(findings.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
  110 | });
  111 | 
  112 | test('@perf initial landing and studio render timings', async ({ page, browser }, info) => {
  113 |   const issues = observePage(page);
  114 |   const measurements = [];
  115 |   for (const [route, ready] of [
  116 |     ['/', page.getByRole('button', { name: 'Open Studio', exact: true }).first()],
  117 |     ['/#app', page.getByLabel('Starter Preset')],
  118 |   ] as const) {
  119 |     const start = performance.now();
  120 |     await page.goto(route);
  121 |     await expect(ready).toBeVisible();
  122 |     measurements.push({ route, timeToControlMs: Math.round(performance.now() - start) });
  123 |   }
  124 |   await info.attach('load-timings', {
  125 |     body: JSON.stringify({ browser: browser.version(), platform: process.platform, measurements }, null, 2),
  126 |     contentType: 'application/json',
  127 |   });
  128 |   expect(issues).toEqual([]);
  129 | });
  130 | 
```