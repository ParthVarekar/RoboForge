# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> @visual landing and bench accessibility
- Location: e2e\studio.spec.ts:99:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 60

- Array []
+ Array [
+   Object {
+     "id": "color-contrast",
+     "impact": "serious",
+     "route": "/",
+     "targets": Array [
+       Array [
+         "label:nth-child(1) > .lp-range-head > strong",
+       ],
+       Array [
+         "label:nth-child(2) > .lp-range-head > strong",
+       ],
+     ],
+   },
+   Object {
+     "id": "aria-required-attr",
+     "impact": "critical",
+     "route": "/#app",
+     "targets": Array [
+       Array [
+         ".panel-resizer",
+       ],
+     ],
+   },
+   Object {
+     "id": "color-contrast",
+     "impact": "serious",
+     "route": "/#app",
+     "targets": Array [
+       Array [
+         ".brand-badge",
+       ],
+       Array [
+         ".btn-run",
+       ],
+       Array [
+         ".tab-btn[type=\"button\"]:nth-child(3) > .pill-ok.pill",
+       ],
+       Array [
+         ".budget-card:nth-child(3) > button[type=\"button\"] > .pill-ok.pill",
+       ],
+       Array [
+         ".budget-card:nth-child(3) > div > div > span",
+       ],
+       Array [
+         ".status-group:nth-child(2) > span:nth-child(3)",
+       ],
+     ],
+   },
+   Object {
+     "id": "label",
+     "impact": "critical",
+     "route": "/#app",
+     "targets": Array [
+       Array [
+         "input[type=\"range\"]",
+       ],
+     ],
+   },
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
        - button "SG90 Micro Servo (9 g) SG90 Micro Servo (9 g) 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. Servo angle behavior ₹168 · 9g" [ref=e92] [cursor=pointer]:
          - img "SG90 Micro Servo (9 g)" [ref=e93]
          - generic [ref=e94]: SG90 Micro Servo (9 g)
          - generic [ref=e99]: 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3.
          - generic [ref=e100]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e101]: Servo angle behavior
            - generic [ref=e102]: ₹168 · 9g
        - 'button "MG996R Metal-Gear Servo MG996R Metal-Gear Servo Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. Servo angle behavior ₹462 · 55g" [ref=e103] [cursor=pointer]':
          - img "MG996R Metal-Gear Servo" [ref=e104]
          - generic [ref=e105]: MG996R Metal-Gear Servo
          - generic [ref=e110]: "Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND."
          - generic [ref=e111]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e112]: Servo angle behavior
            - generic [ref=e113]: ₹462 · 55g
        - button "28BYJ-48 Stepper + ULN2003 Driver 28BYJ-48 Stepper + ULN2003 Driver 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. Wiring only ₹252 · 45g" [ref=e114] [cursor=pointer]:
          - img "28BYJ-48 Stepper + ULN2003 Driver" [ref=e115]
          - generic [ref=e116]: 28BYJ-48 Stepper + ULN2003 Driver
          - generic [ref=e121]: 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V.
          - generic [ref=e122]:
            - generic [ref=e123]: Wiring only
            - generic [ref=e124]: ₹252 · 45g
        - button "N20 Micro Gearmotor (6 V) N20 Micro Gearmotor (6 V) Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. Wiring only ₹294 · 10g" [ref=e125] [cursor=pointer]:
          - img "N20 Micro Gearmotor (6 V)" [ref=e126]
          - generic [ref=e127]: N20 Micro Gearmotor (6 V)
          - generic [ref=e132]: Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running.
          - generic [ref=e133]:
            - generic [ref=e134]: Wiring only
            - generic [ref=e135]: ₹294 · 10g
        - button "Active Buzzer Module (KY-012) Active Buzzer Module (KY-012) Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. Buzzer output behavior ₹67 · 2g" [ref=e136] [cursor=pointer]:
          - img "Active Buzzer Module (KY-012)" [ref=e137]
          - generic [ref=e138]: Active Buzzer Module (KY-012)
          - generic [ref=e143]: Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V.
          - generic [ref=e144]:
            - generic "GPIO and tone commands drive synthetic audio." [ref=e145]: Buzzer output behavior
            - generic [ref=e146]: ₹67 · 2g
        - button "1-Channel 5 V Relay Module 1-Channel 5 V Relay Module SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. Relay output behavior ₹134 · 15g" [ref=e147] [cursor=pointer]:
          - img "1-Channel 5 V Relay Module" [ref=e148]
          - generic [ref=e149]: 1-Channel 5 V Relay Module
          - generic [ref=e154]: SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay.
          - generic [ref=e155]:
            - generic "Coil input switches the supported contact model." [ref=e156]: Relay output behavior
            - generic [ref=e157]: ₹134 · 15g
        - button "DHT22 / AM2302 Temperature & Humidity DHT22 / AM2302 Temperature & Humidity Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. Temperature and humidity behavior ₹294 · 3g" [ref=e158] [cursor=pointer]:
          - img "DHT22 / AM2302 Temperature & Humidity" [ref=e159]
          - generic [ref=e160]: DHT22 / AM2302 Temperature & Humidity
          - generic [ref=e165]: Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s.
          - generic [ref=e166]:
            - generic "Bench inputs feed the DHT library subset." [ref=e167]: Temperature and humidity behavior
            - generic [ref=e168]: ₹294 · 3g
        - button "NEO-6M GPS Module (GY-NEO6MV2) NEO-6M GPS Module (GY-NEO6MV2) u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. Wiring only ₹588 · 18g" [ref=e169] [cursor=pointer]:
          - img "NEO-6M GPS Module (GY-NEO6MV2)" [ref=e170]
          - generic [ref=e171]: NEO-6M GPS Module (GY-NEO6MV2)
          - generic [ref=e176]: u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix.
          - generic [ref=e177]:
            - generic [ref=e178]: Wiring only
            - generic [ref=e179]: ₹588 · 18g
        - 'button "TCRT5000 IR Line / Obstacle Sensor TCRT5000 IR Line / Obstacle Sensor Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. Wiring only ₹59 · 3g" [ref=e180] [cursor=pointer]':
          - img "TCRT5000 IR Line / Obstacle Sensor" [ref=e181]
          - generic [ref=e182]: TCRT5000 IR Line / Obstacle Sensor
          - generic [ref=e187]: "Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor."
          - generic [ref=e188]:
            - generic [ref=e189]: Wiring only
            - generic [ref=e190]: ₹59 · 3g
        - 'button "BME280 Temp / Humidity / Pressure (3.3 V) BME280 Temp / Humidity / Pressure (3.3 V) Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. Wiring only ₹336 · 1g" [ref=e191] [cursor=pointer]':
          - img "BME280 Temp / Humidity / Pressure (3.3 V)" [ref=e192]
          - generic [ref=e193]: BME280 Temp / Humidity / Pressure (3.3 V)
          - generic [ref=e198]: "Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only."
          - generic [ref=e199]:
            - generic [ref=e200]: Wiring only
            - generic [ref=e201]: ₹336 · 1g
        - button "VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. Wiring only ₹319 · 1g" [ref=e202] [cursor=pointer]:
          - img "VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)" [ref=e203]
          - generic [ref=e204]: VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)
          - generic [ref=e209]: Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus.
          - generic [ref=e210]:
            - generic [ref=e211]: Wiring only
            - generic [ref=e212]: ₹319 · 1g
        - button "HC-SR501 PIR Motion Sensor HC-SR501 PIR Motion Sensor Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. Wiring only ₹126 · 7g" [ref=e213] [cursor=pointer]:
          - img "HC-SR501 PIR Motion Sensor" [ref=e214]
          - generic [ref=e215]: HC-SR501 PIR Motion Sensor
          - generic [ref=e220]: Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V.
          - generic [ref=e221]:
            - generic [ref=e222]: Wiring only
            - generic [ref=e223]: ₹126 · 7g
        - button "WS2812B RGB LED Stick (8 LEDs) WS2812B RGB LED Stick (8 LEDs) Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. Wiring only ₹168 · 3g" [ref=e224] [cursor=pointer]:
          - img "WS2812B RGB LED Stick (8 LEDs)" [ref=e225]
          - generic [ref=e226]: WS2812B RGB LED Stick (8 LEDs)
          - generic [ref=e231]: Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V.
          - generic [ref=e232]:
            - generic [ref=e233]: Wiring only
            - generic [ref=e234]: ₹168 · 3g
        - button "TM1637 4-Digit 7-Segment Display TM1637 4-Digit 7-Segment Display 0.36\" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. Wiring only ₹126 · 6g" [ref=e235] [cursor=pointer]:
          - img "TM1637 4-Digit 7-Segment Display" [ref=e236]
          - generic [ref=e237]: TM1637 4-Digit 7-Segment Display
          - generic [ref=e242]: 0.36" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V.
          - generic [ref=e243]:
            - generic [ref=e244]: Wiring only
            - generic [ref=e245]: ₹126 · 6g
        - button "MAX7219 8x8 LED Matrix Module MAX7219 8x8 LED Matrix Module 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. Wiring only ₹210 · 15g" [ref=e246] [cursor=pointer]:
          - img "MAX7219 8x8 LED Matrix Module" [ref=e247]
          - generic [ref=e248]: MAX7219 8x8 LED Matrix Module
          - generic [ref=e253]: 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V.
          - generic [ref=e254]:
            - generic [ref=e255]: Wiring only
            - generic [ref=e256]: ₹210 · 15g
        - button "Analog Joystick (KY-023) Analog Joystick (KY-023) Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. Wiring only ₹126 · 12g" [ref=e257] [cursor=pointer]:
          - img "Analog Joystick (KY-023)" [ref=e258]
          - generic [ref=e259]: Analog Joystick (KY-023)
          - generic [ref=e264]: Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet.
          - generic [ref=e265]:
            - generic [ref=e266]: Wiring only
            - generic [ref=e267]: ₹126 · 12g
        - 'button "10 kOhm Potentiometer (9 mm) 10 kOhm Potentiometer (9 mm) Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. Wiring only ₹34 · 2g" [ref=e268] [cursor=pointer]':
          - img "10 kOhm Potentiometer (9 mm)" [ref=e269]
          - generic [ref=e270]: 10 kOhm Potentiometer (9 mm)
          - generic [ref=e275]: "Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet."
          - generic [ref=e276]:
            - generic [ref=e277]: Wiring only
            - generic [ref=e278]: ₹34 · 2g
        - 'button "Rocker Power Switch (KCD1) Rocker Power Switch (KCD1) Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. Wiring only ₹42 · 6g" [ref=e279] [cursor=pointer]':
          - img "Rocker Power Switch (KCD1)" [ref=e280]
          - generic [ref=e281]: Rocker Power Switch (KCD1)
          - generic [ref=e286]: "Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined."
          - generic [ref=e287]:
            - generic [ref=e288]: Wiring only
            - generic [ref=e289]: ₹42 · 6g
        - button "L298N Dual H-Bridge Motor Driver L298N Dual H-Bridge Motor Driver Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. Wiring only ₹252 · 30g" [ref=e290] [cursor=pointer]:
          - img "L298N Dual H-Bridge Motor Driver" [ref=e291]
          - generic [ref=e292]: L298N Dual H-Bridge Motor Driver
          - generic [ref=e297]: Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction.
          - generic [ref=e298]:
            - generic [ref=e299]: Wiring only
            - generic [ref=e300]: ₹252 · 30g
        - button "TB6612FNG Dual Motor Driver TB6612FNG Dual Motor Driver Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. Wiring only ₹210 · 2g" [ref=e301] [cursor=pointer]:
          - img "TB6612FNG Dual Motor Driver" [ref=e302]
          - generic [ref=e303]: TB6612FNG Dual Motor Driver
          - generic [ref=e308]: Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run.
          - generic [ref=e309]:
            - generic [ref=e310]: Wiring only
            - generic [ref=e311]: ₹210 · 2g
        - button "A4988 Stepper Driver A4988 Stepper Driver Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. Wiring only ₹126 · 2g" [ref=e312] [cursor=pointer]:
          - img "A4988 Stepper Driver" [ref=e313]
          - generic [ref=e314]: A4988 Stepper Driver
          - generic [ref=e319]: Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first.
          - generic [ref=e320]:
            - generic [ref=e321]: Wiring only
            - generic [ref=e322]: ₹126 · 2g
        - button "MT3608 Boost Converter (set to 5.0 V) MT3608 Boost Converter (set to 5.0 V) Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. Wiring only ₹76 · 3g" [ref=e323] [cursor=pointer]:
          - img "MT3608 Boost Converter (set to 5.0 V)" [ref=e324]
          - generic [ref=e325]: MT3608 Boost Converter (set to 5.0 V)
          - generic [ref=e330]: Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V.
          - generic [ref=e331]:
            - generic [ref=e332]: Wiring only
            - generic [ref=e333]: ₹76 · 3g
        - button "TP4056 Li-ion Charger with Protection (USB-C) TP4056 Li-ion Charger with Protection (USB-C) Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. Wiring only ₹50 · 2g" [ref=e334] [cursor=pointer]:
          - img "TP4056 Li-ion Charger with Protection (USB-C)" [ref=e335]
          - generic [ref=e336]: TP4056 Li-ion Charger with Protection (USB-C)
          - generic [ref=e341]: Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-.
          - generic [ref=e342]:
            - generic [ref=e343]: Wiring only
            - generic [ref=e344]: ₹50 · 2g
        - 'button "AMS1117-3.3 Regulator Module AMS1117-3.3 Regulator Module Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. Wiring only ₹42 · 2g" [ref=e345] [cursor=pointer]':
          - img "AMS1117-3.3 Regulator Module" [ref=e346]
          - generic [ref=e347]: AMS1117-3.3 Regulator Module
          - generic [ref=e352]: "Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat."
          - generic [ref=e353]:
            - generic [ref=e354]: Wiring only
            - generic [ref=e355]: ₹42 · 2g
        - 'button "4 x AA Battery Holder (NiMH, 4.8 V) 4 x AA Battery Holder (NiMH, 4.8 V) Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. Wiring only ₹504 · 120g" [ref=e356] [cursor=pointer]':
          - img "4 x AA Battery Holder (NiMH, 4.8 V)" [ref=e357]
          - generic [ref=e358]: 4 x AA Battery Holder (NiMH, 4.8 V)
          - generic [ref=e363]: "Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator."
          - generic [ref=e364]:
            - generic [ref=e365]: Wiring only
            - generic [ref=e366]: ₹504 · 120g
        - 'button "Arduino Nano V3 (ATmega328P, USB-C clone) Arduino Nano V3 (ATmega328P, USB-C clone) 5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹336 · 7g" [ref=e367] [cursor=pointer]':
          - img "Arduino Nano V3 (ATmega328P, USB-C clone)" [ref=e368]
          - generic [ref=e369]: Arduino Nano V3 (ATmega328P, USB-C clone)
          - generic [ref=e374]: "5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e375]:
            - generic [ref=e376]: Wiring only
            - generic [ref=e377]: ₹336 · 7g
        - 'button "Arduino Uno R3 (ATmega328P) Arduino Uno R3 (ATmega328P) 5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,318 · 25g" [ref=e378] [cursor=pointer]':
          - img "Arduino Uno R3 (ATmega328P)" [ref=e379]
          - generic [ref=e380]: Arduino Uno R3 (ATmega328P)
          - generic [ref=e385]: "5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e386]:
            - generic [ref=e387]: Wiring only
            - generic [ref=e388]: ₹2,318 · 25g
        - 'button "Arduino Leonardo (ATmega32U4) Arduino Leonardo (ATmega32U4) 5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,092 · 20g" [ref=e389] [cursor=pointer]':
          - img "Arduino Leonardo (ATmega32U4)" [ref=e390]
          - generic [ref=e391]: Arduino Leonardo (ATmega32U4)
          - generic [ref=e396]: "5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e397]:
            - generic [ref=e398]: Wiring only
            - generic [ref=e399]: ₹2,092 · 20g
        - 'button "Arduino Mega 2560 R3 (ATmega2560) Arduino Mega 2560 R3 (ATmega2560) 5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹4,066 · 37g" [ref=e400] [cursor=pointer]':
          - img "Arduino Mega 2560 R3 (ATmega2560)" [ref=e401]
          - generic [ref=e402]: Arduino Mega 2560 R3 (ATmega2560)
          - generic [ref=e407]: "5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e408]:
            - generic [ref=e409]: Wiring only
            - generic [ref=e410]: ₹4,066 · 37g
        - button "Raspberry Pi Pico (RP2040) Raspberry Pi Pico (RP2040) Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. Wiring only ₹336 · 3g" [ref=e411] [cursor=pointer]:
          - img "Raspberry Pi Pico (RP2040)" [ref=e412]
          - generic [ref=e413]: Raspberry Pi Pico (RP2040)
          - generic [ref=e418]: Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator.
          - generic [ref=e419]:
            - generic [ref=e420]: Wiring only
            - generic [ref=e421]: ₹336 · 3g
        - 'button "HC-05 Bluetooth Serial Module HC-05 Bluetooth Serial Module Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. Wiring only ₹336 · 4g" [ref=e422] [cursor=pointer]':
          - img "HC-05 Bluetooth Serial Module" [ref=e423]
          - generic [ref=e424]: HC-05 Bluetooth Serial Module
          - generic [ref=e429]: "Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode."
          - generic [ref=e430]:
            - generic [ref=e431]: Wiring only
            - generic [ref=e432]: ₹336 · 4g
        - button "nRF24L01+ 2.4 GHz Transceiver nRF24L01+ 2.4 GHz Transceiver 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND. Wiring only ₹126 · 2g" [ref=e433] [cursor=pointer]:
          - img "nRF24L01+ 2.4 GHz Transceiver" [ref=e434]
          - generic [ref=e435]: nRF24L01+ 2.4 GHz Transceiver
          - generic [ref=e440]: 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND.
          - generic [ref=e441]:
            - generic [ref=e442]: Wiring only
            - generic [ref=e443]: ₹126 · 2g
        - 'button "DS3231 Real-Time Clock (ZS-042) DS3231 Real-Time Clock (ZS-042) Temperature-compensated clock (about 2 ppm) with a CR2032 backup and a 32 kbit EEPROM, on I2C (0x68 and 0x57). 3.3-5 V. Note: 0x68 is also the MPU6050 address. Wiring only ₹210 · 8g" [ref=e444] [cursor=pointer]':
          - img "DS3231 Real-Time Clock (ZS-042)" [ref=e445]
          - generic [ref=e446]: DS3231 Real-Time Clock (ZS-042)
          - generic [ref=e451]: "Temperature-compensated clock (about 2 ppm) with a CR2032 backup and a 32 kbit EEPROM, on I2C (0x68 and 0x57). 3.3-5 V. Note: 0x68 is also the MPU6050 address."
          - generic [ref=e452]:
            - generic [ref=e453]: Wiring only
            - generic [ref=e454]: ₹210 · 8g
        - button "MicroSD Card Module (SPI) MicroSD Card Module (SPI) MicroSD socket with 3.3 V regulator and level shifter, on SPI. Needs 5 V on VCC (the regulator drops about 1 V). For logging sensor data. Wiring only ₹84 · 4g" [ref=e455] [cursor=pointer]:
          - img "MicroSD Card Module (SPI)" [ref=e456]
          - generic [ref=e457]: MicroSD Card Module (SPI)
          - generic [ref=e462]: MicroSD socket with 3.3 V regulator and level shifter, on SPI. Needs 5 V on VCC (the regulator drops about 1 V). For logging sensor data.
          - generic [ref=e463]:
            - generic [ref=e464]: Wiring only
            - generic [ref=e465]: ₹84 · 4g
        - 'button "1N4007 Rectifier Diode 1N4007 Rectifier Diode 1 A, 1000 V general-purpose diode (DO-41): reverse-polarity protection, flyback across relay or motor coils. The band marks the cathode. Wiring only ₹4 · 0.4g" [ref=e466] [cursor=pointer]':
          - img "1N4007 Rectifier Diode" [ref=e467]
          - generic [ref=e468]: 1N4007 Rectifier Diode
          - generic [ref=e473]: "1 A, 1000 V general-purpose diode (DO-41): reverse-polarity protection, flyback across relay or motor coils. The band marks the cathode."
          - generic [ref=e474]:
            - generic [ref=e475]: Wiring only
            - generic [ref=e476]: ₹4 · 0.4g
        - 'button "PN2222A NPN Transistor (TO-92) PN2222A NPN Transistor (TO-92) General-purpose NPN switch, up to 600 mA: drives a relay coil, buzzer or LED strip from a GPIO through a 1 k base resistor. Flat face toward you: E, B, C. Wiring only ₹4 · 0.2g" [ref=e477] [cursor=pointer]':
          - img "PN2222A NPN Transistor (TO-92)" [ref=e478]
          - generic [ref=e479]: PN2222A NPN Transistor (TO-92)
          - generic [ref=e484]: "General-purpose NPN switch, up to 600 mA: drives a relay coil, buzzer or LED strip from a GPIO through a 1 k base resistor. Flat face toward you: E, B, C."
          - generic [ref=e485]:
            - generic [ref=e486]: Wiring only
            - generic [ref=e487]: ₹4 · 0.2g
        - 'button "IRLZ44N Logic-Level MOSFET (TO-220) IRLZ44N Logic-Level MOSFET (TO-220) N-channel MOSFET that switches fully on at 5 V and works (less fully) at 3.3 V gate drive: motors, LED strips, solenoids. Gate, drain, source from the left; tab is drain. Wiring only ₹50 · 2g" [ref=e488] [cursor=pointer]':
          - img "IRLZ44N Logic-Level MOSFET (TO-220)" [ref=e489]
          - generic [ref=e490]: IRLZ44N Logic-Level MOSFET (TO-220)
          - generic [ref=e495]: "N-channel MOSFET that switches fully on at 5 V and works (less fully) at 3.3 V gate drive: motors, LED strips, solenoids. Gate, drain, source from the left; tab is drain."
          - generic [ref=e496]:
            - generic [ref=e497]: Wiring only
            - generic [ref=e498]: ₹50 · 2g
        - 'button "100 nF Ceramic Capacitor 100 nF Ceramic Capacitor Decoupling capacitor (\"104\"), 50 V: one across the supply pins of each module, as close as possible. Wiring only ₹2 · 0.1g" [ref=e499] [cursor=pointer]':
          - img "100 nF Ceramic Capacitor" [ref=e500]
          - generic [ref=e501]: 100 nF Ceramic Capacitor
          - generic [ref=e506]: "Decoupling capacitor (\"104\"), 50 V: one across the supply pins of each module, as close as possible."
          - generic [ref=e507]:
            - generic [ref=e508]: Wiring only
            - generic [ref=e509]: ₹2 · 0.1g
        - 'button "Solderless breadboard, 830 tie-points (BB830 layout) Solderless breadboard, 830 tie-points (BB830 layout) 63 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 50-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers. Wiring only ₹714 · 60g" [ref=e510] [cursor=pointer]':
          - img "Solderless breadboard, 830 tie-points (BB830 layout)" [ref=e511]
          - generic [ref=e512]: Solderless breadboard, 830 tie-points (BB830 layout)
          - generic [ref=e517]: "63 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 50-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers."
          - generic [ref=e518]:
            - generic [ref=e519]: Wiring only
            - generic [ref=e520]: ₹714 · 60g
        - 'button "Solderless breadboard, 400 tie-points (BB400 layout) Solderless breadboard, 400 tie-points (BB400 layout) 30 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 25-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers. Wiring only ₹420 · 30g" [ref=e521] [cursor=pointer]':
          - img "Solderless breadboard, 400 tie-points (BB400 layout)" [ref=e522]
          - generic [ref=e523]: Solderless breadboard, 400 tie-points (BB400 layout)
          - generic [ref=e528]: "30 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 25-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers."
          - generic [ref=e529]:
            - generic [ref=e530]: Wiring only
            - generic [ref=e531]: ₹420 · 30g
        - button "MB102 breadboard power supply (YwRobot MB V2) MB102 breadboard power supply (YwRobot MB V2) 6.5-12 V in on the DC jack; AMS1117 regulators give 5 V and 3.3 V, up to about 700 mA. Outputs on the 2 x 4 header (two 5V, two 3V3, four GND). Shown with both rail jumpers on 5V. The pins underneath plug into breadboard rails in real life; here they only hold it up, so wire the header to the rails. A wire to VIN stands for a barrel-plug lead. Wiring only ₹126 · 10g" [ref=e532] [cursor=pointer]:
          - img "MB102 breadboard power supply (YwRobot MB V2)" [ref=e533]
          - generic [ref=e534]: MB102 breadboard power supply (YwRobot MB V2)
          - generic [ref=e539]: 6.5-12 V in on the DC jack; AMS1117 regulators give 5 V and 3.3 V, up to about 700 mA. Outputs on the 2 x 4 header (two 5V, two 3V3, four GND). Shown with both rail jumpers on 5V. The pins underneath plug into breadboard rails in real life; here they only hold it up, so wire the header to the rails. A wire to VIN stands for a barrel-plug lead.
          - generic [ref=e540]:
            - generic [ref=e541]: Wiring only
            - generic [ref=e542]: ₹126 · 10g
        - 'button "ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1) ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1) Espressif board: dual-core 240 MHz ESP32-S3, Wi-Fi and Bluetooth LE, 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO0, 3, 45 and 46; the RGB LED is on GPIO38. Wiring only: sketches run on the ESP32 DevKit V1 for now. Wiring only ₹1,260 · 10g" [ref=e543] [cursor=pointer]':
          - img "ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1)" [ref=e544]
          - generic [ref=e545]: ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1)
          - generic [ref=e550]: "Espressif board: dual-core 240 MHz ESP32-S3, Wi-Fi and Bluetooth LE, 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO0, 3, 45 and 46; the RGB LED is on GPIO38. Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e551]:
            - generic [ref=e552]: Wiring only
            - generic [ref=e553]: ₹1,260 · 10g
        - 'button "ESP32-C3 SuperMini (V1601) ESP32-C3 SuperMini (V1601) Tiny ESP32-C3 board: RISC-V 160 MHz, Wi-Fi and Bluetooth LE, USB-C straight to the chip, 3.3 V I/O (not 5 V tolerant). Use USB or the 5V pin, not both. Strapping pins GPIO2, 8 and 9 (BOOT button on 9, blue LED on 8). Wiring only: sketches run on the ESP32 DevKit V1 for now. Wiring only ₹252 · 2g" [ref=e554] [cursor=pointer]':
          - img "ESP32-C3 SuperMini (V1601)" [ref=e555]
          - generic [ref=e556]: ESP32-C3 SuperMini (V1601)
          - generic [ref=e561]: "Tiny ESP32-C3 board: RISC-V 160 MHz, Wi-Fi and Bluetooth LE, USB-C straight to the chip, 3.3 V I/O (not 5 V tolerant). Use USB or the 5V pin, not both. Strapping pins GPIO2, 8 and 9 (BOOT button on 9, blue LED on 8). Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e562]:
            - generic [ref=e563]: Wiring only
            - generic [ref=e564]: ₹252 · 2g
        - 'button "NodeMCU DevKit 1.0 \"V2\" (Amica, ESP-12E) NodeMCU DevKit 1.0 \"V2\" (Amica, ESP-12E) ESP8266 (80 MHz, Wi-Fi) on an ESP-12E module, CP2102 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant). The narrow board: it fits a breadboard with a free row each side. VIN 4.5-10 V. D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now. Wiring only ₹336 · 9g" [ref=e565] [cursor=pointer]':
          - img "NodeMCU DevKit 1.0 \"V2\" (Amica, ESP-12E)" [ref=e566]
          - generic [ref=e567]: NodeMCU DevKit 1.0 "V2" (Amica, ESP-12E)
          - generic [ref=e572]: "ESP8266 (80 MHz, Wi-Fi) on an ESP-12E module, CP2102 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant). The narrow board: it fits a breadboard with a free row each side. VIN 4.5-10 V. D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e573]:
            - generic [ref=e574]: Wiring only
            - generic [ref=e575]: ₹336 · 9g
        - 'button "Wemos / LOLIN D1 mini v3 (ESP-12F) Wemos / LOLIN D1 mini v3 (ESP-12F) ESP8266 (Wi-Fi) on an ESP-12F module, CH340 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant); A0 reads 0-3.2 V. 5V is the USB rail (in or out). D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now. Wiring only ₹252 · 3g" [ref=e576] [cursor=pointer]':
          - img "Wemos / LOLIN D1 mini v3 (ESP-12F)" [ref=e577]
          - generic [ref=e578]: Wemos / LOLIN D1 mini v3 (ESP-12F)
          - generic [ref=e583]: "ESP8266 (Wi-Fi) on an ESP-12F module, CH340 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant); A0 reads 0-3.2 V. 5V is the USB rail (in or out). D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e584]:
            - generic [ref=e585]: Wiring only
            - generic [ref=e586]: ₹252 · 3g
        - 'button "Arduino Pro Mini 5 V / 16 MHz (ATmega328P) Arduino Pro Mini 5 V / 16 MHz (ATmega328P) ATmega328P, 5 V 16 MHz, no USB: program it through the 6-pin FTDI header with a USB-serial adapter. RAW 5-12 V (regulated to 5 V), or 5 V on VCC. A4/A5 (I2C) and A6/A7 are inner pads without a header. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹252 · 2g" [ref=e587] [cursor=pointer]':
          - img "Arduino Pro Mini 5 V / 16 MHz (ATmega328P)" [ref=e588]
          - generic [ref=e589]: Arduino Pro Mini 5 V / 16 MHz (ATmega328P)
          - generic [ref=e594]: "ATmega328P, 5 V 16 MHz, no USB: program it through the 6-pin FTDI header with a USB-serial adapter. RAW 5-12 V (regulated to 5 V), or 5 V on VCC. A4/A5 (I2C) and A6/A7 are inner pads without a header. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e595]:
            - generic [ref=e596]: Wiring only
            - generic [ref=e597]: ₹252 · 2g
        - 'button "SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4) SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4) ATmega32U4 with USB built in (micro-USB), so it can act as a USB keyboard or mouse. RAW up to 12 V (regulated to 5 V), or 5 V on VCC. SPI on D14-D16, I2C on D2/D3, Serial1 on TX/RX. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹1,676 · 2g" [ref=e598] [cursor=pointer]':
          - img "SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4)" [ref=e599]
          - generic [ref=e600]: SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4)
          - generic [ref=e605]: "ATmega32U4 with USB built in (micro-USB), so it can act as a USB keyboard or mouse. RAW up to 12 V (regulated to 5 V), or 5 V on VCC. SPI on D14-D16, I2C on D2/D3, Serial1 on TX/RX. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e606]:
            - generic [ref=e607]: Wiring only
            - generic [ref=e608]: ₹1,676 · 2g
        - 'button "Raspberry Pi Pico W (RP2040, CYW43439) Raspberry Pi Pico W (RP2040, CYW43439) The Pico with 2.4 GHz Wi-Fi 4 and Bluetooth 5.2 (Infineon CYW43439 under the shield can; the PCB antenna is at the end away from the USB, so keep metal clear of it). Same 40-pin layout as the Pico: 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. The LED is on the wireless chip (WL_GPIO0), not GP25. VSYS 1.8-5.5 V. Three SWD holes in the middle. Wiring only: sketches run on the ESP32 DevKit V1 for now. Wiring only ₹504 · 4g" [ref=e609] [cursor=pointer]':
          - img "Raspberry Pi Pico W (RP2040, CYW43439)" [ref=e610]
          - generic [ref=e611]: Raspberry Pi Pico W (RP2040, CYW43439)
          - generic [ref=e616]: "The Pico with 2.4 GHz Wi-Fi 4 and Bluetooth 5.2 (Infineon CYW43439 under the shield can; the PCB antenna is at the end away from the USB, so keep metal clear of it). Same 40-pin layout as the Pico: 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. The LED is on the wireless chip (WL_GPIO0), not GP25. VSYS 1.8-5.5 V. Three SWD holes in the middle. Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e617]:
            - generic [ref=e618]: Wiring only
            - generic [ref=e619]: ₹504 · 4g
        - 'button "ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX) ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX) ESP8266 Wi-Fi on a 24.7 x 14.4 mm board with a 2 x 4 header: a Wi-Fi add-on driven with AT commands over serial, or a tiny ESP8266 of its own. 3.3 V only for the supply and the signals, and it draws up to about 300 mA when sending (more than an Uno''s 3.3 V pin gives). EN and RST are pulled up on the S version; IO0 low at reset starts the flash loader. Blue LED on GPIO2. Pins drawn pointing up (they point down on the real module). Wiring only. Wiring only ₹168 · 2g" [ref=e620] [cursor=pointer]':
          - img "ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX)" [ref=e621]
          - generic [ref=e622]: ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX)
          - generic [ref=e627]: "ESP8266 Wi-Fi on a 24.7 x 14.4 mm board with a 2 x 4 header: a Wi-Fi add-on driven with AT commands over serial, or a tiny ESP8266 of its own. 3.3 V only for the supply and the signals, and it draws up to about 300 mA when sending (more than an Uno's 3.3 V pin gives). EN and RST are pulled up on the S version; IO0 low at reset starts the flash loader. Blue LED on GPIO2. Pins drawn pointing up (they point down on the real module). Wiring only."
          - generic [ref=e628]:
            - generic [ref=e629]: Wiring only
            - generic [ref=e630]: ₹168 · 2g
        - 'button "ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1) ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1) Espressif board: RISC-V 160 MHz ESP32-C6 with Wi-Fi 6, Bluetooth LE and 802.15.4 (Zigbee, Thread), 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO4, 5, 8, 9 and 15; the RGB LED is on GPIO8; GPIO12 and 13 are the chip''s own USB. The module''s antenna end hangs past the board edge. Wiring only: sketches run on the ESP32 DevKit V1 for now. Wiring only ₹756 · 9g" [ref=e631] [cursor=pointer]':
          - img "ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1)" [ref=e632]
          - generic [ref=e633]: ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1)
          - generic [ref=e638]: "Espressif board: RISC-V 160 MHz ESP32-C6 with Wi-Fi 6, Bluetooth LE and 802.15.4 (Zigbee, Thread), 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO4, 5, 8, 9 and 15; the RGB LED is on GPIO8; GPIO12 and 13 are the chip's own USB. The module's antenna end hangs past the board edge. Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e639]:
            - generic [ref=e640]: Wiring only
            - generic [ref=e641]: ₹756 · 9g
        - 'button "WS2812B LED strip, 10 LEDs (60 per metre, 10 mm) WS2812B LED strip, 10 LEDs (60 per metre, 10 mm) A 10-LED piece (167 mm) cut from a 5 V addressable RGB strip: one data line in at DIN, out at DOUT to the next piece. Up to about 60 mA per LED at full white (600 mA for this piece): feed 5 V and GND at the input pads, from a supply, not from a board pin, with a common GND. Solder wires to the end pads. The LED count is fixed for now. Wiring only. Wiring only ₹126 · 4g" [ref=e642] [cursor=pointer]':
          - img "WS2812B LED strip, 10 LEDs (60 per metre, 10 mm)" [ref=e643]
          - generic [ref=e644]: WS2812B LED strip, 10 LEDs (60 per metre, 10 mm)
          - generic [ref=e649]: "A 10-LED piece (167 mm) cut from a 5 V addressable RGB strip: one data line in at DIN, out at DOUT to the next piece. Up to about 60 mA per LED at full white (600 mA for this piece): feed 5 V and GND at the input pads, from a supply, not from a board pin, with a common GND. Solder wires to the end pads. The LED count is fixed for now. Wiring only."
          - generic [ref=e650]:
            - generic [ref=e651]: Wiring only
            - generic [ref=e652]: ₹126 · 4g
        - 'button "Pan-tilt bracket with two SG90 servos Pan-tilt bracket with two SG90 servos Black nylon two-axis bracket with both SG90 micro servos fitted: about 180 degrees of pan and 150 of tilt, and a 38 x 36 mm top plate for a camera (an ESP32-CAM fits) or an ultrasonic sensor. Each servo keeps its own 3-pin plug (brown GND, red V+, orange signal): power both from 5 V, not from a board 3V3, with a common GND. Wiring only for now: the servos do not move in the simulator. Wiring only ₹504 · 37g" [ref=e653] [cursor=pointer]':
          - img "Pan-tilt bracket with two SG90 servos" [ref=e654]
          - generic [ref=e655]: Pan-tilt bracket with two SG90 servos
          - generic [ref=e660]: "Black nylon two-axis bracket with both SG90 micro servos fitted: about 180 degrees of pan and 150 of tilt, and a 38 x 36 mm top plate for a camera (an ESP32-CAM fits) or an ultrasonic sensor. Each servo keeps its own 3-pin plug (brown GND, red V+, orange signal): power both from 5 V, not from a board 3V3, with a common GND. Wiring only for now: the servos do not move in the simulator."
          - generic [ref=e661]:
            - generic [ref=e662]: Wiring only
            - generic [ref=e663]: ₹504 · 37g
        - 'button "Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3) Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3) 48 MHz Arm Cortex-M4 (RA4M1) at 5 V, with an ESP32-S3 module for Wi-Fi and Bluetooth, a 12 x 8 red LED matrix, USB-C and a Qwiic socket (3.3 V I2C, drawn only). Uno R3 headers and size: a jumper plugs into each socket with a male pin. Each pin gives only 8 mA. Power from USB-C (5 V only), 6-24 V on VIN or the DC jack, or 5 V on the 5V pin. A0 is also a 12-bit DAC. The OFF and VRTC holes have no header. Wiring only: the simulator runs ESP32 sketches, not RA4M1 code. Wiring only ₹2,310 · 26g" [ref=e664] [cursor=pointer]':
          - img "Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3)" [ref=e665]
          - generic [ref=e666]: Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3)
          - generic [ref=e671]: "48 MHz Arm Cortex-M4 (RA4M1) at 5 V, with an ESP32-S3 module for Wi-Fi and Bluetooth, a 12 x 8 red LED matrix, USB-C and a Qwiic socket (3.3 V I2C, drawn only). Uno R3 headers and size: a jumper plugs into each socket with a male pin. Each pin gives only 8 mA. Power from USB-C (5 V only), 6-24 V on VIN or the DC jack, or 5 V on the 5V pin. A0 is also a 12-bit DAC. The OFF and VRTC holes have no header. Wiring only: the simulator runs ESP32 sketches, not RA4M1 code."
          - generic [ref=e672]:
            - generic [ref=e673]: Wiring only
            - generic [ref=e674]: ₹2,310 · 26g
        - 'button "STM32F103C8T6 \"Blue Pill\" STM32F103C8T6 \"Blue Pill\" 72 MHz Arm Cortex-M3 at 3.3 V on a breadboard-friendly board, micro-USB, SWD header, BOOT0/BOOT1 jumpers (both on 0: run from flash). Many pins are 5 V tolerant as inputs (each label says): PA0-PA7, PB0, PB1, PB5 and PC13-PC15 are not. The 5V pins go straight to USB 5 V with no diode: do not feed both. The LED on PC13 lights LOW. Wiring only: the simulator runs ESP32 sketches, not STM32 code. Wiring only ₹336 · 6g" [ref=e675] [cursor=pointer]':
          - img "STM32F103C8T6 \"Blue Pill\"" [ref=e676]
          - generic [ref=e677]: STM32F103C8T6 "Blue Pill"
          - generic [ref=e682]: "72 MHz Arm Cortex-M3 at 3.3 V on a breadboard-friendly board, micro-USB, SWD header, BOOT0/BOOT1 jumpers (both on 0: run from flash). Many pins are 5 V tolerant as inputs (each label says): PA0-PA7, PB0, PB1, PB5 and PC13-PC15 are not. The 5V pins go straight to USB 5 V with no diode: do not feed both. The LED on PC13 lights LOW. Wiring only: the simulator runs ESP32 sketches, not STM32 code."
          - generic [ref=e683]:
            - generic [ref=e684]: Wiring only
            - generic [ref=e685]: ₹336 · 6g
        - 'button "WeAct \"Black Pill\" STM32F411CEU6 v3.1 WeAct \"Black Pill\" STM32F411CEU6 v3.1 100 MHz Arm Cortex-M4 with floating point at 3.3 V, USB-C, buttons BOOT0, NRST and KEY (on PA0, no pull-up: use INPUT_PULLUP), SWD header. Every header GPIO is 5 V tolerant as an input except PA0 and PB5, and only while the board has 3.3 V and the pin is not an analog input. The LED on PC13 lights LOW. Hold BOOT0 and tap NRST for the USB bootloader. Wiring only: the simulator runs ESP32 sketches, not STM32 code. Wiring only ₹504 · 5g" [ref=e686] [cursor=pointer]':
          - img "WeAct \"Black Pill\" STM32F411CEU6 v3.1" [ref=e687]
          - generic [ref=e688]: WeAct "Black Pill" STM32F411CEU6 v3.1
          - generic [ref=e693]: "100 MHz Arm Cortex-M4 with floating point at 3.3 V, USB-C, buttons BOOT0, NRST and KEY (on PA0, no pull-up: use INPUT_PULLUP), SWD header. Every header GPIO is 5 V tolerant as an input except PA0 and PB5, and only while the board has 3.3 V and the pin is not an analog input. The LED on PC13 lights LOW. Hold BOOT0 and tap NRST for the USB bootloader. Wiring only: the simulator runs ESP32 sketches, not STM32 code."
          - generic [ref=e694]:
            - generic [ref=e695]: Wiring only
            - generic [ref=e696]: ₹504 · 5g
        - 'button "Digispark ATtiny85 USB board Digispark ATtiny85 USB board ATtiny85 (8 KB flash, about 6 KB free) on a board whose end is the USB-A plug itself. Six I/O holes P0-P5 at 5 V: P3 and P4 are the USB lines, P1 has the LED on most boards, P5 is a weak pin (and the reset pin on many copies). VIN 7-35 V (12 V or less is better) through a 78M05, or 5 V on 5V. The holes have no header: solder a wire or pins in. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹168 · 3g" [ref=e697] [cursor=pointer]':
          - img "Digispark ATtiny85 USB board" [ref=e698]
          - generic [ref=e699]: Digispark ATtiny85 USB board
          - generic [ref=e704]: "ATtiny85 (8 KB flash, about 6 KB free) on a board whose end is the USB-A plug itself. Six I/O holes P0-P5 at 5 V: P3 and P4 are the USB lines, P1 has the LED on most boards, P5 is a weak pin (and the reset pin on many copies). VIN 7-35 V (12 V or less is better) through a 78M05, or 5 V on 5V. The holes have no header: solder a wire or pins in. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e705]:
            - generic [ref=e706]: Wiring only
            - generic [ref=e707]: ₹168 · 3g
        - 'button "PJRC Teensy 4.0 (NXP i.MX RT1062) PJRC Teensy 4.0 (NXP i.MX RT1062) 600 MHz Arm Cortex-M7 on a 35.6 x 17.8 mm board with micro-USB. 3.3 V I/O, not 5 V tolerant, about 4 mA per pin. VIN 3.6-5.5 V, joined to USB 5 V (do not feed both); 3.3V gives up to 250 mA. LED on pin 13. Only the 24 edge pins are wiring points: pins 24-33 and the rest are pads underneath. Wiring only: the simulator runs ESP32 sketches, not Teensy code. Wiring only ₹1,999 · 3g" [ref=e708] [cursor=pointer]':
          - img "PJRC Teensy 4.0 (NXP i.MX RT1062)" [ref=e709]
          - generic [ref=e710]: PJRC Teensy 4.0 (NXP i.MX RT1062)
          - generic [ref=e715]: "600 MHz Arm Cortex-M7 on a 35.6 x 17.8 mm board with micro-USB. 3.3 V I/O, not 5 V tolerant, about 4 mA per pin. VIN 3.6-5.5 V, joined to USB 5 V (do not feed both); 3.3V gives up to 250 mA. LED on pin 13. Only the 24 edge pins are wiring points: pins 24-33 and the rest are pads underneath. Wiring only: the simulator runs ESP32 sketches, not Teensy code."
          - generic [ref=e716]:
            - generic [ref=e717]: Wiring only
            - generic [ref=e718]: ₹1,999 · 3g
        - 'button "Raspberry Pi 4 Model B (40-pin header) Raspberry Pi 4 Model B (40-pin header) Linux single-board computer (BCM2711, four Cortex-A72 cores at 1.5 GHz) as a companion board: wire its 40-pin header to the robot. The GPIO is 3.3 V and not 5 V tolerant. Power it with 5 V, 3 A on USB-C or on the 5V header pins. Each label gives the header pin number and the BCM GPIO number. Wiring only: the simulator does not run Linux. Wiring only ₹4,620 · 46g" [ref=e719] [cursor=pointer]':
          - img "Raspberry Pi 4 Model B (40-pin header)" [ref=e720]
          - generic [ref=e721]: Raspberry Pi 4 Model B (40-pin header)
          - generic [ref=e726]: "Linux single-board computer (BCM2711, four Cortex-A72 cores at 1.5 GHz) as a companion board: wire its 40-pin header to the robot. The GPIO is 3.3 V and not 5 V tolerant. Power it with 5 V, 3 A on USB-C or on the 5V header pins. Each label gives the header pin number and the BCM GPIO number. Wiring only: the simulator does not run Linux."
          - generic [ref=e727]:
            - generic [ref=e728]: Wiring only
            - generic [ref=e729]: ₹4,620 · 46g
        - 'button "60 mm mecanum wheels, one left-hand and one right-hand 60 mm mecanum wheels, one left-hand and one right-hand Two 60 mm aluminium mecanum wheels, 31 mm wide, each with 8 rubber rollers at 45 degrees: the left-hand wheel on the west, the right-hand wheel on the east. A four-wheel rover takes two sets, the left-hand wheels on diagonally opposite corners; with each wheel driven on its own it can drive sideways and turn on the spot. Fits a motor through a hub (not included). No wiring. Mechanical ₹1,680 · 172g" [ref=e730] [cursor=pointer]':
          - img "60 mm mecanum wheels, one left-hand and one right-hand" [ref=e731]
          - generic [ref=e732]: 60 mm mecanum wheels, one left-hand and one right-hand
          - generic [ref=e737]: "Two 60 mm aluminium mecanum wheels, 31 mm wide, each with 8 rubber rollers at 45 degrees: the left-hand wheel on the west, the right-hand wheel on the east. A four-wheel rover takes two sets, the left-hand wheels on diagonally opposite corners; with each wheel driven on its own it can drive sideways and turn on the spot. Fits a motor through a hub (not included). No wiring."
          - generic [ref=e738]:
            - generic [ref=e739]: Mechanical
            - generic [ref=e740]: ₹1,680 · 172g
        - 'button "Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner 2D laser range scanner: 360 degrees at about 5.5 turns a second, 0.15-12 m, 8000 samples a second, sent over a 3.3 V UART at 115200 baud. The scan core takes 4.9-5.5 V (about 100 mA); the belt motor takes 5-9 V on 5V_MOTO and spins while CTRL_MOTO is high (or PWM sets its speed). Keep the head''s window clear. The real unit has two small 1.25 mm connectors; here they end in one 7-pin header plug. Wiring only: it does not scan in the simulator. Wiring only ₹8,316 · 170g" [ref=e741] [cursor=pointer]':
          - img "Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner" [ref=e742]
          - generic [ref=e743]: Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner
          - generic [ref=e748]: "2D laser range scanner: 360 degrees at about 5.5 turns a second, 0.15-12 m, 8000 samples a second, sent over a 3.3 V UART at 115200 baud. The scan core takes 4.9-5.5 V (about 100 mA); the belt motor takes 5-9 V on 5V_MOTO and spins while CTRL_MOTO is high (or PWM sets its speed). Keep the head's window clear. The real unit has two small 1.25 mm connectors; here they end in one 7-pin header plug. Wiring only: it does not scan in the simulator."
          - generic [ref=e749]:
            - generic [ref=e750]: Wiring only
            - generic [ref=e751]: ₹8,316 · 170g
        - button "1.3-inch SH1106 OLED (I2C) 1.3-inch SH1106 OLED (I2C) Blue four-pin module with a white 128 × 64 OLED. Wiring only. The screen stays dark. Wiring only ₹378 · 6g" [ref=e752] [cursor=pointer]:
          - img "1.3-inch SH1106 OLED (I2C)" [ref=e753]
          - generic [ref=e754]: 1.3-inch SH1106 OLED (I2C)
          - generic [ref=e759]: Blue four-pin module with a white 128 × 64 OLED. Wiring only. The screen stays dark.
          - generic [ref=e760]:
            - generic [ref=e761]: Wiring only
            - generic [ref=e762]: ₹378 · 6g
        - button "FC-51 IR Obstacle Sensor Module FC-51 IR Obstacle Sensor Module Short-range infrared obstacle detector with LM393 comparator and threshold trimmer (3.3-5 V supply, active-LOW OUT). Wiring only ₹126 · 4.5g" [ref=e763] [cursor=pointer]:
          - img "FC-51 IR Obstacle Sensor Module" [ref=e764]
          - generic [ref=e765]: FC-51 IR Obstacle Sensor Module
          - generic [ref=e770]: Short-range infrared obstacle detector with LM393 comparator and threshold trimmer (3.3-5 V supply, active-LOW OUT).
          - generic [ref=e771]:
            - generic [ref=e772]: Wiring only
            - generic [ref=e773]: ₹126 · 4.5g
        - 'button "VL53L1X Time-of-Flight Sensor (Pololu #3415) VL53L1X Time-of-Flight Sensor (Pololu #3415) Pololu #3415 4 m laser time-of-flight ranging breakout with 2.8 V LDO and I2C level shifters (I2C 0x29; XSHUT/GPIO1 are 3.3 V unshifted). Wiring only ₹1,172 · 0.5g" [ref=e774] [cursor=pointer]':
          - 'img "VL53L1X Time-of-Flight Sensor (Pololu #3415)" [ref=e775]'
          - generic [ref=e776]: "VL53L1X Time-of-Flight Sensor (Pololu #3415)"
          - generic [ref=e781]: "Pololu #3415 4 m laser time-of-flight ranging breakout with 2.8 V LDO and I2C level shifters (I2C 0x29; XSHUT/GPIO1 are 3.3 V unshifted)."
          - generic [ref=e782]:
            - generic [ref=e783]: Wiring only
            - generic [ref=e784]: ₹1,172 · 0.5g
        - 'button "BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472) BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472) Adafruit #2472 Rev C 9-axis absolute orientation IMU with onboard quaternion fusion, 3.3 V LDO and 5 V-tolerant SDA/SCL/RST. Wiring only ₹2,516 · 3g" [ref=e785] [cursor=pointer]':
          - 'img "BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472)" [ref=e786]'
          - generic [ref=e787]: "BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472)"
          - generic [ref=e792]: "Adafruit #2472 Rev C 9-axis absolute orientation IMU with onboard quaternion fusion, 3.3 V LDO and 5 V-tolerant SDA/SCL/RST."
          - generic [ref=e793]:
            - generic [ref=e794]: Wiring only
            - generic [ref=e795]: ₹2,516 · 3g
        - button "MPU-9250 9-DOF IMU Breakout (GY-9250) MPU-9250 9-DOF IMU Breakout (GY-9250) GY-9250 9-axis gyro, accelerometer and magnetometer breakout with onboard 3.3 V LDO (all logic pins are 3.3 V max). Wiring only ₹664 · 2.8g" [ref=e796] [cursor=pointer]:
          - img "MPU-9250 9-DOF IMU Breakout (GY-9250)" [ref=e797]
          - generic [ref=e798]: MPU-9250 9-DOF IMU Breakout (GY-9250)
          - generic [ref=e803]: GY-9250 9-axis gyro, accelerometer and magnetometer breakout with onboard 3.3 V LDO (all logic pins are 3.3 V max).
          - generic [ref=e804]:
            - generic [ref=e805]: Wiring only
            - generic [ref=e806]: ₹664 · 2.8g
        - button "QMC5883L 3-Axis Compass Breakout (GY-271) QMC5883L 3-Axis Compass Breakout (GY-271) GY-271 3-axis magnetometer breakout with onboard 3.3 V LDO on VCC (I2C 0x0D; SCL/SDA/DRDY are 3.3 V max). Wiring only ₹185 · 1.5g" [ref=e807] [cursor=pointer]:
          - img "QMC5883L 3-Axis Compass Breakout (GY-271)" [ref=e808]
          - generic [ref=e809]: QMC5883L 3-Axis Compass Breakout (GY-271)
          - generic [ref=e814]: GY-271 3-axis magnetometer breakout with onboard 3.3 V LDO on VCC (I2C 0x0D; SCL/SDA/DRDY are 3.3 V max).
          - generic [ref=e815]:
            - generic [ref=e816]: Wiring only
            - generic [ref=e817]: ₹185 · 1.5g
        - button "DS18B20 Waterproof Temperature Probe DS18B20 Waterproof Temperature Probe Stainless-steel 1-Wire digital temperature sensor probe (3.0-5.5 V; requires external 4.7 kOhm pull-up on DQ). Wiring only ₹294 · 22g" [ref=e818] [cursor=pointer]:
          - img "DS18B20 Waterproof Temperature Probe" [ref=e819]
          - generic [ref=e820]: DS18B20 Waterproof Temperature Probe
          - generic [ref=e825]: Stainless-steel 1-Wire digital temperature sensor probe (3.0-5.5 V; requires external 4.7 kOhm pull-up on DQ).
          - generic [ref=e826]:
            - generic [ref=e827]: Wiring only
            - generic [ref=e828]: ₹294 · 22g
        - button "BMP280 Barometric Pressure Sensor (3.3 V) BMP280 Barometric Pressure Sensor (3.3 V) GY-BMP280-3.3 barometric pressure and temperature breakout without onboard regulator (strictly 1.71-3.6 V on all pins). Wiring only ₹210 · 1.2g" [ref=e829] [cursor=pointer]:
          - img "BMP280 Barometric Pressure Sensor (3.3 V)" [ref=e830]
          - generic [ref=e831]: BMP280 Barometric Pressure Sensor (3.3 V)
          - generic [ref=e836]: GY-BMP280-3.3 barometric pressure and temperature breakout without onboard regulator (strictly 1.71-3.6 V on all pins).
          - generic [ref=e837]:
            - generic [ref=e838]: Wiring only
            - generic [ref=e839]: ₹210 · 1.2g
        - button "LDR Photoresistor Light Module (LM393) LDR Photoresistor Light Module (LM393) GL5528 CdS photoresistor module with LM393 comparator, threshold trimmer, analog AO and digital DO outputs (3.3-5 V). Wiring only ₹118 · 4g" [ref=e840] [cursor=pointer]:
          - img "LDR Photoresistor Light Module (LM393)" [ref=e841]
          - generic [ref=e842]: LDR Photoresistor Light Module (LM393)
          - generic [ref=e847]: GL5528 CdS photoresistor module with LM393 comparator, threshold trimmer, analog AO and digital DO outputs (3.3-5 V).
          - generic [ref=e848]:
            - generic [ref=e849]: Wiring only
            - generic [ref=e850]: ₹118 · 4g
        - button "BH1750 Ambient Light Sensor (GY-302) BH1750 Ambient Light Sensor (GY-302) GY-302 digital lux sensor with onboard 3.3 V LDO on VCC (I2C 0x23/0x5C; SCL/SDA/ADDR are 3.3 V unshifted). Wiring only ₹202 · 1.5g" [ref=e851] [cursor=pointer]:
          - img "BH1750 Ambient Light Sensor (GY-302)" [ref=e852]
          - generic [ref=e853]: BH1750 Ambient Light Sensor (GY-302)
          - generic [ref=e858]: GY-302 digital lux sensor with onboard 3.3 V LDO on VCC (I2C 0x23/0x5C; SCL/SDA/ADDR are 3.3 V unshifted).
          - generic [ref=e859]:
            - generic [ref=e860]: Wiring only
            - generic [ref=e861]: ₹202 · 1.5g
        - button "Sharp GP2Y0A21YK0F IR Distance (10-80 cm) Sharp GP2Y0A21YK0F IR Distance (10-80 cm) Sharp analog triangulation infrared proximity sensor (10-80 cm range, 4.5-5.5 V supply, rear 3-pin JST-PH pigtail). Wiring only ₹714 · 3.6g" [ref=e862] [cursor=pointer]:
          - img "Sharp GP2Y0A21YK0F IR Distance (10-80 cm)" [ref=e863]
          - generic [ref=e864]: Sharp GP2Y0A21YK0F IR Distance (10-80 cm)
          - generic [ref=e869]: Sharp analog triangulation infrared proximity sensor (10-80 cm range, 4.5-5.5 V supply, rear 3-pin JST-PH pigtail).
          - generic [ref=e870]:
            - generic [ref=e871]: Wiring only
            - generic [ref=e872]: ₹714 · 3.6g
        - button "MQ-2 Flammable Gas & Smoke Sensor MQ-2 Flammable Gas & Smoke Sensor Tin-oxide combustible gas and smoke sensor (LPG, methane, propane, CO) with LM393 comparator and internal ~150 mA 5 V heater. Wiring only ₹235 · 8.5g" [ref=e873] [cursor=pointer]:
          - img "MQ-2 Flammable Gas & Smoke Sensor" [ref=e874]
          - generic [ref=e875]: MQ-2 Flammable Gas & Smoke Sensor
          - generic [ref=e880]: Tin-oxide combustible gas and smoke sensor (LPG, methane, propane, CO) with LM393 comparator and internal ~150 mA 5 V heater.
          - generic [ref=e881]:
            - generic [ref=e882]: Wiring only
            - generic [ref=e883]: ₹235 · 8.5g
        - button "Capacitive Soil Moisture Sensor v1.2 Capacitive Soil Moisture Sensor v1.2 Corrosion-resistant capacitive soil moisture probe with NE555/TL555 oscillator and 3.3 V LDO (3.3-5.5 V supply, analog output). Wiring only ₹168 · 9.5g" [ref=e884] [cursor=pointer]:
          - img "Capacitive Soil Moisture Sensor v1.2" [ref=e885]
          - generic [ref=e886]: Capacitive Soil Moisture Sensor v1.2
          - generic [ref=e891]: Corrosion-resistant capacitive soil moisture probe with NE555/TL555 oscillator and 3.3 V LDO (3.3-5.5 V supply, analog output).
          - generic [ref=e892]:
            - generic [ref=e893]: Wiring only
            - generic [ref=e894]: ₹168 · 9.5g
        - button "Raindrop Sensor Module (FC-37 + YL-38) Raindrop Sensor Module (FC-37 + YL-38) Nickel-plated raindrop sensing plate paired with YL-38 LM393 comparator board (3.3-5 V, analog AO and threshold-trimmed DO). Wiring only ₹160 · 14g" [ref=e895] [cursor=pointer]:
          - img "Raindrop Sensor Module (FC-37 + YL-38)" [ref=e896]
          - generic [ref=e897]: Raindrop Sensor Module (FC-37 + YL-38)
          - generic [ref=e902]: Nickel-plated raindrop sensing plate paired with YL-38 LM393 comparator board (3.3-5 V, analog AO and threshold-trimmed DO).
          - generic [ref=e903]:
            - generic [ref=e904]: Wiring only
            - generic [ref=e905]: ₹160 · 14g
        - button "HX711 Load Cell Amplifier + TAL220 Bar HX711 Load Cell Amplifier + TAL220 Bar 24-bit Wheatstone bridge ADC wired to a TAL220 aluminium parallel-beam load cell (2.6-5.5 V supply, DT/SCK two-wire interface). Wiring only ₹412 · 34g" [ref=e906] [cursor=pointer]:
          - img "HX711 Load Cell Amplifier + TAL220 Bar" [ref=e907]
          - generic [ref=e908]: HX711 Load Cell Amplifier + TAL220 Bar
          - generic [ref=e913]: 24-bit Wheatstone bridge ADC wired to a TAL220 aluminium parallel-beam load cell (2.6-5.5 V supply, DT/SCK two-wire interface).
          - generic [ref=e914]:
            - generic [ref=e915]: Wiring only
            - generic [ref=e916]: ₹412 · 34g
        - button "INA219 I2C High-Side Current Sensor (GY-219) INA219 I2C High-Side Current Sensor (GY-219) Bidirectional high-side DC current and power monitor (0.1 Ohm shunt, 0-26 V bus range, 3.0-5.5 V I2C logic, addr 0x40). Wiring only ₹328 · 3.5g" [ref=e917] [cursor=pointer]:
          - img "INA219 I2C High-Side Current Sensor (GY-219)" [ref=e918]
          - generic [ref=e919]: INA219 I2C High-Side Current Sensor (GY-219)
          - generic [ref=e924]: Bidirectional high-side DC current and power monitor (0.1 Ohm shunt, 0-26 V bus range, 3.0-5.5 V I2C logic, addr 0x40).
          - generic [ref=e925]:
            - generic [ref=e926]: Wiring only
            - generic [ref=e927]: ₹328 · 3.5g
        - button "ACS712 Hall Current Sensor Module (5 A) ACS712 Hall Current Sensor Module (5 A) Isolated Hall-effect bidirectional current sensor (5 A variant, 185 mV/A, 5 V logic header and 5.08 mm IP+/IP- screw terminals). Wiring only ₹185 · 3g" [ref=e928] [cursor=pointer]:
          - img "ACS712 Hall Current Sensor Module (5 A)" [ref=e929]
          - generic [ref=e930]: ACS712 Hall Current Sensor Module (5 A)
          - generic [ref=e935]: Isolated Hall-effect bidirectional current sensor (5 A variant, 185 mV/A, 5 V logic header and 5.08 mm IP+/IP- screw terminals).
          - generic [ref=e936]:
            - generic [ref=e937]: Wiring only
            - generic [ref=e938]: ₹185 · 3g
        - button "A3144 Hall Magnetic Switch Module (KY-003) A3144 Hall Magnetic Switch Module (KY-003) Unipolar digital Hall-effect magnetic field switch with indicator LED and pull-up resistor (4.5-5.5 V module rating). Wiring only ₹101 · 2g" [ref=e939] [cursor=pointer]:
          - img "A3144 Hall Magnetic Switch Module (KY-003)" [ref=e940]
          - generic [ref=e941]: A3144 Hall Magnetic Switch Module (KY-003)
          - generic [ref=e946]: Unipolar digital Hall-effect magnetic field switch with indicator LED and pull-up resistor (4.5-5.5 V module rating).
          - generic [ref=e947]:
            - generic [ref=e948]: Wiring only
            - generic [ref=e949]: ₹101 · 2g
        - button "KY-038 Microphone Sound Sensor Module KY-038 Microphone Sound Sensor Module Electret microphone module with LM393 comparator, multi-turn 3296W threshold trimmer, analog AO and digital DO outputs (3.3-5 V). Wiring only ₹126 · 5g" [ref=e950] [cursor=pointer]:
          - img "KY-038 Microphone Sound Sensor Module" [ref=e951]
          - generic [ref=e952]: KY-038 Microphone Sound Sensor Module
          - generic [ref=e957]: Electret microphone module with LM393 comparator, multi-turn 3296W threshold trimmer, analog AO and digital DO outputs (3.3-5 V).
          - generic [ref=e958]:
            - generic [ref=e959]: Wiring only
            - generic [ref=e960]: ₹126 · 5g
        - button "VS1838B 38 kHz IR Receiver Module (KY-022) VS1838B 38 kHz IR Receiver Module (KY-022) 38 kHz modulated infrared remote receiver with shielded dome, status LED and active-LOW demodulated output (2.7-5.5 V). Wiring only ₹109 · 2.5g" [ref=e961] [cursor=pointer]:
          - img "VS1838B 38 kHz IR Receiver Module (KY-022)" [ref=e962]
          - generic [ref=e963]: VS1838B 38 kHz IR Receiver Module (KY-022)
          - generic [ref=e968]: 38 kHz modulated infrared remote receiver with shielded dome, status LED and active-LOW demodulated output (2.7-5.5 V).
          - generic [ref=e969]:
            - generic [ref=e970]: Wiring only
            - generic [ref=e971]: ₹109 · 2.5g
        - button "1S 18650 Li-ion Cell in Holder (3.7 V) 1S 18650 Li-ion Cell in Holder (3.7 V) Single-cell 18650 lithium-ion cradle with unbranded cell (3.7 V nominal, 4.2 V charged) and red/black wire leads. Wiring only ₹462 · 55g" [ref=e972] [cursor=pointer]:
          - img "1S 18650 Li-ion Cell in Holder (3.7 V)" [ref=e973]
          - generic [ref=e974]: 1S 18650 Li-ion Cell in Holder (3.7 V)
          - generic [ref=e979]: Single-cell 18650 lithium-ion cradle with unbranded cell (3.7 V nominal, 4.2 V charged) and red/black wire leads.
          - generic [ref=e980]:
            - generic [ref=e981]: Wiring only
            - generic [ref=e982]: ₹462 · 55g
        - button "9 V Battery with Snap Clip (PP3) 9 V Battery with Snap Clip (PP3) Unbranded 9 V rectangular battery fitted with molded vinyl T-snap clip and red/black tinned wire leads. Wiring only ₹252 · 45g" [ref=e983] [cursor=pointer]:
          - img "9 V Battery with Snap Clip (PP3)" [ref=e984]
          - generic [ref=e985]: 9 V Battery with Snap Clip (PP3)
          - generic [ref=e990]: Unbranded 9 V rectangular battery fitted with molded vinyl T-snap clip and red/black tinned wire leads.
          - generic [ref=e991]:
            - generic [ref=e992]: Wiring only
            - generic [ref=e993]: ₹252 · 45g
        - button "LM7805 5 V Linear Regulator (TO-220) LM7805 5 V Linear Regulator (TO-220) Fixed +5.0 V linear voltage regulator in TO-220 package (7-35 V input, ~1 A with heat sink; IN / GND / OUT front left-to-right). Wiring only ₹63 · 2g" [ref=e994] [cursor=pointer]:
          - img "LM7805 5 V Linear Regulator (TO-220)" [ref=e995]
          - generic [ref=e996]: LM7805 5 V Linear Regulator (TO-220)
          - generic [ref=e1001]: Fixed +5.0 V linear voltage regulator in TO-220 package (7-35 V input, ~1 A with heat sink; IN / GND / OUT front left-to-right).
          - generic [ref=e1002]:
            - generic [ref=e1003]: Wiring only
            - generic [ref=e1004]: ₹63 · 2g
        - button "MP1584EN Mini Buck Converter (set to 5.0 V) MP1584EN Mini Buck Converter (set to 5.0 V) Compact 3 A step-down DC-DC converter (4.5-28 V input, 0.8-20 V trimmer adjustable; shown set to 5.0 V). Wiring only ₹151 · 2.5g" [ref=e1005] [cursor=pointer]:
          - img "MP1584EN Mini Buck Converter (set to 5.0 V)" [ref=e1006]
          - generic [ref=e1007]: MP1584EN Mini Buck Converter (set to 5.0 V)
          - generic [ref=e1012]: Compact 3 A step-down DC-DC converter (4.5-28 V input, 0.8-20 V trimmer adjustable; shown set to 5.0 V).
          - generic [ref=e1013]:
            - generic [ref=e1014]: Wiring only
            - generic [ref=e1015]: ₹151 · 2.5g
        - button "5.5 x 2.1 mm DC Barrel Jack Adapter 5.5 x 2.1 mm DC Barrel Jack Adapter Coaxial 5.5 x 2.1 mm DC barrel socket molded onto a 2-pin 5.0 mm green screw terminal block (center-positive + / -). Wiring only ₹92 · 7g" [ref=e1016] [cursor=pointer]:
          - img "5.5 x 2.1 mm DC Barrel Jack Adapter" [ref=e1017]
          - generic [ref=e1018]: 5.5 x 2.1 mm DC Barrel Jack Adapter
          - generic [ref=e1023]: Coaxial 5.5 x 2.1 mm DC barrel socket molded onto a 2-pin 5.0 mm green screw terminal block (center-positive + / -).
          - generic [ref=e1024]:
            - generic [ref=e1025]: Wiring only
            - generic [ref=e1026]: ₹92 · 7g
        - button "RCWL-0516 Microwave Radar Motion Sensor RCWL-0516 Microwave Radar Motion Sensor 3.2 GHz Doppler radar motion detector with planar PCB antenna, onboard 3.3 V output and wide 4-28 V input range. Wiring only ₹134 · 2.2g" [ref=e1027] [cursor=pointer]:
          - img "RCWL-0516 Microwave Radar Motion Sensor" [ref=e1028]
          - generic [ref=e1029]: RCWL-0516 Microwave Radar Motion Sensor
          - generic [ref=e1034]: 3.2 GHz Doppler radar motion detector with planar PCB antenna, onboard 3.3 V output and wide 4-28 V input range.
          - generic [ref=e1035]:
            - generic [ref=e1036]: Wiring only
            - generic [ref=e1037]: ₹134 · 2.2g
        - button "AM312 Mini PIR Motion Sensor AM312 Mini PIR Motion Sensor Compact passive infrared human motion detector with Fresnel lens dome and on-board 3.3 V regulator (2.7-12 V input, 3.3 V trigger out). Wiring only ₹151 · 2g" [ref=e1038] [cursor=pointer]:
          - img "AM312 Mini PIR Motion Sensor" [ref=e1039]
          - generic [ref=e1040]: AM312 Mini PIR Motion Sensor
          - generic [ref=e1045]: Compact passive infrared human motion detector with Fresnel lens dome and on-board 3.3 V regulator (2.7-12 V input, 3.3 V trigger out).
          - generic [ref=e1046]:
            - generic [ref=e1047]: Wiring only
            - generic [ref=e1048]: ₹151 · 2g
        - button "JSN-SR04T V3.0 Waterproof Ultrasonic Module JSN-SR04T V3.0 Waterproof Ultrasonic Module Single-transducer sealed 23 mm waterproof ultrasonic ranging probe wired to the JSN-SR04T V3.0 driver PCB (3.0-5.5 V, TRIG/ECHO). Wiring only ₹462 · 45g" [ref=e1049] [cursor=pointer]:
          - img "JSN-SR04T V3.0 Waterproof Ultrasonic Module" [ref=e1050]
          - generic [ref=e1051]: JSN-SR04T V3.0 Waterproof Ultrasonic Module
          - generic [ref=e1056]: Single-transducer sealed 23 mm waterproof ultrasonic ranging probe wired to the JSN-SR04T V3.0 driver PCB (3.0-5.5 V, TRIG/ECHO).
          - generic [ref=e1057]:
            - generic [ref=e1058]: Wiring only
            - generic [ref=e1059]: ₹462 · 45g
        - button "Benewake TF-Luna Single-Point LiDAR Benewake TF-Luna Single-Point LiDAR Compact 0.2-8 m ToF LiDAR rangefinder with dual coated optical lenses and 6-wire UART/I2C harness (5 V supply, 3.3 V logic). Wiring only ₹2,016 · 5g" [ref=e1060] [cursor=pointer]:
          - img "Benewake TF-Luna Single-Point LiDAR" [ref=e1061]
          - generic [ref=e1062]: Benewake TF-Luna Single-Point LiDAR
          - generic [ref=e1067]: Compact 0.2-8 m ToF LiDAR rangefinder with dual coated optical lenses and 6-wire UART/I2C harness (5 V supply, 3.3 V logic).
          - generic [ref=e1068]:
            - generic [ref=e1069]: Wiring only
            - generic [ref=e1070]: ₹2,016 · 5g
        - button "ADXL345 3-Axis Accelerometer Breakout (GY-291) ADXL345 3-Axis Accelerometer Breakout (GY-291) 3-axis digital MEMS accelerometer on GY-291 carrier with 3.3 V LDO on VCC and 3.3 V direct pull-ups on I2C/SPI signal pins. Wiring only ₹202 · 2g" [ref=e1071] [cursor=pointer]:
          - img "ADXL345 3-Axis Accelerometer Breakout (GY-291)" [ref=e1072]
          - generic [ref=e1073]: ADXL345 3-Axis Accelerometer Breakout (GY-291)
          - generic [ref=e1078]: 3-axis digital MEMS accelerometer on GY-291 carrier with 3.3 V LDO on VCC and 3.3 V direct pull-ups on I2C/SPI signal pins.
          - generic [ref=e1079]:
            - generic [ref=e1080]: Wiring only
            - generic [ref=e1081]: ₹202 · 2g
        - button "SW-420 Vibration Sensor Module (FC-01) SW-420 Vibration Sensor Module (FC-01) Normally-closed spring vibration switch with LM393 comparator and 3362 threshold trimmer producing a digital DO shock trigger (3.3-5 V). Wiring only ₹118 · 4g" [ref=e1082] [cursor=pointer]:
          - img "SW-420 Vibration Sensor Module (FC-01)" [ref=e1083]
          - generic [ref=e1084]: SW-420 Vibration Sensor Module (FC-01)
          - generic [ref=e1089]: Normally-closed spring vibration switch with LM393 comparator and 3362 threshold trimmer producing a digital DO shock trigger (3.3-5 V).
          - generic [ref=e1090]:
            - generic [ref=e1091]: Wiring only
            - generic [ref=e1092]: ₹118 · 4g
        - button "AHT20 Temperature & Humidity Breakout (Adafruit 4566) AHT20 Temperature & Humidity Breakout (Adafruit 4566) Digital I2C (0x38) temperature and relative-humidity sensor on 25.4 x 17.7 mm STEMMA QT carrier with native 2.0-5.5 V supply and I2C tolerance. Wiring only ₹378 · 2g" [ref=e1093] [cursor=pointer]:
          - img "AHT20 Temperature & Humidity Breakout (Adafruit 4566)" [ref=e1094]
          - generic [ref=e1095]: AHT20 Temperature & Humidity Breakout (Adafruit 4566)
          - generic [ref=e1100]: Digital I2C (0x38) temperature and relative-humidity sensor on 25.4 x 17.7 mm STEMMA QT carrier with native 2.0-5.5 V supply and I2C tolerance.
          - generic [ref=e1101]:
            - generic [ref=e1102]: Wiring only
            - generic [ref=e1103]: ₹378 · 2g
        - button "MLX90614 Non-Contact IR Thermometer (GY-906) MLX90614 Non-Contact IR Thermometer (GY-906) TO-39 infrared thermopile temperature sensor on GY-906 carrier (I2C 0x5A, 3.3-5 V VIN via LDO, 3.3 V direct pull-ups on SCL/SDA). Wiring only ₹798 · 2.5g" [ref=e1104] [cursor=pointer]:
          - img "MLX90614 Non-Contact IR Thermometer (GY-906)" [ref=e1105]
          - generic [ref=e1106]: MLX90614 Non-Contact IR Thermometer (GY-906)
          - generic [ref=e1111]: TO-39 infrared thermopile temperature sensor on GY-906 carrier (I2C 0x5A, 3.3-5 V VIN via LDO, 3.3 V direct pull-ups on SCL/SDA).
          - generic [ref=e1112]:
            - generic [ref=e1113]: Wiring only
            - generic [ref=e1114]: ₹798 · 2.5g
        - button "MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550) MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550) Cold-junction-compensated K-type thermocouple digitizer (0-1024 C, read-only SPI) pre-wired to a braided stainless M6 threaded probe. Wiring only ₹378 · 22g" [ref=e1115] [cursor=pointer]:
          - img "MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550)" [ref=e1116]
          - generic [ref=e1117]: MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550)
          - generic [ref=e1122]: Cold-junction-compensated K-type thermocouple digitizer (0-1024 C, read-only SPI) pre-wired to a braided stainless M6 threaded probe.
          - generic [ref=e1123]:
            - generic [ref=e1124]: Wiring only
            - generic [ref=e1125]: ₹378 · 22g
        - button "TCS3200 RGB Color Sensor Module (GY-31) TCS3200 RGB Color Sensor Module (GY-31) Programmable color light-to-frequency photodiode array with optical lens shroud, four white illumination LEDs and dual 5-pin headers (2.7-5.5 V). Wiring only ₹294 · 5g" [ref=e1126] [cursor=pointer]:
          - img "TCS3200 RGB Color Sensor Module (GY-31)" [ref=e1127]
          - generic [ref=e1128]: TCS3200 RGB Color Sensor Module (GY-31)
          - generic [ref=e1133]: Programmable color light-to-frequency photodiode array with optical lens shroud, four white illumination LEDs and dual 5-pin headers (2.7-5.5 V).
          - generic [ref=e1134]:
            - generic [ref=e1135]: Wiring only
            - generic [ref=e1136]: ₹294 · 5g
        - button "MQ-135 Air Quality Gas Sensor Module (FC-22) MQ-135 Air Quality Gas Sensor Module (FC-22) SnO2 air-quality sensor sensitive to NH3, NOx, benzene, smoke and CO2 on FC-22 comparator board (~150 mA heater at 5 V, AO + DO outputs). Wiring only ₹210 · 7g" [ref=e1137] [cursor=pointer]:
          - img "MQ-135 Air Quality Gas Sensor Module (FC-22)" [ref=e1138]
          - generic [ref=e1139]: MQ-135 Air Quality Gas Sensor Module (FC-22)
          - generic [ref=e1144]: SnO2 air-quality sensor sensitive to NH3, NOx, benzene, smoke and CO2 on FC-22 comparator board (~150 mA heater at 5 V, AO + DO outputs).
          - generic [ref=e1145]:
            - generic [ref=e1146]: Wiring only
            - generic [ref=e1147]: ₹210 · 7g
        - button "CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V) CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V) Digital metal-oxide gas sensor computing eCO2 and TVOC over I2C (0x5A/0x5B). Strictly 1.8-3.3 V (no onboard regulator or level shifter). Wiring only ₹714 · 2g" [ref=e1148] [cursor=pointer]:
          - img "CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V)" [ref=e1149]
          - generic [ref=e1150]: CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V)
          - generic [ref=e1155]: Digital metal-oxide gas sensor computing eCO2 and TVOC over I2C (0x5A/0x5B). Strictly 1.8-3.3 V (no onboard regulator or level shifter).
          - generic [ref=e1156]:
            - generic [ref=e1157]: Wiring only
            - generic [ref=e1158]: ₹714 · 2g
        - button "FSR 402 Round Force-Sensing Resistor FSR 402 Round Force-Sensing Resistor Thin polymer thick-film resistive force sensor (12.7 mm active circle, 56.3 mm tail) whose resistance drops under applied force. Wiring only ₹546 · 0.5g" [ref=e1159] [cursor=pointer]:
          - img "FSR 402 Round Force-Sensing Resistor" [ref=e1160]
          - generic [ref=e1161]: FSR 402 Round Force-Sensing Resistor
          - generic [ref=e1166]: Thin polymer thick-film resistive force sensor (12.7 mm active circle, 56.3 mm tail) whose resistance drops under applied force.
          - generic [ref=e1167]:
            - generic [ref=e1168]: Wiring only
            - generic [ref=e1169]: ₹546 · 0.5g
        - button "INMP441 Omnidirectional I2S MEMS Microphone (3.3 V) INMP441 Omnidirectional I2S MEMS Microphone (3.3 V) Round 14 mm breakout carrying the 24-bit digital I2S MEMS microphone with high SNR (strictly 1.62-3.6 V logic and supply). Wiring only ₹235 · 1g" [ref=e1170] [cursor=pointer]:
          - img "INMP441 Omnidirectional I2S MEMS Microphone (3.3 V)" [ref=e1171]
          - generic [ref=e1172]: INMP441 Omnidirectional I2S MEMS Microphone (3.3 V)
          - generic [ref=e1177]: Round 14 mm breakout carrying the 24-bit digital I2S MEMS microphone with high SNR (strictly 1.62-3.6 V logic and supply).
          - generic [ref=e1178]:
            - generic [ref=e1179]: Wiring only
            - generic [ref=e1180]: ₹235 · 1g
        - button "3S 2200 mAh 11.1 V LiPo Battery Pack (XT60) 3S 2200 mAh 11.1 V LiPo Battery Pack (XT60) Unbranded 3S1P 11.1 V nominal (12.6 V max) 2200 mAh / 24.4 Wh soft-case LiPo pack with 12 AWG leads, XT60 connector and 4-pin balance plug. Wiring only ₹1,596 · 170g" [ref=e1181] [cursor=pointer]:
          - img "3S 2200 mAh 11.1 V LiPo Battery Pack (XT60)" [ref=e1182]
          - generic [ref=e1183]: 3S 2200 mAh 11.1 V LiPo Battery Pack (XT60)
          - generic [ref=e1188]: Unbranded 3S1P 11.1 V nominal (12.6 V max) 2200 mAh / 24.4 Wh soft-case LiPo pack with 12 AWG leads, XT60 connector and 4-pin balance plug.
          - generic [ref=e1189]:
            - generic [ref=e1190]: Wiring only
            - generic [ref=e1191]: ₹1,596 · 170g
        - button "3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A) 3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A) 3S 11.1/12.6 V 25 A lithium-ion battery management and cell-balancing PCB (HX-3S-FL25A-A) with B-/B1/B2/B+ cell pads and P-/P+ output pads. Wiring only ₹269 · 12g" [ref=e1192] [cursor=pointer]:
          - img "3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A)" [ref=e1193]
          - generic [ref=e1194]: 3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A)
          - generic [ref=e1199]: 3S 11.1/12.6 V 25 A lithium-ion battery management and cell-balancing PCB (HX-3S-FL25A-A) with B-/B1/B2/B+ cell pads and P-/P+ output pads.
          - generic [ref=e1200]:
            - generic [ref=e1201]: Wiring only
            - generic [ref=e1202]: ₹269 · 12g
        - 'button "Resistor 220 Ohm (1/4 W) Resistor 220 Ohm (1/4 W) Axial 220 ohm 1/4 W carbon-film resistor (red-red-brown-gold, 5%): standard LED current-limiting resistor for 3.3 V and 5 V logic. Wiring only ₹4 · 1g" [ref=e1203] [cursor=pointer]':
          - img "Resistor 220 Ohm (1/4 W)" [ref=e1204]
          - generic [ref=e1205]: Resistor 220 Ohm (1/4 W)
          - generic [ref=e1210]: "Axial 220 ohm 1/4 W carbon-film resistor (red-red-brown-gold, 5%): standard LED current-limiting resistor for 3.3 V and 5 V logic."
          - generic [ref=e1211]:
            - generic [ref=e1212]: Wiring only
            - generic [ref=e1213]: ₹4 · 1g
        - button "1N5819 Schottky Diode (DO-41) 1N5819 Schottky Diode (DO-41) 1 A, 40 V Schottky barrier diode (DO-41 / DO-204AL) with low forward drop (~0.45 V) for reverse-polarity protection and fast flyback clamping. The grey band marks the cathode. Wiring only ₹7 · 0.4g" [ref=e1214] [cursor=pointer]:
          - img "1N5819 Schottky Diode (DO-41)" [ref=e1215]
          - generic [ref=e1216]: 1N5819 Schottky Diode (DO-41)
          - generic [ref=e1221]: 1 A, 40 V Schottky barrier diode (DO-41 / DO-204AL) with low forward drop (~0.45 V) for reverse-polarity protection and fast flyback clamping. The grey band marks the cathode.
          - generic [ref=e1222]:
            - generic [ref=e1223]: Wiring only
            - generic [ref=e1224]: ₹7 · 0.4g
        - 'button "4-Channel BSS138 Logic Level Shifter 4-Channel BSS138 Logic Level Shifter Bi-directional 4-channel MOSFET level converter (SparkFun BOB-12009 layout): translates I2C, UART and digital signals between LV (1.8-3.6 V) and HV (2.8-5.5 V) rails. Wiring only ₹210 · 1.2g" [ref=e1225] [cursor=pointer]':
          - img "4-Channel BSS138 Logic Level Shifter" [ref=e1226]
          - generic [ref=e1227]: 4-Channel BSS138 Logic Level Shifter
          - generic [ref=e1232]: "Bi-directional 4-channel MOSFET level converter (SparkFun BOB-12009 layout): translates I2C, UART and digital signals between LV (1.8-3.6 V) and HV (2.8-5.5 V) rails."
          - generic [ref=e1233]:
            - generic [ref=e1234]: Wiring only
            - generic [ref=e1235]: ₹210 · 1.2g
        - button "SN74HC595N 8-Bit Shift Register (DIP-16) SN74HC595N 8-Bit Shift Register (DIP-16) 8-bit serial-in, parallel-out shift register with output latch (TI PDIP-16, 2.0-6.0 V). Expands three microcontroller GPIOs into eight digital outputs; loose legs take soldered leads. Wiring only ₹34 · 1g" [ref=e1236] [cursor=pointer]:
          - img "SN74HC595N 8-Bit Shift Register (DIP-16)" [ref=e1237]
          - generic [ref=e1238]: SN74HC595N 8-Bit Shift Register (DIP-16)
          - generic [ref=e1243]: 8-bit serial-in, parallel-out shift register with output latch (TI PDIP-16, 2.0-6.0 V). Expands three microcontroller GPIOs into eight digital outputs; loose legs take soldered leads.
          - generic [ref=e1244]:
            - generic [ref=e1245]: Wiring only
            - generic [ref=e1246]: ₹34 · 1g
        - button "ADS1115 16-Bit 4-Ch I2C ADC Breakout ADS1115 16-Bit 4-Ch I2C ADC Breakout 16-bit 4-channel I2C analog-to-digital converter with programmable gain amplifier (generic blue GY-ADS1115 10-pin board, 2.0-5.5 V). Wiring only ₹210 · 2g" [ref=e1247] [cursor=pointer]:
          - img "ADS1115 16-Bit 4-Ch I2C ADC Breakout" [ref=e1248]
          - generic [ref=e1249]: ADS1115 16-Bit 4-Ch I2C ADC Breakout
          - generic [ref=e1254]: 16-bit 4-channel I2C analog-to-digital converter with programmable gain amplifier (generic blue GY-ADS1115 10-pin board, 2.0-5.5 V).
          - generic [ref=e1255]:
            - generic [ref=e1256]: Wiring only
            - generic [ref=e1257]: ₹210 · 2g
        - button "DRV8825 Stepper Motor Driver Carrier DRV8825 Stepper Motor Driver Carrier Pololu-footprint bipolar stepper driver carrier (8.2-45 V motor supply, up to 1/32 microstepping, 2.2 A peak). Pin names sit under the real board and appear on hover. Wiring only ₹168 · 1.6g" [ref=e1258] [cursor=pointer]:
          - img "DRV8825 Stepper Motor Driver Carrier" [ref=e1259]
          - generic [ref=e1260]: DRV8825 Stepper Motor Driver Carrier
          - generic [ref=e1265]: Pololu-footprint bipolar stepper driver carrier (8.2-45 V motor supply, up to 1/32 microstepping, 2.2 A peak). Pin names sit under the real board and appear on hover.
          - generic [ref=e1266]:
            - generic [ref=e1267]: Wiring only
            - generic [ref=e1268]: ₹168 · 1.6g
        - button "TMC2209 SilentStepStick Stepper Driver TMC2209 SilentStepStick Stepper Driver Ultra-quiet StealthChop2 / UART bipolar stepper driver on the standard 16-pin StepStick footprint (4.75-28 V motor rail, 3.3-5 V VIO logic). Wiring only ₹378 · 1.8g" [ref=e1269] [cursor=pointer]:
          - img "TMC2209 SilentStepStick Stepper Driver" [ref=e1270]
          - generic [ref=e1271]: TMC2209 SilentStepStick Stepper Driver
          - generic [ref=e1276]: Ultra-quiet StealthChop2 / UART bipolar stepper driver on the standard 16-pin StepStick footprint (4.75-28 V motor rail, 3.3-5 V VIO logic).
          - generic [ref=e1277]:
            - generic [ref=e1278]: Wiring only
            - generic [ref=e1279]: ₹378 · 1.8g
        - button "L9110S Dual H-Bridge Motor Driver L9110S Dual H-Bridge Motor Driver Compact dual-channel DC motor / 4-wire stepper driver module (2.5-12 V, 800 mA per channel) with 6-pin control header and dual screw terminals. Wiring only ₹126 · 5.5g" [ref=e1280] [cursor=pointer]:
          - img "L9110S Dual H-Bridge Motor Driver" [ref=e1281]
          - generic [ref=e1282]: L9110S Dual H-Bridge Motor Driver
          - generic [ref=e1287]: Compact dual-channel DC motor / 4-wire stepper driver module (2.5-12 V, 800 mA per channel) with 6-pin control header and dual screw terminals.
          - generic [ref=e1288]:
            - generic [ref=e1289]: Wiring only
            - generic [ref=e1290]: ₹126 · 5.5g
        - button "Dual MOSFET PWM Trigger Module (AOD4184) Dual MOSFET PWM Trigger Module (AOD4184) Dual parallel N-channel AOD4184 low-side PWM switch module (5-36 V load, up to 15 A continuous, 3.3-20 V trigger). VIN+ is tied to OUT+; GND is tied to VIN-. Wiring only ₹101 · 6g" [ref=e1291] [cursor=pointer]:
          - img "Dual MOSFET PWM Trigger Module (AOD4184)" [ref=e1292]
          - generic [ref=e1293]: Dual MOSFET PWM Trigger Module (AOD4184)
          - generic [ref=e1298]: Dual parallel N-channel AOD4184 low-side PWM switch module (5-36 V load, up to 15 A continuous, 3.3-20 V trigger). VIN+ is tied to OUT+; GND is tied to VIN-.
          - generic [ref=e1299]:
            - generic [ref=e1300]: Wiring only
            - generic [ref=e1301]: ₹101 · 6g
        - button "KY-040 Rotary Encoder Module (EC11) KY-040 Rotary Encoder Module (EC11) 20-detent incremental rotary encoder module (EC11) with integrated push switch and onboard 10 kOhm pull-ups (3.3-5 V). Wiring only ₹126 · 10g" [ref=e1302] [cursor=pointer]:
          - img "KY-040 Rotary Encoder Module (EC11)" [ref=e1303]
          - generic [ref=e1304]: KY-040 Rotary Encoder Module (EC11)
          - generic [ref=e1309]: 20-detent incremental rotary encoder module (EC11) with integrated push switch and onboard 10 kOhm pull-ups (3.3-5 V).
          - generic [ref=e1310]:
            - generic [ref=e1311]: Wiring only
            - generic [ref=e1312]: ₹126 · 10g
        - button "4x4 Membrane Matrix Keypad 4x4 Membrane Matrix Keypad 16-key self-adhesive membrane keypad (69 x 76 mm, 1-3/A..*/0/#/D) with ribbon cable ending in an 8-way 2.54 mm female header (R1-R4, C1-C4). Wiring only ₹151 · 7g" [ref=e1313] [cursor=pointer]:
          - img "4x4 Membrane Matrix Keypad" [ref=e1314]
          - generic [ref=e1315]: 4x4 Membrane Matrix Keypad
          - generic [ref=e1320]: 16-key self-adhesive membrane keypad (69 x 76 mm, 1-3/A..*/0/#/D) with ribbon cable ending in an 8-way 2.54 mm female header (R1-R4, C1-C4).
          - generic [ref=e1321]:
            - generic [ref=e1322]: Wiring only
            - generic [ref=e1323]: ₹151 · 7g
        - button "TTP223 Capacitive Touch Switch Module TTP223 Capacitive Touch Switch Module Single-channel red mini capacitive touch sensor breakout (11 x 15 mm, 2.0-5.5 V) with configurable A/B latch and active-level jumpers. Wiring only ₹42 · 1g" [ref=e1324] [cursor=pointer]:
          - img "TTP223 Capacitive Touch Switch Module" [ref=e1325]
          - generic [ref=e1326]: TTP223 Capacitive Touch Switch Module
          - generic [ref=e1331]: Single-channel red mini capacitive touch sensor breakout (11 x 15 mm, 2.0-5.5 V) with configurable A/B latch and active-level jumpers.
          - generic [ref=e1332]:
            - generic [ref=e1333]: Wiring only
            - generic [ref=e1334]: ₹42 · 1g
        - button "KW11-3Z Roller-Lever Micro Limit Switch KW11-3Z Roller-Lever Micro Limit Switch SPDT snap-action micro limit switch with roller hinge lever and three flat solder tabs (COM, NO, NC). Shown at rest (COM closed to NC). Wiring only ₹50 · 2g" [ref=e1335] [cursor=pointer]:
          - img "KW11-3Z Roller-Lever Micro Limit Switch" [ref=e1336]
          - generic [ref=e1337]: KW11-3Z Roller-Lever Micro Limit Switch
          - generic [ref=e1342]: SPDT snap-action micro limit switch with roller hinge lever and three flat solder tabs (COM, NO, NC). Shown at rest (COM closed to NC).
          - generic [ref=e1343]:
            - generic [ref=e1344]: Wiring only
            - generic [ref=e1345]: ₹50 · 2g
        - button "SPDT Slide Switch (SS12D00G3) SPDT Slide Switch (SS12D00G3) Miniature vertical SPDT slide switch (2.54 mm pitch, 3 mm handle) with three legs bent into feet. Shown switched to terminal A (A-COM closed). Wiring only ₹17 · 0.5g" [ref=e1346] [cursor=pointer]:
          - img "SPDT Slide Switch (SS12D00G3)" [ref=e1347]
          - generic [ref=e1348]: SPDT Slide Switch (SS12D00G3)
          - generic [ref=e1353]: Miniature vertical SPDT slide switch (2.54 mm pitch, 3 mm handle) with three legs bent into feet. Shown switched to terminal A (A-COM closed).
          - generic [ref=e1354]:
            - generic [ref=e1355]: Wiring only
            - generic [ref=e1356]: ₹17 · 0.5g
        - button "21-Key NEC IR Remote Control 21-Key NEC IR Remote Control Hand-held 21-key 38 kHz NEC infrared transmitter (86 x 40 x 6.5 mm, CR2025 cell) used with VS1838B / KY-022 IR receivers. Wireless (no pins). Mechanical ₹126 · 15g" [ref=e1357] [cursor=pointer]:
          - img "21-Key NEC IR Remote Control" [ref=e1358]
          - generic [ref=e1359]: 21-Key NEC IR Remote Control
          - generic [ref=e1364]: Hand-held 21-key 38 kHz NEC infrared transmitter (86 x 40 x 6.5 mm, CR2025 cell) used with VS1838B / KY-022 IR receivers. Wireless (no pins).
          - generic [ref=e1365]:
            - generic [ref=e1366]: Mechanical
            - generic [ref=e1367]: ₹126 · 15g
        - button "10 kOhm Trimmer Potentiometer (3362P) 10 kOhm Trimmer Potentiometer (3362P) Single-turn 10 kOhm blue PCB trimmer potentiometer (Bourns 3362P style, 6.6 mm square) with three legs formed at 2.54 mm pitch. Wiring only ₹21 · 0.5g" [ref=e1368] [cursor=pointer]:
          - img "10 kOhm Trimmer Potentiometer (3362P)" [ref=e1369]
          - generic [ref=e1370]: 10 kOhm Trimmer Potentiometer (3362P)
          - generic [ref=e1375]: Single-turn 10 kOhm blue PCB trimmer potentiometer (Bourns 3362P style, 6.6 mm square) with three legs formed at 2.54 mm pitch.
          - generic [ref=e1376]:
            - generic [ref=e1377]: Wiring only
            - generic [ref=e1378]: ₹21 · 0.5g
        - button "5mm RGB LED (Common Cathode) 5mm RGB LED (Common Cathode) 5 mm clear/frosted 4-leg common-cathode RGB LED (R, GND, G, B). The common cathode leg is visibly the longest; each anode needs a current-limiting resistor. Wiring only ₹17 · 0.4g" [ref=e1379] [cursor=pointer]:
          - img "5mm RGB LED (Common Cathode)" [ref=e1380]
          - generic [ref=e1381]: 5mm RGB LED (Common Cathode)
          - generic [ref=e1386]: 5 mm clear/frosted 4-leg common-cathode RGB LED (R, GND, G, B). The common cathode leg is visibly the longest; each anode needs a current-limiting resistor.
          - generic [ref=e1387]:
            - generic [ref=e1388]: Wiring only
            - generic [ref=e1389]: ₹17 · 0.4g
        - button "0.56\" 1-Digit 7-Segment Display (5161AS, CC) 0.56\" 1-Digit 7-Segment Display (5161AS, CC) 0.56-inch single-digit common-cathode 7-segment LED display with decimal point (5161AS, 10 loose pins at 2.54 mm pitch, 15.24 mm row spacing). CC1 and CC2 are joined internally. Wiring only ₹42 · 2g" [ref=e1390] [cursor=pointer]:
          - img "0.56\" 1-Digit 7-Segment Display (5161AS, CC)" [ref=e1391]
          - generic [ref=e1392]: 0.56" 1-Digit 7-Segment Display (5161AS, CC)
          - generic [ref=e1397]: 0.56-inch single-digit common-cathode 7-segment LED display with decimal point (5161AS, 10 loose pins at 2.54 mm pitch, 15.24 mm row spacing). CC1 and CC2 are joined internally.
          - generic [ref=e1398]:
            - generic [ref=e1399]: Wiring only
            - generic [ref=e1400]: ₹42 · 2g
        - button "MFRC522 13.56 MHz RFID Reader Module MFRC522 13.56 MHz RFID Reader Module 13.56 MHz SPI RFID reader/writer board (60 x 40 mm blue PCB with etched loop antenna). Requires a strict 3.3 V supply (max 3.6 V). Wiring only ₹210 · 10g" [ref=e1401] [cursor=pointer]:
          - img "MFRC522 13.56 MHz RFID Reader Module" [ref=e1402]
          - generic [ref=e1403]: MFRC522 13.56 MHz RFID Reader Module
          - generic [ref=e1408]: 13.56 MHz SPI RFID reader/writer board (60 x 40 mm blue PCB with etched loop antenna). Requires a strict 3.3 V supply (max 3.6 V).
          - generic [ref=e1409]:
            - generic [ref=e1410]: Wiring only
            - generic [ref=e1411]: ₹210 · 10g
        - button "HM-10 Bluetooth 4.0 BLE Serial Module HM-10 Bluetooth 4.0 BLE Serial Module CC2541 BLE 4.0 UART module on a 6-pin base board (3.6-6 V VCC through onboard 3.3 V regulator; 3.3 V logic on RXD/TXD). Wiring only ₹378 · 4g" [ref=e1412] [cursor=pointer]:
          - img "HM-10 Bluetooth 4.0 BLE Serial Module" [ref=e1413]
          - generic [ref=e1414]: HM-10 Bluetooth 4.0 BLE Serial Module
          - generic [ref=e1419]: CC2541 BLE 4.0 UART module on a 6-pin base board (3.6-6 V VCC through onboard 3.3 V regulator; 3.3 V logic on RXD/TXD).
          - generic [ref=e1420]:
            - generic [ref=e1421]: Wiring only
            - generic [ref=e1422]: ₹378 · 4g
        - button "LoRa Ra-02 (SX1278) 433 MHz Module LoRa Ra-02 (SX1278) 433 MHz Module Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa transceiver on a 2.54 mm breadboard adapter with IPEX jack and helical brass spring antenna. Strictly 3.3 V supply and SPI (max 3.6 V). Wiring only ₹420 · 5g" [ref=e1423] [cursor=pointer]:
          - img "LoRa Ra-02 (SX1278) 433 MHz Module" [ref=e1424]
          - generic [ref=e1425]: LoRa Ra-02 (SX1278) 433 MHz Module
          - generic [ref=e1430]: Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa transceiver on a 2.54 mm breadboard adapter with IPEX jack and helical brass spring antenna. Strictly 3.3 V supply and SPI (max 3.6 V).
          - generic [ref=e1431]:
            - generic [ref=e1432]: Wiring only
            - generic [ref=e1433]: ₹420 · 5g
        - button "433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V) 433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V) Matched 433 MHz ASK transmitter (FS1000A, 3-12 V) and super-regenerative receiver (XY-MK-5V, 5 V) placed side by side as one bench pair. Wiring only ₹151 · 6g" [ref=e1434] [cursor=pointer]:
          - img "433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V)" [ref=e1435]
          - generic [ref=e1436]: 433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V)
          - generic [ref=e1441]: Matched 433 MHz ASK transmitter (FS1000A, 3-12 V) and super-regenerative receiver (XY-MK-5V, 5 V) placed side by side as one bench pair.
          - generic [ref=e1442]:
            - generic [ref=e1443]: Wiring only
            - generic [ref=e1444]: ₹151 · 6g
        - button "FT232RL Mini-USB to TTL Serial Adapter FT232RL Mini-USB to TTL Serial Adapter Red FT232RL Mini-USB UART adapter with 3.3 V / 5 V voltage selector jumper set to 3.3 V (VCC outputs 3.3 V). Wiring only ₹210 · 5g" [ref=e1445] [cursor=pointer]:
          - img "FT232RL Mini-USB to TTL Serial Adapter" [ref=e1446]
          - generic [ref=e1447]: FT232RL Mini-USB to TTL Serial Adapter
          - generic [ref=e1452]: Red FT232RL Mini-USB UART adapter with 3.3 V / 5 V voltage selector jumper set to 3.3 V (VCC outputs 3.3 V).
          - generic [ref=e1453]:
            - generic [ref=e1454]: Wiring only
            - generic [ref=e1455]: ₹210 · 5g
        - 'button "Metal Ball Caster Wheel (1/2\") Metal Ball Caster Wheel (1/2\") Pololu #953 style 12.7 mm (1/2\") chrome steel ball caster in a black ABS retainer housing with two M2 mounting holes spaced 14.7 mm apart. Mechanical ₹210 · 8g" [ref=e1456] [cursor=pointer]':
          - img "Metal Ball Caster Wheel (1/2\")" [ref=e1457]
          - generic [ref=e1458]: Metal Ball Caster Wheel (1/2")
          - generic [ref=e1463]: "Pololu #953 style 12.7 mm (1/2\") chrome steel ball caster in a black ABS retainer housing with two M2 mounting holes spaced 14.7 mm apart."
          - generic [ref=e1464]:
            - generic [ref=e1465]: Mechanical
            - generic [ref=e1466]: ₹210 · 8g
        - button "ULN2003 Darlington Transistor Array Breakout ULN2003 Darlington Transistor Array Breakout Standalone blue ULN2003APG 4-channel Darlington sink driver board with phase LEDs A-D, 5-12 V power header + jumper, and 5-pin JST XH output header. Wiring only ₹101 · 6g" [ref=e1467] [cursor=pointer]:
          - img "ULN2003 Darlington Transistor Array Breakout" [ref=e1468]
          - generic [ref=e1469]: ULN2003 Darlington Transistor Array Breakout
          - generic [ref=e1474]: Standalone blue ULN2003APG 4-channel Darlington sink driver board with phase LEDs A-D, 5-12 V power header + jumper, and 5-pin JST XH output header.
          - generic [ref=e1475]:
            - generic [ref=e1476]: Wiring only
            - generic [ref=e1477]: ₹101 · 6g
        - button "MTS-102 SPDT Mini Toggle Switch MTS-102 SPDT Mini Toggle Switch Panel-mount MTS-102 SPDT miniature toggle switch with M6 bushing, hex nut, chrome bat lever (shown switched to A), and three flat solder lugs. Wiring only ₹67 · 5.5g" [ref=e1478] [cursor=pointer]:
          - img "MTS-102 SPDT Mini Toggle Switch" [ref=e1479]
          - generic [ref=e1480]: MTS-102 SPDT Mini Toggle Switch
          - generic [ref=e1485]: Panel-mount MTS-102 SPDT miniature toggle switch with M6 bushing, hex nut, chrome bat lever (shown switched to A), and three flat solder lugs.
          - generic [ref=e1486]:
            - generic [ref=e1487]: Wiring only
            - generic [ref=e1488]: ₹67 · 5.5g
        - button "4-Position DIP Switch (Through-Hole) 4-Position DIP Switch (Through-Hole) Red 4-position CTS 206-4 style slide DIP switch (2.54 mm pitch, 7.62 mm row spacing, all 4 switches shown OFF). Wiring only ₹34 · 1.2g" [ref=e1489] [cursor=pointer]:
          - img "4-Position DIP Switch (Through-Hole)" [ref=e1490]
          - generic [ref=e1491]: 4-Position DIP Switch (Through-Hole)
          - generic [ref=e1496]: Red 4-position CTS 206-4 style slide DIP switch (2.54 mm pitch, 7.62 mm row spacing, all 4 switches shown OFF).
          - generic [ref=e1497]:
            - generic [ref=e1498]: Wiring only
            - generic [ref=e1499]: ₹34 · 1.2g
        - button "Magnetic Reed Switch Sensor Module (LM393) Magnetic Reed Switch Sensor Module (LM393) 32 x 14 mm blue LM393 comparator board with glass-encapsulated normally-open magnetic reed switch, threshold trimmer, and digital/analog outputs (3.3-5 V). Wiring only ₹101 · 3.5g" [ref=e1500] [cursor=pointer]:
          - img "Magnetic Reed Switch Sensor Module (LM393)" [ref=e1501]
          - generic [ref=e1502]: Magnetic Reed Switch Sensor Module (LM393)
          - generic [ref=e1507]: 32 x 14 mm blue LM393 comparator board with glass-encapsulated normally-open magnetic reed switch, threshold trimmer, and digital/analog outputs (3.3-5 V).
          - generic [ref=e1508]:
            - generic [ref=e1509]: Wiring only
            - generic [ref=e1510]: ₹101 · 3.5g
        - button "MPR121 12-Key Capacitive Touch Breakout MPR121 12-Key Capacitive Touch Breakout Black 12-channel I2C capacitive touch controller breakout (Adafruit 1982 layout) with onboard 3.3 V regulator and 5 V level-shifted I2C. Wiring only ₹668 · 2.5g" [ref=e1511] [cursor=pointer]:
          - img "MPR121 12-Key Capacitive Touch Breakout" [ref=e1512]
          - generic [ref=e1513]: MPR121 12-Key Capacitive Touch Breakout
          - generic [ref=e1518]: Black 12-channel I2C capacitive touch controller breakout (Adafruit 1982 layout) with onboard 3.3 V regulator and 5 V level-shifted I2C.
          - generic [ref=e1519]:
            - generic [ref=e1520]: Wiring only
            - generic [ref=e1521]: ₹668 · 2.5g
        - 'button "10-Segment LED Bar Graph (Red, 20-Pin DIP) 10-Segment LED Bar Graph (Red, 20-Pin DIP) Broadcom HDSP-48xx style 10-segment red LED bar graph display (25.4 x 10.16 mm, 20 loose DIP legs: anodes A1-A10 west, cathodes K1-K10 east). Wiring only ₹76 · 3g" [ref=e1522] [cursor=pointer]':
          - img "10-Segment LED Bar Graph (Red, 20-Pin DIP)" [ref=e1523]
          - generic [ref=e1524]: 10-Segment LED Bar Graph (Red, 20-Pin DIP)
          - generic [ref=e1529]: "Broadcom HDSP-48xx style 10-segment red LED bar graph display (25.4 x 10.16 mm, 20 loose DIP legs: anodes A1-A10 west, cathodes K1-K10 east)."
          - generic [ref=e1530]:
            - generic [ref=e1531]: Wiring only
            - generic [ref=e1532]: ₹76 · 3g
        - button "nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA) nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA) Long-range 2.4 GHz SPI transceiver with RF shield can, PA+LNA front-end, and external SMA whip antenna. Supply strictly 1.9-3.6 V; SPI pins tolerate 5 V. Wiring only ₹378 · 14g" [ref=e1533] [cursor=pointer]:
          - img "nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA)" [ref=e1534]
          - generic [ref=e1535]: nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA)
          - generic [ref=e1540]: Long-range 2.4 GHz SPI transceiver with RF shield can, PA+LNA front-end, and external SMA whip antenna. Supply strictly 1.9-3.6 V; SPI pins tolerate 5 V.
          - generic [ref=e1541]:
            - generic [ref=e1542]: Wiring only
            - generic [ref=e1543]: ₹378 · 14g
        - button "HC-12 433 MHz UART RF Transceiver HC-12 433 MHz UART RF Transceiver SI4463 + STM8S003 433 MHz transparent serial radio module with helical brass spring antenna (3.2-5.5 V supply, AT command SET pin). Wiring only ₹378 · 3.5g" [ref=e1544] [cursor=pointer]:
          - img "HC-12 433 MHz UART RF Transceiver" [ref=e1545]
          - generic [ref=e1546]: HC-12 433 MHz UART RF Transceiver
          - generic [ref=e1551]: SI4463 + STM8S003 433 MHz transparent serial radio module with helical brass spring antenna (3.2-5.5 V supply, AT command SET pin).
          - generic [ref=e1552]:
            - generic [ref=e1553]: Wiring only
            - generic [ref=e1554]: ₹378 · 3.5g
        - button "PN532 NFC RFID Module V3 (Red) PN532 NFC RFID Module V3 (Red) 13.56 MHz NFC/RFID reader-writer (Elechouse V3 red board) with etched loop antenna and DIP mode switch (shown in I2C mode; supports I2C, HSU, and SPI). Wiring only ₹546 · 8g" [ref=e1555] [cursor=pointer]:
          - img "PN532 NFC RFID Module V3 (Red)" [ref=e1556]
          - generic [ref=e1557]: PN532 NFC RFID Module V3 (Red)
          - generic [ref=e1562]: 13.56 MHz NFC/RFID reader-writer (Elechouse V3 red board) with etched loop antenna and DIP mode switch (shown in I2C mode; supports I2C, HSU, and SPI).
          - generic [ref=e1563]:
            - generic [ref=e1564]: Wiring only
            - generic [ref=e1565]: ₹546 · 8g
        - button "MCP2515 + TJA1050 CAN Bus Module MCP2515 + TJA1050 CAN Bus Module SPI-to-CAN 2.0B controller (MCP2515, 8 MHz crystal) + TJA1050 high-speed CAN transceiver with J1 120 ohm termination jumper and CANH/CANL screw terminal (5 V). Wiring only ₹210 · 8.5g" [ref=e1566] [cursor=pointer]:
          - img "MCP2515 + TJA1050 CAN Bus Module" [ref=e1567]
          - generic [ref=e1568]: MCP2515 + TJA1050 CAN Bus Module
          - generic [ref=e1573]: SPI-to-CAN 2.0B controller (MCP2515, 8 MHz crystal) + TJA1050 high-speed CAN transceiver with J1 120 ohm termination jumper and CANH/CANL screw terminal (5 V).
          - generic [ref=e1574]:
            - generic [ref=e1575]: Wiring only
            - generic [ref=e1576]: ₹210 · 8.5g
        - button "MAX485 TTL-to-RS485 Transceiver Module MAX485 TTL-to-RS485 Transceiver Module Half-duplex 5 V RS-485 transceiver module (SOIC-8 MAX485) with west TTL control pins, east power/bus header, and 2-pin 5.08 mm A/B screw terminal. Wiring only ₹101 · 5g" [ref=e1577] [cursor=pointer]:
          - img "MAX485 TTL-to-RS485 Transceiver Module" [ref=e1578]
          - generic [ref=e1579]: MAX485 TTL-to-RS485 Transceiver Module
          - generic [ref=e1584]: Half-duplex 5 V RS-485 transceiver module (SOIC-8 MAX485) with west TTL control pins, east power/bus header, and 2-pin 5.08 mm A/B screw terminal.
          - generic [ref=e1585]:
            - generic [ref=e1586]: Wiring only
            - generic [ref=e1587]: ₹101 · 5g
        - button "W5500 SPI Hardware Ethernet Module W5500 SPI Hardware Ethernet Module WIZnet W5500 hardwired TCP/IP SPI Ethernet module (55 x 28 mm blue board) with shielded RJ45 MagJack, 25 MHz crystal, and onboard AMS1117-3.3 regulator. 5 V tolerant SPI. Wiring only ₹462 · 16g" [ref=e1588] [cursor=pointer]:
          - img "W5500 SPI Hardware Ethernet Module" [ref=e1589]
          - generic [ref=e1590]: W5500 SPI Hardware Ethernet Module
          - generic [ref=e1595]: WIZnet W5500 hardwired TCP/IP SPI Ethernet module (55 x 28 mm blue board) with shielded RJ45 MagJack, 25 MHz crystal, and onboard AMS1117-3.3 regulator. 5 V tolerant SPI.
          - generic [ref=e1596]:
            - generic [ref=e1597]: Wiring only
            - generic [ref=e1598]: ₹462 · 16g
        - button "PCF8574 8-Bit I2C I/O Expander Module PCF8574 8-Bit I2C I/O Expander Module Red PCF8574T 8-bit quasi-bidirectional I2C GPIO expander (2.5-6 V) with daisy-chain I2C pass-through headers, A0-A2 address jumpers, and P0-P7 + INT. Wiring only ₹151 · 4.5g" [ref=e1599] [cursor=pointer]:
          - img "PCF8574 8-Bit I2C I/O Expander Module" [ref=e1600]
          - generic [ref=e1601]: PCF8574 8-Bit I2C I/O Expander Module
          - generic [ref=e1606]: Red PCF8574T 8-bit quasi-bidirectional I2C GPIO expander (2.5-6 V) with daisy-chain I2C pass-through headers, A0-A2 address jumpers, and P0-P7 + INT.
          - generic [ref=e1607]:
            - generic [ref=e1608]: Wiring only
            - generic [ref=e1609]: ₹151 · 4.5g
        - button "CD74HC4067 16-Channel Analog/Digital Mux Breakout CD74HC4067 16-Channel Analog/Digital Mux Breakout 16-channel bi-directional CMOS analog/digital multiplexer breakout (2.0-6.0 V, 16 channel pins C0-C15 + S0-S3 select, EN, and common SIG). Wiring only ₹126 · 3.5g" [ref=e1610] [cursor=pointer]:
          - img "CD74HC4067 16-Channel Analog/Digital Mux Breakout" [ref=e1611]
          - generic [ref=e1612]: CD74HC4067 16-Channel Analog/Digital Mux Breakout
          - generic [ref=e1617]: 16-channel bi-directional CMOS analog/digital multiplexer breakout (2.0-6.0 V, 16 channel pins C0-C15 + S0-S3 select, EN, and common SIG).
          - generic [ref=e1618]:
            - generic [ref=e1619]: Wiring only
            - generic [ref=e1620]: ₹126 · 3.5g
        - 'button "PC817 1-Channel Optocoupler Isolation Module PC817 1-Channel Optocoupler Isolation Module Galvanically isolated 1-channel PC817 phototransistor coupler module: 3.3-5 V isolated input (IN+/IN-) switching a 1.8-24 V output stage (VCC/OUT/GND). Wiring only ₹101 · 5.5g" [ref=e1621] [cursor=pointer]':
          - img "PC817 1-Channel Optocoupler Isolation Module" [ref=e1622]
          - generic [ref=e1623]: PC817 1-Channel Optocoupler Isolation Module
          - generic [ref=e1628]: "Galvanically isolated 1-channel PC817 phototransistor coupler module: 3.3-5 V isolated input (IN+/IN-) switching a 1.8-24 V output stage (VCC/OUT/GND)."
          - generic [ref=e1629]:
            - generic [ref=e1630]: Wiring only
            - generic [ref=e1631]: ₹101 · 5.5g
        - button "2-Pin Screw Terminal Block (5.08 mm) 2-Pin Screw Terminal Block (5.08 mm) Standalone blue KF301 2-way 5.08 mm pitch PCB screw terminal block (300 V / 10 A rated). Wiring only ₹17 · 2.5g" [ref=e1632] [cursor=pointer]:
          - img "2-Pin Screw Terminal Block (5.08 mm)" [ref=e1633]
          - generic [ref=e1634]: 2-Pin Screw Terminal Block (5.08 mm)
          - generic [ref=e1639]: Standalone blue KF301 2-way 5.08 mm pitch PCB screw terminal block (300 V / 10 A rated).
          - generic [ref=e1640]:
            - generic [ref=e1641]: Wiring only
            - generic [ref=e1642]: ₹17 · 2.5g
        - button "HC-SR04 Ultrasonic Sensor Mounting Bracket HC-SR04 Ultrasonic Sensor Mounting Bracket Blue acrylic L-mounting bracket sized to match the HC-SR04 (two 16.5 mm transducer cutouts at 26.0 mm pitch, four M1.6 sensor holes, two M3 base holes). Mechanical ₹84 · 5g" [ref=e1643] [cursor=pointer]:
          - img "HC-SR04 Ultrasonic Sensor Mounting Bracket" [ref=e1644]
          - generic [ref=e1645]: HC-SR04 Ultrasonic Sensor Mounting Bracket
          - generic [ref=e1650]: Blue acrylic L-mounting bracket sized to match the HC-SR04 (two 16.5 mm transducer cutouts at 26.0 mm pitch, four M1.6 sensor holes, two M3 base holes).
          - generic [ref=e1651]:
            - generic [ref=e1652]: Mechanical
            - generic [ref=e1653]: ₹84 · 5g
        - button "SIM800L Mini GSM/GPRS Cellular Module SIM800L Mini GSM/GPRS Cellular Module Red quad-band SIM800L GSM/GPRS module with underside micro-SIM tray, IPEX socket, and helical brass spring antenna. Supply strictly 3.4-4.4 V (3.7-4.2 V Li-ion, 2 A TX bursts); 2.8-3.3 V UART logic. Wiring only ₹546 · 5g" [ref=e1654] [cursor=pointer]:
          - img "SIM800L Mini GSM/GPRS Cellular Module" [ref=e1655]
          - generic [ref=e1656]: SIM800L Mini GSM/GPRS Cellular Module
          - generic [ref=e1661]: Red quad-band SIM800L GSM/GPRS module with underside micro-SIM tray, IPEX socket, and helical brass spring antenna. Supply strictly 3.4-4.4 V (3.7-4.2 V Li-ion, 2 A TX bursts); 2.8-3.3 V UART logic.
          - generic [ref=e1662]:
            - generic [ref=e1663]: Wiring only
            - generic [ref=e1664]: ₹546 · 5g
        - 'button "10 mm coin vibration motor (3 V) 10 mm coin vibration motor (3 V) Flat coin ERM motor, 10 x 2.7 mm, rated 3 V (2.5-3.5 V), about 60-85 mA. Drive it through a transistor with a diode across it, not straight from a pin. Red is +, blue is -. Wiring only: it does not buzz in the simulator. Wiring only ₹67 · 1g" [ref=e1665] [cursor=pointer]':
          - img "10 mm coin vibration motor (3 V)" [ref=e1666]
          - generic [ref=e1667]: 10 mm coin vibration motor (3 V)
          - generic [ref=e1672]: "Flat coin ERM motor, 10 x 2.7 mm, rated 3 V (2.5-3.5 V), about 60-85 mA. Drive it through a transistor with a diode across it, not straight from a pin. Red is +, blue is -. Wiring only: it does not buzz in the simulator."
          - generic [ref=e1673]:
            - generic [ref=e1674]: Wiring only
            - generic [ref=e1675]: ₹67 · 1g
        - 'button "DFPlayer Mini MP3 player (DFRobot DFR0299) DFPlayer Mini MP3 player (DFRobot DFR0299) Plays MP3 and WAV files from a microSD card, controlled over a 9600-baud 3.3 V UART (put 1 kOhm in series with RX from a 5 V board), two trigger inputs or resistor-ladder keys. 3.2-5 V. Drives a speaker up to 3 W on SPK1/SPK2 or line out on DAC_L/DAC_R; BUSY is low while playing. Wiring only: no sound in the simulator. Wiring only ₹252 · 2g" [ref=e1676] [cursor=pointer]':
          - img "DFPlayer Mini MP3 player (DFRobot DFR0299)" [ref=e1677]
          - generic [ref=e1678]: DFPlayer Mini MP3 player (DFRobot DFR0299)
          - generic [ref=e1683]: "Plays MP3 and WAV files from a microSD card, controlled over a 9600-baud 3.3 V UART (put 1 kOhm in series with RX from a 5 V board), two trigger inputs or resistor-ladder keys. 3.2-5 V. Drives a speaker up to 3 W on SPK1/SPK2 or line out on DAC_L/DAC_R; BUSY is low while playing. Wiring only: no sound in the simulator."
          - generic [ref=e1684]:
            - generic [ref=e1685]: Wiring only
            - generic [ref=e1686]: ₹252 · 2g
        - 'button "1-channel solid-state relay module (Omron G3MB-202P) 1-channel solid-state relay module (Omron G3MB-202P) Switches an AC load of 100-240 V at up to 2 A (zero-cross, with a 2 A fuse); not for DC loads, which it may not switch off. Powered from 4-6 V on DC+ / DC-; CH1 LOW turns it on (active low), and a 3.3 V board may not pull it fully off. Mains on the screw terminal is dangerous: keep it away from the bench wiring. Wiring only. Wiring only ₹252 · 13g" [ref=e1687] [cursor=pointer]':
          - img "1-channel solid-state relay module (Omron G3MB-202P)" [ref=e1688]
          - generic [ref=e1689]: 1-channel solid-state relay module (Omron G3MB-202P)
          - generic [ref=e1694]: "Switches an AC load of 100-240 V at up to 2 A (zero-cross, with a 2 A fuse); not for DC loads, which it may not switch off. Powered from 4-6 V on DC+ / DC-; CH1 LOW turns it on (active low), and a 3.3 V board may not pull it fully off. Mains on the screw terminal is dangerous: keep it away from the bench wiring. Wiring only."
          - generic [ref=e1695]:
            - generic [ref=e1696]: Wiring only
            - generic [ref=e1697]: ₹252 · 13g
        - 'button "Nokia 5110 LCD, 84 x 48 (PCD8544, red board) Nokia 5110 LCD, 84 x 48 (PCD8544, red board) Monochrome 84 x 48 graphic LCD with a blue backlight on SPI (RST, CE, DC, DIN, CLK). Rated as a 3.3 V module: some red boards take 5 V, many do not, so use level shifting from a 5 V board. LIGHT to GND turns the backlight on. Wiring only: the screen stays blank. Wiring only ₹252 · 9g" [ref=e1698] [cursor=pointer]':
          - img "Nokia 5110 LCD, 84 x 48 (PCD8544, red board)" [ref=e1699]
          - generic [ref=e1700]: Nokia 5110 LCD, 84 x 48 (PCD8544, red board)
          - generic [ref=e1705]: "Monochrome 84 x 48 graphic LCD with a blue backlight on SPI (RST, CE, DC, DIN, CLK). Rated as a 3.3 V module: some red boards take 5 V, many do not, so use level shifting from a 5 V board. LIGHT to GND turns the backlight on. Wiring only: the screen stays blank."
          - generic [ref=e1706]:
            - generic [ref=e1707]: Wiring only
            - generic [ref=e1708]: ₹252 · 9g
        - 'button "Push-pull solenoid JF-0530B, 5 V Push-pull solenoid JF-0530B, 5 V Open-frame solenoid: the coil pulls the 6 mm plunger in (about 10 mm stroke, about 5 N at full current) and the spring pushes it back. 5 V coil drawing roughly an amp: switch it with a MOSFET and put a diode across it, and only power it for a few seconds at a time. The leads have no polarity. Wiring only: the plunger does not move in the simulator. Wiring only ₹336 · 27g" [ref=e1709] [cursor=pointer]':
          - img "Push-pull solenoid JF-0530B, 5 V" [ref=e1710]
          - generic [ref=e1711]: Push-pull solenoid JF-0530B, 5 V
          - generic [ref=e1716]: "Open-frame solenoid: the coil pulls the 6 mm plunger in (about 10 mm stroke, about 5 N at full current) and the spring pushes it back. 5 V coil drawing roughly an amp: switch it with a MOSFET and put a diode across it, and only power it for a few seconds at a time. The leads have no polarity. Wiring only: the plunger does not move in the simulator."
          - generic [ref=e1717]:
            - generic [ref=e1718]: Wiring only
            - generic [ref=e1719]: ₹336 · 27g
        - button "BTS7960 43 A H-bridge motor driver (IBT-2) BTS7960 43 A H-bridge motor driver (IBT-2) One big brushed DC motor at 6-27 V, up to 43 A peak (the chips limit it there). RPWM drives forward, LPWM reverse; R_EN and L_EN must be HIGH for each side to work. R_IS / L_IS give a small current proportional to the load (put 1 kOhm to GND). VCC is the 3.3-5 V logic supply; GND is joined to B- on the board. Wiring only. Wiring only ₹504 · 66g" [ref=e1720] [cursor=pointer]:
          - img "BTS7960 43 A H-bridge motor driver (IBT-2)" [ref=e1721]
          - generic [ref=e1722]: BTS7960 43 A H-bridge motor driver (IBT-2)
          - generic [ref=e1727]: One big brushed DC motor at 6-27 V, up to 43 A peak (the chips limit it there). RPWM drives forward, LPWM reverse; R_EN and L_EN must be HIGH for each side to work. R_IS / L_IS give a small current proportional to the load (put 1 kOhm to GND). VCC is the 3.3-5 V logic supply; GND is joined to B- on the board. Wiring only.
          - generic [ref=e1728]:
            - generic [ref=e1729]: Wiring only
            - generic [ref=e1730]: ₹504 · 66g
        - button "Cytron MDD10A dual 10 A motor driver (Rev2.0) Cytron MDD10A dual 10 A motor driver (Rev2.0) Two brushed DC motors at 5-30 V, 10 A each continuous (30 A for up to 10 s). Each motor takes a DIR and a PWM input (3.3 V or 5 V logic, up to 20 kHz); PWM LOW stops it. Test buttons on the board drive each motor by hand. Use a battery, not a bench supply, for motors. Wiring only. Wiring only ₹1,176 · 55g" [ref=e1731] [cursor=pointer]:
          - img "Cytron MDD10A dual 10 A motor driver (Rev2.0)" [ref=e1732]
          - generic [ref=e1733]: Cytron MDD10A dual 10 A motor driver (Rev2.0)
          - generic [ref=e1738]: Two brushed DC motors at 5-30 V, 10 A each continuous (30 A for up to 10 s). Each motor takes a DIR and a PWM input (3.3 V or 5 V logic, up to 20 kHz); PWM LOW stops it. Test buttons on the board drive each motor by hand. Use a battery, not a bench supply, for motors. Wiring only.
          - generic [ref=e1739]:
            - generic [ref=e1740]: Wiring only
            - generic [ref=e1741]: ₹1,176 · 55g
        - 'button "30 A brushless ESC with 5 V BEC (2-4S, SimonK) 30 A brushless ESC with 5 V BEC (2-4S, SimonK) Runs one brushless motor from a 2-4S LiPo (7.4-16.8 V), 30 A continuous, 35 A for 10 s. Controlled like a servo: 50-490 Hz pulses of 1-2 ms on the signal wire, after the arming beeps. The red wire of the servo lead is a 5 V 2 A BEC output: do not join it to another 5 V supply. Swap any two motor leads to reverse the motor. Wiring only. Wiring only ₹1,008 · 24g" [ref=e1742] [cursor=pointer]':
          - img "30 A brushless ESC with 5 V BEC (2-4S, SimonK)" [ref=e1743]
          - generic [ref=e1744]: 30 A brushless ESC with 5 V BEC (2-4S, SimonK)
          - generic [ref=e1749]: "Runs one brushless motor from a 2-4S LiPo (7.4-16.8 V), 30 A continuous, 35 A for 10 s. Controlled like a servo: 50-490 Hz pulses of 1-2 ms on the signal wire, after the arming beeps. The red wire of the servo lead is a 5 V 2 A BEC output: do not join it to another 5 V supply. Swap any two motor leads to reverse the motor. Wiring only."
          - generic [ref=e1750]:
            - generic [ref=e1751]: Wiring only
            - generic [ref=e1752]: ₹1,008 · 24g
        - 'button "40 x 40 x 10 mm cooling fan, 5 V (4010) 40 x 40 x 10 mm cooling fan, 5 V (4010) Brushless 5 V fan, about 0.14 A and 5000 rpm, two wires (no speed signal). Red to +5 V, black to GND; switch it with a transistor or MOSFET from a pin, not straight from the pin. Mount with four screws 32 mm apart. Wiring only: the blades do not turn in the simulator. Wiring only ₹210 · 14g" [ref=e1753] [cursor=pointer]':
          - img "40 x 40 x 10 mm cooling fan, 5 V (4010)" [ref=e1754]
          - generic [ref=e1755]: 40 x 40 x 10 mm cooling fan, 5 V (4010)
          - generic [ref=e1760]: "Brushless 5 V fan, about 0.14 A and 5000 rpm, two wires (no speed signal). Red to +5 V, black to GND; switch it with a transistor or MOSFET from a pin, not straight from the pin. Mount with four screws 32 mm apart. Wiring only: the blades do not turn in the simulator."
          - generic [ref=e1761]:
            - generic [ref=e1762]: Wiring only
            - generic [ref=e1763]: ₹210 · 14g
        - 'button "Mini submersible water pump, 3-5 V (JT-DC3W) Mini submersible water pump, 3-5 V (JT-DC3W) Small horizontal pump for 7.5 mm tubing, 80-120 L/h, lifts water up to about 0.4-1.1 m, 130-220 mA at 3-5 V. Use it under water only (running dry wears it out). Switch it with a transistor, MOSFET or relay, with a diode across it. Red is +. Wiring only: no water moves in the simulator. Wiring only ₹168 · 30g" [ref=e1764] [cursor=pointer]':
          - img "Mini submersible water pump, 3-5 V (JT-DC3W)" [ref=e1765]
          - generic [ref=e1766]: Mini submersible water pump, 3-5 V (JT-DC3W)
          - generic [ref=e1771]: "Small horizontal pump for 7.5 mm tubing, 80-120 L/h, lifts water up to about 0.4-1.1 m, 130-220 mA at 3-5 V. Use it under water only (running dry wears it out). Switch it with a transistor, MOSFET or relay, with a diode across it. Red is +. Wiring only: no water moves in the simulator."
          - generic [ref=e1772]:
            - generic [ref=e1773]: Wiring only
            - generic [ref=e1774]: ₹168 · 30g
        - 'button "DS3218 20 kg digital servo (DSSERVO, IP66) DS3218 20 kg digital servo (DSSERVO, IP66) Standard-size metal-gear digital servo, 18 kg-cm at 5 V and 21.5 kg-cm at 6.8 V, 180 degrees for 500-2500 us pulses at 50-330 Hz. Same three wires as the MG996R. Stalled it draws up to about 2.2 A: give it its own 5-6.8 V supply with a common GND, not 2S LiPo directly. Wiring only: the horn does not move in the simulator. Wiring only ₹1,008 · 60g" [ref=e1775] [cursor=pointer]':
          - img "DS3218 20 kg digital servo (DSSERVO, IP66)" [ref=e1776]
          - generic [ref=e1777]: DS3218 20 kg digital servo (DSSERVO, IP66)
          - generic [ref=e1782]: "Standard-size metal-gear digital servo, 18 kg-cm at 5 V and 21.5 kg-cm at 6.8 V, 180 degrees for 500-2500 us pulses at 50-330 Hz. Same three wires as the MG996R. Stalled it draws up to about 2.2 A: give it its own 5-6.8 V supply with a common GND, not 2S LiPo directly. Wiring only: the horn does not move in the simulator."
          - generic [ref=e1783]:
            - generic [ref=e1784]: Wiring only
            - generic [ref=e1785]: ₹1,008 · 60g
        - 'button "PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker A 2 x 3 W class-D amplifier board (2.5-5.5 V, volume knob) with a 40 mm 8 ohm speaker soldered to its left output; the right output R+/R- is free for a second speaker. Feed audio into L or R against G (a DAC pin, or a PWM pin through a divider). Never join an output to GND or the two minus outputs together. Wiring only: no sound in the simulator. Wiring only ₹252 · 22g" [ref=e1786] [cursor=pointer]':
          - img "PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker" [ref=e1787]
          - generic [ref=e1788]: PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker
          - generic [ref=e1793]: "A 2 x 3 W class-D amplifier board (2.5-5.5 V, volume knob) with a 40 mm 8 ohm speaker soldered to its left output; the right output R+/R- is free for a second speaker. Feed audio into L or R against G (a DAC pin, or a PWM pin through a divider). Never join an output to GND or the two minus outputs together. Wiring only: no sound in the simulator."
          - generic [ref=e1794]:
            - generic [ref=e1795]: Wiring only
            - generic [ref=e1796]: ₹252 · 22g
        - 'button "MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16) MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16) Four 8 x 8 red matrices, each with its own MAX7219, chained into one 32 x 8 display on DIN / CS / CLK (MD_Parola, MD_MAX72XX, LedControl). 5 V; up to about 320 mA with every LED lit, so feed long chains from their own 5 V. The east pins chain to the next module. Wiring only: the LEDs stay dark. Wiring only ₹504 · 40g" [ref=e1797] [cursor=pointer]':
          - img "MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16)" [ref=e1798]
          - generic [ref=e1799]: MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16)
          - generic [ref=e1804]: "Four 8 x 8 red matrices, each with its own MAX7219, chained into one 32 x 8 display on DIN / CS / CLK (MD_Parola, MD_MAX72XX, LedControl). 5 V; up to about 320 mA with every LED lit, so feed long chains from their own 5 V. The east pins chain to the next module. Wiring only: the LEDs stay dark."
          - generic [ref=e1805]:
            - generic [ref=e1806]: Wiring only
            - generic [ref=e1807]: ₹504 · 40g
        - 'button "1.28\" round TFT, 240 x 240 (GC9A01, round board) 1.28\" round TFT, 240 x 240 (GC9A01, round board) Round IPS colour screen, 32.4 mm across, on 4-wire SPI (SCL, SDA, DC, CS, RST) with the GC9A01 driver (TFT_eSPI, Adafruit GC9A01A). VCC takes 3-5 V on this board, but the GC9A01 is a 3.3 V chip: drive the signal pins at 3.3 V (an ESP32 or Pico directly, a level shifter from a 5 V board). The backlight is always on. Wiring only: the screen stays blank. Wiring only ₹336 · 8g" [ref=e1808] [cursor=pointer]':
          - img "1.28\" round TFT, 240 x 240 (GC9A01, round board)" [ref=e1809]
          - generic [ref=e1810]: 1.28" round TFT, 240 x 240 (GC9A01, round board)
          - generic [ref=e1815]: "Round IPS colour screen, 32.4 mm across, on 4-wire SPI (SCL, SDA, DC, CS, RST) with the GC9A01 driver (TFT_eSPI, Adafruit GC9A01A). VCC takes 3-5 V on this board, but the GC9A01 is a 3.3 V chip: drive the signal pins at 3.3 V (an ESP32 or Pico directly, a level shifter from a 5 V board). The backlight is always on. Wiring only: the screen stays blank."
          - generic [ref=e1816]:
            - generic [ref=e1817]: Wiring only
            - generic [ref=e1818]: ₹336 · 8g
        - 'button "2.9\" e-paper module, 296 x 128 (Waveshare, black and white) 2.9\" e-paper module, 296 x 128 (Waveshare, black and white) Black-and-white e-ink panel that keeps its picture with the power off; a full refresh takes about 3 s, a partial one 0.6 s. SPI (DIN, CLK, CS, DC) plus RST and BUSY (high while it is busy: wait for it). The Waveshare board takes 3.3 V or 5 V. Wiring only: the panel stays blank. Wiring only ₹1,344 · 15g" [ref=e1819] [cursor=pointer]':
          - img "2.9\" e-paper module, 296 x 128 (Waveshare, black and white)" [ref=e1820]
          - generic [ref=e1821]: 2.9" e-paper module, 296 x 128 (Waveshare, black and white)
          - generic [ref=e1826]: "Black-and-white e-ink panel that keeps its picture with the power off; a full refresh takes about 3 s, a partial one 0.6 s. SPI (DIN, CLK, CS, DC) plus RST and BUSY (high while it is busy: wait for it). The Waveshare board takes 3.3 V or 5 V. Wiring only: the panel stays blank."
          - generic [ref=e1827]:
            - generic [ref=e1828]: Wiring only
            - generic [ref=e1829]: ₹1,344 · 15g
        - button "ESP32 DevKit V1 ESP32 DevKit V1 Dual-core Wi-Fi MCU (3.3 V logic, 5 V VIN). Runs RoboForge virtual HAL sketches. Virtual sketch HAL ₹672 · 12g" [ref=e1830] [cursor=pointer]:
          - img "ESP32 DevKit V1" [ref=e1831]
          - generic [ref=e1832]: ESP32 DevKit V1
          - generic [ref=e1837]: Dual-core Wi-Fi MCU (3.3 V logic, 5 V VIN). Runs RoboForge virtual HAL sketches.
          - generic [ref=e1838]:
            - generic "Arduino C++ subset and explicit HAL calls. CPU instructions and radio are outside this model." [ref=e1839]: Virtual sketch HAL
            - generic [ref=e1840]: ₹672 · 12g
        - button "F7 FC + 45A 4-in-1 ESC Stack F7 FC + 45A 4-in-1 ESC Stack 30.5x30.5 mm drone flight controller + 4-in-1 BLHeli32 ESC stack (3S–6S LiPo, 5V BEC). Quad drive model ₹5,712 · 24g" [ref=e1841] [cursor=pointer]:
          - img "F7 FC + 45A 4-in-1 ESC Stack" [ref=e1842]
          - generic [ref=e1843]: F7 FC + 45A 4-in-1 ESC Stack
          - generic [ref=e1848]: 30.5x30.5 mm drone flight controller + 4-in-1 BLHeli32 ESC stack (3S–6S LiPo, 5V BEC).
          - generic [ref=e1849]:
            - generic "The arena drives the four-motor model. Flight-controller firmware and ESC protocol are outside this model." [ref=e1850]: Quad drive model
            - generic [ref=e1851]: ₹5,712 · 24g
        - button "DRV8833 Dual Motor Driver DRV8833 Dual Motor Driver Dual H-Bridge DC driver (2.7–10.8 V VM, 1.5 A/ch). Drives left and right motors via PWM. Motor output behavior ₹294 · 6g" [ref=e1852] [cursor=pointer]:
          - img "DRV8833 Dual Motor Driver" [ref=e1853]
          - generic [ref=e1854]: DRV8833 Dual Motor Driver
          - generic [ref=e1859]: Dual H-Bridge DC driver (2.7–10.8 V VM, 1.5 A/ch). Drives left and right motors via PWM.
          - generic [ref=e1860]:
            - generic "GPIO duty and direction drive the motor model." [ref=e1861]: Motor output behavior
            - generic [ref=e1862]: ₹294 · 6g
        - button "MPU6050 6-Axis IMU MPU6050 6-Axis IMU I2C gyro + accelerometer (3.3 V power, AD0 to GND). Provides live heading yaw & rate. Synthetic yaw ₹269 · 3g" [ref=e1863] [cursor=pointer]:
          - img "MPU6050 6-Axis IMU" [ref=e1864]
          - generic [ref=e1865]: MPU6050 6-Axis IMU
          - generic [ref=e1870]: I2C gyro + accelerometer (3.3 V power, AD0 to GND). Provides live heading yaw & rate.
          - generic [ref=e1871]:
            - generic "The virtual IMU helper reports simulated yaw and yaw rate." [ref=e1872]: Synthetic yaw
            - generic [ref=e1873]: ₹269 · 3g
        - button "HC-SR04 Ultrasonic Sensor HC-SR04 Ultrasonic Sensor Forward rangefinder (2–400 cm). 5 V ECHO requires a resistor divider into 3.3 V ESP32 pins. Synthetic range ₹210 · 9g" [ref=e1874] [cursor=pointer]:
          - img "HC-SR04 Ultrasonic Sensor" [ref=e1875]
          - generic [ref=e1876]: HC-SR04 Ultrasonic Sensor
          - generic [ref=e1881]: Forward rangefinder (2–400 cm). 5 V ECHO requires a resistor divider into 3.3 V ESP32 pins.
          - generic [ref=e1882]:
            - generic "Distance comes from the bench input or the arena ray model." [ref=e1883]: Synthetic range
            - generic [ref=e1884]: ₹210 · 9g
        - button "0.96\" OLED I2C Display 0.96\" OLED I2C Display 128x64 SSD1306 I2C screen at address 0x3C (yellow top band, blue below). Shows what the sketch draws with the Adafruit_SSD1306 library, or the oled.println() shortcut. Display library behavior ₹378 · 5g" [ref=e1885] [cursor=pointer]:
          - img "0.96\" OLED I2C Display" [ref=e1886]
          - generic [ref=e1887]: 0.96" OLED I2C Display
          - generic [ref=e1892]: 128x64 SSD1306 I2C screen at address 0x3C (yellow top band, blue below). Shows what the sketch draws with the Adafruit_SSD1306 library, or the oled.println() shortcut.
          - generic [ref=e1893]:
            - generic "Supported Adafruit_SSD1306 and Adafruit_GFX calls draw to a framebuffer." [ref=e1894]: Display library behavior
            - generic [ref=e1895]: ₹378 · 5g
        - 'button "16x2 Character LCD (I2C backpack) 16x2 Character LCD (I2C backpack) HD44780 1602 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Drive it with LiquidCrystal_I2C: lcd.init(), lcd.backlight(), lcd.print(). Display library behavior ₹269 · 35g" [ref=e1896] [cursor=pointer]':
          - img "16x2 Character LCD (I2C backpack)" [ref=e1897]
          - generic [ref=e1898]: 16x2 Character LCD (I2C backpack)
          - generic [ref=e1903]: "HD44780 1602 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Drive it with LiquidCrystal_I2C: lcd.init(), lcd.backlight(), lcd.print()."
          - generic [ref=e1904]:
            - generic "Supported LiquidCrystal_I2C calls drive the character buffer." [ref=e1905]: Display library behavior
            - generic [ref=e1906]: ₹269 · 35g
        - button "20x4 Character LCD (I2C backpack) 20x4 Character LCD (I2C backpack) HD44780 2004 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Rows 0-3; text past column 19 of row 0 continues on row 2, as on the real controller. Display library behavior ₹462 · 62g" [ref=e1907] [cursor=pointer]:
          - img "20x4 Character LCD (I2C backpack)" [ref=e1908]
          - generic [ref=e1909]: 20x4 Character LCD (I2C backpack)
          - generic [ref=e1914]: HD44780 2004 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Rows 0-3; text past column 19 of row 0 continues on row 2, as on the real controller.
          - generic [ref=e1915]:
            - generic "Supported LiquidCrystal_I2C calls drive the character buffer." [ref=e1916]: Display library behavior
            - generic [ref=e1917]: ₹462 · 62g
        - button "ESP32-CAM (GC2145) ESP32-CAM (GC2145) Wi-Fi camera board (5 V & GND only). Unlocks live First-Person Rover Camera PiP in Arena. Synthetic camera view ₹798 · 11g" [ref=e1918] [cursor=pointer]:
          - img "ESP32-CAM (GC2145)" [ref=e1919]
          - generic [ref=e1920]: ESP32-CAM (GC2145)
          - generic [ref=e1925]: Wi-Fi camera board (5 V & GND only). Unlocks live First-Person Rover Camera PiP in Arena.
          - generic [ref=e1926]:
            - generic "Power enables an arena view. Camera firmware and Wi-Fi are outside this model." [ref=e1927]: Synthetic camera view
            - generic [ref=e1928]: ₹798 · 11g
        - button "Tactile Push Button (6mm) Tactile Push Button (6mm) Momentary switch — click in 3D while running to trigger digitalRead() on its wired GPIO. Switch input behavior ₹13 · 1g" [ref=e1929] [cursor=pointer]:
          - img "Tactile Push Button (6mm)" [ref=e1930]
          - generic [ref=e1931]: Tactile Push Button (6mm)
          - generic [ref=e1936]: Momentary switch — click in 3D while running to trigger digitalRead() on its wired GPIO.
          - generic [ref=e1937]:
            - generic "Press and release feed a virtual GPIO input." [ref=e1938]: Switch input behavior
            - generic [ref=e1939]: ₹13 · 1g
        - button "TT DC Gearmotor + Wheel TT DC Gearmotor + Wheel 6 V brushed gearmotor with 65 mm treaded tire. Spins visually on bench and drives rover in Arena. Wheel drive behavior ₹336 · 48g" [ref=e1940] [cursor=pointer]:
          - img "TT DC Gearmotor + Wheel" [ref=e1941]
          - generic [ref=e1942]: TT DC Gearmotor + Wheel
          - generic [ref=e1947]: 6 V brushed gearmotor with 65 mm treaded tire. Spins visually on bench and drives rover in Arena.
          - generic [ref=e1948]:
            - generic "Speed and direction respond to the driver and arena settings." [ref=e1949]: Wheel drive behavior
            - generic [ref=e1950]: ₹336 · 48g
        - button "2207 1950KV Motor + 5\" Prop 2207 1950KV Motor + 5\" Prop Brushless FPV motor with visible copper stator, blue M5 locknut & 5\" 3-blade prop. Propeller drive behavior ₹1,386 · 34g" [ref=e1951] [cursor=pointer]:
          - img "2207 1950KV Motor + 5\" Prop" [ref=e1952]
          - generic [ref=e1953]: 2207 1950KV Motor + 5" Prop
          - generic [ref=e1958]: Brushless FPV motor with visible copper stator, blue M5 locknut & 5" 3-blade prop.
          - generic [ref=e1959]:
            - generic "Propeller state follows the quad model. Bench thrust and loaded current are estimates." [ref=e1960]: Propeller drive behavior
            - generic [ref=e1961]: ₹1,386 · 34g
        - button "2S Li-Ion Pack (7.4V 2200mAh) 2S Li-Ion Pack (7.4V 2200mAh) 2-cell 18650 pack (7.4 V nominal). Wire through LM2596 buck before 5 V electronics. Wiring only ₹1,008 · 95g" [ref=e1962] [cursor=pointer]:
          - img "2S Li-Ion Pack (7.4V 2200mAh)" [ref=e1963]
          - generic [ref=e1964]: 2S Li-Ion Pack (7.4V 2200mAh)
          - generic [ref=e1969]: 2-cell 18650 pack (7.4 V nominal). Wire through LM2596 buck before 5 V electronics.
          - generic [ref=e1970]:
            - generic [ref=e1971]: Wiring only
            - generic [ref=e1972]: ₹1,008 · 95g
        - button "6S LiPo 1100mAh (22.2V XT60) 6S LiPo 1100mAh (22.2V XT60) High-discharge 6S 100C FPV flight pack with yellow XT60 connector and battery strap. Wiring only ₹2,352 · 195g" [ref=e1973] [cursor=pointer]:
          - img "6S LiPo 1100mAh (22.2V XT60)" [ref=e1974]
          - generic [ref=e1975]: 6S LiPo 1100mAh (22.2V XT60)
          - generic [ref=e1980]: High-discharge 6S 100C FPV flight pack with yellow XT60 connector and battery strap.
          - generic [ref=e1981]:
            - generic [ref=e1982]: Wiring only
            - generic [ref=e1983]: ₹2,352 · 195g
        - button "LM2596 Buck Converter (5.2V) LM2596 Buck Converter (5.2V) Step-down regulator set to 5.2 V output (up to 3 A) from the 2S Li-ion pack. Wiring only ₹185 · 12g" [ref=e1984] [cursor=pointer]:
          - img "LM2596 Buck Converter (5.2V)" [ref=e1985]
          - generic [ref=e1986]: LM2596 Buck Converter (5.2V)
          - generic [ref=e1991]: Step-down regulator set to 5.2 V output (up to 3 A) from the 2S Li-ion pack.
          - generic [ref=e1992]:
            - generic [ref=e1993]: Wiring only
            - generic [ref=e1994]: ₹185 · 12g
        - button "Resistor 10 kOhm (1/4W) Resistor 10 kOhm (1/4W) Axial 10 kOhm resistor for LED current limiting or HC-SR04 5V->3.3V ECHO voltage divider. Wiring only ₹4 · 1g" [ref=e1995] [cursor=pointer]:
          - img "Resistor 10 kOhm (1/4W)" [ref=e1996]
          - generic [ref=e1997]: Resistor 10 kOhm (1/4W)
          - generic [ref=e2002]: Axial 10 kOhm resistor for LED current limiting or HC-SR04 5V->3.3V ECHO voltage divider.
          - generic [ref=e2003]:
            - generic [ref=e2004]: Wiring only
            - generic [ref=e2005]: ₹4 · 1g
        - button "5mm Status LED 5mm Status LED Visual indicator LED. Glows proportionally to GPIO PWM; requires a series resistor. LED output behavior ₹8 · 1g" [ref=e2006] [cursor=pointer]:
          - img "5mm Status LED" [ref=e2007]
          - generic [ref=e2008]: 5mm Status LED
          - generic [ref=e2013]: Visual indicator LED. Glows proportionally to GPIO PWM; requires a series resistor.
          - generic [ref=e2014]:
            - generic "Brightness follows the virtual pin state." [ref=e2015]: LED output behavior
            - generic [ref=e2016]: ₹8 · 1g
        - 'button "Solder Splice (heat-shrink) Solder Splice (heat-shrink) Joins several wires into one: the jumpers are soldered together and covered with heat-shrink. Use it to share a signal or a supply (I2C, 3V3, GND), since a header pin takes only one jumper. Wiring only ₹4 · 0.3g" [ref=e2017] [cursor=pointer]':
          - img "Solder Splice (heat-shrink)" [ref=e2018]
          - generic [ref=e2019]: Solder Splice (heat-shrink)
          - generic [ref=e2024]: "Joins several wires into one: the jumpers are soldered together and covered with heat-shrink. Use it to share a signal or a supply (I2C, 3V3, GND), since a header pin takes only one jumper."
          - generic [ref=e2025]:
            - generic [ref=e2026]: Wiring only
            - generic [ref=e2027]: ₹4 · 0.3g
        - button "1000uF 16V Electrolytic Cap 1000uF 16V Electrolytic Cap Bulk decoupling capacitor across DRV8833 VM/GND to suppress motor startup brownouts. Wiring only ₹29 · 4g" [ref=e2028] [cursor=pointer]:
          - img "1000uF 16V Electrolytic Cap" [ref=e2029]
          - generic [ref=e2030]: 1000uF 16V Electrolytic Cap
          - generic [ref=e2035]: Bulk decoupling capacitor across DRV8833 VM/GND to suppress motor startup brownouts.
          - generic [ref=e2036]:
            - generic [ref=e2037]: Wiring only
            - generic [ref=e2038]: ₹29 · 4g
        - button "2WD Carbon Rover Chassis Deck 2WD Carbon Rover Chassis Deck 3 mm twill carbon 2WD deck with TT motor brackets, M3 hole grid, slots and red anodised standoffs. Mechanical ₹1,176 · 115g" [ref=e2039] [cursor=pointer]:
          - img "2WD Carbon Rover Chassis Deck" [ref=e2040]
          - generic [ref=e2041]: 2WD Carbon Rover Chassis Deck
          - generic [ref=e2046]: 3 mm twill carbon 2WD deck with TT motor brackets, M3 hole grid, slots and red anodised standoffs.
          - generic [ref=e2047]:
            - generic [ref=e2048]: Mechanical
            - generic [ref=e2049]: ₹1,176 · 115g
        - button "5-Inch Carbon Freestyle X-Frame 5-Inch Carbon Freestyle X-Frame True-X 5-inch carbon-fiber quadcopter frame with red anodized aluminum standoffs & top plate. Mechanical ₹3,528 · 118g" [ref=e2050] [cursor=pointer]:
          - img "5-Inch Carbon Freestyle X-Frame" [ref=e2051]
          - generic [ref=e2052]: 5-Inch Carbon Freestyle X-Frame
          - generic [ref=e2057]: True-X 5-inch carbon-fiber quadcopter frame with red anodized aluminum standoffs & top plate.
          - generic [ref=e2058]:
            - generic [ref=e2059]: Mechanical
            - generic [ref=e2060]: ₹3,528 · 118g
        - button "5.8GHz FPV Antenna + TPU Mount 5.8GHz FPV Antenna + TPU Mount Circularly polarized pagoda VTX antenna in a 3D-printed bright orange TPU tail mount. Wiring only ₹1,218 · 11g" [ref=e2061] [cursor=pointer]:
          - img "5.8GHz FPV Antenna + TPU Mount" [ref=e2062]
          - generic [ref=e2063]: 5.8GHz FPV Antenna + TPU Mount
          - generic [ref=e2068]: Circularly polarized pagoda VTX antenna in a 3D-printed bright orange TPU tail mount.
          - generic [ref=e2069]:
            - generic [ref=e2070]: Wiring only
            - generic [ref=e2071]: ₹1,218 · 11g
    - generic [ref=e2072]:
      - toolbar "CAD Workbench Tools" [ref=e2073]:
        - button "Box" [ref=e2074] [cursor=pointer]
        - button "Cylinder" [ref=e2080] [cursor=pointer]
        - button "Standoff" [ref=e2085] [cursor=pointer]
        - button "CF Plate" [ref=e2089] [cursor=pointer]
        - button "Select" [ref=e2096] [cursor=pointer]
        - button "Wire" [ref=e2100] [cursor=pointer]
        - button "Move" [ref=e2108] [cursor=pointer]
        - button "Lift" [ref=e2117] [cursor=pointer]
        - button "Turn" [ref=e2124] [cursor=pointer]
        - button "+15°" [disabled] [ref=e2130]
        - button "Copy" [disabled] [ref=e2135]
        - button "Delete" [disabled] [ref=e2140]
        - button "Measure" [ref=e2149] [cursor=pointer]
        - button "CoM" [ref=e2157] [cursor=pointer]
      - generic [ref=e2165]:
        - generic [ref=e2168]:
          - button "Browser 20 items" [ref=e2170] [cursor=pointer]:
            - strong [ref=e2177]: Browser
            - generic [ref=e2178]: 20 items
          - generic [ref=e2181]:
            - generic [ref=e2182]:
              - generic [ref=e2183]: HC-SR04 TARGET
              - generic [ref=e2184]: 85 cm
            - slider [ref=e2185]: "85"
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e2187] [cursor=pointer]:
          - img [ref=e2188]: XYZ
        - generic [ref=e2195]:
          - button "Iso" [ref=e2196] [cursor=pointer]
          - button "Top" [ref=e2197] [cursor=pointer]
          - button "Front" [ref=e2198] [cursor=pointer]
          - button "Right" [ref=e2199] [cursor=pointer]
          - button "Fit" [ref=e2200] [cursor=pointer]
          - button "Mat" [ref=e2201] [cursor=pointer]
          - button "Zoom out" [ref=e2202] [cursor=pointer]
          - button "Zoom in" [ref=e2205] [cursor=pointer]
    - region "Project tools" [ref=e2209]:
      - separator "Resize the side panel" [ref=e2210]
      - group "Project panels" [ref=e2211]:
        - button "Inspect" [pressed] [ref=e2212] [cursor=pointer]
        - button "Design" [ref=e2215] [cursor=pointer]
        - button "Code" [ref=e2222] [cursor=pointer]
        - button "Serial" [ref=e2227] [cursor=pointer]
        - button "Scope" [ref=e2231] [cursor=pointer]
        - button "Map" [ref=e2234] [cursor=pointer]
        - button "Twin" [ref=e2239] [cursor=pointer]
      - generic [ref=e2250]:
        - group [ref=e2251]:
          - generic "Wire by pin" [ref=e2252]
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
        - generic [ref=e2253]: Select a part or a wire on the 3D bench to inspect cable cut-length, color, mm coordinates, or pins.
        - generic [ref=e2254]:
          - button "Circuit checks All clear" [ref=e2255] [cursor=pointer]:
            - generic [ref=e2256]: Circuit checks
            - generic [ref=e2259]: All clear
          - generic [ref=e2260]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e2266]:
    - generic [ref=e2267]:
      - generic [ref=e2268]:
        - text: Units
        - strong [ref=e2269]: mm
      - generic [ref=e2270]:
        - text: Snap
        - strong [ref=e2271]: "1"
      - generic [ref=e2272]:
        - text: Turn
        - strong [ref=e2273]: 15°
      - generic [ref=e2274]: X 0.0 · Y 0.0
      - generic [ref=e2275]:
        - text: Parts
        - strong [ref=e2276]: "20"
      - generic [ref=e2277]: Nothing selected
    - generic [ref=e2278]:
      - generic [ref=e2279]:
        - text: Mass
        - strong [ref=e2280]: 373 g
      - generic [ref=e2281]:
        - text: Est.
        - strong [ref=e2282]: ₹5,729
      - generic [ref=e2283]: No problems
```

# Test source

```ts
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
> 109 |   expect(findings.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
      |                                                                                          ^ Error: expect(received).toEqual(expected) // deep equality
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