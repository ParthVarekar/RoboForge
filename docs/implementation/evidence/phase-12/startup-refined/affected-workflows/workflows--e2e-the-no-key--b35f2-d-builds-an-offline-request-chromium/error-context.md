# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workflows.spec.ts >> @e2e the no-key design assistant verifies and builds an offline request
- Location: e2e\workflows.spec.ts:57:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Built: \d+ steps/)
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/Built: \d+ steps/) with timeout 15000ms
  - waiting for getByText(/Built: \d+ steps/)

```

```yaml
- link "Skip to workspace":
  - /url: "#studio-workspace"
- banner:
  - button "RoboForge Studio Trial":
    - img
    - text: RoboForge Studio Trial
  - button "Undo (Ctrl+Z)":
    - img
  - button "Redo (Ctrl+Y)" [disabled]:
    - img
  - combobox "Starter Preset":
    - option "RoboForge 2WD Rover (Wired)"
    - option "Autonomous 360° Room Mapper"
    - option "5-Inch Freestyle Quadcopter"
    - option "Circuit Fault Diagnostics Lab"
    - 'option "Display Lab: OLED + 16x2 LCD"'
    - 'option "Actuator Lab: servo, buzzer, relay, DHT22"'
    - option "Blank Workbench" [selected]
  - group "Workspace mode":
    - button "Bench" [pressed]:
      - img
      - text: Bench
    - button "Arena":
      - img
      - text: Arena
  - group "Simulation controls":
    - button "Run":
      - img
      - text: Run
    - button "E-STOP":
      - img
      - text: E-STOP
  - 'button "Guard: ON"':
    - img
    - text: "Guard: ON"
  - button "Build it for real":
    - img
    - text: Build it for real
  - button "Projects"
  - img
  - text: Import
  - button "Import"
  - button "Toggle Light or Dark Theme":
    - img
- main:
  - complementary "Parts library":
    - group "Parts library panels":
      - button "Parts" [pressed]
      - button "Shapes"
      - button "Tasks 5/8"
    - text: Click a component to add it, or drag it onto the 3D bench.
    - textbox "Search parts":
      - /placeholder: "Search parts: ESP32, OLED, motor..."
    - button "All 181"
    - button "Controllers"
    - button "Drivers"
    - button "Sensors"
    - button "Displays"
    - button "Input"
    - button "Communication"
    - button "Actuators"
    - button "Power"
    - button "Passives"
    - button "Drone / Frame"
    - checkbox "Modeled behavior only"
    - text: Modeled behavior only
    - button "Previous" [disabled]
    - status: 1–32 of 181
    - button "Next"
    - button "SG90 Micro Servo (9 g) SG90 Micro Servo (9 g) 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. Servo angle behavior ₹168 · 9 g":
      - img "SG90 Micro Servo (9 g)"
      - text: SG90 Micro Servo (9 g)
      - img
      - text: 180-degree micro servo, about 1.8 kg-cm. 50 Hz PWM, 1-2 ms pulses. Its lead ends in a 3-pin header adapter for jumpers. Power it from 5 V, not from the ESP32 3V3. Servo angle behavior ₹168 · 9 g
    - 'button "MG996R Metal-Gear Servo MG996R Metal-Gear Servo Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. Servo angle behavior ₹462 · 55 g"':
      - img "MG996R Metal-Gear Servo"
      - text: MG996R Metal-Gear Servo
      - img
      - text: "Standard-size metal-gear servo, about 10 kg-cm at 6 V. Draws up to 2.5 A when stalled: give it its own 5-6 V supply with common GND. Servo angle behavior ₹462 · 55 g"
    - button "28BYJ-48 Stepper + ULN2003 Driver 28BYJ-48 Stepper + ULN2003 Driver 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. Wiring only ₹252 · 45 g":
      - img "28BYJ-48 Stepper + ULN2003 Driver"
      - text: 28BYJ-48 Stepper + ULN2003 Driver
      - img
      - text: 5 V unipolar geared stepper (about 2048 steps per turn in full-step mode) plugged into its ULN2003 Darlington board. IN1-IN4 from four GPIOs; motor power 5 V. Wiring only ₹252 · 45 g
    - button "3D preview N20 Micro Gearmotor (6 V) Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. Wiring only ₹294 · 10 g":
      - text: 3D preview N20 Micro Gearmotor (6 V)
      - img
      - text: Tiny metal-gear DC motor with a 3 mm D-shaft, for small robots and mechanisms. Needs a motor driver; about 100-300 mA running. Wiring only ₹294 · 10 g
    - button "3D preview Active Buzzer Module (KY-012) Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. Buzzer output behavior ₹67 · 2 g":
      - text: 3D preview Active Buzzer Module (KY-012)
      - img
      - text: Beeps at about 2.3 kHz while its signal pin is driven HIGH; no tone() needed. 3.3-5 V. Buzzer output behavior ₹67 · 2 g
    - button "3D preview 1-Channel 5 V Relay Module SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. Relay output behavior ₹134 · 15 g":
      - text: 3D preview 1-Channel 5 V Relay Module
      - img
      - text: SRD-05VDC relay with transistor driver and flyback diode. Switches a separate circuit through COM/NO/NC (10 A at 30 V DC). Coil from 5 V; IN HIGH turns it on. In the simulator an LED fed through NO or NC follows the relay. Relay output behavior ₹134 · 15 g
    - button "3D preview Aosong DHT11 Temperature & Humidity Aosong V1.3 four-lead sensor. Use 3.3–5.5 V and a 4.7 kΩ DATA pull-up for short leads. Allow more than two seconds between measurements. Temperature and humidity behavior Price unknown · Mass unknown":
      - text: 3D preview Aosong DHT11 Temperature & Humidity
      - img
      - text: Aosong V1.3 four-lead sensor. Use 3.3–5.5 V and a 4.7 kΩ DATA pull-up for short leads. Allow more than two seconds between measurements. Temperature and humidity behavior Price unknown · Mass unknown
    - button "3D preview DHT22 / AM2302 Temperature & Humidity Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. Temperature and humidity behavior ₹294 · 3 g":
      - text: 3D preview DHT22 / AM2302 Temperature & Humidity
      - img
      - text: Digital temperature (-40-80 C) and humidity sensor on one data line; needs a 10 k pull-up on DATA. 3.3-6 V. One reading every 2 s. Temperature and humidity behavior ₹294 · 3 g
    - button "3D preview NEO-6M GPS Module (GY-NEO6MV2) u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. Wiring only ₹588 · 18 g":
      - text: 3D preview NEO-6M GPS Module (GY-NEO6MV2)
      - img
      - text: u-blox NEO-6M GPS with ceramic patch antenna and backup cell. 9600 baud serial (TX/RX at 3.3 V logic). Needs open sky to get a fix. Wiring only ₹588 · 18 g
    - 'button "3D preview TCRT5000 IR Line / Obstacle Sensor Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. Wiring only ₹59 · 3 g"':
      - text: 3D preview TCRT5000 IR Line / Obstacle Sensor
      - img
      - text: "Reflective IR pair with an LM393 comparator: DO goes LOW over a white surface (threshold set by the trimmer), AO gives the raw level. Mount 2-10 mm above the floor. Wiring only ₹59 · 3 g"
    - 'button "3D preview BME280 Temp / Humidity / Pressure (3.3 V) Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. Wiring only ₹336 · 1 g"':
      - text: 3D preview BME280 Temp / Humidity / Pressure (3.3 V)
      - img
      - text: "Bosch environmental sensor on I2C (0x76). This 4-pin board has no regulator: 3.3 V only. Wiring only ₹336 · 1 g"
    - button "3D preview VL53L0X Time-of-Flight Distance (GY-VL53L0XV2) Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. Wiring only ₹319 · 1 g":
      - text: 3D preview VL53L0X Time-of-Flight Distance (GY-VL53L0XV2)
      - img
      - text: Laser time-of-flight ranging up to about 2 m on I2C (0x29). Regulator on board, so 3.3-5 V. XSHUT lets several share one bus. Wiring only ₹319 · 1 g
    - button "3D preview HC-SR501 PIR Motion Sensor Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. Wiring only ₹126 · 7 g":
      - text: 3D preview HC-SR501 PIR Motion Sensor
      - img
      - text: Passive infrared motion detector, about 7 m and 110 degrees. OUT goes HIGH (3.3 V) on motion for a time set by a trimmer. Supply 5-20 V. Wiring only ₹126 · 7 g
    - button "3D preview WS2812B RGB LED Stick (8 LEDs) Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. Wiring only ₹168 · 3 g":
      - text: 3D preview WS2812B RGB LED Stick (8 LEDs)
      - img
      - text: Eight addressable RGB LEDs on one data line (NeoPixel style), chainable from DOUT. Up to 60 mA per LED at full white; 5 V. Wiring only ₹168 · 3 g
    - button "3D preview TM1637 4-Digit 7-Segment Display 0.36\" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. Wiring only ₹126 · 6 g":
      - text: 3D preview TM1637 4-Digit 7-Segment Display
      - img
      - text: 0.36" four-digit display with colon, driven by a TM1637 over two wires (CLK, DIO). 3.3-5 V. Wiring only ₹126 · 6 g
    - button "3D preview MAX7219 8x8 LED Matrix Module 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. Wiring only ₹210 · 15 g":
      - text: 3D preview MAX7219 8x8 LED Matrix Module
      - img
      - text: 64 red LEDs driven by a MAX7219 over SPI-style DIN/CS/CLK; chain modules from the output header. 5 V. Wiring only ₹210 · 15 g
    - button "3D preview Analog Joystick (KY-023) Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. Wiring only ₹126 · 12 g":
      - text: 3D preview Analog Joystick (KY-023)
      - img
      - text: Two-axis thumbstick (two 10 k pots) with a push switch. VRx and VRy are analog; SW pulls LOW when pressed. Analog inputs are not simulated yet. Wiring only ₹126 · 12 g
    - 'button "3D preview 10 kOhm Potentiometer (9 mm) Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. Wiring only ₹34 · 2 g"':
      - text: 3D preview 10 kOhm Potentiometer (9 mm)
      - img
      - text: "Linear (B10K) rotary pot: ends to 3V3 and GND, wiper to an analog pin. Analog inputs are not simulated yet. Wiring only ₹34 · 2 g"
    - 'button "3D preview Rocker Power Switch (KCD1) Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. Wiring only ₹42 · 6 g"':
      - text: 3D preview Rocker Power Switch (KCD1)
      - img
      - text: "Panel rocker switch (6 A at 250 V AC) in a printed holder, for the main battery line. Shown switched on: its two tabs are joined. Wiring only ₹42 · 6 g"
    - button "3D preview L298N Dual H-Bridge Motor Driver Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. Wiring only ₹252 · 30 g":
      - text: 3D preview L298N Dual H-Bridge Motor Driver
      - img
      - text: Classic 2 A per channel bipolar driver with heatsink and onboard 5 V regulator (jumper on). Drops about 2 V, so motors see less than the battery. ENA/ENB take PWM; IN1-IN4 set direction. Wiring only ₹252 · 30 g
    - button "3D preview TB6612FNG Dual Motor Driver Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. Motor output behavior ₹210 · 2 g":
      - text: 3D preview TB6612FNG Dual Motor Driver
      - img
      - text: Efficient MOSFET H-bridges, 1.2 A per channel (3.2 A peak), motor supply 4.5-13.5 V. PWMA/PWMB for speed, AIN/BIN for direction, STBY HIGH to run. Motor output behavior ₹210 · 2 g
    - button "3D preview A4988 Stepper Driver Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. Wiring only ₹126 · 2 g":
      - text: 3D preview A4988 Stepper Driver
      - img
      - text: Bipolar stepper driver up to about 1 A per coil without cooling (2 A with heatsink and airflow), 8-35 V motor supply, microstepping to 1/16 with MS1-MS3. Set the current with the trimmer first. Wiring only ₹126 · 2 g
    - button "3D preview MT3608 Boost Converter (set to 5.0 V) Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. Wiring only ₹76 · 3 g":
      - text: 3D preview MT3608 Boost Converter (set to 5.0 V)
      - img
      - text: Step-up from 2-24 V to up to 28 V, about 1 A at 5 V from one Li-ion cell. Turn the trimmer to set the output; shown set to 5.0 V. Wiring only ₹76 · 3 g
    - button "3D preview TP4056 Li-ion Charger with Protection (USB-C) Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. Wiring only ₹50 · 2 g":
      - text: 3D preview TP4056 Li-ion Charger with Protection (USB-C)
      - img
      - text: Charges one 3.7 V Li-ion cell at 1 A from USB-C; the DW01A protection cuts off at about 2.5 V and on shorts. Load on OUT+/OUT-, cell on B+/B-. Wiring only ₹50 · 2 g
    - 'button "3D preview AMS1117-3.3 Regulator Module Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. Wiring only ₹42 · 2 g"':
      - text: 3D preview AMS1117-3.3 Regulator Module
      - img
      - text: "Linear 3.3 V regulator, up to 800 mA, needs at least 4.5 V in (about 1.1 V dropout). Gets warm: the difference times the current is turned into heat. Wiring only ₹42 · 2 g"
    - 'button "3D preview 4 x AA Battery Holder (NiMH, 4.8 V) Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. Wiring only ₹504 · 120 g"':
      - text: 3D preview 4 x AA Battery Holder (NiMH, 4.8 V)
      - img
      - text: "Four AA cells in series: 4.8 V with NiMH (about 2000 mAh), 6 V with fresh alkalines. Fine for small motors and 5 V logic through a regulator. Wiring only ₹504 · 120 g"
    - 'button "3D preview Arduino Nano V3 (ATmega328P, USB-C clone) 5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹336 · 7 g"':
      - text: 3D preview Arduino Nano V3 (ATmega328P, USB-C clone)
      - img
      - text: "5 V 16 MHz ATmega328P board with CH340 USB serial. VIN 7-12 V or 5 V on the 5V pin. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹336 · 7 g"
    - 'button "3D preview Arduino Uno R3 (ATmega328P) 5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,318 · 25 g"':
      - text: 3D preview Arduino Uno R3 (ATmega328P)
      - img
      - text: "5 V 16 MHz ATmega328P (DIP chip in a socket) with an ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack, or 5 V on the 5V pin. SDA/SCL are the same pins as A4/A5. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,318 · 25 g"
    - 'button "3D preview Arduino Leonardo (ATmega32U4) 5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,092 · 20 g"':
      - text: 3D preview Arduino Leonardo (ATmega32U4)
      - img
      - text: "5 V 16 MHz ATmega32U4 with USB built into the chip (micro-USB socket), on the Uno R3 outline and headers. SDA/SCL are the same pins as D2/D3, and Serial1 is on D0/D1. D4, D6, D8, D9, D10 and D12 also read analog (A6-A11). SPI is only on the ICSP header, which is drawn but cannot be wired yet. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹2,092 · 20 g"
    - 'button "3D preview Arduino Mega 2560 R3 (ATmega2560) 5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹4,066 · 37 g"':
      - text: 3D preview Arduino Mega 2560 R3 (ATmega2560)
      - img
      - text: "5 V 16 MHz ATmega2560: 54 digital pins (15 PWM), 16 analog inputs, four serial ports (D0/D1 and D14-D19), I2C on D20/D21, SPI on D50-D53, ATmega16U2 for USB. Female headers: a jumper plugs in with a male pin, one per socket. Power from USB, 7-12 V on VIN or the DC jack. Wiring only: the simulator runs ESP32 sketches, not AVR code. Wiring only ₹4,066 · 37 g"
    - button "3D preview Raspberry Pi Pico (RP2040) Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. Wiring only ₹336 · 3 g":
      - text: 3D preview Raspberry Pi Pico (RP2040)
      - img
      - text: Dual-core RP2040 at 133 MHz, 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. Power from USB (VBUS) or 1.8-5.5 V on VSYS. Wiring only in the simulator. Wiring only ₹336 · 3 g
    - 'button "3D preview HC-05 Bluetooth Serial Module Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. Wiring only ₹336 · 4 g"':
      - text: 3D preview HC-05 Bluetooth Serial Module
      - img
      - text: "Classic Bluetooth serial link (SPP, default 9600 baud). VCC 3.6-6 V, but RXD is 3.3 V logic: from a 5 V board use a divider. Hold EN for AT mode. Wiring only ₹336 · 4 g"
  - toolbar "CAD Workbench Tools":
    - button "Box":
      - img
      - text: Box
    - button "Cylinder":
      - img
      - text: Cylinder
    - button "Standoff":
      - img
      - text: Standoff
    - button "CF Plate":
      - img
      - text: CF Plate
    - button "Select":
      - img
      - text: Select
    - button "Wire":
      - img
      - text: Wire
    - button "Move":
      - img
      - text: Move
    - button "Lift":
      - img
      - text: Lift
    - button "Turn":
      - img
      - text: Turn
    - button "+15°" [disabled]:
      - img
      - text: +15°
    - button "Copy" [disabled]:
      - img
      - text: Copy
    - button "Delete" [disabled]:
      - img
      - text: Delete
    - button "Measure":
      - img
      - text: Measure
    - button "CoM":
      - img
      - text: CoM
  - button "Browser 8 items":
    - img
    - strong: Browser
    - text: 8 items
    - img
  - text: HC-SR04 TARGET 85 cm
  - slider "Ultrasonic target distance in centimeters": "85"
  - img: X Y Z
  - button "Iso"
  - button "Top"
  - button "Front"
  - button "Right"
  - button "Fit"
  - button "Mat"
  - button "Zoom out":
    - img
  - button "Zoom in":
    - img
  - region "Project tools":
    - separator "Resize the side panel"
    - group "Project panels":
      - button "Inspect":
        - img
        - text: Inspect
      - button "Design" [pressed]:
        - img
        - text: Design
      - button "Code":
        - img
        - text: Code
      - button "Serial":
        - img
        - text: Serial
      - button "Scope":
        - img
        - text: Scope
      - button "Map":
        - img
        - text: Map
      - button "Twin":
        - img
        - text: Twin
      - button "Nets"
    - img
    - text: Design with AI
    - checkbox "Offline planner" [disabled]
    - text: Offline planner
    - img
    - text: "Tell me what you want to build: what it should do, and any parts you already have. Keep it short; I may ask one or two things, then I draw up the blueprint and parts list. Build a bench project with an OLED and an HC-SR04."
    - img
    - text: Here is a bench project with ultrasonic distance sensor, OLED screen. The blueprint below shows where everything goes and how it is wired; change anything in words, or press Build.
    - 'textbox "Change it: \"add a button\", \"use an LCD instead\"…"'
    - button "Send" [disabled]:
      - img
    - strong: Bench project with ultrasonic distance sensor, OLED screen
    - text: bench project
    - img "Top view of the planned build": ESP32 2S Li-Ion LM2596 HC-SR04 OLED 0.96" 10k Res front ↑
    - button "Build on the bench":
      - img
      - text: Build on the bench
    - button "Start a new design":
      - img
    - text: Parts list
    - table:
      - rowgroup:
        - row "1× ESP32 DevKit V1 platform runs the sketch ₹672":
          - cell "1×"
          - cell "ESP32 DevKit V1 platform runs the sketch"
          - cell "₹672"
          - cell
        - row "1× 2S Li-Ion Pack (7.4V 2200mAh) platform power ₹1,008":
          - cell "1×"
          - cell "2S Li-Ion Pack (7.4V 2200mAh) platform power"
          - cell "₹1,008"
          - cell
        - row "1× LM2596 Buck Converter (5.2V) platform steps the battery down to 5.2 V ₹185":
          - cell "1×"
          - cell "LM2596 Buck Converter (5.2V) platform steps the battery down to 5.2 V"
          - cell "₹185"
          - cell
        - row "1× HC-SR04 Ultrasonic Sensor asked for distance ahead ₹210 Remove the ultrasonic distance sensor":
          - cell "1×"
          - cell "HC-SR04 Ultrasonic Sensor asked for distance ahead"
          - cell "₹210"
          - cell "Remove the ultrasonic distance sensor":
            - button "Remove the ultrasonic distance sensor":
              - img
        - row "1× 0.96\" OLED I2C Display asked for status screen ₹378 Remove the OLED screen":
          - cell "1×"
          - cell "0.96\" OLED I2C Display asked for status screen"
          - cell "₹378"
          - cell "Remove the OLED screen":
            - button "Remove the OLED screen":
              - img
        - 'row "2× Resistor 10 kOhm (1/4W) needed ECHO divider: brings the 5 V echo down to 2.5 V for the ESP32 ₹8"':
          - cell "2×"
          - 'cell "Resistor 10 kOhm (1/4W) needed ECHO divider: brings the 5 V echo down to 2.5 V for the ESP32"'
          - cell "₹8"
          - cell
        - row "1× Solder Splice (heat-shrink) needed joins the Logic GND wires (a header pin takes one jumper) ₹4":
          - cell "1×"
          - cell "Solder Splice (heat-shrink) needed joins the Logic GND wires (a header pin takes one jumper)"
          - cell "₹4"
          - cell
    - text: ≈ ₹2,465 · 135.3 g ~549 min on the battery
    - button "Parts list (.md)":
      - img
      - text: Parts list (.md)
    - button "CSV":
      - img
      - text: CSV
    - text: Pins
    - list:
      - listitem:
        - strong: "ESP32 power:"
        - text: VIN from the 5.2 V buck output, GND
      - listitem:
        - strong: "HC-SR04 Front TRIG / ECHO:"
        - text: GPIO13 / GPIO35 (through a 10k/10k divider)
      - listitem:
        - strong: "I2C bus (shared):"
        - text: SDA GPIO21, SCL GPIO22
    - text: Layout, pins and wires are worked out by rules, not by the AI. The starter sketch goes into the Code tab when the build is placed. Checked in the simulator only.
- contentinfo:
  - text: Units
  - strong: mm
  - text: Snap
  - strong: "1"
  - text: Turn
  - strong: 15°
  - text: X 0.0 · Y 0.0 Parts
  - strong: "8"
  - text: Nothing selected Mass
  - strong: 135 g
  - text: Est.
  - strong: ₹2,465
  - img
  - text: No problems
```

# Test source

```ts
  1  | import { readFile } from 'node:fs/promises';
  2  | import { expect, test } from '@playwright/test';
  3  | 
  4  | test.describe('compact touch workflow', () => {
  5  |   test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  6  | 
  7  |   test('@e2e add, wire, edit, run, stop and export on a compact viewport', async ({ page }, info) => {
  8  |     await page.goto('/#app?preset=actuator_lab');
  9  |     const workspace = page.getByRole('navigation', { name: 'Studio workspace' });
  10 |     await workspace.getByRole('button', { name: 'Parts', exact: true }).tap();
  11 |     const parts = page.getByRole('complementary', { name: 'Parts library' });
  12 |     await parts.getByRole('textbox', { name: 'Search parts' }).fill('10 kOhm Potentiometer');
  13 |     await parts.getByRole('button', { name: /10 kOhm Potentiometer/ }).tap();
  14 |     await workspace.getByRole('button', { name: 'Inspect', exact: true }).tap();
  15 |     await page.getByText('Wire by pin', { exact: true }).tap();
  16 |     await page.getByRole('combobox', { name: 'From part' }).selectOption({ label: 'Splice GND' });
  17 |     await page.getByRole('combobox', { name: 'From pin' }).selectOption('J');
  18 |     await page.getByRole('combobox', { name: 'To part' }).selectOption({ label: 'Pot 10k 1' });
  19 |     await page.getByRole('combobox', { name: 'To pin' }).selectOption('A');
  20 |     await page.getByRole('button', { name: 'Connect pins' }).tap();
  21 |     await expect(page.getByText('Wire added.', { exact: true })).toBeVisible();
  22 | 
  23 |     await workspace.getByRole('button', { name: 'Code', exact: true }).tap();
  24 |     const sketch = 'void setup() { Serial.println("Compact bench ready"); }\nvoid loop() { delay(25); }';
  25 |     await page.getByRole('textbox', { name: 'Sketch editor', exact: true }).fill(sketch);
  26 |     const simulation = page.getByRole('group', { name: 'Simulation controls' });
  27 |     await simulation.getByRole('button', { name: 'Run', exact: true }).tap();
  28 |     await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).tap();
  29 |     await expect(page.getByText('Compact bench ready', { exact: true })).toBeVisible();
  30 |     await simulation.getByRole('button', { name: 'E-STOP' }).tap();
  31 |     await expect(simulation.getByRole('button', { name: 'Run', exact: true })).toBeVisible();
  32 | 
  33 |     await workspace.getByRole('button', { name: 'More', exact: true }).tap();
  34 |     await expect(page.getByRole('combobox', { name: 'Starter Preset' })).toBeInViewport();
  35 |     await page.getByRole('button', { name: 'Build it for real' }).tap();
  36 |     const dialog = page.getByRole('dialog', { name: 'Build package' });
  37 |     const [download] = await Promise.all([
  38 |       page.waitForEvent('download'),
  39 |       dialog.getByRole('button', { name: 'Download netlist' }).tap(),
  40 |     ]);
  41 |     const path = info.outputPath('compact-build-netlist.json');
  42 |     await download.saveAs(path);
  43 |     const exported = JSON.parse(await readFile(path, 'utf8')) as {
  44 |       components: Array<{ id: string; kind: string }>;
  45 |       wires: Array<{ from: { componentId: string; pinId: string }; to: { componentId: string; pinId: string } }>;
  46 |     };
  47 |     const potentiometer = exported.components.find(({ kind }) => kind === 'pot_10k');
  48 |     expect(potentiometer).toBeDefined();
  49 |     expect(exported.wires).toContainEqual(expect.objectContaining({
  50 |       from: { componentId: 'sp_gnd', pinId: 'J' },
  51 |       to: { componentId: potentiometer?.id, pinId: 'A' },
  52 |     }));
  53 |     await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
  54 |   });
  55 | });
  56 | 
  57 | test('@e2e the no-key design assistant verifies and builds an offline request', async ({ page }) => {
  58 |   await page.goto('/#app?preset=blank_bench');
  59 |   const attemptedProviderRequests: string[] = [];
  60 |   page.on('request', (request) => {
  61 |     const url = new URL(request.url());
  62 |     if (url.pathname === '/api/design/chat' || url.hostname === 'openrouter.ai') attemptedProviderRequests.push(url.pathname);
  63 |   });
  64 |   await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Design' }).click();
  65 |   await expect(page.getByRole('checkbox', { name: 'Offline planner' })).toBeDisabled();
  66 |   await page.getByPlaceholder('What should it do?').fill('Build a bench project with an OLED and an HC-SR04.');
  67 |   await page.getByRole('button', { name: 'Send', exact: true }).click();
  68 |   const apply = page.getByRole('button', { name: 'Build on the bench' });
  69 |   await expect(apply).toBeEnabled();
  70 |   await apply.click();
  71 |   const finish = page.getByRole('button', { name: 'Finish now' });
  72 |   if (await finish.isVisible()) await finish.click();
> 73 |   await expect(page.getByText(/Built: \d+ steps/)).toBeVisible();
     |                                                    ^ Error: expect(locator).toBeVisible() failed
  74 |   expect(attemptedProviderRequests).toEqual([]);
  75 | });
  76 | 
  77 | test('@visual DHT11 V1.3 renders a catalog thumbnail or reports unavailable graphics', async ({ page }, info) => {
  78 |   await page.goto('/#app?preset=blank_bench');
  79 |   const library = page.getByRole('complementary', { name: 'Parts library' });
  80 |   await library.getByRole('textbox', { name: 'Search parts' }).fill('Aosong DHT11');
  81 |   const card = library.getByRole('button', { name: /Aosong DHT11 Temperature & Humidity/ });
  82 |   const picture = card.getByRole('img', { name: 'Aosong DHT11 Temperature & Humidity' });
  83 |   const unavailable = card.getByText('3D preview unavailable', { exact: true });
  84 |   await expect(picture.or(unavailable)).toBeVisible();
  85 |   const rendered = await picture.isVisible();
  86 |   if (info.project.name === 'chromium') expect(rendered).toBe(true);
  87 |   if (rendered) await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  88 |   await card.screenshot({ path: info.outputPath('dht11-v1.3-catalog.png') });
  89 |   await card.click();
  90 |   await expect(page.getByRole('link', { name: 'Aosong V1.3_20170331 datasheet' })).toBeVisible();
  91 |   const canvas = page.locator('.viewport-canvas canvas').first();
  92 |   const fallback = page.getByRole('region', { name: '3D graphics fallback' });
  93 |   await expect(canvas.or(fallback).first()).toBeVisible();
  94 |   if (info.project.name === 'chromium') await expect(canvas).toBeVisible();
  95 |   await page.screenshot({ path: info.outputPath('dht11-v1.3-bench.png') });
  96 | });
  97 | 
```