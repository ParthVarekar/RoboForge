# 06 · The sketch editor and the virtual ESP32

> Status 2026-12-01 for the file. The text is from 2026-11-24, and section 11.11 from 2026-11-28. The tests that cover this area passed on 2026-12-01. Section numbers are the handover's own numbers (HANDOFF.md, section 18 has the map).

The sketch is a C++ subset translated to JavaScript. It is not a compiler: what is not in the subset is reported in the editor, not run. The API below is the list the editor, the checker and the runtime all share (`engine/halApi.ts`).

## 3. The sketch editor and the virtual ESP32

### 3.2 The sketch editor and the virtual ESP32
- Right dock **Code** tab: a Monaco editor for an Arduino/ESP32 C++ subset (section 11). Verify, Run, Load example
  sketch (five examples), Widen the editor.
- **Problems:** red squiggles on the exact line and column, a count in the status bar, and a list that jumps to the line.
- **Runtime errors** point at the sketch line. A loop that runs 8 seconds without `delay()` is stopped with a message.
- **Right-dock tabs:** Serial (the serial monitor), Scope (the 4-channel logic scope; the README says 25 Hz, not checked
  here), Map (the 2D occupancy SLAM map), Twin (reality-gap sliders, section 12; its tab id in the code is `arena`). Inspect, Design (section 11.9) and Code are
  tabs too.
- **Keyboard:** Ctrl+S (verify and save), Ctrl+Enter (run), Ctrl+Z / Ctrl+Y (undo and redo outside the editor), Delete or
  Backspace (remove the selected part or wire), Space (stops an arena drive), Esc (cancels a viewport tool or closes a
  dialog). **F8 / Shift+F8 are not in the code, and Esc does not stop the sketch** (the old README said so; fixed on
  2026-12-01).

## 11. The editor, the runtime and the API

### 11.1 The editor (`CodePanel.tsx`, `sketchLanguage.ts`)
Monaco 0.52. Lint runs `LINT_DELAY_MS = 450` ms after typing. The markers come from `transpileArduinoSketch`. Completions and
hover come from `HAL_API`. The themes `roboforge-light` and `roboforge-dark` follow the app theme (`monaco.editor.setTheme`).
Autosave is in `App.tsx` (section 5). "Load example sketch" lists `SKETCH_TEMPLATES`, and loading over a modified sketch asks
first. Ctrl+S and Ctrl+Enter are the verify-and-save and run shortcuts (the keydown handler in `App.tsx`, around line 391; the
editor also handles them while it has focus).

### 11.2 The translator (`sketchTranspiler.ts`, 1119 lines)
`transpileArduinoSketch(source)` returns a `TranspileResult` (the JavaScript body and any `SketchProblem`s), or a
`TranspileError`. Key pieces (names from the file): `HEADER_LINE_COUNT = 2` (the generated header lines that must not shift the
sketch's lines); `TYPE_WORDS` (int, float, double, bool, boolean, char, long, short, byte, word, String, size_t, unsigned,
signed); `TYPE_ALTS` (the patterns for typed declarations); `KEYWORDS`; `JS_ALLOWED_CALLS` (String, Number, parseInt and so on).

Tested guarantees: every sketch line maps to the same line of the generated body; text inside strings is never rewritten; all
built-in examples and presets compile with no problems or warnings; errors name the right line and column (a missing `;`, an
undeclared name with a suggestion, a member the object does not have, unsupported C++, statements outside a function, an
unclosed brace reported at the line that opened it, and a JavaScript parse error mapped back to the sketch line).

Loop guards: every loop form (while, do/while, for, with or without braces, and an empty `for(;;)`) is instrumented, so the
runtime can check the time. A `millis()` busy-wait works.

C++ behaviour: `int` variables truncate and wrap; uninitialised variables start at 0, false or an empty string; the Arduino
`String` helpers; enums; `sizeof(array)/sizeof(array[0])`; `Serial.print(x, HEX)` and the other formats; `ledcWrite(channel)`
goes to the pin attached with `ledcAttachPin`; a static local warns that it restarts on each call; a sketch may define its own
version of a built-in name.

Unsupported C++ (classes, templates, pointers and the like) is reported plainly, not run.

### 11.3 The runtime (`runtime.ts`, 516 lines)
`VirtualEsp32Runtime` runs `setup()` once, then `loop()` repeatedly, with a 16 ms sleep between turns (about 60 turns a second).
`watchdogMs` defaults to **8000** ms. A loop that runs that long in real time without `delay()` or `yield()` throws
`WatchdogError(line, seconds)`, which reports "the loop on line N ran for 8 s without delay() or yield(), so the simulator
stopped the sketch". Errors map to sketch lines through `SKETCH_SOURCE_URL` ('sketch.ino.js' in the stack frames) and the
pattern `SKETCH_FRAME`. `INPUT_ONLY_PINS = {34, 35, 36, 39}`: `pinMode(35, OUTPUT)` is a runtime fault. `getPinPwmMap()` gives
the pin-to-duty map that `resolveMotorDrives` reads. `recordSignalSample()` feeds the Scope. `HardwareEnvironmentHooks` is the
interface through which the runtime reads the 3D world (ultrasonic, IMU) and writes to the OLED and Serial; read its definition
(about lines 20 to 43) before changing it.

### 11.4 The API (`halApi.ts`, 54 entries)
Functions: `pinMode(int pin, int mode)`, `digitalWrite(int pin, int value)`, `digitalRead(int pin)`, `analogWrite(int pin,
int value)` (PWM 0 to 255), `ledcWrite(pinOrChannel, duty)`, `ledcSetup(channel, freq, bits)` (accepted; the simulator always
uses 8-bit duty), `ledcAttachPin(pin, channel)`, `ledcAttach(pin, freq, bits)`, `delay(ms)`, `delayMicroseconds(us)` (rounded up
to whole milliseconds), `yield()`, `millis()`, `micros()`, `ultrasonicReadCm(trigPin, echoPin)` (−1 if not wired to those pins),
`pulseIn(pin, state)` (about 58 µs per cm), `constrain`, `map`, `abs`, `min`, `max`, `sq`, `sqrt`, `pow`, `sin`, `cos`, `tan`,
`atan2`, `hypot`, `fmod`, `floor`, `ceil`, `round`, `isnan`, `random(max)` and `random(min, max)`, `randomSeed(seed)` (accepted),
`radians`, `degrees`, `bitRead`, `bitSet`, `bitClear`, `bitWrite`, `highByte`, `lowByte`.
`tone(pin, frequency[, duration])` and `noTone(pin)` (section 11.11).

Constants: `HIGH` = 1, `LOW` = 0, `OUTPUT`, `INPUT`, `INPUT_PULLUP`, `LED_BUILTIN` = 2, `PI`, `BIN` = 2, `OCT` = 8, `DEC` = 10,
`HEX` = 16, and the SSD1306 colours and commands (`SSD1306_WHITE`, `WHITE`, `SSD1306_SWITCHCAPVCC` and the rest).
Objects: `Serial` (print, println, and reading back lines typed in the Serial tab), `imu` (`readYawDeg`, `readYawRate`),
`Wire` (begin, setClock, beginTransmission, write, endTransmission) and `oled` (the shortcut: eight lines of 21
characters on the first wired OLED). Classes (`HAL_CLASSES`): `Adafruit_SSD1306` and `LiquidCrystal_I2C` (section 11.6), `Servo` and `DHT` (section 11.11).

`HAL_NAMES` drives "was not declared". `HAL_AWAITED` marks the calls that pause (delay, delayMicroseconds, yield).
`HAL_UNAVAILABLE` lists the calls the simulator does not model, each with its reason.

### 11.5 The example sketches (`presets.ts`)
- `BAG_PASS_SKETCH`: the 2WD bag-pass demo with heading hold and the live OLED.
- `QUAD_SPIN_TEST_SKETCH`: bench ESC arming and a motor ramp for the quad.
- `CALIBRATION_SWEEP_SKETCH`: a reality-gap diagnostic sweep.
- `TELEMETRY_SERIAL_SKETCH`: an interactive serial console and a live sensor monitor.
- `ROOM_MAPPING_SKETCH`: an autonomous 360° room mapper (a zero-collision SLAM explorer).
- `ACTUATOR_LAB_SKETCH`: the Actuator Lab (servo, buzzer, relay, DHT22; section 11.11).
- `OLED_DASHBOARD_SKETCH`, `DISPLAY_LAB_SKETCH`, `I2C_SCANNER_SKETCH` (`displaySketches.ts`): section 11.6.

### 11.5b Room mapper example (from the 2026-11-24 notes)

Defined in `src/catalog/presets.ts` (and available via the `Autonomous 360° Room Mapper` preset or the `Load & Run Room Mapper` button in the `Map` tab):
1. **360° In-Place Sector Scan (`perform360Scan`):**
   - Rotates in 18 discrete `20°` increments using PD gyro heading control (`imu.readYawDeg()`, `imu.readYawRate()`).
   - At each stop, takes a dual-sample conservative ultrasonic reading (`readSafeCm()`), which simultaneously populates the 3D Arena orange scan point cloud and the 2D SLAM occupancy grid (`ArenaPhysicsEngine.recordRayIntoMap`).
2. **Smoothed Corridor Selection:**
   - Scores every heading using a 3-sector weighted window (`0.5 * center + 0.25 * left + 0.25 * right`) plus an exploration angular bonus so the rover systematically explores new room quadrants instead of oscillating back and forth.
3. **Sinusoidal Fan-Weaving Cruise:**
   - Aligns to the winning corridor heading and cruises forward for up to `3.4 s` while weaving `±10°` (`10.0 * sin(elapsed * 0.006)`).
   - Sweeping the forward ultrasonic cone left and right during motion detects off-center bags, crates, and walls early and halts cleanly whenever frontal clearance drops below `SAFE_FRONT_CM = 62.0 cm`.

### 11.6 Displays (OLED and LCD), added 2026-11-24
What the user asked for: "make the displays configurable by code ... whatever you have coded ... appears in the displays
... LCD or OLED". The design keeps the real libraries' behaviour so a sketch runs unchanged on the board.
- **Parts.** `oled_ssd1306` (category Displays, I2C 0x3C, 128 x 64, yellow top 16 rows) and the new `lcd1602_i2c` and
  `lcd2004_i2c` (HD44780 blue STN with a PCF8574T backpack at 0x27; pins GND, VCC, SDA, SCL on a right-angle header pointing
  west; geometry in `boardGeometry.ts` `LCD1602_I2C` / `LCD2004_I2C`, board 15 mm up on nylon standoffs).
- **Circuit.** `SensorWiringStatus.i2cDevices` lists every OLED, LCD and MPU6050 with address, power, supply voltage and the
  ESP32 GPIOs its SDA/SCL reach. LCD checks: `lcd-low-supply-*` (warning, under 4.5 V: faint text), `lcd-5v-pullups-*`
  (info: the backpack pulls SDA/SCL to 5 V), `i2c-address-clash-*` (two devices at one address on one bus).
- **Panels** (`displays/panels.ts`). `DisplayBench` holds one panel per display part, created by `sync(i2cDevices)` (App
  effect on `analysis`). A panel lives as long as the part: it keeps its picture when the sketch stops or restarts, as a real
  display keeps its picture through an ESP32 reset. Power-up states: the OLED is off (black) until `begin()`; the LCD has its
  backlight on and blocks on the first line until `init()`, which then turns the backlight off until `backlight()` (the
  PCF8574 starts with its outputs high, the library writes "no backlight").
- **Libraries** (`displays/libraries.ts`), built per run by `createDisplayLibraries(host)` and spread into the HAL.
  `Wire.begin(sda, scl)` sets the bus pins (default 21/22; a second begin() keeps them). A display's `begin()` / `init()`
  finds its panel with `DisplayBench.deviceAt(address, sda, scl)`; if nothing answers, the screen stays dark and
  `explainMissing` prints the reason once (no such part, no power, SDA/SCL not wired, swapped, wrong pins, wrong address).
  `Adafruit_SSD1306.begin()` returns true like the library (it only fails on memory). Hints: drawing before begin(); text with
  no `setTextColor` (the default 0xFFFF draws nothing on an SSD1306, as on the board); drawing that is never `display()`ed
  (checked between loop() runs); a 128 x 32 set-up on this 128 x 64 module; `lcd.println` (it writes CR and LF, which show as
  custom characters 5 and 2); an LCD on 3.3 V. `createChar` leaves the address in CGRAM, as the library does.
- **Fidelity details.** GFX shapes use the library's algorithms; the built-in 6 x 8 font has the `cp437(false)` quirk
  (codes 176+ shifted, so `(char)247` is the degree sign); `setFont(&Font)` is drawn with the built-in font scaled by the
  font's point size, baseline at the cursor. The LCD models DDRAM addressing (row offsets 0x00, 0x40, 0x14, 0x54, so a 20x4
  continues row 0 on row 2), display shift, autoscroll, entry direction, cursor, blink (410 ms) and the A00 ROM (0x5C is the
  yen sign, 0x7E/0x7F arrows, 0xDF degree). Sketch strings are bytes: the translator stores non-ASCII characters in string
  literals as their UTF-8 bytes (`transformStringBytes`), Serial decodes them back (`decodeSketchText`), and a display draws
  the bytes, as on the board; the editor warns when such text goes to a display.
- **Translator.** `findLibraryObjects` (declared objects and their class), `transformLibraryObjects` (declaration to
  `const name = Class(args)`, `&Wire` to `Wire`, `&FreeSans9pt7b` to the font name), member checks for declared objects
  and `Wire`, an address-of check (`&x` other than Wire / fonts is an error; `getTextBounds` gets its own message), `PROGMEM`
  dropped, Arduino `B0101` constants, `#define` names kept out of the HAL header (so `#define WHITE ...` works), include
  warnings (`KNOWN_INCLUDES`, `INCLUDE_ADVICE`).
- **Screens** (`viewport/displayPainter.ts`). Each display part's builder returns a `DisplaySurface` (canvas, texture,
  material, LCD layout). `paintDisplays` runs every frame from `Viewport3D` and repaints a screen only when its panel's
  `version` (or the blink / scroll step) changed. The arena copy shares the textures (`VehicleSnapshot.displays`), so it
  updates too. Screen and glass materials use a low `specularIntensity`: with a scene-wide environment map, three.js uses
  the scene's `environmentIntensity` instead of a material's `envMapIntensity`, and glossy glass seen from straight above
  mirrored the studio's ceiling light and turned the OLED white (this was why "the displays show nothing").
- **Checks.** `engine/__tests__/displays.test.ts` (17 tests); `scripts/checks/displays.cjs` captures the Display Lab before
  and after Run, both screens close up, and the rover OLED.
- **Not modelled.** U8g2 and other libraries, SPI displays, the parallel `LiquidCrystal`, GFX font files, address jumpers,
  `Wire.read/requestFrom`, `getTextBounds` (pointers).

### 11.11 Servo, buzzer, relay and DHT22 in the simulator (added 2026-11-28)
- Circuit (`engine/circuit.ts`, `resolveSensorsAndCheck`): `sensors.servos / buzzers / relays / dhts` with the GPIO and whether
  each is powered enough to work; `ledPins[].relay` for an LED fed from a powered relay COM through NO/NC (directly or
  through a resistor). Diagnostics: `servo-low-supply-*`, `relay-low-supply-*` (warnings), `dht-no-pullup-*` (info),
  `<kind>-input-only-*` (error).
- Sketch (`engine/actuatorLibs.ts`, wired in `runtime.ts`): `Servo` (544-2400 us, values of 500+ in `write` are
  microseconds), `DHT` (NaN plus a one-time hint when no sensor answers or the type differs; 2 s caching), `tone` /
  `noTone`, `DHT11/12/21/22`, `AM2301`. `halApi.ts` lists them (checker, completion, hover); `#include <ESP32Servo.h>`,
  `<Servo.h>`, `<DHT.h>`, `<DHT_U.h>`, `<Adafruit_Sensor.h>` are known; `ESP32PWM::allocateTimer(n);` is blanked.
  Runtime getters: `getServoPulses()`, `getActiveTones()`; the bench's air comes from the `readDht` hook.
- Bench (`engine/actuators.ts` `resolveActuators` -> `ActuatorFrame`, each frame in `App.handleSyncLiveFrame`):
  `WorkbenchScene.animateActuators` turns `servoHorn` (built as its own group in `actuatorsExtra.ts`, `userData.degPerSec`),
  shakes `soundBody` and shows rings, lights the relay `statusLed`; relay-fed LEDs use `relayLedLit`.
  `viewport/actuatorSound.ts` plays the buzzer tone and relay clicks (Web Audio; the Sound button on the bench).
  The DHT22 AIR card sets `benchAir` (temperature, humidity).
- Preset and sketch: `actuator_lab` / `ACTUATOR_LAB_SKETCH` in `catalog/presets.ts`. Tests:
  `engine/__tests__/actuators.test.ts`; browser check: `scripts/checks/actuator_lab.cjs`.

