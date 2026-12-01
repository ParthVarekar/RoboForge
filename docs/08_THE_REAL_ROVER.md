# 08 · The real rover (the hackathon hardware)

> Status: the text is from 2026-11-24 and was not changed by the restructure. The wireless firmware has **never run on the real rover**. Do not claim a result without a log in `runs/rover/<time>/`. Section numbers are the handover's own numbers (HANDOFF.md, section 18 has the map).

## 8. The physical rover (the hackathon hardware)

### 8.1 What it is
A 2WD carbon-deck rover for the hackathon. The brain is an **ESP32 DevKit**. The motors go through a **DRV8833** H-bridge.
**Two TT DC gearmotors** with wheels and a ball caster. An **MPU6050 (GY-521)** gyro for heading. An **HC-SR04** sonar
at the front. An **ESP32-CAM (AI-Thinker, GC2145 sensor)** for video, on the rover's Wi-Fi. Power is a **2S Li-ion pack**
through an **LM2596 buck set to about 5.2 V**. The studio's model of it is the preset `roboforge_rover` (the same parts
and the same pins).

### 8.2 Pin map (current; these win over older notes)
From `firmware/roboforge_rover/roboforge_rover.ino` (lines 52 to 64), `firmware/esp32_rover_v2/esp32_rover_v2.ino`
and `docs/HARDWARE.md`:

| Function | GPIO | Notes |
|---|---|---|
| Left motor, DRV8833 IN1 / IN2 | 25 / 26 | `LEFT_IN1`, `LEFT_IN2` |
| Right motor, DRV8833 IN3 / IN4 | 27 / 14 | `RIGHT_IN1`, `RIGHT_IN2` (wireless firmware) |
| MPU6050 SDA / SCL | 32 / 33 | `IMU_SDA`, `IMU_SCL`; power from 3V3, AD0 to GND |
| HC-SR04 TRIG | 13 | `TRIG_PIN`; must be an output-capable pin |
| HC-SR04 ECHO | 35 | `ECHO_PIN`; **input-only pin, and the echo is 5 V: needs a divider** (the owner's guide says two 10 kΩ) |
| Camera | none | the ESP32-CAM talks over Wi-Fi; only 5 V and GND on the rover side |

Pin rules the studio enforces (`circuit.ts`, the runtime): GPIO 34, 35, 36 and 39 are input-only; GPIO 6 to 11 are the
flash chip and not for general use; one pin cannot do two jobs.

### 8.3 Power
- A 2S Li-ion pack (the studio part "2S Li-Ion Pack (7.4V 2200mAh)") into an **LM2596** buck, set to about **5.2 V**.
- The buck feeds the ESP32 (VIN), the ESP32-CAM 5 V and the DRV8833 VM. A 470 to 1000 µF capacitor across VM and GND is
  **advised but not fitted**.
- **No capacitors are fitted, and no battery or rail dividers are fitted** (the handoff notes). Brownouts when the motors
  start were noted earlier: the owner's guide says to charge the pack, check the buck output stays above 5 V, add the
  capacitor and shorten the power wires.
- The older 4 × AA NiMH plan (with a 5 V boost, a GPIO34 battery-sense divider, and an AMS1117 that needs about 4.6 V in)
  is **legacy**. Do not build from it.

### 8.4 Firmware (what exists, where)
| Folder | What | State |
|---|---|---|
| `firmware/roboforge_rover/` | the **wireless** rover sketch (`roboforge_rover.ino`), `nav_engine.h` (plain C++ navigation: path, return home, bag demo), `webpage.h`, `config.example.h` (copy to `config.local.h`, which is git-ignored) | compiles (78% of flash); the navigation engine's 52 host tests pass on the PC; **never run on the real rover** |
| `firmware/roboforge_cam/` | the camera sketch (joins `Rover-AP`) | compiles (32% of flash); not run on the real rover |
| `firmware/esp32_rover_v2/` | the USB build used by `tools/rover_bringup.py`, `tools/rover_gap.py`, `tools/flash.py` (Python project) | pins match section 8.2 |
| `firmware/esp32_rover_serial/` | the owner's **USB serial** sketch (`rover_wasd` plus telemetry; default build) | **older pins**: left 26/27, right 32/33, TRIG 18, ECHO 19 (divider), IR 21 (sensors off by default). `speedLevel = 180`, `MIN_DUTY = 90`, a 1 s watchdog |
| `firmware/esp32_rover/`, `firmware/esp32cam_stream/`, `firmware/arduino_sensor_hub/` | older builds (recovery and legacy) | do not use for the current rover |

Wireless constants in `roboforge_rover.ino`: `FW_VERSION "roboforge-1.0"`, `PWM_FREQ 20000`, `PWM_BITS 8`, LEDC channels
`CH_L1` to `CH_R2` = 0 to 3. The access point name and password come from `config.local.h`. Never copy them anywhere.

### 8.5 What was measured on the real rover, and what was not
Measured in earlier **USB** sessions with the owner (handoff notes, section 4):
- one speed level, **180**, is used; nothing moved below strength about **150** on the floor;
- the **right motor is the weaker one**, and was intermittent;
- **heading-hold** kept straight runs within about **2.5°**;
- **no encoders**, so every distance is time-based;
- the camera is a GC2145 with software JPEG; the sketch had to allocate a smaller buffer.

Not measured (the owner's checks, in order; `docs/ROBOFORGE_GUIDE.md`, section 9):

| Check | Meaning |
|---|---|
| G-W1 | after flashing, `http://192.168.4.1/api/state` opens on the laptop |
| G-W2 | driving from the console with no USB cable |
| G-W3 | the calibration wizard runs; start strength and weak motor give sensible numbers |
| G-W4 | the bag demo passes two bags without touching them (first with a spotter) |
| G-W5 | with the rover a few metres away, the laptop's Wi-Fi is turned off: the rover stops, then comes home |

Also not done: the HC-SR04 reading on the real board (its wiring was being set up); bag and box **photos** from the owner
for target recognition (the simulator uses stand-in colours); heading-hold, soft start, missions and signal thresholds on
the wireless firmware (the zip's own notes say these are starting values to tune); no run log exists yet in
`runs/rover/<time>/`. **Do not claim any real-rover result without a log.**

### 8.6 Risks and decisions for the owner
1. **ECHO divider.** `HARDWARE.md` and the guide say the ECHO line goes through a divider (two 10 kΩ) into GPIO35. The
   handoff notes say no dividers are fitted. A 5 V echo on GPIO35 without the divider can damage the pin. **Fit the divider
   before the sensor is powered from 5 V.** Ask the owner to confirm the wiring.
2. **Two pin maps.** The owner's USB sketch (`esp32_rover_serial`) puts the right motor on 32/33 and the sensors on 18/19.
   The wireless firmware puts the right motor on 27/14 and the sensors on 13/35. The MPU is on 32/33 in both. **Confirm
   which map is on the physical rover** before G-W2. If the old map is wired, the wireless firmware drives the wrong pins.
3. **Brownouts** when the motors start (no capacitor). Fit a 470 to 1000 µF capacitor across VM and GND.
4. **The first DRV8833 was destroyed on 2026-11-01** (its motors hummed without spinning). The handoff implies a replacement
   has been used for the USB tests. The studio's Builder warns that a 0.5 A PW-package DRV8833 cannot take a 1.2 A stall:
   use a bigger driver, or current-limit it.
5. **The OLED.** The studio preset includes a 0.96" OLED. The notes do not say whether the physical rover has one.
6. **Wi-Fi secret.** The hotspot password is only in `config.local.h`. Anyone on that network can drive the rover.

### 8.7 Timeline (dates from the notes)

| Date | Event |
|---|---|
| 2026-10-29 | the parts list confirmed (ESP32, ESP32-CAM, Arduino Uno/Nano, DRV8833, 4 × AA NiMH, TT motors assumed) |
| 2026-11-01 | the first DRV8833 is destroyed; live work on the rover stops for a while |
| 2026-11-04 | Python project: full suite 1027 passed, 1 skipped; the wireless firmware compiles |
| 2026-11-07 | Python project handoff written |
| (undated) | USB sessions: heading-hold, the speed level and the weak right motor measured (section 8.5) |
| 2026-11-22 | studio work begins: real-size parts, the editor, the wiring; pushed to GitHub |
| 2026-11-24 | the arena drives the bench build; this handoff |

