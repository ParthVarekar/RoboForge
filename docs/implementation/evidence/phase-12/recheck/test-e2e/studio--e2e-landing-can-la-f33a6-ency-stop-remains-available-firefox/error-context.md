# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> @e2e landing can launch the bench and the emergency stop remains available
- Location: e2e\studio.spec.ts:21:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "console: [JavaScript Error: \"Content-Security-Policy: The page’s settings blocked a JavaScript eval (script-src) from being executed because it violates the following directive: “script-src 'self' 'wasm-unsafe-eval'” (Missing 'unsafe-eval')\" {file: \"http://127.0.0.1:8076/assets/index-iVuHwMdE.js\" line: 66}]",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to workspace" [ref=e4] [cursor=pointer]:
    - /url: "#studio-workspace"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - button "RoboForge Studio Trial" [ref=e7] [cursor=pointer]:
        - generic [ref=e19]: RoboForge Studio
        - generic [ref=e20]: Trial
      - button "Undo (Ctrl+Z)" [disabled] [ref=e21]
      - button "Redo (Ctrl+Y)" [disabled] [ref=e25]
      - combobox "Starter Preset" [ref=e29]:
        - option "RoboForge 2WD Rover (Wired)" [selected]
        - option "Autonomous 360° Room Mapper"
        - option "5-Inch Freestyle Quadcopter"
        - option "Circuit Fault Diagnostics Lab"
        - 'option "Display Lab: OLED + 16x2 LCD"'
        - 'option "Actuator Lab: servo, buzzer, relay, DHT22"'
        - option "Blank Workbench"
      - group "Workspace mode" [ref=e30]:
        - button "Bench" [pressed] [ref=e31] [cursor=pointer]
        - button "Arena" [ref=e36] [cursor=pointer]
    - group "Simulation controls" [ref=e40]:
      - button "Run" [ref=e41] [cursor=pointer]
      - button "E-STOP" [ref=e44] [cursor=pointer]
    - generic [ref=e49]:
      - 'button "Guard: ON" [ref=e50] [cursor=pointer]'
      - button "Build it for real" [ref=e55] [cursor=pointer]
      - button "Projects" [ref=e58] [cursor=pointer]
      - generic [ref=e59] [cursor=pointer]:
        - text: Import
        - button "Import" [ref=e64]
      - button "Toggle Light or Dark Theme" [ref=e65] [cursor=pointer]
  - main [ref=e68]:
    - complementary "Parts library" [ref=e69]:
      - group "Parts library panels" [ref=e70]:
        - button "Parts" [pressed] [ref=e71] [cursor=pointer]
        - button "Shapes" [ref=e72] [cursor=pointer]
        - button "Tasks 8/8" [ref=e73] [cursor=pointer]:
          - text: Tasks
          - generic [ref=e74]: 8/8
      - generic [ref=e75]:
        - generic [ref=e76]: Click a component to add it, or drag it onto the 3D bench.
        - textbox "Search parts" [ref=e77]:
          - /placeholder: "Search parts: ESP32, OLED, motor..."
        - generic [ref=e78]:
          - button "All 180" [ref=e79] [cursor=pointer]
          - button "Controllers" [ref=e80] [cursor=pointer]
          - button "Drivers" [ref=e81] [cursor=pointer]
          - button "Sensors" [ref=e82] [cursor=pointer]
          - button "Displays" [ref=e83] [cursor=pointer]
          - button "Input" [ref=e84] [cursor=pointer]
          - button "Communication" [ref=e85] [cursor=pointer]
          - button "Actuators" [ref=e86] [cursor=pointer]
          - button "Power" [ref=e87] [cursor=pointer]
          - button "Passives" [ref=e88] [cursor=pointer]
          - button "Drone / Frame" [ref=e89] [cursor=pointer]
        - generic [ref=e90]:
          - checkbox "Modeled behavior only" [ref=e91]
          - text: Modeled behavior only
        - generic [ref=e92]:
          - button "Previous" [disabled] [ref=e93]
          - status [ref=e94]: 1–32 of 180
          - button "Next" [ref=e95] [cursor=pointer]
        - button "SG90 Micro Servo (9 g) SG90 Micro Servo (9 g) 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. Servo angle behavior ₹168 · 9g" [ref=e96] [cursor=pointer]:
          - img "SG90 Micro Servo (9 g)" [ref=e98]
          - generic [ref=e99]: SG90 Micro Servo (9 g)
          - generic [ref=e104]: 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3.
          - generic [ref=e105]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e106]: Servo angle behavior
            - generic [ref=e107]: ₹168 · 9g
        - 'button "MG996R Metal-Gear Servo MG996R Metal-Gear Servo Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. Servo angle behavior ₹462 · 55g" [ref=e108] [cursor=pointer]':
          - img "MG996R Metal-Gear Servo" [ref=e110]
          - generic [ref=e111]: MG996R Metal-Gear Servo
          - generic [ref=e116]: "Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND."
          - generic [ref=e117]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e118]: Servo angle behavior
            - generic [ref=e119]: ₹462 · 55g
        - button "28BYJ-48 Stepper + ULN2003 Driver 28BYJ-48 Stepper + ULN2003 Driver 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. Wiring only ₹252 · 45g" [ref=e120] [cursor=pointer]:
          - img "28BYJ-48 Stepper + ULN2003 Driver" [ref=e122]
          - generic [ref=e123]: 28BYJ-48 Stepper + ULN2003 Driver
          - generic [ref=e128]: 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V.
          - generic [ref=e129]:
            - generic [ref=e130]: Wiring only
            - generic [ref=e131]: ₹252 · 45g
        - button "3D preview N20 Micro Gearmotor (6 V) Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. Wiring only ₹294 · 10g" [ref=e132] [cursor=pointer]:
          - generic [ref=e133]: 3D preview
          - generic [ref=e135]: N20 Micro Gearmotor (6 V)
          - generic [ref=e140]: Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running.
          - generic [ref=e141]:
            - generic [ref=e142]: Wiring only
            - generic [ref=e143]: ₹294 · 10g
        - button "3D preview Active Buzzer Module (KY-012) Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. Buzzer output behavior ₹67 · 2g" [ref=e144] [cursor=pointer]:
          - generic [ref=e145]: 3D preview
          - generic [ref=e147]: Active Buzzer Module (KY-012)
          - generic [ref=e152]: Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V.
          - generic [ref=e153]:
            - generic "GPIO and tone commands drive synthetic audio." [ref=e154]: Buzzer output behavior
            - generic [ref=e155]: ₹67 · 2g
        - button "3D preview 1-Channel 5 V Relay Module SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. Relay output behavior ₹134 · 15g" [ref=e156] [cursor=pointer]:
          - generic [ref=e157]: 3D preview
          - generic [ref=e159]: 1-Channel 5 V Relay Module
          - generic [ref=e164]: SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay.
          - generic [ref=e165]:
            - generic "Coil input switches the supported contact model." [ref=e166]: Relay output behavior
            - generic [ref=e167]: ₹134 · 15g
        - button "3D preview DHT22 / AM2302 Temperature & Humidity Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. Temperature and humidity behavior ₹294 · 3g" [ref=e168] [cursor=pointer]:
          - generic [ref=e169]: 3D preview
          - generic [ref=e171]: DHT22 / AM2302 Temperature & Humidity
          - generic [ref=e176]: Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s.
          - generic [ref=e177]:
            - generic "Bench inputs feed the DHT library subset." [ref=e178]: Temperature and humidity behavior
            - generic [ref=e179]: ₹294 · 3g
        - button "3D preview NEO-6M GPS Module (GY-NEO6MV2) u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. Wiring only ₹588 · 18g" [ref=e180] [cursor=pointer]:
          - generic [ref=e181]: 3D preview
          - generic [ref=e183]: NEO-6M GPS Module (GY-NEO6MV2)
          - generic [ref=e188]: u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix.
          - generic [ref=e189]:
            - generic [ref=e190]: Wiring only
            - generic [ref=e191]: ₹588 · 18g
        - 'button "3D preview TCRT5000 IR Line / Obstacle Sensor Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. Wiring only ₹59 · 3g" [ref=e192] [cursor=pointer]':
          - generic [ref=e193]: 3D preview
          - generic [ref=e195]: TCRT5000 IR Line / Obstacle Sensor
          - generic [ref=e200]: "Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor."
          - generic [ref=e201]:
            - generic [ref=e202]: Wiring only
            - generic [ref=e203]: ₹59 · 3g
        - 'button "3D preview BME280 Temp / Humidity / Pressure (3.3 V) Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. Wiring only ₹336 · 1g" [ref=e204] [cursor=pointer]':
          - generic [ref=e205]: 3D preview
          - generic [ref=e207]: BME280 Temp / Humidity / Pressure (3.3 V)
          - generic [ref=e212]: "Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only."
          - generic [ref=e213]:
            - generic [ref=e214]: Wiring only
            - generic [ref=e215]: ₹336 · 1g
        - button "3D preview VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. Wiring only ₹319 · 1g" [ref=e216] [cursor=pointer]:
          - generic [ref=e217]: 3D preview
          - generic [ref=e219]: VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)
          - generic [ref=e224]: Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus.
          - generic [ref=e225]:
            - generic [ref=e226]: Wiring only
            - generic [ref=e227]: ₹319 · 1g
        - button "3D preview HC-SR501 PIR Motion Sensor Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. Wiring only ₹126 · 7g" [ref=e228] [cursor=pointer]:
          - generic [ref=e229]: 3D preview
          - generic [ref=e231]: HC-SR501 PIR Motion Sensor
          - generic [ref=e236]: Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V.
          - generic [ref=e237]:
            - generic [ref=e238]: Wiring only
            - generic [ref=e239]: ₹126 · 7g
        - button "3D preview WS2812B RGB LED Stick (8 LEDs) Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. Wiring only ₹168 · 3g" [ref=e240] [cursor=pointer]:
          - generic [ref=e241]: 3D preview
          - generic [ref=e243]: WS2812B RGB LED Stick (8 LEDs)
          - generic [ref=e248]: Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V.
          - generic [ref=e249]:
            - generic [ref=e250]: Wiring only
            - generic [ref=e251]: ₹168 · 3g
        - button "3D preview TM1637 4-Digit 7-Segment Display 0.36\" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. Wiring only ₹126 · 6g" [ref=e252] [cursor=pointer]:
          - generic [ref=e253]: 3D preview
          - generic [ref=e255]: TM1637 4-Digit 7-Segment Display
          - generic [ref=e260]: 0.36" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V.
          - generic [ref=e261]:
            - generic [ref=e262]: Wiring only
            - generic [ref=e263]: ₹126 · 6g
        - button "3D preview MAX7219 8x8 LED Matrix Module 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. Wiring only ₹210 · 15g" [ref=e264] [cursor=pointer]:
          - generic [ref=e265]: 3D preview
          - generic [ref=e267]: MAX7219 8x8 LED Matrix Module
          - generic [ref=e272]: 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V.
          - generic [ref=e273]:
            - generic [ref=e274]: Wiring only
            - generic [ref=e275]: ₹210 · 15g
        - button "3D preview Analog Joystick (KY-023) Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. Wiring only ₹126 · 12g" [ref=e276] [cursor=pointer]:
          - generic [ref=e277]: 3D preview
          - generic [ref=e279]: Analog Joystick (KY-023)
          - generic [ref=e284]: Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet.
          - generic [ref=e285]:
            - generic [ref=e286]: Wiring only
            - generic [ref=e287]: ₹126 · 12g
        - 'button "3D preview 10 kOhm Potentiometer (9 mm) Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. Wiring only ₹34 · 2g" [ref=e288] [cursor=pointer]':
          - generic [ref=e289]: 3D preview
          - generic [ref=e291]: 10 kOhm Potentiometer (9 mm)
          - generic [ref=e296]: "Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet."
          - generic [ref=e297]:
            - generic [ref=e298]: Wiring only
            - generic [ref=e299]: ₹34 · 2g
        - 'button "3D preview Rocker Power Switch (KCD1) Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. Wiring only ₹42 · 6g" [ref=e300] [cursor=pointer]':
          - generic [ref=e301]: 3D preview
          - generic [ref=e303]: Rocker Power Switch (KCD1)
          - generic [ref=e308]: "Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined."
          - generic [ref=e309]:
            - generic [ref=e310]: Wiring only
            - generic [ref=e311]: ₹42 · 6g
        - button "3D preview L298N Dual H-Bridge Motor Driver Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. Wiring only ₹252 · 30g" [ref=e312] [cursor=pointer]:
          - generic [ref=e313]: 3D preview
          - generic [ref=e315]: L298N Dual H-Bridge Motor Driver
          - generic [ref=e320]: Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction.
          - generic [ref=e321]:
            - generic [ref=e322]: Wiring only
            - generic [ref=e323]: ₹252 · 30g
        - button "3D preview TB6612FNG Dual Motor Driver Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. Motor output behavior ₹210 · 2g" [ref=e324] [cursor=pointer]:
          - generic [ref=e325]: 3D preview
          - generic [ref=e327]: TB6612FNG Dual Motor Driver
          - generic [ref=e332]: Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run.
          - generic [ref=e333]:
            - generic "The TT motor model follows direction, PWM and standby. Braking current, thermal protection and load are outside this model." [ref=e334]: Motor output behavior
            - generic [ref=e335]: ₹210 · 2g
        - button "3D preview A4988 Stepper Driver Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. Wiring only ₹126 · 2g" [ref=e336] [cursor=pointer]:
          - generic [ref=e337]: 3D preview
          - generic [ref=e339]: A4988 Stepper Driver
          - generic [ref=e344]: Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first.
          - generic [ref=e345]:
            - generic [ref=e346]: Wiring only
            - generic [ref=e347]: ₹126 · 2g
        - button "3D preview MT3608 Boost Converter (set to 5.0 V) Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. Wiring only ₹76 · 3g" [ref=e348] [cursor=pointer]:
          - generic [ref=e349]: 3D preview
          - generic [ref=e351]: MT3608 Boost Converter (set to 5.0 V)
          - generic [ref=e356]: Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V.
          - generic [ref=e357]:
            - generic [ref=e358]: Wiring only
            - generic [ref=e359]: ₹76 · 3g
        - button "3D preview TP4056 Li-ion Charger with Protection (USB-C) Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. Wiring only ₹50 · 2g" [ref=e360] [cursor=pointer]:
          - generic [ref=e361]: 3D preview
          - generic [ref=e363]: TP4056 Li-ion Charger with Protection (USB-C)
          - generic [ref=e368]: Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-.
          - generic [ref=e369]:
            - generic [ref=e370]: Wiring only
            - generic [ref=e371]: ₹50 · 2g
        - 'button "3D preview AMS1117-3.3 Regulator Module Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. Wiring only ₹42 · 2g" [ref=e372] [cursor=pointer]':
          - generic [ref=e373]: 3D preview
          - generic [ref=e375]: AMS1117-3.3 Regulator Module
          - generic [ref=e380]: "Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat."
          - generic [ref=e381]:
            - generic [ref=e382]: Wiring only
            - generic [ref=e383]: ₹42 · 2g
        - 'button "3D preview 4 x AA Battery Holder (NiMH, 4.8 V) Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. Wiring only ₹504 · 120g" [ref=e384] [cursor=pointer]':
          - generic [ref=e385]: 3D preview
          - generic [ref=e387]: 4 x AA Battery Holder (NiMH, 4.8 V)
          - generic [ref=e392]: "Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator."
          - generic [ref=e393]:
            - generic [ref=e394]: Wiring only
            - generic [ref=e395]: ₹504 · 120g
        - 'button "3D preview Arduino Nano V3 (ATmega328P, USB-C clone) 5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹336 · 7g" [ref=e396] [cursor=pointer]':
          - generic [ref=e397]: 3D preview
          - generic [ref=e399]: Arduino Nano V3 (ATmega328P, USB-C clone)
          - generic [ref=e404]: "5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e405]:
            - generic [ref=e406]: Wiring only
            - generic [ref=e407]: ₹336 · 7g
        - 'button "3D preview Arduino Uno R3 (ATmega328P) 5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,318 · 25g" [ref=e408] [cursor=pointer]':
          - generic [ref=e409]: 3D preview
          - generic [ref=e411]: Arduino Uno R3 (ATmega328P)
          - generic [ref=e416]: "5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e417]:
            - generic [ref=e418]: Wiring only
            - generic [ref=e419]: ₹2,318 · 25g
        - 'button "3D preview Arduino Leonardo (ATmega32U4) 5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,092 · 20g" [ref=e420] [cursor=pointer]':
          - generic [ref=e421]: 3D preview
          - generic [ref=e423]: Arduino Leonardo (ATmega32U4)
          - generic [ref=e428]: "5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e429]:
            - generic [ref=e430]: Wiring only
            - generic [ref=e431]: ₹2,092 · 20g
        - 'button "3D preview Arduino Mega 2560 R3 (ATmega2560) 5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹4,066 · 37g" [ref=e432] [cursor=pointer]':
          - generic [ref=e433]: 3D preview
          - generic [ref=e435]: Arduino Mega 2560 R3 (ATmega2560)
          - generic [ref=e440]: "5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e441]:
            - generic [ref=e442]: Wiring only
            - generic [ref=e443]: ₹4,066 · 37g
        - button "3D preview Raspberry Pi Pico (RP2040) Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. Wiring only ₹336 · 3g" [ref=e444] [cursor=pointer]:
          - generic [ref=e445]: 3D preview
          - generic [ref=e447]: Raspberry Pi Pico (RP2040)
          - generic [ref=e452]: Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator.
          - generic [ref=e453]:
            - generic [ref=e454]: Wiring only
            - generic [ref=e455]: ₹336 · 3g
        - 'button "3D preview HC-05 Bluetooth Serial Module Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. Wiring only ₹336 · 4g" [ref=e456] [cursor=pointer]':
          - generic [ref=e457]: 3D preview
          - generic [ref=e459]: HC-05 Bluetooth Serial Module
          - generic [ref=e464]: "Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode."
          - generic [ref=e465]:
            - generic [ref=e466]: Wiring only
            - generic [ref=e467]: ₹336 · 4g
        - button "3D preview nRF24L01+ 2.4 GHz Transceiver 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND. Wiring only ₹126 · 2g" [ref=e468] [cursor=pointer]:
          - generic [ref=e469]: 3D preview
          - generic [ref=e471]: nRF24L01+ 2.4 GHz Transceiver
          - generic [ref=e476]: 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND.
          - generic [ref=e477]:
            - generic [ref=e478]: Wiring only
            - generic [ref=e479]: ₹126 · 2g
    - generic [ref=e480]:
      - toolbar "CAD Workbench Tools" [ref=e481]:
        - button "Box" [ref=e482] [cursor=pointer]
        - button "Cylinder" [ref=e488] [cursor=pointer]
        - button "Standoff" [ref=e493] [cursor=pointer]
        - button "CF Plate" [ref=e497] [cursor=pointer]
        - button "Select" [ref=e504] [cursor=pointer]
        - button "Wire" [ref=e508] [cursor=pointer]
        - button "Move" [ref=e516] [cursor=pointer]
        - button "Lift" [ref=e525] [cursor=pointer]
        - button "Turn" [ref=e532] [cursor=pointer]
        - button "+15°" [disabled] [ref=e538]
        - button "Copy" [disabled] [ref=e543]
        - button "Delete" [disabled] [ref=e548]
        - button "Measure" [ref=e557] [cursor=pointer]
        - button "CoM" [ref=e565] [cursor=pointer]
      - generic [ref=e573]:
        - generic [ref=e576]:
          - button "Browser 20 items" [ref=e578] [cursor=pointer]:
            - strong [ref=e585]: Browser
            - generic [ref=e586]: 20 items
          - generic [ref=e589]:
            - generic [ref=e590]:
              - generic [ref=e591]: HC-SR04 TARGET
              - generic [ref=e592]: 85 cm
            - slider "Ultrasonic target distance in centimeters" [ref=e593]: "85"
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e595] [cursor=pointer]:
          - img [ref=e596]: XYZ
        - generic [ref=e603]:
          - button "Iso" [ref=e604] [cursor=pointer]
          - button "Top" [ref=e605] [cursor=pointer]
          - button "Front" [ref=e606] [cursor=pointer]
          - button "Right" [ref=e607] [cursor=pointer]
          - button "Fit" [ref=e608] [cursor=pointer]
          - button "Mat" [ref=e609] [cursor=pointer]
          - button "Zoom out" [ref=e610] [cursor=pointer]
          - button "Zoom in" [ref=e613] [cursor=pointer]
    - region "Project tools" [ref=e617]:
      - separator "Resize the side panel" [ref=e618]
      - group "Project panels" [ref=e619]:
        - button "Inspect" [pressed] [ref=e620] [cursor=pointer]
        - button "Design" [ref=e623] [cursor=pointer]
        - button "Code" [ref=e630] [cursor=pointer]
        - button "Serial" [ref=e635] [cursor=pointer]
        - button "Scope" [ref=e639] [cursor=pointer]
        - button "Map" [ref=e642] [cursor=pointer]
        - button "Twin" [ref=e647] [cursor=pointer]
        - button "Nets" [ref=e658] [cursor=pointer]
      - generic [ref=e659]:
        - group [ref=e660]:
          - generic "Wire by pin" [ref=e661]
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
        - generic [ref=e662]: Select a part or a wire on the 3D bench to inspect cable cut-length, color, mm coordinates, or pins.
        - generic [ref=e663]:
          - button "Circuit checks All clear" [ref=e664] [cursor=pointer]:
            - generic [ref=e665]: Circuit checks
            - generic [ref=e668]: All clear
          - generic [ref=e669]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e675]:
    - generic [ref=e676]:
      - generic [ref=e677]:
        - text: Units
        - strong [ref=e678]: mm
      - generic [ref=e679]:
        - text: Snap
        - strong [ref=e680]: "1"
      - generic [ref=e681]:
        - text: Turn
        - strong [ref=e682]: 15°
      - generic [ref=e683]: X 0.0 · Y 0.0
      - generic [ref=e684]:
        - text: Parts
        - strong [ref=e685]: "20"
      - generic [ref=e686]: Nothing selected
    - generic [ref=e687]:
      - generic [ref=e688]:
        - text: Mass
        - strong [ref=e689]: 373 g
      - generic [ref=e690]:
        - text: Est.
        - strong [ref=e691]: ₹5,729
      - generic [ref=e692]: No problems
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
> 31  |   expect(issues).toEqual([]);
      |                  ^ Error: expect(received).toEqual(expected) // deep equality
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
  90  |       if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`${width}x${height}-${theme}.png`) });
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