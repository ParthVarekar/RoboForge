# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> @visual viewport and theme matrix preserves emergency stop and avoids document overflow
- Location: e2e\studio.spec.ts:72:1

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
  - main [ref=e76]:
    - complementary "Parts library" [ref=e77]:
      - group "Parts library panels" [ref=e78]:
        - button "Parts" [pressed] [ref=e79] [cursor=pointer]
        - button "Shapes" [ref=e80] [cursor=pointer]
        - button "Tasks 8/8" [ref=e81] [cursor=pointer]:
          - text: Tasks
          - generic [ref=e82]: 8/8
      - generic [ref=e83]:
        - generic [ref=e84]: Click a component to add it, or drag it onto the 3D bench.
        - textbox "Search parts" [ref=e85]:
          - /placeholder: "Search parts: ESP32, OLED, motor..."
        - generic [ref=e86]:
          - button "All 180" [ref=e87] [cursor=pointer]
          - button "Controllers" [ref=e88] [cursor=pointer]
          - button "Drivers" [ref=e89] [cursor=pointer]
          - button "Sensors" [ref=e90] [cursor=pointer]
          - button "Displays" [ref=e91] [cursor=pointer]
          - button "Input" [ref=e92] [cursor=pointer]
          - button "Communication" [ref=e93] [cursor=pointer]
          - button "Actuators" [ref=e94] [cursor=pointer]
          - button "Power" [ref=e95] [cursor=pointer]
          - button "Passives" [ref=e96] [cursor=pointer]
          - button "Drone / Frame" [ref=e97] [cursor=pointer]
        - generic [ref=e98]:
          - checkbox "Modeled behavior only" [ref=e99]
          - text: Modeled behavior only
        - generic [ref=e100]:
          - button "Previous" [disabled] [ref=e101]
          - status [ref=e102]: 1–32 of 180
          - button "Next" [ref=e103] [cursor=pointer]
        - button "SG90 Micro Servo (9 g) SG90 Micro Servo (9 g) 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. Servo angle behavior ₹168 · 9g" [ref=e104] [cursor=pointer]:
          - img "SG90 Micro Servo (9 g)" [ref=e106]
          - generic [ref=e107]: SG90 Micro Servo (9 g)
          - generic [ref=e112]: 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3.
          - generic [ref=e113]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e114]: Servo angle behavior
            - generic [ref=e115]: ₹168 · 9g
        - 'button "MG996R Metal-Gear Servo MG996R Metal-Gear Servo Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. Servo angle behavior ₹462 · 55g" [ref=e116] [cursor=pointer]':
          - img "MG996R Metal-Gear Servo" [ref=e118]
          - generic [ref=e119]: MG996R Metal-Gear Servo
          - generic [ref=e124]: "Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND."
          - generic [ref=e125]:
            - generic "Pulses drive the horn model. Load and stall behavior are outside this model." [ref=e126]: Servo angle behavior
            - generic [ref=e127]: ₹462 · 55g
        - button "28BYJ-48 Stepper + ULN2003 Driver 28BYJ-48 Stepper + ULN2003 Driver 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. Wiring only ₹252 · 45g" [ref=e128] [cursor=pointer]:
          - img "28BYJ-48 Stepper + ULN2003 Driver" [ref=e130]
          - generic [ref=e131]: 28BYJ-48 Stepper + ULN2003 Driver
          - generic [ref=e136]: 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V.
          - generic [ref=e137]:
            - generic [ref=e138]: Wiring only
            - generic [ref=e139]: ₹252 · 45g
        - button "N20 Micro Gearmotor (6 V) N20 Micro Gearmotor (6 V) Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. Wiring only ₹294 · 10g" [ref=e140] [cursor=pointer]:
          - img "N20 Micro Gearmotor (6 V)" [ref=e142]
          - generic [ref=e143]: N20 Micro Gearmotor (6 V)
          - generic [ref=e148]: Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running.
          - generic [ref=e149]:
            - generic [ref=e150]: Wiring only
            - generic [ref=e151]: ₹294 · 10g
        - button "3D preview Active Buzzer Module (KY-012) Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. Buzzer output behavior ₹67 · 2g" [ref=e152] [cursor=pointer]:
          - generic [ref=e153]: 3D preview
          - generic [ref=e155]: Active Buzzer Module (KY-012)
          - generic [ref=e160]: Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V.
          - generic [ref=e161]:
            - generic "GPIO and tone commands drive synthetic audio." [ref=e162]: Buzzer output behavior
            - generic [ref=e163]: ₹67 · 2g
        - button "3D preview 1-Channel 5 V Relay Module SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. Relay output behavior ₹134 · 15g" [ref=e164] [cursor=pointer]:
          - generic [ref=e165]: 3D preview
          - generic [ref=e167]: 1-Channel 5 V Relay Module
          - generic [ref=e172]: SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay.
          - generic [ref=e173]:
            - generic "Coil input switches the supported contact model." [ref=e174]: Relay output behavior
            - generic [ref=e175]: ₹134 · 15g
        - button "3D preview DHT22 / AM2302 Temperature & Humidity Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. Temperature and humidity behavior ₹294 · 3g" [ref=e176] [cursor=pointer]:
          - generic [ref=e177]: 3D preview
          - generic [ref=e179]: DHT22 / AM2302 Temperature & Humidity
          - generic [ref=e184]: Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s.
          - generic [ref=e185]:
            - generic "Bench inputs feed the DHT library subset." [ref=e186]: Temperature and humidity behavior
            - generic [ref=e187]: ₹294 · 3g
        - button "3D preview NEO-6M GPS Module (GY-NEO6MV2) u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. Wiring only ₹588 · 18g" [ref=e188] [cursor=pointer]:
          - generic [ref=e189]: 3D preview
          - generic [ref=e191]: NEO-6M GPS Module (GY-NEO6MV2)
          - generic [ref=e196]: u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix.
          - generic [ref=e197]:
            - generic [ref=e198]: Wiring only
            - generic [ref=e199]: ₹588 · 18g
        - 'button "3D preview TCRT5000 IR Line / Obstacle Sensor Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. Wiring only ₹59 · 3g" [ref=e200] [cursor=pointer]':
          - generic [ref=e201]: 3D preview
          - generic [ref=e203]: TCRT5000 IR Line / Obstacle Sensor
          - generic [ref=e208]: "Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor."
          - generic [ref=e209]:
            - generic [ref=e210]: Wiring only
            - generic [ref=e211]: ₹59 · 3g
        - 'button "3D preview BME280 Temp / Humidity / Pressure (3.3 V) Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. Wiring only ₹336 · 1g" [ref=e212] [cursor=pointer]':
          - generic [ref=e213]: 3D preview
          - generic [ref=e215]: BME280 Temp / Humidity / Pressure (3.3 V)
          - generic [ref=e220]: "Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only."
          - generic [ref=e221]:
            - generic [ref=e222]: Wiring only
            - generic [ref=e223]: ₹336 · 1g
        - button "3D preview VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. Wiring only ₹319 · 1g" [ref=e224] [cursor=pointer]:
          - generic [ref=e225]: 3D preview
          - generic [ref=e227]: VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)
          - generic [ref=e232]: Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus.
          - generic [ref=e233]:
            - generic [ref=e234]: Wiring only
            - generic [ref=e235]: ₹319 · 1g
        - button "3D preview HC-SR501 PIR Motion Sensor Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. Wiring only ₹126 · 7g" [ref=e236] [cursor=pointer]:
          - generic [ref=e237]: 3D preview
          - generic [ref=e239]: HC-SR501 PIR Motion Sensor
          - generic [ref=e244]: Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V.
          - generic [ref=e245]:
            - generic [ref=e246]: Wiring only
            - generic [ref=e247]: ₹126 · 7g
        - button "3D preview WS2812B RGB LED Stick (8 LEDs) Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. Wiring only ₹168 · 3g" [ref=e248] [cursor=pointer]:
          - generic [ref=e249]: 3D preview
          - generic [ref=e251]: WS2812B RGB LED Stick (8 LEDs)
          - generic [ref=e256]: Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V.
          - generic [ref=e257]:
            - generic [ref=e258]: Wiring only
            - generic [ref=e259]: ₹168 · 3g
        - button "3D preview TM1637 4-Digit 7-Segment Display 0.36\" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. Wiring only ₹126 · 6g" [ref=e260] [cursor=pointer]:
          - generic [ref=e261]: 3D preview
          - generic [ref=e263]: TM1637 4-Digit 7-Segment Display
          - generic [ref=e268]: 0.36" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V.
          - generic [ref=e269]:
            - generic [ref=e270]: Wiring only
            - generic [ref=e271]: ₹126 · 6g
        - button "3D preview MAX7219 8x8 LED Matrix Module 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. Wiring only ₹210 · 15g" [ref=e272] [cursor=pointer]:
          - generic [ref=e273]: 3D preview
          - generic [ref=e275]: MAX7219 8x8 LED Matrix Module
          - generic [ref=e280]: 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V.
          - generic [ref=e281]:
            - generic [ref=e282]: Wiring only
            - generic [ref=e283]: ₹210 · 15g
        - button "3D preview Analog Joystick (KY-023) Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. Wiring only ₹126 · 12g" [ref=e284] [cursor=pointer]:
          - generic [ref=e285]: 3D preview
          - generic [ref=e287]: Analog Joystick (KY-023)
          - generic [ref=e292]: Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet.
          - generic [ref=e293]:
            - generic [ref=e294]: Wiring only
            - generic [ref=e295]: ₹126 · 12g
        - 'button "3D preview 10 kOhm Potentiometer (9 mm) Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. Wiring only ₹34 · 2g" [ref=e296] [cursor=pointer]':
          - generic [ref=e297]: 3D preview
          - generic [ref=e299]: 10 kOhm Potentiometer (9 mm)
          - generic [ref=e304]: "Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet."
          - generic [ref=e305]:
            - generic [ref=e306]: Wiring only
            - generic [ref=e307]: ₹34 · 2g
        - 'button "3D preview Rocker Power Switch (KCD1) Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. Wiring only ₹42 · 6g" [ref=e308] [cursor=pointer]':
          - generic [ref=e309]: 3D preview
          - generic [ref=e311]: Rocker Power Switch (KCD1)
          - generic [ref=e316]: "Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined."
          - generic [ref=e317]:
            - generic [ref=e318]: Wiring only
            - generic [ref=e319]: ₹42 · 6g
        - button "3D preview L298N Dual H-Bridge Motor Driver Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. Wiring only ₹252 · 30g" [ref=e320] [cursor=pointer]:
          - generic [ref=e321]: 3D preview
          - generic [ref=e323]: L298N Dual H-Bridge Motor Driver
          - generic [ref=e328]: Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction.
          - generic [ref=e329]:
            - generic [ref=e330]: Wiring only
            - generic [ref=e331]: ₹252 · 30g
        - button "3D preview TB6612FNG Dual Motor Driver Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. Motor output behavior ₹210 · 2g" [ref=e332] [cursor=pointer]:
          - generic [ref=e333]: 3D preview
          - generic [ref=e335]: TB6612FNG Dual Motor Driver
          - generic [ref=e340]: Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run.
          - generic [ref=e341]:
            - generic "The TT motor model follows direction, PWM and standby. Braking current, thermal protection and load are outside this model." [ref=e342]: Motor output behavior
            - generic [ref=e343]: ₹210 · 2g
        - button "3D preview A4988 Stepper Driver Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. Wiring only ₹126 · 2g" [ref=e344] [cursor=pointer]:
          - generic [ref=e345]: 3D preview
          - generic [ref=e347]: A4988 Stepper Driver
          - generic [ref=e352]: Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first.
          - generic [ref=e353]:
            - generic [ref=e354]: Wiring only
            - generic [ref=e355]: ₹126 · 2g
        - button "3D preview MT3608 Boost Converter (set to 5.0 V) Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. Wiring only ₹76 · 3g" [ref=e356] [cursor=pointer]:
          - generic [ref=e357]: 3D preview
          - generic [ref=e359]: MT3608 Boost Converter (set to 5.0 V)
          - generic [ref=e364]: Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V.
          - generic [ref=e365]:
            - generic [ref=e366]: Wiring only
            - generic [ref=e367]: ₹76 · 3g
        - button "3D preview TP4056 Li-ion Charger with Protection (USB-C) Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. Wiring only ₹50 · 2g" [ref=e368] [cursor=pointer]:
          - generic [ref=e369]: 3D preview
          - generic [ref=e371]: TP4056 Li-ion Charger with Protection (USB-C)
          - generic [ref=e376]: Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-.
          - generic [ref=e377]:
            - generic [ref=e378]: Wiring only
            - generic [ref=e379]: ₹50 · 2g
        - 'button "3D preview AMS1117-3.3 Regulator Module Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. Wiring only ₹42 · 2g" [ref=e380] [cursor=pointer]':
          - generic [ref=e381]: 3D preview
          - generic [ref=e383]: AMS1117-3.3 Regulator Module
          - generic [ref=e388]: "Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat."
          - generic [ref=e389]:
            - generic [ref=e390]: Wiring only
            - generic [ref=e391]: ₹42 · 2g
        - 'button "3D preview 4 x AA Battery Holder (NiMH, 4.8 V) Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. Wiring only ₹504 · 120g" [ref=e392] [cursor=pointer]':
          - generic [ref=e393]: 3D preview
          - generic [ref=e395]: 4 x AA Battery Holder (NiMH, 4.8 V)
          - generic [ref=e400]: "Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator."
          - generic [ref=e401]:
            - generic [ref=e402]: Wiring only
            - generic [ref=e403]: ₹504 · 120g
        - 'button "3D preview Arduino Nano V3 (ATmega328P, USB-C clone) 5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹336 · 7g" [ref=e404] [cursor=pointer]':
          - generic [ref=e405]: 3D preview
          - generic [ref=e407]: Arduino Nano V3 (ATmega328P, USB-C clone)
          - generic [ref=e412]: "5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e413]:
            - generic [ref=e414]: Wiring only
            - generic [ref=e415]: ₹336 · 7g
        - 'button "3D preview Arduino Uno R3 (ATmega328P) 5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,318 · 25g" [ref=e416] [cursor=pointer]':
          - generic [ref=e417]: 3D preview
          - generic [ref=e419]: Arduino Uno R3 (ATmega328P)
          - generic [ref=e424]: "5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e425]:
            - generic [ref=e426]: Wiring only
            - generic [ref=e427]: ₹2,318 · 25g
        - 'button "3D preview Arduino Leonardo (ATmega32U4) 5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,092 · 20g" [ref=e428] [cursor=pointer]':
          - generic [ref=e429]: 3D preview
          - generic [ref=e431]: Arduino Leonardo (ATmega32U4)
          - generic [ref=e436]: "5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e437]:
            - generic [ref=e438]: Wiring only
            - generic [ref=e439]: ₹2,092 · 20g
        - 'button "3D preview Arduino Mega 2560 R3 (ATmega2560) 5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹4,066 · 37g" [ref=e440] [cursor=pointer]':
          - generic [ref=e441]: 3D preview
          - generic [ref=e443]: Arduino Mega 2560 R3 (ATmega2560)
          - generic [ref=e448]: "5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code."
          - generic [ref=e449]:
            - generic [ref=e450]: Wiring only
            - generic [ref=e451]: ₹4,066 · 37g
        - button "3D preview Raspberry Pi Pico (RP2040) Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. Wiring only ₹336 · 3g" [ref=e452] [cursor=pointer]:
          - generic [ref=e453]: 3D preview
          - generic [ref=e455]: Raspberry Pi Pico (RP2040)
          - generic [ref=e460]: Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator.
          - generic [ref=e461]:
            - generic [ref=e462]: Wiring only
            - generic [ref=e463]: ₹336 · 3g
        - 'button "3D preview HC-05 Bluetooth Serial Module Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. Wiring only ₹336 · 4g" [ref=e464] [cursor=pointer]':
          - generic [ref=e465]: 3D preview
          - generic [ref=e467]: HC-05 Bluetooth Serial Module
          - generic [ref=e472]: "Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode."
          - generic [ref=e473]:
            - generic [ref=e474]: Wiring only
            - generic [ref=e475]: ₹336 · 4g
        - button "3D preview nRF24L01+ 2.4 GHz Transceiver 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND. Wiring only ₹126 · 2g" [ref=e476] [cursor=pointer]:
          - generic [ref=e477]: 3D preview
          - generic [ref=e479]: nRF24L01+ 2.4 GHz Transceiver
          - generic [ref=e484]: 2.4 GHz packet radio on SPI, up to 2 Mbps. Supply 1.9-3.6 V only (5 V destroys it); the signal pins tolerate 5 V. Put a 10 uF cap across VCC-GND.
          - generic [ref=e485]:
            - generic [ref=e486]: Wiring only
            - generic [ref=e487]: ₹126 · 2g
    - generic [ref=e488]:
      - toolbar "CAD Workbench Tools" [ref=e489]:
        - button "Box" [ref=e490] [cursor=pointer]
        - button "Cylinder" [ref=e496] [cursor=pointer]
        - button "Standoff" [ref=e501] [cursor=pointer]
        - button "CF Plate" [ref=e505] [cursor=pointer]
        - button "Select" [ref=e512] [cursor=pointer]
        - button "Wire" [ref=e516] [cursor=pointer]
        - button "Move" [ref=e524] [cursor=pointer]
        - button "Lift" [ref=e533] [cursor=pointer]
        - button "Turn" [ref=e540] [cursor=pointer]
        - button "+15°" [disabled] [ref=e546]
        - button "Copy" [disabled] [ref=e551]
        - button "Delete" [disabled] [ref=e556]
        - button "Measure" [ref=e565] [cursor=pointer]
        - button "CoM" [ref=e573] [cursor=pointer]
      - generic [ref=e581]:
        - generic [ref=e584]:
          - button "Browser 20 items" [ref=e586] [cursor=pointer]:
            - strong [ref=e593]: Browser
            - generic [ref=e594]: 20 items
          - generic [ref=e597]:
            - generic [ref=e598]:
              - generic [ref=e599]: HC-SR04 TARGET
              - generic [ref=e600]: 85 cm
            - slider "Ultrasonic target distance in centimeters" [ref=e601]: "85"
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e603] [cursor=pointer]:
          - img [ref=e604]: XYZ
        - generic [ref=e611]:
          - button "Iso" [ref=e612] [cursor=pointer]
          - button "Top" [ref=e613] [cursor=pointer]
          - button "Front" [ref=e614] [cursor=pointer]
          - button "Right" [ref=e615] [cursor=pointer]
          - button "Fit" [ref=e616] [cursor=pointer]
          - button "Mat" [ref=e617] [cursor=pointer]
          - button "Zoom out" [ref=e618] [cursor=pointer]
          - button "Zoom in" [ref=e621] [cursor=pointer]
    - region "Project tools" [ref=e625]:
      - separator "Resize the side panel" [ref=e626]
      - group "Project panels" [ref=e627]:
        - button "Inspect" [pressed] [ref=e628] [cursor=pointer]
        - button "Design" [ref=e631] [cursor=pointer]
        - button "Code" [ref=e638] [cursor=pointer]
        - button "Serial" [ref=e643] [cursor=pointer]
        - button "Scope" [ref=e647] [cursor=pointer]
        - button "Map" [ref=e650] [cursor=pointer]
        - button "Twin" [ref=e655] [cursor=pointer]
        - button "Nets" [ref=e666] [cursor=pointer]
      - generic [ref=e667]:
        - group [ref=e668]:
          - generic "Wire by pin" [ref=e669]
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
        - generic [ref=e670]: Select a part or a wire on the 3D bench to inspect cable cut-length, color, mm coordinates, or pins.
        - generic [ref=e671]:
          - button "Circuit checks All clear" [ref=e672] [cursor=pointer]:
            - generic [ref=e673]: Circuit checks
            - generic [ref=e676]: All clear
          - generic [ref=e677]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - contentinfo [ref=e683]:
    - generic [ref=e684]:
      - generic [ref=e685]:
        - text: Units
        - strong [ref=e686]: mm
      - generic [ref=e687]:
        - text: Snap
        - strong [ref=e688]: "1"
      - generic [ref=e689]:
        - text: Turn
        - strong [ref=e690]: 15°
      - generic [ref=e691]: X 0.0 · Y 0.0
      - generic [ref=e692]:
        - text: Parts
        - strong [ref=e693]: "20"
      - generic [ref=e694]: Nothing selected
    - generic [ref=e695]:
      - generic [ref=e696]:
        - text: Mass
        - strong [ref=e697]: 373 g
      - generic [ref=e698]:
        - text: Est.
        - strong [ref=e699]: ₹5,729
      - generic [ref=e700]: No problems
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
  90  |       if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`${width}x${height}-${theme}.png`) });
  91  |     }
  92  |     if (theme === 'light') await themeToggle.click();
  93  |   }
  94  |   await info.attach('viewport-matrix', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
> 95  |   expect(issues).toEqual([]);
      |                  ^ Error: expect(received).toEqual(expected) // deep equality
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