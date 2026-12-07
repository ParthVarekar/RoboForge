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
  - main [ref=e56]:
    - complementary "Parts library" [ref=e57]:
      - group "Parts library panels" [ref=e58]:
        - button "Parts" [pressed] [ref=e59] [cursor=pointer]
        - button "Shapes" [ref=e60] [cursor=pointer]
        - button "Tasks 8/8" [ref=e61] [cursor=pointer]:
          - text: Tasks
          - generic [ref=e62]: 8/8
      - generic [ref=e63]:
        - generic [ref=e64]: Click a component to add it, or drag it onto the 3D bench.
        - textbox "Search parts" [ref=e65]:
          - /placeholder: "Search parts: ESP32, OLED, motor..."
        - generic [ref=e66]:
          - button "All 180" [ref=e67] [cursor=pointer]
          - button "Controllers" [ref=e68] [cursor=pointer]
          - button "Drivers" [ref=e69] [cursor=pointer]
          - button "Sensors" [ref=e70] [cursor=pointer]
          - button "Displays" [ref=e71] [cursor=pointer]
          - button "Input" [ref=e72] [cursor=pointer]
          - button "Communication" [ref=e73] [cursor=pointer]
          - button "Actuators" [ref=e74] [cursor=pointer]
          - button "Power" [ref=e75] [cursor=pointer]
          - button "Passives" [ref=e76] [cursor=pointer]
          - button "Drone / Frame" [ref=e77] [cursor=pointer]
        - generic [ref=e78]:
          - checkbox "Simulated only" [ref=e79]
          - text: Simulated only
        - button "SG90 Micro Servo (9 g) SG90 Micro Servo (9 g) 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. SIMULATED ₹168 · 9g" [ref=e80] [cursor=pointer]:
          - img "SG90 Micro Servo (9 g)" [ref=e81]
          - generic [ref=e82]: SG90 Micro Servo (9 g)
          - generic [ref=e85]: 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3.
          - generic [ref=e86]:
            - generic "Runs in the simulator" [ref=e87]: SIMULATED
            - generic [ref=e88]: ₹168 · 9g
        - 'button "MG996R Metal-Gear Servo MG996R Metal-Gear Servo Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. SIMULATED ₹462 · 55g" [ref=e89] [cursor=pointer]':
          - img "MG996R Metal-Gear Servo" [ref=e90]
          - generic [ref=e91]: MG996R Metal-Gear Servo
          - generic [ref=e94]: "Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND."
          - generic [ref=e95]:
            - generic "Runs in the simulator" [ref=e96]: SIMULATED
            - generic [ref=e97]: ₹462 · 55g
        - button "28BYJ-48 Stepper + ULN2003 Driver 28BYJ-48 Stepper + ULN2003 Driver 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. WIRING ONLY ₹252 · 45g" [ref=e98] [cursor=pointer]:
          - img "28BYJ-48 Stepper + ULN2003 Driver" [ref=e99]
          - generic [ref=e100]: 28BYJ-48 Stepper + ULN2003 Driver
          - generic [ref=e103]: 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V.
          - generic [ref=e104]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e105]: WIRING ONLY
            - generic [ref=e106]: ₹252 · 45g
        - button "N20 Micro Gearmotor (6 V) N20 Micro Gearmotor (6 V) Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. WIRING ONLY ₹294 · 10g" [ref=e107] [cursor=pointer]:
          - img "N20 Micro Gearmotor (6 V)" [ref=e108]
          - generic [ref=e109]: N20 Micro Gearmotor (6 V)
          - generic [ref=e112]: Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running.
          - generic [ref=e113]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e114]: WIRING ONLY
            - generic [ref=e115]: ₹294 · 10g
        - button "Active Buzzer Module (KY-012) Active Buzzer Module (KY-012) Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. SIMULATED ₹67 · 2g" [ref=e116] [cursor=pointer]:
          - img "Active Buzzer Module (KY-012)" [ref=e117]
          - generic [ref=e118]: Active Buzzer Module (KY-012)
          - generic [ref=e121]: Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V.
          - generic [ref=e122]:
            - generic "Runs in the simulator" [ref=e123]: SIMULATED
            - generic [ref=e124]: ₹67 · 2g
        - button "1-Channel 5 V Relay Module 1-Channel 5 V Relay Module SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. SIMULATED ₹134 · 15g" [ref=e125] [cursor=pointer]:
          - img "1-Channel 5 V Relay Module" [ref=e126]
          - generic [ref=e127]: 1-Channel 5 V Relay Module
          - generic [ref=e130]: SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay.
          - generic [ref=e131]:
            - generic "Runs in the simulator" [ref=e132]: SIMULATED
            - generic [ref=e133]: ₹134 · 15g
        - button "DHT22 / AM2302 Temperature & Humidity DHT22 / AM2302 Temperature & Humidity Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. SIMULATED ₹294 · 3g" [ref=e134] [cursor=pointer]:
          - img "DHT22 / AM2302 Temperature & Humidity" [ref=e135]
          - generic [ref=e136]: DHT22 / AM2302 Temperature & Humidity
          - generic [ref=e139]: Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s.
          - generic [ref=e140]:
            - generic "Runs in the simulator" [ref=e141]: SIMULATED
            - generic [ref=e142]: ₹294 · 3g
        - button "NEO-6M GPS Module (GY-NEO6MV2) NEO-6M GPS Module (GY-NEO6MV2) u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. WIRING ONLY ₹588 · 18g" [ref=e143] [cursor=pointer]:
          - img "NEO-6M GPS Module (GY-NEO6MV2)" [ref=e144]
          - generic [ref=e145]: NEO-6M GPS Module (GY-NEO6MV2)
          - generic [ref=e148]: u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix.
          - generic [ref=e149]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e150]: WIRING ONLY
            - generic [ref=e151]: ₹588 · 18g
        - 'button "TCRT5000 IR Line / Obstacle Sensor TCRT5000 IR Line / Obstacle Sensor Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. WIRING ONLY ₹59 · 3g" [ref=e152] [cursor=pointer]':
          - img "TCRT5000 IR Line / Obstacle Sensor" [ref=e153]
          - generic [ref=e154]: TCRT5000 IR Line / Obstacle Sensor
          - generic [ref=e157]: "Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor."
          - generic [ref=e158]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e159]: WIRING ONLY
            - generic [ref=e160]: ₹59 · 3g
        - 'button "BME280 Temp / Humidity / Pressure (3.3 V) BME280 Temp / Humidity / Pressure (3.3 V) Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. WIRING ONLY ₹336 · 1g" [ref=e161] [cursor=pointer]':
          - img "BME280 Temp / Humidity / Pressure (3.3 V)" [ref=e162]
          - generic [ref=e163]: BME280 Temp / Humidity / Pressure (3.3 V)
          - generic [ref=e166]: "Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only."
          - generic [ref=e167]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e168]: WIRING ONLY
            - generic [ref=e169]: ₹336 · 1g
        - button "VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. WIRING ONLY ₹319 · 1g" [ref=e170] [cursor=pointer]:
          - img "VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)" [ref=e171]
          - generic [ref=e172]: VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)
          - generic [ref=e175]: Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus.
          - generic [ref=e176]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e177]: WIRING ONLY
            - generic [ref=e178]: ₹319 · 1g
        - button "HC-SR501 PIR Motion Sensor HC-SR501 PIR Motion Sensor Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. WIRING ONLY ₹126 · 7g" [ref=e179] [cursor=pointer]:
          - img "HC-SR501 PIR Motion Sensor" [ref=e180]
          - generic [ref=e181]: HC-SR501 PIR Motion Sensor
          - generic [ref=e184]: Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V.
          - generic [ref=e185]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e186]: WIRING ONLY
            - generic [ref=e187]: ₹126 · 7g
        - button "WS2812B RGB LED Stick (8 LEDs) WS2812B RGB LED Stick (8 LEDs) Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. WIRING ONLY ₹168 · 3g" [ref=e188] [cursor=pointer]:
          - img "WS2812B RGB LED Stick (8 LEDs)" [ref=e189]
          - generic [ref=e190]: WS2812B RGB LED Stick (8 LEDs)
          - generic [ref=e193]: Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V.
          - generic [ref=e194]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e195]: WIRING ONLY
            - generic [ref=e196]: ₹168 · 3g
        - button "TM1637 4-Digit 7-Segment Display TM1637 4-Digit 7-Segment Display 0.36\" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. WIRING ONLY ₹126 · 6g" [ref=e197] [cursor=pointer]:
          - img "TM1637 4-Digit 7-Segment Display" [ref=e198]
          - generic [ref=e199]: TM1637 4-Digit 7-Segment Display
          - generic [ref=e202]: 0.36" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V.
          - generic [ref=e203]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e204]: WIRING ONLY
            - generic [ref=e205]: ₹126 · 6g
        - button "MAX7219 8x8 LED Matrix Module MAX7219 8x8 LED Matrix Module 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. WIRING ONLY ₹210 · 15g" [ref=e206] [cursor=pointer]:
          - img "MAX7219 8x8 LED Matrix Module" [ref=e207]
          - generic [ref=e208]: MAX7219 8x8 LED Matrix Module
          - generic [ref=e211]: 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V.
          - generic [ref=e212]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e213]: WIRING ONLY
            - generic [ref=e214]: ₹210 · 15g
        - button "Analog Joystick (KY-023) Analog Joystick (KY-023) Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. WIRING ONLY ₹126 · 12g" [ref=e215] [cursor=pointer]:
          - img "Analog Joystick (KY-023)" [ref=e216]
          - generic [ref=e217]: Analog Joystick (KY-023)
          - generic [ref=e220]: Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet.
          - generic [ref=e221]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e222]: WIRING ONLY
            - generic [ref=e223]: ₹126 · 12g
        - 'button "10 kOhm Potentiometer (9 mm) 10 kOhm Potentiometer (9 mm) Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. WIRING ONLY ₹34 · 2g" [ref=e224] [cursor=pointer]':
          - img "10 kOhm Potentiometer (9 mm)" [ref=e225]
          - generic [ref=e226]: 10 kOhm Potentiometer (9 mm)
          - generic [ref=e229]: "Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet."
          - generic [ref=e230]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e231]: WIRING ONLY
            - generic [ref=e232]: ₹34 · 2g
        - 'button "Rocker Power Switch (KCD1) Rocker Power Switch (KCD1) Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. WIRING ONLY ₹42 · 6g" [ref=e233] [cursor=pointer]':
          - img "Rocker Power Switch (KCD1)" [ref=e234]
          - generic [ref=e235]: Rocker Power Switch (KCD1)
          - generic [ref=e238]: "Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined."
          - generic [ref=e239]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e240]: WIRING ONLY
            - generic [ref=e241]: ₹42 · 6g
        - button "L298N Dual H-Bridge Motor Driver L298N Dual H-Bridge Motor Driver Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. WIRING ONLY ₹252 · 30g" [ref=e242] [cursor=pointer]:
          - img "L298N Dual H-Bridge Motor Driver" [ref=e243]
          - generic [ref=e244]: L298N Dual H-Bridge Motor Driver
          - generic [ref=e247]: Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction.
          - generic [ref=e248]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e249]: WIRING ONLY
            - generic [ref=e250]: ₹252 · 30g
        - button "TB6612FNG Dual Motor Driver TB6612FNG Dual Motor Driver Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. WIRING ONLY ₹210 · 2g" [ref=e251] [cursor=pointer]:
          - img "TB6612FNG Dual Motor Driver" [ref=e252]
          - generic [ref=e253]: TB6612FNG Dual Motor Driver
          - generic [ref=e256]: Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run.
          - generic [ref=e257]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e258]: WIRING ONLY
            - generic [ref=e259]: ₹210 · 2g
        - button "A4988 Stepper Driver A4988 Stepper Driver Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. WIRING ONLY ₹126 · 2g" [ref=e260] [cursor=pointer]:
          - img "A4988 Stepper Driver" [ref=e261]
          - generic [ref=e262]: A4988 Stepper Driver
          - generic [ref=e265]: Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first.
          - generic [ref=e266]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e267]: WIRING ONLY
            - generic [ref=e268]: ₹126 · 2g
        - button "MT3608 Boost Converter (set to 5.0 V) MT3608 Boost Converter (set to 5.0 V) Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. WIRING ONLY ₹76 · 3g" [ref=e269] [cursor=pointer]:
          - img "MT3608 Boost Converter (set to 5.0 V)" [ref=e270]
          - generic [ref=e271]: MT3608 Boost Converter (set to 5.0 V)
          - generic [ref=e274]: Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V.
          - generic [ref=e275]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e276]: WIRING ONLY
            - generic [ref=e277]: ₹76 · 3g
        - button "TP4056 Li-ion Charger with Protection (USB-C) TP4056 Li-ion Charger with Protection (USB-C) Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. WIRING ONLY ₹50 · 2g" [ref=e278] [cursor=pointer]:
          - img "TP4056 Li-ion Charger with Protection (USB-C)" [ref=e279]
          - generic [ref=e280]: TP4056 Li-ion Charger with Protection (USB-C)
          - generic [ref=e283]: Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-.
          - generic [ref=e284]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e285]: WIRING ONLY
            - generic [ref=e286]: ₹50 · 2g
        - 'button "AMS1117-3.3 Regulator Module AMS1117-3.3 Regulator Module Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. WIRING ONLY ₹42 · 2g" [ref=e287] [cursor=pointer]':
          - img "AMS1117-3.3 Regulator Module" [ref=e288]
          - generic [ref=e289]: AMS1117-3.3 Regulator Module
          - generic [ref=e292]: "Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat."
          - generic [ref=e293]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e294]: WIRING ONLY
            - generic [ref=e295]: ₹42 · 2g
        - 'button "4 x AA Battery Holder (NiMH, 4.8 V) 4 x AA Battery Holder (NiMH, 4.8 V) Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. WIRING ONLY ₹504 · 120g" [ref=e296] [cursor=pointer]':
          - img "4 x AA Battery Holder (NiMH, 4.8 V)" [ref=e297]
          - generic [ref=e298]: 4 x AA Battery Holder (NiMH, 4.8 V)
          - generic [ref=e301]: "Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator."
          - generic [ref=e302]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e303]: WIRING ONLY
            - generic [ref=e304]: ₹504 · 120g
        - 'button "Arduino Nano V3 (ATmega328P, USB-C clone) Arduino Nano V3 (ATmega328P, USB-C clone) 5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹336 · 7g" [ref=e305] [cursor=pointer]':
          - img "Arduino Nano V3 (ATmega328P, USB-C clone)" [ref=e306]
          - generic [ref=e307]: Arduino Nano V3 (ATmega328P, USB-C clone)
          - generic [ref=e310]: "5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e311]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e312]: WIRING ONLY
            - generic [ref=e313]: ₹336 · 7g
        - 'button "Arduino Uno R3 (ATmega328P) Arduino Uno R3 (ATmega328P) 5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹2,318 · 25g" [ref=e314] [cursor=pointer]':
          - img "Arduino Uno R3 (ATmega328P)" [ref=e315]
          - generic [ref=e316]: Arduino Uno R3 (ATmega328P)
          - generic [ref=e319]: "5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e320]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e321]: WIRING ONLY
            - generic [ref=e322]: ₹2,318 · 25g
        - 'button "Arduino Leonardo (ATmega32U4) Arduino Leonardo (ATmega32U4) 5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹2,092 · 20g" [ref=e323] [cursor=pointer]':
          - img "Arduino Leonardo (ATmega32U4)" [ref=e324]
          - generic [ref=e325]: Arduino Leonardo (ATmega32U4)
          - generic [ref=e328]: "5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e329]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e330]: WIRING ONLY
            - generic [ref=e331]: ₹2,092 · 20g
        - 'button "Arduino Mega 2560 R3 (ATmega2560) Arduino Mega 2560 R3 (ATmega2560) 5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹4,066 · 37g" [ref=e332] [cursor=pointer]':
          - img "Arduino Mega 2560 R3 (ATmega2560)" [ref=e333]
          - generic [ref=e334]: Arduino Mega 2560 R3 (ATmega2560)
          - generic [ref=e337]: "5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e338]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e339]: WIRING ONLY
            - generic [ref=e340]: ₹4,066 · 37g
        - button "Raspberry Pi Pico (RP2040) Raspberry Pi Pico (RP2040) Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. WIRING ONLY ₹336 · 3g" [ref=e341] [cursor=pointer]:
          - img "Raspberry Pi Pico (RP2040)" [ref=e342]
          - generic [ref=e343]: Raspberry Pi Pico (RP2040)
          - generic [ref=e346]: Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator.
          - generic [ref=e347]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e348]: WIRING ONLY
            - generic [ref=e349]: ₹336 · 3g
        - 'button "HC-05 Bluetooth Serial Module HC-05 Bluetooth Serial Module Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. WIRING ONLY ₹336 · 4g" [ref=e350] [cursor=pointer]':
          - img "HC-05 Bluetooth Serial Module" [ref=e351]
          - generic [ref=e352]: HC-05 Bluetooth Serial Module
          - generic [ref=e355]: "Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode."
          - generic [ref=e356]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e357]: WIRING ONLY
            - generic [ref=e358]: ₹336 · 4g
        - button "nRF24L01+ 2.4 GHz Transceiver nRF24L01+ 2.4 GHz Transceiver 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND. WIRING ONLY ₹126 · 2g" [ref=e359] [cursor=pointer]:
          - img "nRF24L01+ 2.4 GHz Transceiver" [ref=e360]
          - generic [ref=e361]: nRF24L01+ 2.4 GHz Transceiver
          - generic [ref=e364]: 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND.
          - generic [ref=e365]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e366]: WIRING ONLY
            - generic [ref=e367]: ₹126 · 2g
        - 'button "DS3231 Real-Time Clock (ZS-042) DS3231 Real-Time Clock (ZS-042) Temperature-compensated clock (about 2 ppm) with a CR2032 backup and a 32 kbit EEPROM, on I2C (0x68 and 0x57). 3.3-5 V. Note: 0x68 is also the MPU6050 address. WIRING ONLY ₹210 · 8g" [ref=e368] [cursor=pointer]':
          - img "DS3231 Real-Time Clock (ZS-042)" [ref=e369]
          - generic [ref=e370]: DS3231 Real-Time Clock (ZS-042)
          - generic [ref=e373]: "Temperature-compensated clock (about 2 ppm) with a CR2032 backup and a 32 kbit EEPROM, on I2C (0x68 and 0x57). 3.3-5 V. Note: 0x68 is also the MPU6050 address."
          - generic [ref=e374]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e375]: WIRING ONLY
            - generic [ref=e376]: ₹210 · 8g
        - button "MicroSD Card Module (SPI) MicroSD Card Module (SPI) MicroSD socket with 3.3 V regulator and level shifter, on SPI. Needs 5 V on VCC (the regulator drops about 1 V). For logging sensor data. WIRING ONLY ₹84 · 4g" [ref=e377] [cursor=pointer]:
          - img "MicroSD Card Module (SPI)" [ref=e378]
          - generic [ref=e379]: MicroSD Card Module (SPI)
          - generic [ref=e382]: MicroSD socket with 3.3 V regulator and level shifter, on SPI. Needs 5 V on VCC (the regulator drops about 1 V). For logging sensor data.
          - generic [ref=e383]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e384]: WIRING ONLY
            - generic [ref=e385]: ₹84 · 4g
        - 'button "1N4007 Rectifier Diode 1N4007 Rectifier Diode 1 A, 1000 V general-purpose diode (DO-41): reverse-polarity protection, flyback across relay or motor coils. The band marks the cathode. WIRING ONLY ₹4 · 0.4g" [ref=e386] [cursor=pointer]':
          - img "1N4007 Rectifier Diode" [ref=e387]
          - generic [ref=e388]: 1N4007 Rectifier Diode
          - generic [ref=e391]: "1 A, 1000 V general-purpose diode (DO-41): reverse-polarity protection, flyback across relay or motor coils. The band marks the cathode."
          - generic [ref=e392]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e393]: WIRING ONLY
            - generic [ref=e394]: ₹4 · 0.4g
        - 'button "PN2222A NPN Transistor (TO-92) PN2222A NPN Transistor (TO-92) General-purpose NPN switch, up to 600 mA: drives a relay coil, buzzer or LED strip from a GPIO through a 1 k base resistor. Flat face toward you: E, B, C. WIRING ONLY ₹4 · 0.2g" [ref=e395] [cursor=pointer]':
          - img "PN2222A NPN Transistor (TO-92)" [ref=e396]
          - generic [ref=e397]: PN2222A NPN Transistor (TO-92)
          - generic [ref=e400]: "General-purpose NPN switch, up to 600 mA: drives a relay coil, buzzer or LED strip from a GPIO through a 1 k base resistor. Flat face toward you: E, B, C."
          - generic [ref=e401]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e402]: WIRING ONLY
            - generic [ref=e403]: ₹4 · 0.2g
        - 'button "IRLZ44N Logic-Level MOSFET (TO-220) IRLZ44N Logic-Level MOSFET (TO-220) N-channel MOSFET that switches fully on at 5 V and works (less fully) at 3.3 V gate drive: motors, LED strips, solenoids. Gate, drain, source from the left; tab is drain. WIRING ONLY ₹50 · 2g" [ref=e404] [cursor=pointer]':
          - img "IRLZ44N Logic-Level MOSFET (TO-220)" [ref=e405]
          - generic [ref=e406]: IRLZ44N Logic-Level MOSFET (TO-220)
          - generic [ref=e409]: "N-channel MOSFET that switches fully on at 5 V and works (less fully) at 3.3 V gate drive: motors, LED strips, solenoids. Gate, drain, source from the left; tab is drain."
          - generic [ref=e410]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e411]: WIRING ONLY
            - generic [ref=e412]: ₹50 · 2g
        - 'button "100 nF Ceramic Capacitor 100 nF Ceramic Capacitor Decoupling capacitor (\"104\"), 50 V: one across the supply pins of each module, as close as possible. WIRING ONLY ₹2 · 0.1g" [ref=e413] [cursor=pointer]':
          - img "100 nF Ceramic Capacitor" [ref=e414]
          - generic [ref=e415]: 100 nF Ceramic Capacitor
          - generic [ref=e418]: "Decoupling capacitor (\"104\"), 50 V: one across the supply pins of each module, as close as possible."
          - generic [ref=e419]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e420]: WIRING ONLY
            - generic [ref=e421]: ₹2 · 0.1g
        - 'button "Solderless breadboard, 830 tie-points (BB830 layout) Solderless breadboard, 830 tie-points (BB830 layout) 63 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 50-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers. WIRING ONLY ₹714 · 60g" [ref=e422] [cursor=pointer]':
          - img "Solderless breadboard, 830 tie-points (BB830 layout)" [ref=e423]
          - generic [ref=e424]: Solderless breadboard, 830 tie-points (BB830 layout)
          - generic [ref=e427]: "63 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 50-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers."
          - generic [ref=e428]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e429]: WIRING ONLY
            - generic [ref=e430]: ₹714 · 60g
        - 'button "Solderless breadboard, 400 tie-points (BB400 layout) Solderless breadboard, 400 tie-points (BB400 layout) 30 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 25-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers. WIRING ONLY ₹420 · 30g" [ref=e431] [cursor=pointer]':
          - img "Solderless breadboard, 400 tie-points (BB400 layout)" [ref=e432]
          - generic [ref=e433]: Solderless breadboard, 400 tie-points (BB400 layout)
          - generic [ref=e436]: "30 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 25-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers."
          - generic [ref=e437]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e438]: WIRING ONLY
            - generic [ref=e439]: ₹420 · 30g
        - button "MB102 breadboard power supply (YwRobot MB V2) MB102 breadboard power supply (YwRobot MB V2) 6.5-12 V in on the DC jack; AMS1117 regulators give 5 V and 3.3 V, up to about 700 mA. Outputs on the 2 x 4 header (two 5V, two 3V3, four GND). Shown with both rail jumpers on 5V. The pins underneath plug into breadboard rails in real life; here they only hold it up, so wire the header to the rails. A wire to VIN stands for a barrel-plug lead. WIRING ONLY ₹126 · 10g" [ref=e440] [cursor=pointer]:
          - img "MB102 breadboard power supply (YwRobot MB V2)" [ref=e441]
          - generic [ref=e442]: MB102 breadboard power supply (YwRobot MB V2)
          - generic [ref=e445]: 6.5-12 V in on the DC jack; AMS1117 regulators give 5 V and 3.3 V, up to about 700 mA. Outputs on the 2 x 4 header (two 5V, two 3V3, four GND). Shown with both rail jumpers on 5V. The pins underneath plug into breadboard rails in real life; here they only hold it up, so wire the header to the rails. A wire to VIN stands for a barrel-plug lead.
          - generic [ref=e446]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e447]: WIRING ONLY
            - generic [ref=e448]: ₹126 · 10g
        - 'button "ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1) ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1) Espressif board: dual-core 240 MHz ESP32-S3, Wi-Fi and Bluetooth LE, 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO0, 3, 45 and 46; the RGB LED is on GPIO38. Wiring only: sketches run on the ESP32 DevKit V1 for now. WIRING ONLY ₹1,260 · 10g" [ref=e449] [cursor=pointer]':
          - img "ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1)" [ref=e450]
          - generic [ref=e451]: ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1)
          - generic [ref=e454]: "Espressif board: dual-core 240 MHz ESP32-S3, Wi-Fi and Bluetooth LE, 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO0, 3, 45 and 46; the RGB LED is on GPIO38. Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e455]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e456]: WIRING ONLY
            - generic [ref=e457]: ₹1,260 · 10g
        - 'button "ESP32-C3 SuperMini (V1601) ESP32-C3 SuperMini (V1601) Tiny ESP32-C3 board: RISC-V 160 MHz, Wi-Fi and Bluetooth LE, USB-C straight to the chip, 3.3 V I/O (not 5 V tolerant). Use USB or the 5V pin, not both. Strapping pins GPIO2, 8 and 9 (BOOT button on 9, blue LED on 8). Wiring only: sketches run on the ESP32 DevKit V1 for now. WIRING ONLY ₹252 · 2g" [ref=e458] [cursor=pointer]':
          - img "ESP32-C3 SuperMini (V1601)" [ref=e459]
          - generic [ref=e460]: ESP32-C3 SuperMini (V1601)
          - generic [ref=e463]: "Tiny ESP32-C3 board: RISC-V 160 MHz, Wi-Fi and Bluetooth LE, USB-C straight to the chip, 3.3 V I/O (not 5 V tolerant). Use USB or the 5V pin, not both. Strapping pins GPIO2, 8 and 9 (BOOT button on 9, blue LED on 8). Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e464]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e465]: WIRING ONLY
            - generic [ref=e466]: ₹252 · 2g
        - 'button "NodeMCU DevKit 1.0 \"V2\" (Amica, ESP-12E) NodeMCU DevKit 1.0 \"V2\" (Amica, ESP-12E) ESP8266 (80 MHz, Wi-Fi) on an ESP-12E module, CP2102 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant). The narrow board: it fits a breadboard with a free row each side. VIN 4.5-10 V. D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now. WIRING ONLY ₹336 · 9g" [ref=e467] [cursor=pointer]':
          - img "NodeMCU DevKit 1.0 \"V2\" (Amica, ESP-12E)" [ref=e468]
          - generic [ref=e469]: NodeMCU DevKit 1.0 "V2" (Amica, ESP-12E)
          - generic [ref=e472]: "ESP8266 (80 MHz, Wi-Fi) on an ESP-12E module, CP2102 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant). The narrow board: it fits a breadboard with a free row each side. VIN 4.5-10 V. D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e473]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e474]: WIRING ONLY
            - generic [ref=e475]: ₹336 · 9g
        - 'button "Wemos / LOLIN D1 mini v3 (ESP-12F) Wemos / LOLIN D1 mini v3 (ESP-12F) ESP8266 (Wi-Fi) on an ESP-12F module, CH340 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant); A0 reads 0-3.2 V. 5V is the USB rail (in or out). D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now. WIRING ONLY ₹252 · 3g" [ref=e476] [cursor=pointer]':
          - img "Wemos / LOLIN D1 mini v3 (ESP-12F)" [ref=e477]
          - generic [ref=e478]: Wemos / LOLIN D1 mini v3 (ESP-12F)
          - generic [ref=e481]: "ESP8266 (Wi-Fi) on an ESP-12F module, CH340 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant); A0 reads 0-3.2 V. 5V is the USB rail (in or out). D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e482]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e483]: WIRING ONLY
            - generic [ref=e484]: ₹252 · 3g
        - 'button "Arduino Pro Mini 5 V / 16 MHz (ATmega328P) Arduino Pro Mini 5 V / 16 MHz (ATmega328P) ATmega328P, 5 V 16 MHz, no USB: program it through the 6-pin FTDI header with a USB-serial adapter. RAW 5-12 V (regulated to 5 V), or 5 V on VCC. A4/A5 (I2C) and A6/A7 are inner pads without a header. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹252 · 2g" [ref=e485] [cursor=pointer]':
          - img "Arduino Pro Mini 5 V / 16 MHz (ATmega328P)" [ref=e486]
          - generic [ref=e487]: Arduino Pro Mini 5 V / 16 MHz (ATmega328P)
          - generic [ref=e490]: "ATmega328P, 5 V 16 MHz, no USB: program it through the 6-pin FTDI header with a USB-serial adapter. RAW 5-12 V (regulated to 5 V), or 5 V on VCC. A4/A5 (I2C) and A6/A7 are inner pads without a header. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e491]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e492]: WIRING ONLY
            - generic [ref=e493]: ₹252 · 2g
        - 'button "SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4) SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4) ATmega32U4 with USB built in (micro-USB), so it can act as a USB keyboard or mouse. RAW up to 12 V (regulated to 5 V), or 5 V on VCC. SPI on D14-D16, I2C on D2/D3, Serial1 on TX/RX. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹1,676 · 2g" [ref=e494] [cursor=pointer]':
          - img "SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4)" [ref=e495]
          - generic [ref=e496]: SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4)
          - generic [ref=e499]: "ATmega32U4 with USB built in (micro-USB), so it can act as a USB keyboard or mouse. RAW up to 12 V (regulated to 5 V), or 5 V on VCC. SPI on D14-D16, I2C on D2/D3, Serial1 on TX/RX. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e500]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e501]: WIRING ONLY
            - generic [ref=e502]: ₹1,676 · 2g
        - 'button "Raspberry Pi Pico W (RP2040, CYW43439) Raspberry Pi Pico W (RP2040, CYW43439) The Pico with 2.4 GHz Wi-Fi 4 and Bluetooth 5.2 (Infineon CYW43439 under the shield can; the PCB antenna is at the end away from the USB, so keep metal clear of it). Same 40-pin layout as the Pico: 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. The LED is on the wireless chip (WL_GPIO0), not GP25. VSYS 1.8-5.5 V. Three SWD holes in the middle. Wiring only: sketches run on the ESP32 DevKit V1 for now. WIRING ONLY ₹504 · 4g" [ref=e503] [cursor=pointer]':
          - img "Raspberry Pi Pico W (RP2040, CYW43439)" [ref=e504]
          - generic [ref=e505]: Raspberry Pi Pico W (RP2040, CYW43439)
          - generic [ref=e508]: "The Pico with 2.4 GHz Wi-Fi 4 and Bluetooth 5.2 (Infineon CYW43439 under the shield can; the PCB antenna is at the end away from the USB, so keep metal clear of it). Same 40-pin layout as the Pico: 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. The LED is on the wireless chip (WL_GPIO0), not GP25. VSYS 1.8-5.5 V. Three SWD holes in the middle. Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e509]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e510]: WIRING ONLY
            - generic [ref=e511]: ₹504 · 4g
        - 'button "ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX) ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX) ESP8266 Wi-Fi on a 24.7 x 14.4 mm board with a 2 x 4 header: a Wi-Fi add-on driven with AT commands over serial, or a tiny ESP8266 of its own. 3.3 V only for the supply and the signals, and it draws up to about 300 mA when sending (more than an Uno''s 3.3 V pin gives). EN and RST are pulled up on the S version; IO0 low at reset starts the flash loader. Blue LED on GPIO2. Pins drawn pointing up (they point down on the real module). Wiring only. WIRING ONLY ₹168 · 2g" [ref=e512] [cursor=pointer]':
          - img "ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX)" [ref=e513]
          - generic [ref=e514]: ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX)
          - generic [ref=e517]: "ESP8266 Wi-Fi on a 24.7 x 14.4 mm board with a 2 x 4 header: a Wi-Fi add-on driven with AT commands over serial, or a tiny ESP8266 of its own. 3.3 V only for the supply and the signals, and it draws up to about 300 mA when sending (more than an Uno's 3.3 V pin gives). EN and RST are pulled up on the S version; IO0 low at reset starts the flash loader. Blue LED on GPIO2. Pins drawn pointing up (they point down on the real module). Wiring only."
          - generic [ref=e518]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e519]: WIRING ONLY
            - generic [ref=e520]: ₹168 · 2g
        - 'button "ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1) ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1) Espressif board: RISC-V 160 MHz ESP32-C6 with Wi-Fi 6, Bluetooth LE and 802.15.4 (Zigbee, Thread), 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO4, 5, 8, 9 and 15; the RGB LED is on GPIO8; GPIO12 and 13 are the chip''s own USB. The module''s antenna end hangs past the board edge. Wiring only: sketches run on the ESP32 DevKit V1 for now. WIRING ONLY ₹756 · 9g" [ref=e521] [cursor=pointer]':
          - img "ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1)" [ref=e522]
          - generic [ref=e523]: ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1)
          - generic [ref=e526]: "Espressif board: RISC-V 160 MHz ESP32-C6 with Wi-Fi 6, Bluetooth LE and 802.15.4 (Zigbee, Thread), 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO4, 5, 8, 9 and 15; the RGB LED is on GPIO8; GPIO12 and 13 are the chip's own USB. The module's antenna end hangs past the board edge. Wiring only: sketches run on the ESP32 DevKit V1 for now."
          - generic [ref=e527]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e528]: WIRING ONLY
            - generic [ref=e529]: ₹756 · 9g
        - 'button "WS2812B LED strip, 10 LEDs (60 per metre, 10 mm) WS2812B LED strip, 10 LEDs (60 per metre, 10 mm) A 10-LED piece (167 mm) cut from a 5 V addressable RGB strip: one data line in at DIN, out at DOUT to the next piece. Up to about 60 mA per LED at full white (600 mA for this piece): feed 5 V and GND at the input pads, from a supply, not from a board pin, with a common GND. Solder wires to the end pads. The LED count is fixed for now. Wiring only. WIRING ONLY ₹126 · 4g" [ref=e530] [cursor=pointer]':
          - img "WS2812B LED strip, 10 LEDs (60 per metre, 10 mm)" [ref=e531]
          - generic [ref=e532]: WS2812B LED strip, 10 LEDs (60 per metre, 10 mm)
          - generic [ref=e535]: "A 10-LED piece (167 mm) cut from a 5 V addressable RGB strip: one data line in at DIN, out at DOUT to the next piece. Up to about 60 mA per LED at full white (600 mA for this piece): feed 5 V and GND at the input pads, from a supply, not from a board pin, with a common GND. Solder wires to the end pads. The LED count is fixed for now. Wiring only."
          - generic [ref=e536]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e537]: WIRING ONLY
            - generic [ref=e538]: ₹126 · 4g
        - 'button "Pan-tilt bracket with two SG90 servos Pan-tilt bracket with two SG90 servos Black nylon two-axis bracket with both SG90 micro servos fitted: about 180 degrees of pan and 150 of tilt, and a 38 x 36 mm top plate for a camera (an ESP32-CAM fits) or an ultrasonic sensor. Each servo keeps its own 3-pin plug (brown GND, red V+, orange signal): power both from 5 V, not from a board 3V3, with a common GND. Wiring only for now: the servos do not move in the simulator. WIRING ONLY ₹504 · 37g" [ref=e539] [cursor=pointer]':
          - img "Pan-tilt bracket with two SG90 servos" [ref=e540]
          - generic [ref=e541]: Pan-tilt bracket with two SG90 servos
          - generic [ref=e544]: "Black nylon two-axis bracket with both SG90 micro servos fitted: about 180 degrees of pan and 150 of tilt, and a 38 x 36 mm top plate for a camera (an ESP32-CAM fits) or an ultrasonic sensor. Each servo keeps its own 3-pin plug (brown GND, red V+, orange signal): power both from 5 V, not from a board 3V3, with a common GND. Wiring only for now: the servos do not move in the simulator."
          - generic [ref=e545]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e546]: WIRING ONLY
            - generic [ref=e547]: ₹504 · 37g
        - 'button "Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3) Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3) 48 MHz Arm Cortex-M4 (RA4M1) at 5 V, with an ESP32-S3 module for Wi-Fi and Bluetooth, a 12 x 8 red LED matrix, USB-C and a Qwiic socket (3.3 V I2C, drawn only). Uno R3 headers and size: a jumper plugs into each socket with a male pin. Each pin gives only 8 mA. Power from USB-C (5 V only), 6-24 V on VIN or the DC jack, or 5 V on the 5V pin. A0 is also a 12-bit DAC. The OFF and VRTC holes have no header. Wiring only: the simulator runs ESP32 sketches, not RA4M1 code. WIRING ONLY ₹2,310 · 26g" [ref=e548] [cursor=pointer]':
          - img "Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3)" [ref=e549]
          - generic [ref=e550]: Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3)
          - generic [ref=e553]: "48 MHz Arm Cortex-M4 (RA4M1) at 5 V, with an ESP32-S3 module for Wi-Fi and Bluetooth, a 12 x 8 red LED matrix, USB-C and a Qwiic socket (3.3 V I2C, drawn only). Uno R3 headers and size: a jumper plugs into each socket with a male pin. Each pin gives only 8 mA. Power from USB-C (5 V only), 6-24 V on VIN or the DC jack, or 5 V on the 5V pin. A0 is also a 12-bit DAC. The OFF and VRTC holes have no header. Wiring only: the simulator runs ESP32 sketches, not RA4M1 code."
          - generic [ref=e554]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e555]: WIRING ONLY
            - generic [ref=e556]: ₹2,310 · 26g
        - 'button "STM32F103C8T6 \"Blue Pill\" STM32F103C8T6 \"Blue Pill\" 72 MHz Arm Cortex-M3 at 3.3 V on a breadboard-friendly board, micro-USB, SWD header, BOOT0/BOOT1 jumpers (both on 0: run from flash). Many pins are 5 V tolerant as inputs (each label says): PA0-PA7, PB0, PB1, PB5 and PC13-PC15 are not. The 5V pins go straight to USB 5 V with no diode: do not feed both. The LED on PC13 lights LOW. Wiring only: the simulator runs ESP32 sketches, not STM32 code. WIRING ONLY ₹336 · 6g" [ref=e557] [cursor=pointer]':
          - img "STM32F103C8T6 \"Blue Pill\"" [ref=e558]
          - generic [ref=e559]: STM32F103C8T6 "Blue Pill"
          - generic [ref=e562]: "72 MHz Arm Cortex-M3 at 3.3 V on a breadboard-friendly board, micro-USB, SWD header, BOOT0/BOOT1 jumpers (both on 0: run from flash). Many pins are 5 V tolerant as inputs (each label says): PA0-PA7, PB0, PB1, PB5 and PC13-PC15 are not. The 5V pins go straight to USB 5 V with no diode: do not feed both. The LED on PC13 lights LOW. Wiring only: the simulator runs ESP32 sketches, not STM32 code."
          - generic [ref=e563]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e564]: WIRING ONLY
            - generic [ref=e565]: ₹336 · 6g
        - 'button "WeAct \"Black Pill\" STM32F411CEU6 v3.1 WeAct \"Black Pill\" STM32F411CEU6 v3.1 100 MHz Arm Cortex-M4 with floating point at 3.3 V, USB-C, buttons BOOT0, NRST and KEY (on PA0, no pull-up: use INPUT_PULLUP), SWD header. Every header GPIO is 5 V tolerant as an input except PA0 and PB5, and only while the board has 3.3 V and the pin is not an analog input. The LED on PC13 lights LOW. Hold BOOT0 and tap NRST for the USB bootloader. Wiring only: the simulator runs ESP32 sketches, not STM32 code. WIRING ONLY ₹504 · 5g" [ref=e566] [cursor=pointer]':
          - img "WeAct \"Black Pill\" STM32F411CEU6 v3.1" [ref=e567]
          - generic [ref=e568]: WeAct "Black Pill" STM32F411CEU6 v3.1
          - generic [ref=e571]: "100 MHz Arm Cortex-M4 with floating point at 3.3 V, USB-C, buttons BOOT0, NRST and KEY (on PA0, no pull-up: use INPUT_PULLUP), SWD header. Every header GPIO is 5 V tolerant as an input except PA0 and PB5, and only while the board has 3.3 V and the pin is not an analog input. The LED on PC13 lights LOW. Hold BOOT0 and tap NRST for the USB bootloader. Wiring only: the simulator runs ESP32 sketches, not STM32 code."
          - generic [ref=e572]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e573]: WIRING ONLY
            - generic [ref=e574]: ₹504 · 5g
        - 'button "Digispark ATtiny85 USB board Digispark ATtiny85 USB board ATtiny85 (8 KB flash, about 6 KB free) on a board whose end is the USB-A plug itself. Six I/O holes P0-P5 at 5 V: P3 and P4 are the USB lines, P1 has the LED on most boards, P5 is a weak pin (and the reset pin on many copies). VIN 7-35 V (12 V or less is better) through a 78M05, or 5 V on 5V. The holes have no header: solder a wire or pins in. Wiring only: the simulator runs ESP32 sketches, not AVR code. WIRING ONLY ₹168 · 3g" [ref=e575] [cursor=pointer]':
          - img "Digispark ATtiny85 USB board" [ref=e576]
          - generic [ref=e577]: Digispark ATtiny85 USB board
          - generic [ref=e580]: "ATtiny85 (8 KB flash, about 6 KB free) on a board whose end is the USB-A plug itself. Six I/O holes P0-P5 at 5 V: P3 and P4 are the USB lines, P1 has the LED on most boards, P5 is a weak pin (and the reset pin on many copies). VIN 7-35 V (12 V or less is better) through a 78M05, or 5 V on 5V. The holes have no header: solder a wire or pins in. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e581]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e582]: WIRING ONLY
            - generic [ref=e583]: ₹168 · 3g
        - 'button "PJRC Teensy 4.0 (NXP i.MX RT1062) PJRC Teensy 4.0 (NXP i.MX RT1062) 600 MHz Arm Cortex-M7 on a 35.6 x 17.8 mm board with micro-USB. 3.3 V I/O, not 5 V tolerant, about 4 mA per pin. VIN 3.6-5.5 V, joined to USB 5 V (do not feed both); 3.3V gives up to 250 mA. LED on pin 13. Only the 24 edge pins are wiring points: pins 24-33 and the rest are pads underneath. Wiring only: the simulator runs ESP32 sketches, not Teensy code. WIRING ONLY ₹1,999 · 3g" [ref=e584] [cursor=pointer]':
          - img "PJRC Teensy 4.0 (NXP i.MX RT1062)" [ref=e585]
          - generic [ref=e586]: PJRC Teensy 4.0 (NXP i.MX RT1062)
          - generic [ref=e589]: "600 MHz Arm Cortex-M7 on a 35.6 x 17.8 mm board with micro-USB. 3.3 V I/O, not 5 V tolerant, about 4 mA per pin. VIN 3.6-5.5 V, joined to USB 5 V (do not feed both); 3.3V gives up to 250 mA. LED on pin 13. Only the 24 edge pins are wiring points: pins 24-33 and the rest are pads underneath. Wiring only: the simulator runs ESP32 sketches, not Teensy code."
          - generic [ref=e590]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e591]: WIRING ONLY
            - generic [ref=e592]: ₹1,999 · 3g
        - 'button "Raspberry Pi 4 Model B (40-pin header) Raspberry Pi 4 Model B (40-pin header) Linux single-board computer (BCM2711, four Cortex-A72 cores at 1.5 GHz) as a companion board: wire its 40-pin header to the robot. The GPIO is 3.3 V and not 5 V tolerant. Power it with 5 V, 3 A on USB-C or on the 5V header pins. Each label gives the header pin number and the BCM GPIO number. Wiring only: the simulator does not run Linux. WIRING ONLY ₹4,620 · 46g" [ref=e593] [cursor=pointer]':
          - img "Raspberry Pi 4 Model B (40-pin header)" [ref=e594]
          - generic [ref=e595]: Raspberry Pi 4 Model B (40-pin header)
          - generic [ref=e598]: "Linux single-board computer (BCM2711, four Cortex-A72 cores at 1.5 GHz) as a companion board: wire its 40-pin header to the robot. The GPIO is 3.3 V and not 5 V tolerant. Power it with 5 V, 3 A on USB-C or on the 5V header pins. Each label gives the header pin number and the BCM GPIO number. Wiring only: the simulator does not run Linux."
          - generic [ref=e599]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e600]: WIRING ONLY
            - generic [ref=e601]: ₹4,620 · 46g
        - 'button "60 mm mecanum wheels, one left-hand and one right-hand 60 mm mecanum wheels, one left-hand and one right-hand Two 60 mm aluminium mecanum wheels, 31 mm wide, each with 8 rubber rollers at 45 degrees: the left-hand wheel on the west, the right-hand wheel on the east. A four-wheel rover takes two sets, the left-hand wheels on diagonally opposite corners; with each wheel driven on its own it can drive sideways and turn on the spot. Fits a motor through a hub (not included). No wiring. MECHANICAL ₹1,680 · 172g" [ref=e602] [cursor=pointer]':
          - img "60 mm mecanum wheels, one left-hand and one right-hand" [ref=e603]
          - generic [ref=e604]: 60 mm mecanum wheels, one left-hand and one right-hand
          - generic [ref=e607]: "Two 60 mm aluminium mecanum wheels, 31 mm wide, each with 8 rubber rollers at 45 degrees: the left-hand wheel on the west, the right-hand wheel on the east. A four-wheel rover takes two sets, the left-hand wheels on diagonally opposite corners; with each wheel driven on its own it can drive sideways and turn on the spot. Fits a motor through a hub (not included). No wiring."
          - generic [ref=e608]:
            - generic "Structure only" [ref=e609]: MECHANICAL
            - generic [ref=e610]: ₹1,680 · 172g
        - 'button "Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner 2D laser range scanner: 360 degrees at about 5.5 turns a second, 0.15-12 m, 8000 samples a second, sent over a 3.3 V UART at 115200 baud. The scan core takes 4.9-5.5 V (about 100 mA); the belt motor takes 5-9 V on 5V_MOTO and spins while CTRL_MOTO is high (or PWM sets its speed). Keep the head''s window clear. The real unit has two small 1.25 mm connectors; here they end in one 7-pin header plug. Wiring only: it does not scan in the simulator. WIRING ONLY ₹8,316 · 170g" [ref=e611] [cursor=pointer]':
          - img "Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner" [ref=e612]
          - generic [ref=e613]: Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner
          - generic [ref=e616]: "2D laser range scanner: 360 degrees at about 5.5 turns a second, 0.15-12 m, 8000 samples a second, sent over a 3.3 V UART at 115200 baud. The scan core takes 4.9-5.5 V (about 100 mA); the belt motor takes 5-9 V on 5V_MOTO and spins while CTRL_MOTO is high (or PWM sets its speed). Keep the head's window clear. The real unit has two small 1.25 mm connectors; here they end in one 7-pin header plug. Wiring only: it does not scan in the simulator."
          - generic [ref=e617]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e618]: WIRING ONLY
            - generic [ref=e619]: ₹8,316 · 170g
        - button "1.3-inch SH1106 OLED (I2C) 1.3-inch SH1106 OLED (I2C) Blue four-pin module with a white 128 × 64 OLED. Wiring only. The screen stays dark. WIRING ONLY ₹378 · 6g" [ref=e620] [cursor=pointer]:
          - img "1.3-inch SH1106 OLED (I2C)" [ref=e621]
          - generic [ref=e622]: 1.3-inch SH1106 OLED (I2C)
          - generic [ref=e625]: Blue four-pin module with a white 128 × 64 OLED. Wiring only. The screen stays dark.
          - generic [ref=e626]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e627]: WIRING ONLY
            - generic [ref=e628]: ₹378 · 6g
        - button "FC-51 IR Obstacle Sensor Module FC-51 IR Obstacle Sensor Module Short-range infrared obstacle detector with LM393 comparator and threshold trimmer (3.3-5 V supply, active-LOW OUT). WIRING ONLY ₹126 · 4.5g" [ref=e629] [cursor=pointer]:
          - img "FC-51 IR Obstacle Sensor Module" [ref=e630]
          - generic [ref=e631]: FC-51 IR Obstacle Sensor Module
          - generic [ref=e634]: Short-range infrared obstacle detector with LM393 comparator and threshold trimmer (3.3-5 V supply, active-LOW OUT).
          - generic [ref=e635]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e636]: WIRING ONLY
            - generic [ref=e637]: ₹126 · 4.5g
        - 'button "VL53L1X Time-of-Flight Sensor (Pololu #3415) VL53L1X Time-of-Flight Sensor (Pololu #3415) Pololu #3415 4 m laser time-of-flight ranging breakout with 2.8 V LDO and I2C level shifters (I2C 0x29; XSHUT/GPIO1 are 3.3 V unshifted). WIRING ONLY ₹1,172 · 0.5g" [ref=e638] [cursor=pointer]':
          - 'img "VL53L1X Time-of-Flight Sensor (Pololu #3415)" [ref=e639]'
          - generic [ref=e640]: "VL53L1X Time-of-Flight Sensor (Pololu #3415)"
          - generic [ref=e643]: "Pololu #3415 4 m laser time-of-flight ranging breakout with 2.8 V LDO and I2C level shifters (I2C 0x29; XSHUT/GPIO1 are 3.3 V unshifted)."
          - generic [ref=e644]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e645]: WIRING ONLY
            - generic [ref=e646]: ₹1,172 · 0.5g
        - 'button "BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472) BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472) Adafruit #2472 Rev C 9-axis absolute orientation IMU with onboard quaternion fusion, 3.3 V LDO and 5 V-tolerant SDA/SCL/RST. WIRING ONLY ₹2,516 · 3g" [ref=e647] [cursor=pointer]':
          - 'img "BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472)" [ref=e648]'
          - generic [ref=e649]: "BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472)"
          - generic [ref=e652]: "Adafruit #2472 Rev C 9-axis absolute orientation IMU with onboard quaternion fusion, 3.3 V LDO and 5 V-tolerant SDA/SCL/RST."
          - generic [ref=e653]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e654]: WIRING ONLY
            - generic [ref=e655]: ₹2,516 · 3g
        - button "MPU-9250 9-DOF IMU Breakout (GY-9250) MPU-9250 9-DOF IMU Breakout (GY-9250) GY-9250 9-axis gyro, accelerometer and magnetometer breakout with onboard 3.3 V LDO (all logic pins are 3.3 V max). WIRING ONLY ₹664 · 2.8g" [ref=e656] [cursor=pointer]:
          - img "MPU-9250 9-DOF IMU Breakout (GY-9250)" [ref=e657]
          - generic [ref=e658]: MPU-9250 9-DOF IMU Breakout (GY-9250)
          - generic [ref=e661]: GY-9250 9-axis gyro, accelerometer and magnetometer breakout with onboard 3.3 V LDO (all logic pins are 3.3 V max).
          - generic [ref=e662]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e663]: WIRING ONLY
            - generic [ref=e664]: ₹664 · 2.8g
        - button "QMC5883L 3-Axis Compass Breakout (GY-271) QMC5883L 3-Axis Compass Breakout (GY-271) GY-271 3-axis magnetometer breakout with onboard 3.3 V LDO on VCC (I2C 0x0D; SCL/SDA/DRDY are 3.3 V max). WIRING ONLY ₹185 · 1.5g" [ref=e665] [cursor=pointer]:
          - img "QMC5883L 3-Axis Compass Breakout (GY-271)" [ref=e666]
          - generic [ref=e667]: QMC5883L 3-Axis Compass Breakout (GY-271)
          - generic [ref=e670]: GY-271 3-axis magnetometer breakout with onboard 3.3 V LDO on VCC (I2C 0x0D; SCL/SDA/DRDY are 3.3 V max).
          - generic [ref=e671]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e672]: WIRING ONLY
            - generic [ref=e673]: ₹185 · 1.5g
        - button "DS18B20 Waterproof Temperature Probe DS18B20 Waterproof Temperature Probe Stainless-steel 1-Wire digital temperature sensor probe (3.0-5.5 V; requires external 4.7 kOhm pull-up on DQ). WIRING ONLY ₹294 · 22g" [ref=e674] [cursor=pointer]:
          - img "DS18B20 Waterproof Temperature Probe" [ref=e675]
          - generic [ref=e676]: DS18B20 Waterproof Temperature Probe
          - generic [ref=e679]: Stainless-steel 1-Wire digital temperature sensor probe (3.0-5.5 V; requires external 4.7 kOhm pull-up on DQ).
          - generic [ref=e680]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e681]: WIRING ONLY
            - generic [ref=e682]: ₹294 · 22g
        - button "BMP280 Barometric Pressure Sensor (3.3 V) BMP280 Barometric Pressure Sensor (3.3 V) GY-BMP280-3.3 barometric pressure and temperature breakout without onboard regulator (strictly 1.71-3.6 V on all pins). WIRING ONLY ₹210 · 1.2g" [ref=e683] [cursor=pointer]:
          - img "BMP280 Barometric Pressure Sensor (3.3 V)" [ref=e684]
          - generic [ref=e685]: BMP280 Barometric Pressure Sensor (3.3 V)
          - generic [ref=e688]: GY-BMP280-3.3 barometric pressure and temperature breakout without onboard regulator (strictly 1.71-3.6 V on all pins).
          - generic [ref=e689]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e690]: WIRING ONLY
            - generic [ref=e691]: ₹210 · 1.2g
        - button "LDR Photoresistor Light Module (LM393) LDR Photoresistor Light Module (LM393) GL5528 CdS photoresistor module with LM393 comparator, threshold trimmer, analog AO and digital DO outputs (3.3-5 V). WIRING ONLY ₹118 · 4g" [ref=e692] [cursor=pointer]:
          - img "LDR Photoresistor Light Module (LM393)" [ref=e693]
          - generic [ref=e694]: LDR Photoresistor Light Module (LM393)
          - generic [ref=e697]: GL5528 CdS photoresistor module with LM393 comparator, threshold trimmer, analog AO and digital DO outputs (3.3-5 V).
          - generic [ref=e698]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e699]: WIRING ONLY
            - generic [ref=e700]: ₹118 · 4g
        - button "BH1750 Ambient Light Sensor (GY-302) BH1750 Ambient Light Sensor (GY-302) GY-302 digital lux sensor with onboard 3.3 V LDO on VCC (I2C 0x23/0x5C; SCL/SDA/ADDR are 3.3 V unshifted). WIRING ONLY ₹202 · 1.5g" [ref=e701] [cursor=pointer]:
          - img "BH1750 Ambient Light Sensor (GY-302)" [ref=e702]
          - generic [ref=e703]: BH1750 Ambient Light Sensor (GY-302)
          - generic [ref=e706]: GY-302 digital lux sensor with onboard 3.3 V LDO on VCC (I2C 0x23/0x5C; SCL/SDA/ADDR are 3.3 V unshifted).
          - generic [ref=e707]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e708]: WIRING ONLY
            - generic [ref=e709]: ₹202 · 1.5g
        - button "Sharp GP2Y0A21YK0F IR Distance (10-80 cm) Sharp GP2Y0A21YK0F IR Distance (10-80 cm) Sharp analog triangulation infrared proximity sensor (10-80 cm range, 4.5-5.5 V supply, rear 3-pin JST-PH pigtail). WIRING ONLY ₹714 · 3.6g" [ref=e710] [cursor=pointer]:
          - img "Sharp GP2Y0A21YK0F IR Distance (10-80 cm)" [ref=e711]
          - generic [ref=e712]: Sharp GP2Y0A21YK0F IR Distance (10-80 cm)
          - generic [ref=e715]: Sharp analog triangulation infrared proximity sensor (10-80 cm range, 4.5-5.5 V supply, rear 3-pin JST-PH pigtail).
          - generic [ref=e716]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e717]: WIRING ONLY
            - generic [ref=e718]: ₹714 · 3.6g
        - button "MQ-2 Flammable Gas & Smoke Sensor MQ-2 Flammable Gas & Smoke Sensor Tin-oxide combustible gas and smoke sensor (LPG, methane, propane, CO) with LM393 comparator and internal ~150 mA 5 V heater. WIRING ONLY ₹235 · 8.5g" [ref=e719] [cursor=pointer]:
          - img "MQ-2 Flammable Gas & Smoke Sensor" [ref=e720]
          - generic [ref=e721]: MQ-2 Flammable Gas & Smoke Sensor
          - generic [ref=e724]: Tin-oxide combustible gas and smoke sensor (LPG, methane, propane, CO) with LM393 comparator and internal ~150 mA 5 V heater.
          - generic [ref=e725]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e726]: WIRING ONLY
            - generic [ref=e727]: ₹235 · 8.5g
        - button "Capacitive Soil Moisture Sensor v1.2 Capacitive Soil Moisture Sensor v1.2 Corrosion-resistant capacitive soil moisture probe with NE555/TL555 oscillator and 3.3 V LDO (3.3-5.5 V supply, analog output). WIRING ONLY ₹168 · 9.5g" [ref=e728] [cursor=pointer]:
          - img "Capacitive Soil Moisture Sensor v1.2" [ref=e729]
          - generic [ref=e730]: Capacitive Soil Moisture Sensor v1.2
          - generic [ref=e733]: Corrosion-resistant capacitive soil moisture probe with NE555/TL555 oscillator and 3.3 V LDO (3.3-5.5 V supply, analog output).
          - generic [ref=e734]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e735]: WIRING ONLY
            - generic [ref=e736]: ₹168 · 9.5g
        - button "Raindrop Sensor Module (FC-37 + YL-38) Raindrop Sensor Module (FC-37 + YL-38) Nickel-plated raindrop sensing plate paired with YL-38 LM393 comparator board (3.3-5 V, analog AO and threshold-trimmed DO). WIRING ONLY ₹160 · 14g" [ref=e737] [cursor=pointer]:
          - img "Raindrop Sensor Module (FC-37 + YL-38)" [ref=e738]
          - generic [ref=e739]: Raindrop Sensor Module (FC-37 + YL-38)
          - generic [ref=e742]: Nickel-plated raindrop sensing plate paired with YL-38 LM393 comparator board (3.3-5 V, analog AO and threshold-trimmed DO).
          - generic [ref=e743]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e744]: WIRING ONLY
            - generic [ref=e745]: ₹160 · 14g
        - button "HX711 Load Cell Amplifier + TAL220 Bar HX711 Load Cell Amplifier + TAL220 Bar 24-bit Wheatstone bridge ADC wired to a TAL220 aluminium parallel-beam load cell (2.6-5.5 V supply, DT/SCK two-wire interface). WIRING ONLY ₹412 · 34g" [ref=e746] [cursor=pointer]:
          - img "HX711 Load Cell Amplifier + TAL220 Bar" [ref=e747]
          - generic [ref=e748]: HX711 Load Cell Amplifier + TAL220 Bar
          - generic [ref=e751]: 24-bit Wheatstone bridge ADC wired to a TAL220 aluminium parallel-beam load cell (2.6-5.5 V supply, DT/SCK two-wire interface).
          - generic [ref=e752]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e753]: WIRING ONLY
            - generic [ref=e754]: ₹412 · 34g
        - button "INA219 I2C High-Side Current Sensor (GY-219) INA219 I2C High-Side Current Sensor (GY-219) Bidirectional high-side DC current and power monitor (0.1 Ohm shunt, 0-26 V bus range, 3.0-5.5 V I2C logic, addr 0x40). WIRING ONLY ₹328 · 3.5g" [ref=e755] [cursor=pointer]:
          - img "INA219 I2C High-Side Current Sensor (GY-219)" [ref=e756]
          - generic [ref=e757]: INA219 I2C High-Side Current Sensor (GY-219)
          - generic [ref=e760]: Bidirectional high-side DC current and power monitor (0.1 Ohm shunt, 0-26 V bus range, 3.0-5.5 V I2C logic, addr 0x40).
          - generic [ref=e761]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e762]: WIRING ONLY
            - generic [ref=e763]: ₹328 · 3.5g
        - button "ACS712 Hall Current Sensor Module (5 A) ACS712 Hall Current Sensor Module (5 A) Isolated Hall-effect bidirectional current sensor (5 A variant, 185 mV/A, 5 V logic header and 5.08 mm IP+/IP- screw terminals). WIRING ONLY ₹185 · 3g" [ref=e764] [cursor=pointer]:
          - img "ACS712 Hall Current Sensor Module (5 A)" [ref=e765]
          - generic [ref=e766]: ACS712 Hall Current Sensor Module (5 A)
          - generic [ref=e769]: Isolated Hall-effect bidirectional current sensor (5 A variant, 185 mV/A, 5 V logic header and 5.08 mm IP+/IP- screw terminals).
          - generic [ref=e770]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e771]: WIRING ONLY
            - generic [ref=e772]: ₹185 · 3g
        - button "A3144 Hall Magnetic Switch Module (KY-003) A3144 Hall Magnetic Switch Module (KY-003) Unipolar digital Hall-effect magnetic field switch with indicator LED and pull-up resistor (4.5-5.5 V module rating). WIRING ONLY ₹101 · 2g" [ref=e773] [cursor=pointer]:
          - img "A3144 Hall Magnetic Switch Module (KY-003)" [ref=e774]
          - generic [ref=e775]: A3144 Hall Magnetic Switch Module (KY-003)
          - generic [ref=e778]: Unipolar digital Hall-effect magnetic field switch with indicator LED and pull-up resistor (4.5-5.5 V module rating).
          - generic [ref=e779]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e780]: WIRING ONLY
            - generic [ref=e781]: ₹101 · 2g
        - button "KY-038 Microphone Sound Sensor Module KY-038 Microphone Sound Sensor Module Electret microphone module with LM393 comparator, multi-turn 3296W threshold trimmer, analog AO and digital DO outputs (3.3-5 V). WIRING ONLY ₹126 · 5g" [ref=e782] [cursor=pointer]:
          - img "KY-038 Microphone Sound Sensor Module" [ref=e783]
          - generic [ref=e784]: KY-038 Microphone Sound Sensor Module
          - generic [ref=e787]: Electret microphone module with LM393 comparator, multi-turn 3296W threshold trimmer, analog AO and digital DO outputs (3.3-5 V).
          - generic [ref=e788]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e789]: WIRING ONLY
            - generic [ref=e790]: ₹126 · 5g
        - button "VS1838B 38 kHz IR Receiver Module (KY-022) VS1838B 38 kHz IR Receiver Module (KY-022) 38 kHz modulated infrared remote receiver with shielded dome, status LED and active-LOW demodulated output (2.7-5.5 V). WIRING ONLY ₹109 · 2.5g" [ref=e791] [cursor=pointer]:
          - img "VS1838B 38 kHz IR Receiver Module (KY-022)" [ref=e792]
          - generic [ref=e793]: VS1838B 38 kHz IR Receiver Module (KY-022)
          - generic [ref=e796]: 38 kHz modulated infrared remote receiver with shielded dome, status LED and active-LOW demodulated output (2.7-5.5 V).
          - generic [ref=e797]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e798]: WIRING ONLY
            - generic [ref=e799]: ₹109 · 2.5g
        - button "1S 18650 Li-ion Cell in Holder (3.7 V) 1S 18650 Li-ion Cell in Holder (3.7 V) Single-cell 18650 lithium-ion cradle with unbranded cell (3.7 V nominal, 4.2 V charged) and red/black wire leads. WIRING ONLY ₹462 · 55g" [ref=e800] [cursor=pointer]:
          - img "1S 18650 Li-ion Cell in Holder (3.7 V)" [ref=e801]
          - generic [ref=e802]: 1S 18650 Li-ion Cell in Holder (3.7 V)
          - generic [ref=e805]: Single-cell 18650 lithium-ion cradle with unbranded cell (3.7 V nominal, 4.2 V charged) and red/black wire leads.
          - generic [ref=e806]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e807]: WIRING ONLY
            - generic [ref=e808]: ₹462 · 55g
        - button "9 V Battery with Snap Clip (PP3) 9 V Battery with Snap Clip (PP3) Unbranded 9 V rectangular battery fitted with molded vinyl T-snap clip and red/black tinned wire leads. WIRING ONLY ₹252 · 45g" [ref=e809] [cursor=pointer]:
          - img "9 V Battery with Snap Clip (PP3)" [ref=e810]
          - generic [ref=e811]: 9 V Battery with Snap Clip (PP3)
          - generic [ref=e814]: Unbranded 9 V rectangular battery fitted with molded vinyl T-snap clip and red/black tinned wire leads.
          - generic [ref=e815]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e816]: WIRING ONLY
            - generic [ref=e817]: ₹252 · 45g
        - button "LM7805 5 V Linear Regulator (TO-220) LM7805 5 V Linear Regulator (TO-220) Fixed +5.0 V linear voltage regulator in TO-220 package (7-35 V input, ~1 A with heat sink; IN / GND / OUT front left-to-right). WIRING ONLY ₹63 · 2g" [ref=e818] [cursor=pointer]:
          - img "LM7805 5 V Linear Regulator (TO-220)" [ref=e819]
          - generic [ref=e820]: LM7805 5 V Linear Regulator (TO-220)
          - generic [ref=e823]: Fixed +5.0 V linear voltage regulator in TO-220 package (7-35 V input, ~1 A with heat sink; IN / GND / OUT front left-to-right).
          - generic [ref=e824]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e825]: WIRING ONLY
            - generic [ref=e826]: ₹63 · 2g
        - button "MP1584EN Mini Buck Converter (set to 5.0 V) MP1584EN Mini Buck Converter (set to 5.0 V) Compact 3 A step-down DC-DC converter (4.5-28 V input, 0.8-20 V trimmer adjustable; shown set to 5.0 V). WIRING ONLY ₹151 · 2.5g" [ref=e827] [cursor=pointer]:
          - img "MP1584EN Mini Buck Converter (set to 5.0 V)" [ref=e828]
          - generic [ref=e829]: MP1584EN Mini Buck Converter (set to 5.0 V)
          - generic [ref=e832]: Compact 3 A step-down DC-DC converter (4.5-28 V input, 0.8-20 V trimmer adjustable; shown set to 5.0 V).
          - generic [ref=e833]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e834]: WIRING ONLY
            - generic [ref=e835]: ₹151 · 2.5g
        - button "5.5 x 2.1 mm DC Barrel Jack Adapter 5.5 x 2.1 mm DC Barrel Jack Adapter Coaxial 5.5 x 2.1 mm DC barrel socket molded onto a 2-pin 5.0 mm green screw terminal block (center-positive + / -). WIRING ONLY ₹92 · 7g" [ref=e836] [cursor=pointer]:
          - img "5.5 x 2.1 mm DC Barrel Jack Adapter" [ref=e837]
          - generic [ref=e838]: 5.5 x 2.1 mm DC Barrel Jack Adapter
          - generic [ref=e841]: Coaxial 5.5 x 2.1 mm DC barrel socket molded onto a 2-pin 5.0 mm green screw terminal block (center-positive + / -).
          - generic [ref=e842]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e843]: WIRING ONLY
            - generic [ref=e844]: ₹92 · 7g
        - button "RCWL-0516 Microwave Radar Motion Sensor RCWL-0516 Microwave Radar Motion Sensor 3.2 GHz Doppler radar motion detector with planar PCB antenna, onboard 3.3 V output and wide 4-28 V input range. WIRING ONLY ₹134 · 2.2g" [ref=e845] [cursor=pointer]:
          - img "RCWL-0516 Microwave Radar Motion Sensor" [ref=e846]
          - generic [ref=e847]: RCWL-0516 Microwave Radar Motion Sensor
          - generic [ref=e850]: 3.2 GHz Doppler radar motion detector with planar PCB antenna, onboard 3.3 V output and wide 4-28 V input range.
          - generic [ref=e851]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e852]: WIRING ONLY
            - generic [ref=e853]: ₹134 · 2.2g
        - button "AM312 Mini PIR Motion Sensor AM312 Mini PIR Motion Sensor Compact passive infrared human motion detector with Fresnel lens dome and on-board 3.3 V regulator (2.7-12 V input, 3.3 V trigger out). WIRING ONLY ₹151 · 2g" [ref=e854] [cursor=pointer]:
          - img "AM312 Mini PIR Motion Sensor" [ref=e855]
          - generic [ref=e856]: AM312 Mini PIR Motion Sensor
          - generic [ref=e859]: Compact passive infrared human motion detector with Fresnel lens dome and on-board 3.3 V regulator (2.7-12 V input, 3.3 V trigger out).
          - generic [ref=e860]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e861]: WIRING ONLY
            - generic [ref=e862]: ₹151 · 2g
        - button "JSN-SR04T V3.0 Waterproof Ultrasonic Module JSN-SR04T V3.0 Waterproof Ultrasonic Module Single-transducer sealed 23 mm waterproof ultrasonic ranging probe wired to the JSN-SR04T V3.0 driver PCB (3.0-5.5 V, TRIG/ECHO). WIRING ONLY ₹462 · 45g" [ref=e863] [cursor=pointer]:
          - img "JSN-SR04T V3.0 Waterproof Ultrasonic Module" [ref=e864]
          - generic [ref=e865]: JSN-SR04T V3.0 Waterproof Ultrasonic Module
          - generic [ref=e868]: Single-transducer sealed 23 mm waterproof ultrasonic ranging probe wired to the JSN-SR04T V3.0 driver PCB (3.0-5.5 V, TRIG/ECHO).
          - generic [ref=e869]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e870]: WIRING ONLY
            - generic [ref=e871]: ₹462 · 45g
        - button "Benewake TF-Luna Single-Point LiDAR Benewake TF-Luna Single-Point LiDAR Compact 0.2-8 m ToF LiDAR rangefinder with dual coated optical lenses and 6-wire UART/I2C harness (5 V supply, 3.3 V logic). WIRING ONLY ₹2,016 · 5g" [ref=e872] [cursor=pointer]:
          - img "Benewake TF-Luna Single-Point LiDAR" [ref=e873]
          - generic [ref=e874]: Benewake TF-Luna Single-Point LiDAR
          - generic [ref=e877]: Compact 0.2-8 m ToF LiDAR rangefinder with dual coated optical lenses and 6-wire UART/I2C harness (5 V supply, 3.3 V logic).
          - generic [ref=e878]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e879]: WIRING ONLY
            - generic [ref=e880]: ₹2,016 · 5g
        - button "ADXL345 3-Axis Accelerometer Breakout (GY-291) ADXL345 3-Axis Accelerometer Breakout (GY-291) 3-axis digital MEMS accelerometer on GY-291 carrier with 3.3 V LDO on VCC and 3.3 V direct pull-ups on I2C/SPI signal pins. WIRING ONLY ₹202 · 2g" [ref=e881] [cursor=pointer]:
          - img "ADXL345 3-Axis Accelerometer Breakout (GY-291)" [ref=e882]
          - generic [ref=e883]: ADXL345 3-Axis Accelerometer Breakout (GY-291)
          - generic [ref=e886]: 3-axis digital MEMS accelerometer on GY-291 carrier with 3.3 V LDO on VCC and 3.3 V direct pull-ups on I2C/SPI signal pins.
          - generic [ref=e887]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e888]: WIRING ONLY
            - generic [ref=e889]: ₹202 · 2g
        - button "SW-420 Vibration Sensor Module (FC-01) SW-420 Vibration Sensor Module (FC-01) Normally-closed spring vibration switch with LM393 comparator and 3362 threshold trimmer producing a digital DO shock trigger (3.3-5 V). WIRING ONLY ₹118 · 4g" [ref=e890] [cursor=pointer]:
          - img "SW-420 Vibration Sensor Module (FC-01)" [ref=e891]
          - generic [ref=e892]: SW-420 Vibration Sensor Module (FC-01)
          - generic [ref=e895]: Normally-closed spring vibration switch with LM393 comparator and 3362 threshold trimmer producing a digital DO shock trigger (3.3-5 V).
          - generic [ref=e896]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e897]: WIRING ONLY
            - generic [ref=e898]: ₹118 · 4g
        - button "AHT20 Temperature & Humidity Breakout (Adafruit 4566) AHT20 Temperature & Humidity Breakout (Adafruit 4566) Digital I2C (0x38) temperature and relative-humidity sensor on 25.4 x 17.7 mm STEMMA QT carrier with native 2.0-5.5 V supply and I2C tolerance. WIRING ONLY ₹378 · 2g" [ref=e899] [cursor=pointer]:
          - img "AHT20 Temperature & Humidity Breakout (Adafruit 4566)" [ref=e900]
          - generic [ref=e901]: AHT20 Temperature & Humidity Breakout (Adafruit 4566)
          - generic [ref=e904]: Digital I2C (0x38) temperature and relative-humidity sensor on 25.4 x 17.7 mm STEMMA QT carrier with native 2.0-5.5 V supply and I2C tolerance.
          - generic [ref=e905]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e906]: WIRING ONLY
            - generic [ref=e907]: ₹378 · 2g
        - button "MLX90614 Non-Contact IR Thermometer (GY-906) MLX90614 Non-Contact IR Thermometer (GY-906) TO-39 infrared thermopile temperature sensor on GY-906 carrier (I2C 0x5A, 3.3-5 V VIN via LDO, 3.3 V direct pull-ups on SCL/SDA). WIRING ONLY ₹798 · 2.5g" [ref=e908] [cursor=pointer]:
          - img "MLX90614 Non-Contact IR Thermometer (GY-906)" [ref=e909]
          - generic [ref=e910]: MLX90614 Non-Contact IR Thermometer (GY-906)
          - generic [ref=e913]: TO-39 infrared thermopile temperature sensor on GY-906 carrier (I2C 0x5A, 3.3-5 V VIN via LDO, 3.3 V direct pull-ups on SCL/SDA).
          - generic [ref=e914]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e915]: WIRING ONLY
            - generic [ref=e916]: ₹798 · 2.5g
        - button "MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550) MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550) Cold-junction-compensated K-type thermocouple digitizer (0-1024 C, read-only SPI) pre-wired to a braided stainless M6 threaded probe. WIRING ONLY ₹378 · 22g" [ref=e917] [cursor=pointer]:
          - img "MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550)" [ref=e918]
          - generic [ref=e919]: MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550)
          - generic [ref=e922]: Cold-junction-compensated K-type thermocouple digitizer (0-1024 C, read-only SPI) pre-wired to a braided stainless M6 threaded probe.
          - generic [ref=e923]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e924]: WIRING ONLY
            - generic [ref=e925]: ₹378 · 22g
        - button "TCS3200 RGB Color Sensor Module (GY-31) TCS3200 RGB Color Sensor Module (GY-31) Programmable color light-to-frequency photodiode array with optical lens shroud, four white illumination LEDs and dual 5-pin headers (2.7-5.5 V). WIRING ONLY ₹294 · 5g" [ref=e926] [cursor=pointer]:
          - img "TCS3200 RGB Color Sensor Module (GY-31)" [ref=e927]
          - generic [ref=e928]: TCS3200 RGB Color Sensor Module (GY-31)
          - generic [ref=e931]: Programmable color light-to-frequency photodiode array with optical lens shroud, four white illumination LEDs and dual 5-pin headers (2.7-5.5 V).
          - generic [ref=e932]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e933]: WIRING ONLY
            - generic [ref=e934]: ₹294 · 5g
        - button "MQ-135 Air Quality Gas Sensor Module (FC-22) MQ-135 Air Quality Gas Sensor Module (FC-22) SnO2 air-quality sensor sensitive to NH3, NOx, benzene, smoke and CO2 on FC-22 comparator board (~150 mA heater at 5 V, AO + DO outputs). WIRING ONLY ₹210 · 7g" [ref=e935] [cursor=pointer]:
          - img "MQ-135 Air Quality Gas Sensor Module (FC-22)" [ref=e936]
          - generic [ref=e937]: MQ-135 Air Quality Gas Sensor Module (FC-22)
          - generic [ref=e940]: SnO2 air-quality sensor sensitive to NH3, NOx, benzene, smoke and CO2 on FC-22 comparator board (~150 mA heater at 5 V, AO + DO outputs).
          - generic [ref=e941]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e942]: WIRING ONLY
            - generic [ref=e943]: ₹210 · 7g
        - button "CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V) CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V) Digital metal-oxide gas sensor computing eCO2 and TVOC over I2C (0x5A/0x5B). Strictly 1.8-3.3 V (no onboard regulator or level shifter). WIRING ONLY ₹714 · 2g" [ref=e944] [cursor=pointer]:
          - img "CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V)" [ref=e945]
          - generic [ref=e946]: CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V)
          - generic [ref=e949]: Digital metal-oxide gas sensor computing eCO2 and TVOC over I2C (0x5A/0x5B). Strictly 1.8-3.3 V (no onboard regulator or level shifter).
          - generic [ref=e950]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e951]: WIRING ONLY
            - generic [ref=e952]: ₹714 · 2g
        - button "FSR 402 Round Force-Sensing Resistor FSR 402 Round Force-Sensing Resistor Thin polymer thick-film resistive force sensor (12.7 mm active circle, 56.3 mm tail) whose resistance drops under applied force. WIRING ONLY ₹546 · 0.5g" [ref=e953] [cursor=pointer]:
          - img "FSR 402 Round Force-Sensing Resistor" [ref=e954]
          - generic [ref=e955]: FSR 402 Round Force-Sensing Resistor
          - generic [ref=e958]: Thin polymer thick-film resistive force sensor (12.7 mm active circle, 56.3 mm tail) whose resistance drops under applied force.
          - generic [ref=e959]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e960]: WIRING ONLY
            - generic [ref=e961]: ₹546 · 0.5g
        - button "INMP441 Omnidirectional I2S MEMS Microphone (3.3 V) INMP441 Omnidirectional I2S MEMS Microphone (3.3 V) Round 14 mm breakout carrying the 24-bit digital I2S MEMS microphone with high SNR (strictly 1.62-3.6 V logic and supply). WIRING ONLY ₹235 · 1g" [ref=e962] [cursor=pointer]:
          - img "INMP441 Omnidirectional I2S MEMS Microphone (3.3 V)" [ref=e963]
          - generic [ref=e964]: INMP441 Omnidirectional I2S MEMS Microphone (3.3 V)
          - generic [ref=e967]: Round 14 mm breakout carrying the 24-bit digital I2S MEMS microphone with high SNR (strictly 1.62-3.6 V logic and supply).
          - generic [ref=e968]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e969]: WIRING ONLY
            - generic [ref=e970]: ₹235 · 1g
        - button "3S 2200 mAh 11.1 V LiPo Battery Pack (XT60) 3S 2200 mAh 11.1 V LiPo Battery Pack (XT60) Unbranded 3S1P 11.1 V nominal (12.6 V max) 2200 mAh / 24.4 Wh soft-case LiPo pack with 12 AWG leads, XT60 connector and 4-pin balance plug. WIRING ONLY ₹1,596 · 170g" [ref=e971] [cursor=pointer]:
          - img "3S 2200 mAh 11.1 V LiPo Battery Pack (XT60)" [ref=e972]
          - generic [ref=e973]: 3S 2200 mAh 11.1 V LiPo Battery Pack (XT60)
          - generic [ref=e976]: Unbranded 3S1P 11.1 V nominal (12.6 V max) 2200 mAh / 24.4 Wh soft-case LiPo pack with 12 AWG leads, XT60 connector and 4-pin balance plug.
          - generic [ref=e977]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e978]: WIRING ONLY
            - generic [ref=e979]: ₹1,596 · 170g
        - button "3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A) 3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A) 3S 11.1/12.6 V 25 A lithium-ion battery management and cell-balancing PCB (HX-3S-FL25A-A) with B-/B1/B2/B+ cell pads and P-/P+ output pads. WIRING ONLY ₹269 · 12g" [ref=e980] [cursor=pointer]:
          - img "3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A)" [ref=e981]
          - generic [ref=e982]: 3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A)
          - generic [ref=e985]: 3S 11.1/12.6 V 25 A lithium-ion battery management and cell-balancing PCB (HX-3S-FL25A-A) with B-/B1/B2/B+ cell pads and P-/P+ output pads.
          - generic [ref=e986]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e987]: WIRING ONLY
            - generic [ref=e988]: ₹269 · 12g
        - 'button "Resistor 220 Ohm (1/4 W) Resistor 220 Ohm (1/4 W) Axial 220 ohm 1/4 W carbon-film resistor (red-red-brown-gold, 5%): standard LED current-limiting resistor for 3.3 V and 5 V logic. WIRING ONLY ₹4 · 1g" [ref=e989] [cursor=pointer]':
          - img "Resistor 220 Ohm (1/4 W)" [ref=e990]
          - generic [ref=e991]: Resistor 220 Ohm (1/4 W)
          - generic [ref=e994]: "Axial 220 ohm 1/4 W carbon-film resistor (red-red-brown-gold, 5%): standard LED current-limiting resistor for 3.3 V and 5 V logic."
          - generic [ref=e995]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e996]: WIRING ONLY
            - generic [ref=e997]: ₹4 · 1g
        - button "1N5819 Schottky Diode (DO-41) 1N5819 Schottky Diode (DO-41) 1 A, 40 V Schottky barrier diode (DO-41 / DO-204AL) with low forward drop (~0.45 V) for reverse-polarity protection and fast flyback clamping. The grey band marks the cathode. WIRING ONLY ₹7 · 0.4g" [ref=e998] [cursor=pointer]:
          - img "1N5819 Schottky Diode (DO-41)" [ref=e999]
          - generic [ref=e1000]: 1N5819 Schottky Diode (DO-41)
          - generic [ref=e1003]: 1 A, 40 V Schottky barrier diode (DO-41 / DO-204AL) with low forward drop (~0.45 V) for reverse-polarity protection and fast flyback clamping. The grey band marks the cathode.
          - generic [ref=e1004]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1005]: WIRING ONLY
            - generic [ref=e1006]: ₹7 · 0.4g
        - 'button "4-Channel BSS138 Logic Level Shifter 4-Channel BSS138 Logic Level Shifter Bi-directional 4-channel MOSFET level converter (SparkFun BOB-12009 layout): translates I2C, UART and digital signals between LV (1.8-3.6 V) and HV (2.8-5.5 V) rails. WIRING ONLY ₹210 · 1.2g" [ref=e1007] [cursor=pointer]':
          - img "4-Channel BSS138 Logic Level Shifter" [ref=e1008]
          - generic [ref=e1009]: 4-Channel BSS138 Logic Level Shifter
          - generic [ref=e1012]: "Bi-directional 4-channel MOSFET level converter (SparkFun BOB-12009 layout): translates I2C, UART and digital signals between LV (1.8-3.6 V) and HV (2.8-5.5 V) rails."
          - generic [ref=e1013]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1014]: WIRING ONLY
            - generic [ref=e1015]: ₹210 · 1.2g
        - button "SN74HC595N 8-Bit Shift Register (DIP-16) SN74HC595N 8-Bit Shift Register (DIP-16) 8-bit serial-in, parallel-out shift register with output latch (TI PDIP-16, 2.0-6.0 V). Expands three microcontroller GPIOs into eight digital outputs; loose legs take soldered leads. WIRING ONLY ₹34 · 1g" [ref=e1016] [cursor=pointer]:
          - img "SN74HC595N 8-Bit Shift Register (DIP-16)" [ref=e1017]
          - generic [ref=e1018]: SN74HC595N 8-Bit Shift Register (DIP-16)
          - generic [ref=e1021]: 8-bit serial-in, parallel-out shift register with output latch (TI PDIP-16, 2.0-6.0 V). Expands three microcontroller GPIOs into eight digital outputs; loose legs take soldered leads.
          - generic [ref=e1022]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1023]: WIRING ONLY
            - generic [ref=e1024]: ₹34 · 1g
        - button "ADS1115 16-Bit 4-Ch I2C ADC Breakout ADS1115 16-Bit 4-Ch I2C ADC Breakout 16-bit 4-channel I2C analog-to-digital converter with programmable gain amplifier (generic blue GY-ADS1115 10-pin board, 2.0-5.5 V). WIRING ONLY ₹210 · 2g" [ref=e1025] [cursor=pointer]:
          - img "ADS1115 16-Bit 4-Ch I2C ADC Breakout" [ref=e1026]
          - generic [ref=e1027]: ADS1115 16-Bit 4-Ch I2C ADC Breakout
          - generic [ref=e1030]: 16-bit 4-channel I2C analog-to-digital converter with programmable gain amplifier (generic blue GY-ADS1115 10-pin board, 2.0-5.5 V).
          - generic [ref=e1031]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1032]: WIRING ONLY
            - generic [ref=e1033]: ₹210 · 2g
        - button "DRV8825 Stepper Motor Driver Carrier DRV8825 Stepper Motor Driver Carrier Pololu-footprint bipolar stepper driver carrier (8.2-45 V motor supply, up to 1/32 microstepping, 2.2 A peak). Pin names sit under the real board and appear on hover. WIRING ONLY ₹168 · 1.6g" [ref=e1034] [cursor=pointer]:
          - img "DRV8825 Stepper Motor Driver Carrier" [ref=e1035]
          - generic [ref=e1036]: DRV8825 Stepper Motor Driver Carrier
          - generic [ref=e1039]: Pololu-footprint bipolar stepper driver carrier (8.2-45 V motor supply, up to 1/32 microstepping, 2.2 A peak). Pin names sit under the real board and appear on hover.
          - generic [ref=e1040]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1041]: WIRING ONLY
            - generic [ref=e1042]: ₹168 · 1.6g
        - button "TMC2209 SilentStepStick Stepper Driver TMC2209 SilentStepStick Stepper Driver Ultra-quiet StealthChop2 / UART bipolar stepper driver on the standard 16-pin StepStick footprint (4.75-28 V motor rail, 3.3-5 V VIO logic). WIRING ONLY ₹378 · 1.8g" [ref=e1043] [cursor=pointer]:
          - img "TMC2209 SilentStepStick Stepper Driver" [ref=e1044]
          - generic [ref=e1045]: TMC2209 SilentStepStick Stepper Driver
          - generic [ref=e1048]: Ultra-quiet StealthChop2 / UART bipolar stepper driver on the standard 16-pin StepStick footprint (4.75-28 V motor rail, 3.3-5 V VIO logic).
          - generic [ref=e1049]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1050]: WIRING ONLY
            - generic [ref=e1051]: ₹378 · 1.8g
        - button "L9110S Dual H-Bridge Motor Driver L9110S Dual H-Bridge Motor Driver Compact dual-channel DC motor / 4-wire stepper driver module (2.5-12 V, 800 mA per channel) with 6-pin control header and dual screw terminals. WIRING ONLY ₹126 · 5.5g" [ref=e1052] [cursor=pointer]:
          - img "L9110S Dual H-Bridge Motor Driver" [ref=e1053]
          - generic [ref=e1054]: L9110S Dual H-Bridge Motor Driver
          - generic [ref=e1057]: Compact dual-channel DC motor / 4-wire stepper driver module (2.5-12 V, 800 mA per channel) with 6-pin control header and dual screw terminals.
          - generic [ref=e1058]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1059]: WIRING ONLY
            - generic [ref=e1060]: ₹126 · 5.5g
        - button "Dual MOSFET PWM Trigger Module (AOD4184) Dual MOSFET PWM Trigger Module (AOD4184) Dual parallel N-channel AOD4184 low-side PWM switch module (5-36 V load, up to 15 A continuous, 3.3-20 V trigger). VIN+ is tied to OUT+; GND is tied to VIN-. WIRING ONLY ₹101 · 6g" [ref=e1061] [cursor=pointer]:
          - img "Dual MOSFET PWM Trigger Module (AOD4184)" [ref=e1062]
          - generic [ref=e1063]: Dual MOSFET PWM Trigger Module (AOD4184)
          - generic [ref=e1066]: Dual parallel N-channel AOD4184 low-side PWM switch module (5-36 V load, up to 15 A continuous, 3.3-20 V trigger). VIN+ is tied to OUT+; GND is tied to VIN-.
          - generic [ref=e1067]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1068]: WIRING ONLY
            - generic [ref=e1069]: ₹101 · 6g
        - button "KY-040 Rotary Encoder Module (EC11) KY-040 Rotary Encoder Module (EC11) 20-detent incremental rotary encoder module (EC11) with integrated push switch and onboard 10 kOhm pull-ups (3.3-5 V). WIRING ONLY ₹126 · 10g" [ref=e1070] [cursor=pointer]:
          - img "KY-040 Rotary Encoder Module (EC11)" [ref=e1071]
          - generic [ref=e1072]: KY-040 Rotary Encoder Module (EC11)
          - generic [ref=e1075]: 20-detent incremental rotary encoder module (EC11) with integrated push switch and onboard 10 kOhm pull-ups (3.3-5 V).
          - generic [ref=e1076]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1077]: WIRING ONLY
            - generic [ref=e1078]: ₹126 · 10g
        - button "4x4 Membrane Matrix Keypad 4x4 Membrane Matrix Keypad 16-key self-adhesive membrane keypad (69 x 76 mm, 1-3/A..*/0/#/D) with ribbon cable ending in an 8-way 2.54 mm female header (R1-R4, C1-C4). WIRING ONLY ₹151 · 7g" [ref=e1079] [cursor=pointer]:
          - img "4x4 Membrane Matrix Keypad" [ref=e1080]
          - generic [ref=e1081]: 4x4 Membrane Matrix Keypad
          - generic [ref=e1084]: 16-key self-adhesive membrane keypad (69 x 76 mm, 1-3/A..*/0/#/D) with ribbon cable ending in an 8-way 2.54 mm female header (R1-R4, C1-C4).
          - generic [ref=e1085]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1086]: WIRING ONLY
            - generic [ref=e1087]: ₹151 · 7g
        - button "TTP223 Capacitive Touch Switch Module TTP223 Capacitive Touch Switch Module Single-channel red mini capacitive touch sensor breakout (11 x 15 mm, 2.0-5.5 V) with configurable A/B latch and active-level jumpers. WIRING ONLY ₹42 · 1g" [ref=e1088] [cursor=pointer]:
          - img "TTP223 Capacitive Touch Switch Module" [ref=e1089]
          - generic [ref=e1090]: TTP223 Capacitive Touch Switch Module
          - generic [ref=e1093]: Single-channel red mini capacitive touch sensor breakout (11 x 15 mm, 2.0-5.5 V) with configurable A/B latch and active-level jumpers.
          - generic [ref=e1094]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1095]: WIRING ONLY
            - generic [ref=e1096]: ₹42 · 1g
        - button "KW11-3Z Roller-Lever Micro Limit Switch KW11-3Z Roller-Lever Micro Limit Switch SPDT snap-action micro limit switch with roller hinge lever and three flat solder tabs (COM, NO, NC). Shown at rest (COM closed to NC). WIRING ONLY ₹50 · 2g" [ref=e1097] [cursor=pointer]:
          - img "KW11-3Z Roller-Lever Micro Limit Switch" [ref=e1098]
          - generic [ref=e1099]: KW11-3Z Roller-Lever Micro Limit Switch
          - generic [ref=e1102]: SPDT snap-action micro limit switch with roller hinge lever and three flat solder tabs (COM, NO, NC). Shown at rest (COM closed to NC).
          - generic [ref=e1103]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1104]: WIRING ONLY
            - generic [ref=e1105]: ₹50 · 2g
        - button "SPDT Slide Switch (SS12D00G3) SPDT Slide Switch (SS12D00G3) Miniature vertical SPDT slide switch (2.54 mm pitch, 3 mm handle) with three legs bent into feet. Shown switched to terminal A (A-COM closed). WIRING ONLY ₹17 · 0.5g" [ref=e1106] [cursor=pointer]:
          - img "SPDT Slide Switch (SS12D00G3)" [ref=e1107]
          - generic [ref=e1108]: SPDT Slide Switch (SS12D00G3)
          - generic [ref=e1111]: Miniature vertical SPDT slide switch (2.54 mm pitch, 3 mm handle) with three legs bent into feet. Shown switched to terminal A (A-COM closed).
          - generic [ref=e1112]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1113]: WIRING ONLY
            - generic [ref=e1114]: ₹17 · 0.5g
        - button "21-Key NEC IR Remote Control 21-Key NEC IR Remote Control Hand-held 21-key 38 kHz NEC infrared transmitter (86 x 40 x 6.5 mm, CR2025 cell) used with VS1838B / KY-022 IR receivers. Wireless (no pins). MECHANICAL ₹126 · 15g" [ref=e1115] [cursor=pointer]:
          - img "21-Key NEC IR Remote Control" [ref=e1116]
          - generic [ref=e1117]: 21-Key NEC IR Remote Control
          - generic [ref=e1120]: Hand-held 21-key 38 kHz NEC infrared transmitter (86 x 40 x 6.5 mm, CR2025 cell) used with VS1838B / KY-022 IR receivers. Wireless (no pins).
          - generic [ref=e1121]:
            - generic "Structure only" [ref=e1122]: MECHANICAL
            - generic [ref=e1123]: ₹126 · 15g
        - button "10 kOhm Trimmer Potentiometer (3362P) 10 kOhm Trimmer Potentiometer (3362P) Single-turn 10 kOhm blue PCB trimmer potentiometer (Bourns 3362P style, 6.6 mm square) with three legs formed at 2.54 mm pitch. WIRING ONLY ₹21 · 0.5g" [ref=e1124] [cursor=pointer]:
          - img "10 kOhm Trimmer Potentiometer (3362P)" [ref=e1125]
          - generic [ref=e1126]: 10 kOhm Trimmer Potentiometer (3362P)
          - generic [ref=e1129]: Single-turn 10 kOhm blue PCB trimmer potentiometer (Bourns 3362P style, 6.6 mm square) with three legs formed at 2.54 mm pitch.
          - generic [ref=e1130]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1131]: WIRING ONLY
            - generic [ref=e1132]: ₹21 · 0.5g
        - button "5mm RGB LED (Common Cathode) 5mm RGB LED (Common Cathode) 5 mm clear/frosted 4-leg common-cathode RGB LED (R, GND, G, B). The common cathode leg is visibly the longest; each anode needs a current-limiting resistor. WIRING ONLY ₹17 · 0.4g" [ref=e1133] [cursor=pointer]:
          - img "5mm RGB LED (Common Cathode)" [ref=e1134]
          - generic [ref=e1135]: 5mm RGB LED (Common Cathode)
          - generic [ref=e1138]: 5 mm clear/frosted 4-leg common-cathode RGB LED (R, GND, G, B). The common cathode leg is visibly the longest; each anode needs a current-limiting resistor.
          - generic [ref=e1139]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1140]: WIRING ONLY
            - generic [ref=e1141]: ₹17 · 0.4g
        - button "0.56\" 1-Digit 7-Segment Display (5161AS, CC) 0.56\" 1-Digit 7-Segment Display (5161AS, CC) 0.56-inch single-digit common-cathode 7-segment LED display with decimal point (5161AS, 10 loose pins at 2.54 mm pitch, 15.24 mm row spacing). CC1 and CC2 are joined internally. WIRING ONLY ₹42 · 2g" [ref=e1142] [cursor=pointer]:
          - img "0.56\" 1-Digit 7-Segment Display (5161AS, CC)" [ref=e1143]
          - generic [ref=e1144]: 0.56" 1-Digit 7-Segment Display (5161AS, CC)
          - generic [ref=e1147]: 0.56-inch single-digit common-cathode 7-segment LED display with decimal point (5161AS, 10 loose pins at 2.54 mm pitch, 15.24 mm row spacing). CC1 and CC2 are joined internally.
          - generic [ref=e1148]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1149]: WIRING ONLY
            - generic [ref=e1150]: ₹42 · 2g
        - button "MFRC522 13.56 MHz RFID Reader Module MFRC522 13.56 MHz RFID Reader Module 13.56 MHz SPI RFID reader/writer board (60 x 40 mm blue PCB with etched loop antenna). Requires a strict 3.3 V supply (max 3.6 V). WIRING ONLY ₹210 · 10g" [ref=e1151] [cursor=pointer]:
          - img "MFRC522 13.56 MHz RFID Reader Module" [ref=e1152]
          - generic [ref=e1153]: MFRC522 13.56 MHz RFID Reader Module
          - generic [ref=e1156]: 13.56 MHz SPI RFID reader/writer board (60 x 40 mm blue PCB with etched loop antenna). Requires a strict 3.3 V supply (max 3.6 V).
          - generic [ref=e1157]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1158]: WIRING ONLY
            - generic [ref=e1159]: ₹210 · 10g
        - button "HM-10 Bluetooth 4.0 BLE Serial Module HM-10 Bluetooth 4.0 BLE Serial Module CC2541 BLE 4.0 UART module on a 6-pin base board (3.6-6 V VCC through onboard 3.3 V regulator; 3.3 V logic on RXD/TXD). WIRING ONLY ₹378 · 4g" [ref=e1160] [cursor=pointer]:
          - img "HM-10 Bluetooth 4.0 BLE Serial Module" [ref=e1161]
          - generic [ref=e1162]: HM-10 Bluetooth 4.0 BLE Serial Module
          - generic [ref=e1165]: CC2541 BLE 4.0 UART module on a 6-pin base board (3.6-6 V VCC through onboard 3.3 V regulator; 3.3 V logic on RXD/TXD).
          - generic [ref=e1166]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1167]: WIRING ONLY
            - generic [ref=e1168]: ₹378 · 4g
        - button "LoRa Ra-02 (SX1278) 433 MHz Module LoRa Ra-02 (SX1278) 433 MHz Module Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa transceiver on a 2.54 mm breadboard adapter with IPEX jack and helical brass spring antenna. Strictly 3.3 V supply and SPI (max 3.6 V). WIRING ONLY ₹420 · 5g" [ref=e1169] [cursor=pointer]:
          - img "LoRa Ra-02 (SX1278) 433 MHz Module" [ref=e1170]
          - generic [ref=e1171]: LoRa Ra-02 (SX1278) 433 MHz Module
          - generic [ref=e1174]: Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa transceiver on a 2.54 mm breadboard adapter with IPEX jack and helical brass spring antenna. Strictly 3.3 V supply and SPI (max 3.6 V).
          - generic [ref=e1175]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1176]: WIRING ONLY
            - generic [ref=e1177]: ₹420 · 5g
        - button "433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V) 433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V) Matched 433 MHz ASK transmitter (FS1000A, 3-12 V) and super-regenerative receiver (XY-MK-5V, 5 V) placed side by side as one bench pair. WIRING ONLY ₹151 · 6g" [ref=e1178] [cursor=pointer]:
          - img "433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V)" [ref=e1179]
          - generic [ref=e1180]: 433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V)
          - generic [ref=e1183]: Matched 433 MHz ASK transmitter (FS1000A, 3-12 V) and super-regenerative receiver (XY-MK-5V, 5 V) placed side by side as one bench pair.
          - generic [ref=e1184]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1185]: WIRING ONLY
            - generic [ref=e1186]: ₹151 · 6g
        - button "FT232RL Mini-USB to TTL Serial Adapter FT232RL Mini-USB to TTL Serial Adapter Red FT232RL Mini-USB UART adapter with 3.3 V / 5 V voltage selector jumper set to 3.3 V (VCC outputs 3.3 V). WIRING ONLY ₹210 · 5g" [ref=e1187] [cursor=pointer]:
          - img "FT232RL Mini-USB to TTL Serial Adapter" [ref=e1188]
          - generic [ref=e1189]: FT232RL Mini-USB to TTL Serial Adapter
          - generic [ref=e1192]: Red FT232RL Mini-USB UART adapter with 3.3 V / 5 V voltage selector jumper set to 3.3 V (VCC outputs 3.3 V).
          - generic [ref=e1193]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1194]: WIRING ONLY
            - generic [ref=e1195]: ₹210 · 5g
        - 'button "Metal Ball Caster Wheel (1/2\") Metal Ball Caster Wheel (1/2\") Pololu #953 style 12.7 mm (1/2\") chrome steel ball caster in a black ABS retainer housing with two M2 mounting holes spaced 14.7 mm apart. MECHANICAL ₹210 · 8g" [ref=e1196] [cursor=pointer]':
          - img "Metal Ball Caster Wheel (1/2\")" [ref=e1197]
          - generic [ref=e1198]: Metal Ball Caster Wheel (1/2")
          - generic [ref=e1201]: "Pololu #953 style 12.7 mm (1/2\") chrome steel ball caster in a black ABS retainer housing with two M2 mounting holes spaced 14.7 mm apart."
          - generic [ref=e1202]:
            - generic "Structure only" [ref=e1203]: MECHANICAL
            - generic [ref=e1204]: ₹210 · 8g
        - button "ULN2003 Darlington Transistor Array Breakout ULN2003 Darlington Transistor Array Breakout Standalone blue ULN2003APG 4-channel Darlington sink driver board with phase LEDs A-D, 5-12 V power header + jumper, and 5-pin JST XH output header. WIRING ONLY ₹101 · 6g" [ref=e1205] [cursor=pointer]:
          - img "ULN2003 Darlington Transistor Array Breakout" [ref=e1206]
          - generic [ref=e1207]: ULN2003 Darlington Transistor Array Breakout
          - generic [ref=e1210]: Standalone blue ULN2003APG 4-channel Darlington sink driver board with phase LEDs A-D, 5-12 V power header + jumper, and 5-pin JST XH output header.
          - generic [ref=e1211]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1212]: WIRING ONLY
            - generic [ref=e1213]: ₹101 · 6g
        - button "MTS-102 SPDT Mini Toggle Switch MTS-102 SPDT Mini Toggle Switch Panel-mount MTS-102 SPDT miniature toggle switch with M6 bushing, hex nut, chrome bat lever (shown switched to A), and three flat solder lugs. WIRING ONLY ₹67 · 5.5g" [ref=e1214] [cursor=pointer]:
          - img "MTS-102 SPDT Mini Toggle Switch" [ref=e1215]
          - generic [ref=e1216]: MTS-102 SPDT Mini Toggle Switch
          - generic [ref=e1219]: Panel-mount MTS-102 SPDT miniature toggle switch with M6 bushing, hex nut, chrome bat lever (shown switched to A), and three flat solder lugs.
          - generic [ref=e1220]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1221]: WIRING ONLY
            - generic [ref=e1222]: ₹67 · 5.5g
        - button "4-Position DIP Switch (Through-Hole) 4-Position DIP Switch (Through-Hole) Red 4-position CTS 206-4 style slide DIP switch (2.54 mm pitch, 7.62 mm row spacing, all 4 switches shown OFF). WIRING ONLY ₹34 · 1.2g" [ref=e1223] [cursor=pointer]:
          - img "4-Position DIP Switch (Through-Hole)" [ref=e1224]
          - generic [ref=e1225]: 4-Position DIP Switch (Through-Hole)
          - generic [ref=e1228]: Red 4-position CTS 206-4 style slide DIP switch (2.54 mm pitch, 7.62 mm row spacing, all 4 switches shown OFF).
          - generic [ref=e1229]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1230]: WIRING ONLY
            - generic [ref=e1231]: ₹34 · 1.2g
        - button "Magnetic Reed Switch Sensor Module (LM393) Magnetic Reed Switch Sensor Module (LM393) 32 x 14 mm blue LM393 comparator board with glass-encapsulated normally-open magnetic reed switch, threshold trimmer, and digital/analog outputs (3.3-5 V). WIRING ONLY ₹101 · 3.5g" [ref=e1232] [cursor=pointer]:
          - img "Magnetic Reed Switch Sensor Module (LM393)" [ref=e1233]
          - generic [ref=e1234]: Magnetic Reed Switch Sensor Module (LM393)
          - generic [ref=e1237]: 32 x 14 mm blue LM393 comparator board with glass-encapsulated normally-open magnetic reed switch, threshold trimmer, and digital/analog outputs (3.3-5 V).
          - generic [ref=e1238]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1239]: WIRING ONLY
            - generic [ref=e1240]: ₹101 · 3.5g
        - button "MPR121 12-Key Capacitive Touch Breakout MPR121 12-Key Capacitive Touch Breakout Black 12-channel I2C capacitive touch controller breakout (Adafruit 1982 layout) with onboard 3.3 V regulator and 5 V level-shifted I2C. WIRING ONLY ₹668 · 2.5g" [ref=e1241] [cursor=pointer]:
          - img "MPR121 12-Key Capacitive Touch Breakout" [ref=e1242]
          - generic [ref=e1243]: MPR121 12-Key Capacitive Touch Breakout
          - generic [ref=e1246]: Black 12-channel I2C capacitive touch controller breakout (Adafruit 1982 layout) with onboard 3.3 V regulator and 5 V level-shifted I2C.
          - generic [ref=e1247]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1248]: WIRING ONLY
            - generic [ref=e1249]: ₹668 · 2.5g
        - 'button "10-Segment LED Bar Graph (Red, 20-Pin DIP) 10-Segment LED Bar Graph (Red, 20-Pin DIP) Broadcom HDSP-48xx style 10-segment red LED bar graph display (25.4 x 10.16 mm, 20 loose DIP legs: anodes A1-A10 west, cathodes K1-K10 east). WIRING ONLY ₹76 · 3g" [ref=e1250] [cursor=pointer]':
          - img "10-Segment LED Bar Graph (Red, 20-Pin DIP)" [ref=e1251]
          - generic [ref=e1252]: 10-Segment LED Bar Graph (Red, 20-Pin DIP)
          - generic [ref=e1255]: "Broadcom HDSP-48xx style 10-segment red LED bar graph display (25.4 x 10.16 mm, 20 loose DIP legs: anodes A1-A10 west, cathodes K1-K10 east)."
          - generic [ref=e1256]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1257]: WIRING ONLY
            - generic [ref=e1258]: ₹76 · 3g
        - button "nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA) nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA) Long-range 2.4 GHz SPI transceiver with RF shield can, PA+LNA front-end, and external SMA whip antenna. Supply strictly 1.9-3.6 V; SPI pins tolerate 5 V. WIRING ONLY ₹378 · 14g" [ref=e1259] [cursor=pointer]:
          - img "nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA)" [ref=e1260]
          - generic [ref=e1261]: nRF24L01+ PA+LNA 2.4 GHz Transceiver (SMA)
          - generic [ref=e1264]: Long-range 2.4 GHz SPI transceiver with RF shield can, PA+LNA front-end, and external SMA whip antenna. Supply strictly 1.9-3.6 V; SPI pins tolerate 5 V.
          - generic [ref=e1265]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1266]: WIRING ONLY
            - generic [ref=e1267]: ₹378 · 14g
        - button "HC-12 433 MHz UART RF Transceiver HC-12 433 MHz UART RF Transceiver SI4463 + STM8S003 433 MHz transparent serial radio module with helical brass spring antenna (3.2-5.5 V supply, AT command SET pin). WIRING ONLY ₹378 · 3.5g" [ref=e1268] [cursor=pointer]:
          - img "HC-12 433 MHz UART RF Transceiver" [ref=e1269]
          - generic [ref=e1270]: HC-12 433 MHz UART RF Transceiver
          - generic [ref=e1273]: SI4463 + STM8S003 433 MHz transparent serial radio module with helical brass spring antenna (3.2-5.5 V supply, AT command SET pin).
          - generic [ref=e1274]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1275]: WIRING ONLY
            - generic [ref=e1276]: ₹378 · 3.5g
        - button "PN532 NFC RFID Module V3 (Red) PN532 NFC RFID Module V3 (Red) 13.56 MHz NFC/RFID reader-writer (Elechouse V3 red board) with etched loop antenna and DIP mode switch (shown in I2C mode; supports I2C, HSU, and SPI). WIRING ONLY ₹546 · 8g" [ref=e1277] [cursor=pointer]:
          - img "PN532 NFC RFID Module V3 (Red)" [ref=e1278]
          - generic [ref=e1279]: PN532 NFC RFID Module V3 (Red)
          - generic [ref=e1282]: 13.56 MHz NFC/RFID reader-writer (Elechouse V3 red board) with etched loop antenna and DIP mode switch (shown in I2C mode; supports I2C, HSU, and SPI).
          - generic [ref=e1283]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1284]: WIRING ONLY
            - generic [ref=e1285]: ₹546 · 8g
        - button "MCP2515 + TJA1050 CAN Bus Module MCP2515 + TJA1050 CAN Bus Module SPI-to-CAN 2.0B controller (MCP2515, 8 MHz crystal) + TJA1050 high-speed CAN transceiver with J1 120 ohm termination jumper and CANH/CANL screw terminal (5 V). WIRING ONLY ₹210 · 8.5g" [ref=e1286] [cursor=pointer]:
          - img "MCP2515 + TJA1050 CAN Bus Module" [ref=e1287]
          - generic [ref=e1288]: MCP2515 + TJA1050 CAN Bus Module
          - generic [ref=e1291]: SPI-to-CAN 2.0B controller (MCP2515, 8 MHz crystal) + TJA1050 high-speed CAN transceiver with J1 120 ohm termination jumper and CANH/CANL screw terminal (5 V).
          - generic [ref=e1292]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1293]: WIRING ONLY
            - generic [ref=e1294]: ₹210 · 8.5g
        - button "MAX485 TTL-to-RS485 Transceiver Module MAX485 TTL-to-RS485 Transceiver Module Half-duplex 5 V RS-485 transceiver module (SOIC-8 MAX485) with west TTL control pins, east power/bus header, and 2-pin 5.08 mm A/B screw terminal. WIRING ONLY ₹101 · 5g" [ref=e1295] [cursor=pointer]:
          - img "MAX485 TTL-to-RS485 Transceiver Module" [ref=e1296]
          - generic [ref=e1297]: MAX485 TTL-to-RS485 Transceiver Module
          - generic [ref=e1300]: Half-duplex 5 V RS-485 transceiver module (SOIC-8 MAX485) with west TTL control pins, east power/bus header, and 2-pin 5.08 mm A/B screw terminal.
          - generic [ref=e1301]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1302]: WIRING ONLY
            - generic [ref=e1303]: ₹101 · 5g
        - button "W5500 SPI Hardware Ethernet Module W5500 SPI Hardware Ethernet Module WIZnet W5500 hardwired TCP/IP SPI Ethernet module (55 x 28 mm blue board) with shielded RJ45 MagJack, 25 MHz crystal, and onboard AMS1117-3.3 regulator. 5 V tolerant SPI. WIRING ONLY ₹462 · 16g" [ref=e1304] [cursor=pointer]:
          - img "W5500 SPI Hardware Ethernet Module" [ref=e1305]
          - generic [ref=e1306]: W5500 SPI Hardware Ethernet Module
          - generic [ref=e1309]: WIZnet W5500 hardwired TCP/IP SPI Ethernet module (55 x 28 mm blue board) with shielded RJ45 MagJack, 25 MHz crystal, and onboard AMS1117-3.3 regulator. 5 V tolerant SPI.
          - generic [ref=e1310]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1311]: WIRING ONLY
            - generic [ref=e1312]: ₹462 · 16g
        - button "PCF8574 8-Bit I2C I/O Expander Module PCF8574 8-Bit I2C I/O Expander Module Red PCF8574T 8-bit quasi-bidirectional I2C GPIO expander (2.5-6 V) with daisy-chain I2C pass-through headers, A0-A2 address jumpers, and P0-P7 + INT. WIRING ONLY ₹151 · 4.5g" [ref=e1313] [cursor=pointer]:
          - img "PCF8574 8-Bit I2C I/O Expander Module" [ref=e1314]
          - generic [ref=e1315]: PCF8574 8-Bit I2C I/O Expander Module
          - generic [ref=e1318]: Red PCF8574T 8-bit quasi-bidirectional I2C GPIO expander (2.5-6 V) with daisy-chain I2C pass-through headers, A0-A2 address jumpers, and P0-P7 + INT.
          - generic [ref=e1319]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1320]: WIRING ONLY
            - generic [ref=e1321]: ₹151 · 4.5g
        - button "CD74HC4067 16-Channel Analog/Digital Mux Breakout CD74HC4067 16-Channel Analog/Digital Mux Breakout 16-channel bi-directional CMOS analog/digital multiplexer breakout (2.0-6.0 V, 16 channel pins C0-C15 + S0-S3 select, EN, and common SIG). WIRING ONLY ₹126 · 3.5g" [ref=e1322] [cursor=pointer]:
          - img "CD74HC4067 16-Channel Analog/Digital Mux Breakout" [ref=e1323]
          - generic [ref=e1324]: CD74HC4067 16-Channel Analog/Digital Mux Breakout
          - generic [ref=e1327]: 16-channel bi-directional CMOS analog/digital multiplexer breakout (2.0-6.0 V, 16 channel pins C0-C15 + S0-S3 select, EN, and common SIG).
          - generic [ref=e1328]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1329]: WIRING ONLY
            - generic [ref=e1330]: ₹126 · 3.5g
        - 'button "PC817 1-Channel Optocoupler Isolation Module PC817 1-Channel Optocoupler Isolation Module Galvanically isolated 1-channel PC817 phototransistor coupler module: 3.3-5 V isolated input (IN+/IN-) switching a 1.8-24 V output stage (VCC/OUT/GND). WIRING ONLY ₹101 · 5.5g" [ref=e1331] [cursor=pointer]':
          - img "PC817 1-Channel Optocoupler Isolation Module" [ref=e1332]
          - generic [ref=e1333]: PC817 1-Channel Optocoupler Isolation Module
          - generic [ref=e1336]: "Galvanically isolated 1-channel PC817 phototransistor coupler module: 3.3-5 V isolated input (IN+/IN-) switching a 1.8-24 V output stage (VCC/OUT/GND)."
          - generic [ref=e1337]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1338]: WIRING ONLY
            - generic [ref=e1339]: ₹101 · 5.5g
        - button "2-Pin Screw Terminal Block (5.08 mm) 2-Pin Screw Terminal Block (5.08 mm) Standalone blue KF301 2-way 5.08 mm pitch PCB screw terminal block (300 V / 10 A rated). WIRING ONLY ₹17 · 2.5g" [ref=e1340] [cursor=pointer]:
          - img "2-Pin Screw Terminal Block (5.08 mm)" [ref=e1341]
          - generic [ref=e1342]: 2-Pin Screw Terminal Block (5.08 mm)
          - generic [ref=e1345]: Standalone blue KF301 2-way 5.08 mm pitch PCB screw terminal block (300 V / 10 A rated).
          - generic [ref=e1346]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1347]: WIRING ONLY
            - generic [ref=e1348]: ₹17 · 2.5g
        - button "HC-SR04 Ultrasonic Sensor Mounting Bracket HC-SR04 Ultrasonic Sensor Mounting Bracket Blue acrylic L-mounting bracket sized to match the HC-SR04 (two 16.5 mm transducer cutouts at 26.0 mm pitch, four M1.6 sensor holes, two M3 base holes). MECHANICAL ₹84 · 5g" [ref=e1349] [cursor=pointer]:
          - img "HC-SR04 Ultrasonic Sensor Mounting Bracket" [ref=e1350]
          - generic [ref=e1351]: HC-SR04 Ultrasonic Sensor Mounting Bracket
          - generic [ref=e1354]: Blue acrylic L-mounting bracket sized to match the HC-SR04 (two 16.5 mm transducer cutouts at 26.0 mm pitch, four M1.6 sensor holes, two M3 base holes).
          - generic [ref=e1355]:
            - generic "Structure only" [ref=e1356]: MECHANICAL
            - generic [ref=e1357]: ₹84 · 5g
        - button "SIM800L Mini GSM/GPRS Cellular Module SIM800L Mini GSM/GPRS Cellular Module Red quad-band SIM800L GSM/GPRS module with underside micro-SIM tray, IPEX socket, and helical brass spring antenna. Supply strictly 3.4-4.4 V (3.7-4.2 V Li-ion, 2 A TX bursts); 2.8-3.3 V UART logic. WIRING ONLY ₹546 · 5g" [ref=e1358] [cursor=pointer]:
          - img "SIM800L Mini GSM/GPRS Cellular Module" [ref=e1359]
          - generic [ref=e1360]: SIM800L Mini GSM/GPRS Cellular Module
          - generic [ref=e1363]: Red quad-band SIM800L GSM/GPRS module with underside micro-SIM tray, IPEX socket, and helical brass spring antenna. Supply strictly 3.4-4.4 V (3.7-4.2 V Li-ion, 2 A TX bursts); 2.8-3.3 V UART logic.
          - generic [ref=e1364]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1365]: WIRING ONLY
            - generic [ref=e1366]: ₹546 · 5g
        - 'button "10 mm coin vibration motor (3 V) 10 mm coin vibration motor (3 V) Flat coin ERM motor, 10 x 2.7 mm, rated 3 V (2.5-3.5 V), about 60-85 mA. Drive it through a transistor with a diode across it, not straight from a pin. Red is +, blue is -. Wiring only: it does not buzz in the simulator. WIRING ONLY ₹67 · 1g" [ref=e1367] [cursor=pointer]':
          - img "10 mm coin vibration motor (3 V)" [ref=e1368]
          - generic [ref=e1369]: 10 mm coin vibration motor (3 V)
          - generic [ref=e1372]: "Flat coin ERM motor, 10 x 2.7 mm, rated 3 V (2.5-3.5 V), about 60-85 mA. Drive it through a transistor with a diode across it, not straight from a pin. Red is +, blue is -. Wiring only: it does not buzz in the simulator."
          - generic [ref=e1373]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1374]: WIRING ONLY
            - generic [ref=e1375]: ₹67 · 1g
        - 'button "DFPlayer Mini MP3 player (DFRobot DFR0299) DFPlayer Mini MP3 player (DFRobot DFR0299) Plays MP3 and WAV files from a microSD card, controlled over a 9600-baud 3.3 V UART (put 1 kOhm in series with RX from a 5 V board), two trigger inputs or resistor-ladder keys. 3.2-5 V. Drives a speaker up to 3 W on SPK1/SPK2 or line out on DAC_L/DAC_R; BUSY is low while playing. Wiring only: no sound in the simulator. WIRING ONLY ₹252 · 2g" [ref=e1376] [cursor=pointer]':
          - img "DFPlayer Mini MP3 player (DFRobot DFR0299)" [ref=e1377]
          - generic [ref=e1378]: DFPlayer Mini MP3 player (DFRobot DFR0299)
          - generic [ref=e1381]: "Plays MP3 and WAV files from a microSD card, controlled over a 9600-baud 3.3 V UART (put 1 kOhm in series with RX from a 5 V board), two trigger inputs or resistor-ladder keys. 3.2-5 V. Drives a speaker up to 3 W on SPK1/SPK2 or line out on DAC_L/DAC_R; BUSY is low while playing. Wiring only: no sound in the simulator."
          - generic [ref=e1382]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1383]: WIRING ONLY
            - generic [ref=e1384]: ₹252 · 2g
        - 'button "1-channel solid-state relay module (Omron G3MB-202P) 1-channel solid-state relay module (Omron G3MB-202P) Switches an AC load of 100-240 V at up to 2 A (zero-cross, with a 2 A fuse); not for DC loads, which it may not switch off. Powered from 4-6 V on DC+ / DC-; CH1 LOW turns it on (active low), and a 3.3 V board may not pull it fully off. Mains on the screw terminal is dangerous: keep it away from the bench wiring. Wiring only. WIRING ONLY ₹252 · 13g" [ref=e1385] [cursor=pointer]':
          - img "1-channel solid-state relay module (Omron G3MB-202P)" [ref=e1386]
          - generic [ref=e1387]: 1-channel solid-state relay module (Omron G3MB-202P)
          - generic [ref=e1390]: "Switches an AC load of 100-240 V at up to 2 A (zero-cross, with a 2 A fuse); not for DC loads, which it may not switch off. Powered from 4-6 V on DC+ / DC-; CH1 LOW turns it on (active low), and a 3.3 V board may not pull it fully off. Mains on the screw terminal is dangerous: keep it away from the bench wiring. Wiring only."
          - generic [ref=e1391]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1392]: WIRING ONLY
            - generic [ref=e1393]: ₹252 · 13g
        - 'button "Nokia 5110 LCD, 84 x 48 (PCD8544, red board) Nokia 5110 LCD, 84 x 48 (PCD8544, red board) Monochrome 84 x 48 graphic LCD with a blue backlight on SPI (RST, CE, DC, DIN, CLK). Rated as a 3.3 V module: some red boards take 5 V, many do not, so use level shifting from a 5 V board. LIGHT to GND turns the backlight on. Wiring only: the screen stays blank. WIRING ONLY ₹252 · 9g" [ref=e1394] [cursor=pointer]':
          - img "Nokia 5110 LCD, 84 x 48 (PCD8544, red board)" [ref=e1395]
          - generic [ref=e1396]: Nokia 5110 LCD, 84 x 48 (PCD8544, red board)
          - generic [ref=e1399]: "Monochrome 84 x 48 graphic LCD with a blue backlight on SPI (RST, CE, DC, DIN, CLK). Rated as a 3.3 V module: some red boards take 5 V, many do not, so use level shifting from a 5 V board. LIGHT to GND turns the backlight on. Wiring only: the screen stays blank."
          - generic [ref=e1400]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1401]: WIRING ONLY
            - generic [ref=e1402]: ₹252 · 9g
        - 'button "Push-pull solenoid JF-0530B, 5 V Push-pull solenoid JF-0530B, 5 V Open-frame solenoid: the coil pulls the 6 mm plunger in (about 10 mm stroke, about 5 N at full current) and the spring pushes it back. 5 V coil drawing roughly an amp: switch it with a MOSFET and put a diode across it, and only power it for a few seconds at a time. The leads have no polarity. Wiring only: the plunger does not move in the simulator. WIRING ONLY ₹336 · 27g" [ref=e1403] [cursor=pointer]':
          - img "Push-pull solenoid JF-0530B, 5 V" [ref=e1404]
          - generic [ref=e1405]: Push-pull solenoid JF-0530B, 5 V
          - generic [ref=e1408]: "Open-frame solenoid: the coil pulls the 6 mm plunger in (about 10 mm stroke, about 5 N at full current) and the spring pushes it back. 5 V coil drawing roughly an amp: switch it with a MOSFET and put a diode across it, and only power it for a few seconds at a time. The leads have no polarity. Wiring only: the plunger does not move in the simulator."
          - generic [ref=e1409]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1410]: WIRING ONLY
            - generic [ref=e1411]: ₹336 · 27g
        - button "BTS7960 43 A H-bridge motor driver (IBT-2) BTS7960 43 A H-bridge motor driver (IBT-2) One big brushed DC motor at 6-27 V, up to 43 A peak (the chips limit it there). RPWM drives forward, LPWM reverse; R_EN and L_EN must be HIGH for each side to work. R_IS / L_IS give a small current proportional to the load (put 1 kOhm to GND). VCC is the 3.3-5 V logic supply; GND is joined to B- on the board. Wiring only. WIRING ONLY ₹504 · 66g" [ref=e1412] [cursor=pointer]:
          - img "BTS7960 43 A H-bridge motor driver (IBT-2)" [ref=e1413]
          - generic [ref=e1414]: BTS7960 43 A H-bridge motor driver (IBT-2)
          - generic [ref=e1417]: One big brushed DC motor at 6-27 V, up to 43 A peak (the chips limit it there). RPWM drives forward, LPWM reverse; R_EN and L_EN must be HIGH for each side to work. R_IS / L_IS give a small current proportional to the load (put 1 kOhm to GND). VCC is the 3.3-5 V logic supply; GND is joined to B- on the board. Wiring only.
          - generic [ref=e1418]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1419]: WIRING ONLY
            - generic [ref=e1420]: ₹504 · 66g
        - button "Cytron MDD10A dual 10 A motor driver (Rev2.0) Cytron MDD10A dual 10 A motor driver (Rev2.0) Two brushed DC motors at 5-30 V, 10 A each continuous (30 A for up to 10 s). Each motor takes a DIR and a PWM input (3.3 V or 5 V logic, up to 20 kHz); PWM LOW stops it. Test buttons on the board drive each motor by hand. Use a battery, not a bench supply, for motors. Wiring only. WIRING ONLY ₹1,176 · 55g" [ref=e1421] [cursor=pointer]:
          - img "Cytron MDD10A dual 10 A motor driver (Rev2.0)" [ref=e1422]
          - generic [ref=e1423]: Cytron MDD10A dual 10 A motor driver (Rev2.0)
          - generic [ref=e1426]: Two brushed DC motors at 5-30 V, 10 A each continuous (30 A for up to 10 s). Each motor takes a DIR and a PWM input (3.3 V or 5 V logic, up to 20 kHz); PWM LOW stops it. Test buttons on the board drive each motor by hand. Use a battery, not a bench supply, for motors. Wiring only.
          - generic [ref=e1427]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1428]: WIRING ONLY
            - generic [ref=e1429]: ₹1,176 · 55g
        - 'button "30 A brushless ESC with 5 V BEC (2-4S, SimonK) 30 A brushless ESC with 5 V BEC (2-4S, SimonK) Runs one brushless motor from a 2-4S LiPo (7.4-16.8 V), 30 A continuous, 35 A for 10 s. Controlled like a servo: 50-490 Hz pulses of 1-2 ms on the signal wire, after the arming beeps. The red wire of the servo lead is a 5 V 2 A BEC output: do not join it to another 5 V supply. Swap any two motor leads to reverse the motor. Wiring only. WIRING ONLY ₹1,008 · 24g" [ref=e1430] [cursor=pointer]':
          - img "30 A brushless ESC with 5 V BEC (2-4S, SimonK)" [ref=e1431]
          - generic [ref=e1432]: 30 A brushless ESC with 5 V BEC (2-4S, SimonK)
          - generic [ref=e1435]: "Runs one brushless motor from a 2-4S LiPo (7.4-16.8 V), 30 A continuous, 35 A for 10 s. Controlled like a servo: 50-490 Hz pulses of 1-2 ms on the signal wire, after the arming beeps. The red wire of the servo lead is a 5 V 2 A BEC output: do not join it to another 5 V supply. Swap any two motor leads to reverse the motor. Wiring only."
          - generic [ref=e1436]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1437]: WIRING ONLY
            - generic [ref=e1438]: ₹1,008 · 24g
        - 'button "40 x 40 x 10 mm cooling fan, 5 V (4010) 40 x 40 x 10 mm cooling fan, 5 V (4010) Brushless 5 V fan, about 0.14 A and 5000 rpm, two wires (no speed signal). Red to +5 V, black to GND; switch it with a transistor or MOSFET from a pin, not straight from the pin. Mount with four screws 32 mm apart. Wiring only: the blades do not turn in the simulator. WIRING ONLY ₹210 · 14g" [ref=e1439] [cursor=pointer]':
          - img "40 x 40 x 10 mm cooling fan, 5 V (4010)" [ref=e1440]
          - generic [ref=e1441]: 40 x 40 x 10 mm cooling fan, 5 V (4010)
          - generic [ref=e1444]: "Brushless 5 V fan, about 0.14 A and 5000 rpm, two wires (no speed signal). Red to +5 V, black to GND; switch it with a transistor or MOSFET from a pin, not straight from the pin. Mount with four screws 32 mm apart. Wiring only: the blades do not turn in the simulator."
          - generic [ref=e1445]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1446]: WIRING ONLY
            - generic [ref=e1447]: ₹210 · 14g
        - 'button "Mini submersible water pump, 3-5 V (JT-DC3W) Mini submersible water pump, 3-5 V (JT-DC3W) Small horizontal pump for 7.5 mm tubing, 80-120 L/h, lifts water up to about 0.4-1.1 m, 130-220 mA at 3-5 V. Use it under water only (running dry wears it out). Switch it with a transistor, MOSFET or relay, with a diode across it. Red is +. Wiring only: no water moves in the simulator. WIRING ONLY ₹168 · 30g" [ref=e1448] [cursor=pointer]':
          - img "Mini submersible water pump, 3-5 V (JT-DC3W)" [ref=e1449]
          - generic [ref=e1450]: Mini submersible water pump, 3-5 V (JT-DC3W)
          - generic [ref=e1453]: "Small horizontal pump for 7.5 mm tubing, 80-120 L/h, lifts water up to about 0.4-1.1 m, 130-220 mA at 3-5 V. Use it under water only (running dry wears it out). Switch it with a transistor, MOSFET or relay, with a diode across it. Red is +. Wiring only: no water moves in the simulator."
          - generic [ref=e1454]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1455]: WIRING ONLY
            - generic [ref=e1456]: ₹168 · 30g
        - 'button "DS3218 20 kg digital servo (DSSERVO, IP66) DS3218 20 kg digital servo (DSSERVO, IP66) Standard-size metal-gear digital servo, 18 kg-cm at 5 V and 21.5 kg-cm at 6.8 V, 180 degrees for 500-2500 us pulses at 50-330 Hz. Same three wires as the MG996R. Stalled it draws up to about 2.2 A: give it its own 5-6.8 V supply with a common GND, not 2S LiPo directly. Wiring only: the horn does not move in the simulator. WIRING ONLY ₹1,008 · 60g" [ref=e1457] [cursor=pointer]':
          - img "DS3218 20 kg digital servo (DSSERVO, IP66)" [ref=e1458]
          - generic [ref=e1459]: DS3218 20 kg digital servo (DSSERVO, IP66)
          - generic [ref=e1462]: "Standard-size metal-gear digital servo, 18 kg-cm at 5 V and 21.5 kg-cm at 6.8 V, 180 degrees for 500-2500 us pulses at 50-330 Hz. Same three wires as the MG996R. Stalled it draws up to about 2.2 A: give it its own 5-6.8 V supply with a common GND, not 2S LiPo directly. Wiring only: the horn does not move in the simulator."
          - generic [ref=e1463]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1464]: WIRING ONLY
            - generic [ref=e1465]: ₹1,008 · 60g
        - 'button "PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker A 2 x 3 W class-D amplifier board (2.5-5.5 V, volume knob) with a 40 mm 8 ohm speaker soldered to its left output; the right output R+/R- is free for a second speaker. Feed audio into L or R against G (a DAC pin, or a PWM pin through a divider). Never join an output to GND or the two minus outputs together. Wiring only: no sound in the simulator. WIRING ONLY ₹252 · 22g" [ref=e1466] [cursor=pointer]':
          - img "PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker" [ref=e1467]
          - generic [ref=e1468]: PAM8403 stereo amplifier + 40 mm 3 W 8 ohm speaker
          - generic [ref=e1471]: "A 2 x 3 W class-D amplifier board (2.5-5.5 V, volume knob) with a 40 mm 8 ohm speaker soldered to its left output; the right output R+/R- is free for a second speaker. Feed audio into L or R against G (a DAC pin, or a PWM pin through a divider). Never join an output to GND or the two minus outputs together. Wiring only: no sound in the simulator."
          - generic [ref=e1472]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1473]: WIRING ONLY
            - generic [ref=e1474]: ₹252 · 22g
        - 'button "MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16) MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16) Four 8 x 8 red matrices, each with its own MAX7219, chained into one 32 x 8 display on DIN / CS / CLK (MD_Parola, MD_MAX72XX, LedControl). 5 V; up to about 320 mA with every LED lit, so feed long chains from their own 5 V. The east pins chain to the next module. Wiring only: the LEDs stay dark. WIRING ONLY ₹504 · 40g" [ref=e1475] [cursor=pointer]':
          - img "MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16)" [ref=e1476]
          - generic [ref=e1477]: MAX7219 4-in-1 LED matrix, 32 x 8 (FC-16)
          - generic [ref=e1480]: "Four 8 x 8 red matrices, each with its own MAX7219, chained into one 32 x 8 display on DIN / CS / CLK (MD_Parola, MD_MAX72XX, LedControl). 5 V; up to about 320 mA with every LED lit, so feed long chains from their own 5 V. The east pins chain to the next module. Wiring only: the LEDs stay dark."
          - generic [ref=e1481]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1482]: WIRING ONLY
            - generic [ref=e1483]: ₹504 · 40g
        - 'button "1.28\" round TFT, 240 x 240 (GC9A01, round board) 1.28\" round TFT, 240 x 240 (GC9A01, round board) Round IPS colour screen, 32.4 mm across, on 4-wire SPI (SCL, SDA, DC, CS, RST) with the GC9A01 driver (TFT_eSPI, Adafruit GC9A01A). VCC takes 3-5 V on this board, but the GC9A01 is a 3.3 V chip: drive the signal pins at 3.3 V (an ESP32 or Pico directly, a level shifter from a 5 V board). The backlight is always on. Wiring only: the screen stays blank. WIRING ONLY ₹336 · 8g" [ref=e1484] [cursor=pointer]':
          - img "1.28\" round TFT, 240 x 240 (GC9A01, round board)" [ref=e1485]
          - generic [ref=e1486]: 1.28" round TFT, 240 x 240 (GC9A01, round board)
          - generic [ref=e1489]: "Round IPS colour screen, 32.4 mm across, on 4-wire SPI (SCL, SDA, DC, CS, RST) with the GC9A01 driver (TFT_eSPI, Adafruit GC9A01A). VCC takes 3-5 V on this board, but the GC9A01 is a 3.3 V chip: drive the signal pins at 3.3 V (an ESP32 or Pico directly, a level shifter from a 5 V board). The backlight is always on. Wiring only: the screen stays blank."
          - generic [ref=e1490]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1491]: WIRING ONLY
            - generic [ref=e1492]: ₹336 · 8g
        - 'button "2.9\" e-paper module, 296 x 128 (Waveshare, black and white) 2.9\" e-paper module, 296 x 128 (Waveshare, black and white) Black-and-white e-ink panel that keeps its picture with the power off; a full refresh takes about 3 s, a partial one 0.6 s. SPI (DIN, CLK, CS, DC) plus RST and BUSY (high while it is busy: wait for it). The Waveshare board takes 3.3 V or 5 V. Wiring only: the panel stays blank. WIRING ONLY ₹1,344 · 15g" [ref=e1493] [cursor=pointer]':
          - img "2.9\" e-paper module, 296 x 128 (Waveshare, black and white)" [ref=e1494]
          - generic [ref=e1495]: 2.9" e-paper module, 296 x 128 (Waveshare, black and white)
          - generic [ref=e1498]: "Black-and-white e-ink panel that keeps its picture with the power off; a full refresh takes about 3 s, a partial one 0.6 s. SPI (DIN, CLK, CS, DC) plus RST and BUSY (high while it is busy: wait for it). The Waveshare board takes 3.3 V or 5 V. Wiring only: the panel stays blank."
          - generic [ref=e1499]:
            - generic "Wired and checked by the circuit check; its behaviour is not simulated yet" [ref=e1500]: WIRING ONLY
            - generic [ref=e1501]: ₹1,344 · 15g
        - button "ESP32 DevKit V1 ESP32 DevKit V1 Dual-core Wi-Fi MCU (3.3 V logic, 5 V VIN). Runs RoboForge virtual HAL sketches. SIMULATED ₹672 · 12g" [ref=e1502] [cursor=pointer]:
          - img "ESP32 DevKit V1" [ref=e1503]
          - generic [ref=e1504]: ESP32 DevKit V1
          - generic [ref=e1507]: Dual-core Wi-Fi MCU (3.3 V logic, 5 V VIN). Runs RoboForge virtual HAL sketches.
          - generic [ref=e1508]:
            - generic "Runs in the simulator" [ref=e1509]: SIMULATED
            - generic [ref=e1510]: ₹672 · 12g
        - button "F7 FC + 45A 4-in-1 ESC Stack F7 FC + 45A 4-in-1 ESC Stack 30.5x30.5 mm drone flight controller + 4-in-1 BLHeli32 ESC stack (3S–6S LiPo, 5V BEC). SIMULATED ₹5,712 · 24g" [ref=e1511] [cursor=pointer]:
          - img "F7 FC + 45A 4-in-1 ESC Stack" [ref=e1512]
          - generic [ref=e1513]: F7 FC + 45A 4-in-1 ESC Stack
          - generic [ref=e1516]: 30.5x30.5 mm drone flight controller + 4-in-1 BLHeli32 ESC stack (3S–6S LiPo, 5V BEC).
          - generic [ref=e1517]:
            - generic "Runs in the simulator" [ref=e1518]: SIMULATED
            - generic [ref=e1519]: ₹5,712 · 24g
        - button "DRV8833 Dual Motor Driver DRV8833 Dual Motor Driver Dual H-Bridge DC driver (2.7–10.8 V VM, 1.5 A/ch). Drives left and right motors via PWM. SIMULATED ₹294 · 6g" [ref=e1520] [cursor=pointer]:
          - img "DRV8833 Dual Motor Driver" [ref=e1521]
          - generic [ref=e1522]: DRV8833 Dual Motor Driver
          - generic [ref=e1525]: Dual H-Bridge DC driver (2.7–10.8 V VM, 1.5 A/ch). Drives left and right motors via PWM.
          - generic [ref=e1526]:
            - generic "Runs in the simulator" [ref=e1527]: SIMULATED
            - generic [ref=e1528]: ₹294 · 6g
        - button "MPU6050 6-Axis IMU MPU6050 6-Axis IMU I2C gyro + accelerometer (3.3 V power, AD0 to GND). Provides live heading yaw & rate. SIMULATED ₹269 · 3g" [ref=e1529] [cursor=pointer]:
          - img "MPU6050 6-Axis IMU" [ref=e1530]
          - generic [ref=e1531]: MPU6050 6-Axis IMU
          - generic [ref=e1534]: I2C gyro + accelerometer (3.3 V power, AD0 to GND). Provides live heading yaw & rate.
          - generic [ref=e1535]:
            - generic "Runs in the simulator" [ref=e1536]: SIMULATED
            - generic [ref=e1537]: ₹269 · 3g
        - button "HC-SR04 Ultrasonic Sensor HC-SR04 Ultrasonic Sensor Forward rangefinder (2–400 cm). 5 V ECHO requires a resistor divider into 3.3 V ESP32 pins. SIMULATED ₹210 · 9g" [ref=e1538] [cursor=pointer]:
          - img "HC-SR04 Ultrasonic Sensor" [ref=e1539]
          - generic [ref=e1540]: HC-SR04 Ultrasonic Sensor
          - generic [ref=e1543]: Forward rangefinder (2–400 cm). 5 V ECHO requires a resistor divider into 3.3 V ESP32 pins.
          - generic [ref=e1544]:
            - generic "Runs in the simulator" [ref=e1545]: SIMULATED
            - generic [ref=e1546]: ₹210 · 9g
        - button "0.96\" OLED I2C Display 0.96\" OLED I2C Display 128x64 SSD1306 I2C screen at address 0x3C (yellow top band, blue below). Shows what the sketch draws with the Adafruit_SSD1306 library, or the oled.println() shortcut. SIMULATED ₹378 · 5g" [ref=e1547] [cursor=pointer]:
          - img "0.96\" OLED I2C Display" [ref=e1548]
          - generic [ref=e1549]: 0.96" OLED I2C Display
          - generic [ref=e1552]: 128x64 SSD1306 I2C screen at address 0x3C (yellow top band, blue below). Shows what the sketch draws with the Adafruit_SSD1306 library, or the oled.println() shortcut.
          - generic [ref=e1553]:
            - generic "Runs in the simulator" [ref=e1554]: SIMULATED
            - generic [ref=e1555]: ₹378 · 5g
        - 'button "16x2 Character LCD (I2C backpack) 16x2 Character LCD (I2C backpack) HD44780 1602 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Drive it with LiquidCrystal_I2C: lcd.init(), lcd.backlight(), lcd.print(). SIMULATED ₹269 · 35g" [ref=e1556] [cursor=pointer]':
          - img "16x2 Character LCD (I2C backpack)" [ref=e1557]
          - generic [ref=e1558]: 16x2 Character LCD (I2C backpack)
          - generic [ref=e1561]: "HD44780 1602 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Drive it with LiquidCrystal_I2C: lcd.init(), lcd.backlight(), lcd.print()."
          - generic [ref=e1562]:
            - generic "Runs in the simulator" [ref=e1563]: SIMULATED
            - generic [ref=e1564]: ₹269 · 35g
        - button "20x4 Character LCD (I2C backpack) 20x4 Character LCD (I2C backpack) HD44780 2004 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Rows 0-3; text past column 19 of row 0 continues on row 2, as on the real controller. SIMULATED ₹462 · 62g" [ref=e1565] [cursor=pointer]:
          - img "20x4 Character LCD (I2C backpack)" [ref=e1566]
          - generic [ref=e1567]: 20x4 Character LCD (I2C backpack)
          - generic [ref=e1570]: HD44780 2004 LCD, blue with white backlight, on a PCF8574T I2C backpack at 0x27. Made for 5 V. Rows 0-3; text past column 19 of row 0 continues on row 2, as on the real controller.
          - generic [ref=e1571]:
            - generic "Runs in the simulator" [ref=e1572]: SIMULATED
            - generic [ref=e1573]: ₹462 · 62g
        - button "ESP32-CAM (GC2145) ESP32-CAM (GC2145) Wi-Fi camera board (5 V & GND only). Unlocks live First-Person Rover Camera PiP in Arena. SIMULATED ₹798 · 11g" [ref=e1574] [cursor=pointer]:
          - img "ESP32-CAM (GC2145)" [ref=e1575]
          - generic [ref=e1576]: ESP32-CAM (GC2145)
          - generic [ref=e1579]: Wi-Fi camera board (5 V & GND only). Unlocks live First-Person Rover Camera PiP in Arena.
          - generic [ref=e1580]:
            - generic "Runs in the simulator" [ref=e1581]: SIMULATED
            - generic [ref=e1582]: ₹798 · 11g
        - button "Tactile Push Button (6mm) Tactile Push Button (6mm) Momentary switch — click in 3D while running to trigger digitalRead() on its wired GPIO. SIMULATED ₹13 · 1g" [ref=e1583] [cursor=pointer]:
          - img "Tactile Push Button (6mm)" [ref=e1584]
          - generic [ref=e1585]: Tactile Push Button (6mm)
          - generic [ref=e1588]: Momentary switch — click in 3D while running to trigger digitalRead() on its wired GPIO.
          - generic [ref=e1589]:
            - generic "Runs in the simulator" [ref=e1590]: SIMULATED
            - generic [ref=e1591]: ₹13 · 1g
        - button "TT DC Gearmotor + Wheel TT DC Gearmotor + Wheel 6 V brushed gearmotor with 65 mm treaded tire. Spins visually on bench and drives rover in Arena. SIMULATED ₹336 · 48g" [ref=e1592] [cursor=pointer]:
          - img "TT DC Gearmotor + Wheel" [ref=e1593]
          - generic [ref=e1594]: TT DC Gearmotor + Wheel
          - generic [ref=e1597]: 6 V brushed gearmotor with 65 mm treaded tire. Spins visually on bench and drives rover in Arena.
          - generic [ref=e1598]:
            - generic "Runs in the simulator" [ref=e1599]: SIMULATED
            - generic [ref=e1600]: ₹336 · 48g
        - button "2207 1950KV Motor + 5\" Prop 2207 1950KV Motor + 5\" Prop Brushless FPV motor with visible copper stator, blue M5 locknut & 5\" 3-blade prop. SIMULATED ₹1,386 · 34g" [ref=e1601] [cursor=pointer]:
          - img "2207 1950KV Motor + 5\" Prop" [ref=e1602]
          - generic [ref=e1603]: 2207 1950KV Motor + 5" Prop
          - generic [ref=e1606]: Brushless FPV motor with visible copper stator, blue M5 locknut & 5" 3-blade prop.
          - generic [ref=e1607]:
            - generic "Runs in the simulator" [ref=e1608]: SIMULATED
            - generic [ref=e1609]: ₹1,386 · 34g
        - button "2S Li-Ion Pack (7.4V 2200mAh) 2S Li-Ion Pack (7.4V 2200mAh) 2-cell 18650 pack (7.4 V nominal). Wire through LM2596 buck before 5 V electronics. SIMULATED ₹1,008 · 95g" [ref=e1610] [cursor=pointer]:
          - img "2S Li-Ion Pack (7.4V 2200mAh)" [ref=e1611]
          - generic [ref=e1612]: 2S Li-Ion Pack (7.4V 2200mAh)
          - generic [ref=e1615]: 2-cell 18650 pack (7.4 V nominal). Wire through LM2596 buck before 5 V electronics.
          - generic [ref=e1616]:
            - generic "Runs in the simulator" [ref=e1617]: SIMULATED
            - generic [ref=e1618]: ₹1,008 · 95g
        - button "6S LiPo 1100mAh (22.2V XT60) 6S LiPo 1100mAh (22.2V XT60) High-discharge 6S 100C FPV flight pack with yellow XT60 connector and battery strap. SIMULATED ₹2,352 · 195g" [ref=e1619] [cursor=pointer]:
          - img "6S LiPo 1100mAh (22.2V XT60)" [ref=e1620]
          - generic [ref=e1621]: 6S LiPo 1100mAh (22.2V XT60)
          - generic [ref=e1624]: High-discharge 6S 100C FPV flight pack with yellow XT60 connector and battery strap.
          - generic [ref=e1625]:
            - generic "Runs in the simulator" [ref=e1626]: SIMULATED
            - generic [ref=e1627]: ₹2,352 · 195g
        - button "LM2596 Buck Converter (5.2V) LM2596 Buck Converter (5.2V) Step-down regulator set to 5.2 V output (up to 3 A) from the 2S Li-ion pack. SIMULATED ₹185 · 12g" [ref=e1628] [cursor=pointer]:
          - img "LM2596 Buck Converter (5.2V)" [ref=e1629]
          - generic [ref=e1630]: LM2596 Buck Converter (5.2V)
          - generic [ref=e1633]: Step-down regulator set to 5.2 V output (up to 3 A) from the 2S Li-ion pack.
          - generic [ref=e1634]:
            - generic "Runs in the simulator" [ref=e1635]: SIMULATED
            - generic [ref=e1636]: ₹185 · 12g
        - button "Resistor 10 kOhm (1/4W) Resistor 10 kOhm (1/4W) Axial 10 kOhm resistor for LED current limiting or HC-SR04 5V->3.3V ECHO voltage divider. SIMULATED ₹4 · 1g" [ref=e1637] [cursor=pointer]:
          - img "Resistor 10 kOhm (1/4W)" [ref=e1638]
          - generic [ref=e1639]: Resistor 10 kOhm (1/4W)
          - generic [ref=e1642]: Axial 10 kOhm resistor for LED current limiting or HC-SR04 5V->3.3V ECHO voltage divider.
          - generic [ref=e1643]:
            - generic "Runs in the simulator" [ref=e1644]: SIMULATED
            - generic [ref=e1645]: ₹4 · 1g
        - button "5mm Status LED 5mm Status LED Visual indicator LED. Glows proportionally to GPIO PWM; requires a series resistor. SIMULATED ₹8 · 1g" [ref=e1646] [cursor=pointer]:
          - img "5mm Status LED" [ref=e1647]
          - generic [ref=e1648]: 5mm Status LED
          - generic [ref=e1651]: Visual indicator LED. Glows proportionally to GPIO PWM; requires a series resistor.
          - generic [ref=e1652]:
            - generic "Runs in the simulator" [ref=e1653]: SIMULATED
            - generic [ref=e1654]: ₹8 · 1g
        - 'button "Solder Splice (heat-shrink) Solder Splice (heat-shrink) Joins several wires into one: the jumpers are soldered together and covered with heat-shrink. Use it to share a signal or a supply (I2C, 3V3, GND), since a header pin takes only one jumper. SIMULATED ₹4 · 0.3g" [ref=e1655] [cursor=pointer]':
          - img "Solder Splice (heat-shrink)" [ref=e1656]
          - generic [ref=e1657]: Solder Splice (heat-shrink)
          - generic [ref=e1660]: "Joins several wires into one: the jumpers are soldered together and covered with heat-shrink. Use it to share a signal or a supply (I2C, 3V3, GND), since a header pin takes only one jumper."
          - generic [ref=e1661]:
            - generic "Runs in the simulator" [ref=e1662]: SIMULATED
            - generic [ref=e1663]: ₹4 · 0.3g
        - button "1000uF 16V Electrolytic Cap 1000uF 16V Electrolytic Cap Bulk decoupling capacitor across DRV8833 VM/GND to suppress motor startup brownouts. SIMULATED ₹29 · 4g" [ref=e1664] [cursor=pointer]:
          - img "1000uF 16V Electrolytic Cap" [ref=e1665]
          - generic [ref=e1666]: 1000uF 16V Electrolytic Cap
          - generic [ref=e1669]: Bulk decoupling capacitor across DRV8833 VM/GND to suppress motor startup brownouts.
          - generic [ref=e1670]:
            - generic "Runs in the simulator" [ref=e1671]: SIMULATED
            - generic [ref=e1672]: ₹29 · 4g
        - button "2WD Carbon Rover Chassis Deck 2WD Carbon Rover Chassis Deck 3 mm twill carbon 2WD deck with TT motor brackets, M3 hole grid, slots and red anodised standoffs. SIMULATED ₹1,176 · 115g" [ref=e1673] [cursor=pointer]:
          - img "2WD Carbon Rover Chassis Deck" [ref=e1674]
          - generic [ref=e1675]: 2WD Carbon Rover Chassis Deck
          - generic [ref=e1678]: 3 mm twill carbon 2WD deck with TT motor brackets, M3 hole grid, slots and red anodised standoffs.
          - generic [ref=e1679]:
            - generic "Runs in the simulator" [ref=e1680]: SIMULATED
            - generic [ref=e1681]: ₹1,176 · 115g
        - button "5-Inch Carbon Freestyle X-Frame 5-Inch Carbon Freestyle X-Frame True-X 5-inch carbon-fiber quadcopter frame with red anodized aluminum standoffs & top plate. SIMULATED ₹3,528 · 118g" [ref=e1682] [cursor=pointer]:
          - img "5-Inch Carbon Freestyle X-Frame" [ref=e1683]
          - generic [ref=e1684]: 5-Inch Carbon Freestyle X-Frame
          - generic [ref=e1687]: True-X 5-inch carbon-fiber quadcopter frame with red anodized aluminum standoffs & top plate.
          - generic [ref=e1688]:
            - generic "Runs in the simulator" [ref=e1689]: SIMULATED
            - generic [ref=e1690]: ₹3,528 · 118g
        - button "5.8GHz FPV Antenna + TPU Mount 5.8GHz FPV Antenna + TPU Mount Circularly polarized pagoda VTX antenna in a 3D-printed bright orange TPU tail mount. SIMULATED ₹1,218 · 11g" [ref=e1691] [cursor=pointer]:
          - img "5.8GHz FPV Antenna + TPU Mount" [ref=e1692]
          - generic [ref=e1693]: 5.8GHz FPV Antenna + TPU Mount
          - generic [ref=e1696]: Circularly polarized pagoda VTX antenna in a 3D-printed bright orange TPU tail mount.
          - generic [ref=e1697]:
            - generic "Runs in the simulator" [ref=e1698]: SIMULATED
            - generic [ref=e1699]: ₹1,218 · 11g
    - generic [ref=e1700]:
      - toolbar "CAD Workbench Tools" [ref=e1701]:
        - button "Box" [ref=e1702] [cursor=pointer]
        - button "Cylinder" [ref=e1707] [cursor=pointer]
        - button "Standoff" [ref=e1712] [cursor=pointer]
        - button "CF Plate" [ref=e1716] [cursor=pointer]
        - button "Select" [ref=e1723] [cursor=pointer]
        - button "Wire" [ref=e1727] [cursor=pointer]
        - button "Move" [ref=e1735] [cursor=pointer]
        - button "Lift" [ref=e1742] [cursor=pointer]
        - button "Turn" [ref=e1747] [cursor=pointer]
        - button "+15°" [disabled] [ref=e1753]
        - button "Copy" [disabled] [ref=e1758]
        - button "Delete" [disabled] [ref=e1763]
        - button "Measure" [ref=e1769] [cursor=pointer]
        - button "CoM" [ref=e1777] [cursor=pointer]
      - generic [ref=e1781]:
        - generic [ref=e1784]:
          - button "Browser 20 items" [ref=e1786] [cursor=pointer]:
            - strong [ref=e1790]: Browser
            - generic [ref=e1791]: 20 items
          - generic [ref=e1794]:
            - generic [ref=e1795]:
              - generic [ref=e1796]: HC-SR04 TARGET
              - generic [ref=e1797]: 85 cm
            - slider [ref=e1798]: "85"
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e1800] [cursor=pointer]:
          - img [ref=e1801]:
            - generic [ref=e1805]: X
            - generic [ref=e1807]: "Y"
            - generic [ref=e1809]: Z
        - generic [ref=e1810]:
          - button "Iso" [ref=e1811] [cursor=pointer]
          - button "Top" [ref=e1812] [cursor=pointer]
          - button "Front" [ref=e1813] [cursor=pointer]
          - button "Right" [ref=e1814] [cursor=pointer]
          - button "Fit" [ref=e1815] [cursor=pointer]
          - button "Mat" [ref=e1816] [cursor=pointer]
          - button "Zoom out" [ref=e1817] [cursor=pointer]
          - button "Zoom in" [ref=e1819] [cursor=pointer]
    - region "Project tools" [ref=e1821]:
      - separator "Resize the side panel" [ref=e1822]
      - group "Project panels" [ref=e1823]:
        - button "Inspect" [pressed] [ref=e1824] [cursor=pointer]
        - button "Design" [ref=e1827] [cursor=pointer]
        - button "Code" [ref=e1830] [cursor=pointer]
        - button "Serial" [ref=e1835] [cursor=pointer]
        - button "Scope" [ref=e1838] [cursor=pointer]
        - button "Map" [ref=e1841] [cursor=pointer]
        - button "Twin" [ref=e1844] [cursor=pointer]
      - generic [ref=e1846]:
        - group [ref=e1847]:
          - generic "Wire by pin" [ref=e1848]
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
        - generic [ref=e1849]: Select a part or a wire on the 3D bench to inspect cable cut-length, color, mm coordinates, or pins.
        - generic [ref=e1850]:
          - button "Circuit checks All clear" [ref=e1851] [cursor=pointer]:
            - generic [ref=e1852]: Circuit checks
            - generic [ref=e1855]: All clear
          - generic [ref=e1856]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e1862]:
    - generic [ref=e1863]:
      - generic [ref=e1864]:
        - text: Units
        - strong [ref=e1865]: mm
      - generic [ref=e1866]:
        - text: Snap
        - strong [ref=e1867]: "1"
      - generic [ref=e1868]:
        - text: Turn
        - strong [ref=e1869]: 15°
      - generic [ref=e1870]: X 0.0 · Y 0.0
      - generic [ref=e1871]:
        - text: Parts
        - strong [ref=e1872]: "20"
      - generic [ref=e1873]: Nothing selected
    - generic [ref=e1874]:
      - generic [ref=e1875]:
        - text: Mass
        - strong [ref=e1876]: 373 g
      - generic [ref=e1877]:
        - text: Est.
        - strong [ref=e1878]: ₹5,729
      - generic [ref=e1879]: No problems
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