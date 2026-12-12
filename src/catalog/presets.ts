import { DEFAULT_ARENA_CONFIG, type StudioProject } from '../schema/projectSchema';
import { getArenaTemplate } from './arenaPresets';
import { DISPLAY_LAB_SKETCH, I2C_SCANNER_SKETCH, OLED_DASHBOARD_SKETCH } from './displaySketches';

export { DISPLAY_LAB_SKETCH, I2C_SCANNER_SKETCH, OLED_DASHBOARD_SKETCH };

export interface SketchTemplate {
  id: string;
  label: string;
  code: string;
}

export const BAG_PASS_SKETCH = `// RoboForge 2WD Rover — Autonomous Bag-Pass, Heading-Hold & Live OLED
// Matches real RoboForge hardware pinout:
//   Left motor: GPIO 25/26 | Right motor: GPIO 27/14
//   MPU6050 + OLED I2C: SDA 32, SCL 33 | HC-SR04: TRIG 13, ECHO 35 (10k/10k divider)

const int L_FWD = 25;
const int L_REV = 26;
const int R_FWD = 27;
const int R_REV = 14;
const int TRIG = 13;
const int ECHO = 35;
const int STATUS_LED = 4;

const int CRUISE_PWM = 185;
const int TURN_PWM = 175;
const float SAFE_CM = 40.0;
const float HOLD_KP = 3.2;
const float HOLD_KD = 0.25;

float targetYaw = 0.0;
int bagsAvoided = 0;

void setMotors(int leftPwm, int rightPwm) {
  leftPwm = constrain(leftPwm, -255, 255);
  rightPwm = constrain(rightPwm, -255, 255);
  analogWrite(L_FWD, leftPwm > 0 ? leftPwm : 0);
  analogWrite(L_REV, leftPwm < 0 ? -leftPwm : 0);
  analogWrite(R_FWD, rightPwm > 0 ? rightPwm : 0);
  analogWrite(R_REV, rightPwm < 0 ? -rightPwm : 0);
}

void stopMotors() {
  setMotors(0, 0);
}

void updateDisplay(float dist, float yaw, String state) {
  oled.clear();
  oled.println("ROBOFORGE 2WD");
  oled.print("STATE: "); oled.println(state);
  oled.print("DIST:  "); oled.print(dist); oled.println(" cm");
  oled.print("YAW:   "); oled.print(yaw); oled.println(" deg");
  oled.print("BAGS:  "); oled.println(bagsAvoided);
}

void turnToYaw(float goalDeg) {
  for (int i = 0; i < 160; i++) {
    float err = goalDeg - imu.readYawDeg();
    if (abs(err) < 4.0) break;
    if (err > 0) {
      setMotors(-TURN_PWM, TURN_PWM);
    } else {
      setMotors(TURN_PWM, -TURN_PWM);
    }
    delay(25);
  }
  stopMotors();
  delay(120);
}

void driveStraightMs(int durationMs, float holdDeg) {
  unsigned long startMs = millis();
  while (millis() - startMs < durationMs) {
    float err = imu.readYawDeg() - holdDeg;
    float rate = imu.readYawRate();
    float steer = constrain(HOLD_KP * err + HOLD_KD * rate, -60, 60);
    setMotors(CRUISE_PWM + steer, CRUISE_PWM - steer);
    delay(25);
  }
  stopMotors();
}

void setup() {
  Serial.begin(115200);
  pinMode(L_FWD, OUTPUT);
  pinMode(L_REV, OUTPUT);
  pinMode(R_FWD, OUTPUT);
  pinMode(R_REV, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(STATUS_LED, OUTPUT);

  imu.begin();
  digitalWrite(STATUS_LED, HIGH);
  updateDisplay(0, 0, "ARMED");
  Serial.println("RoboForge Studio Rover: Bag-Pass + Heading-Hold started.");
}

void loop() {
  float dist = ultrasonicReadCm(TRIG, ECHO);
  float yaw = imu.readYawDeg();

  if (dist > 0 && dist < SAFE_CM) {
    bagsAvoided = bagsAvoided + 1;
    updateDisplay(dist, yaw, "DETOUR");
    Serial.print("Obstacle at ");
    Serial.print(dist);
    Serial.println(" cm — running right-side bag detour...");
    digitalWrite(STATUS_LED, LOW);
    stopMotors();
    delay(150);

    // 1. Turn 90 deg right (-90), sidestep clear (matches ROVER_API bagStepMs ~1600ms)
    turnToYaw(targetYaw - 90.0);
    driveStraightMs(1650, targetYaw - 90.0);

    // 2. Turn back straight (0), drive past the bag (matches ROVER_API bagPassMs ~4200ms)
    turnToYaw(targetYaw);
    driveStraightMs(4200, targetYaw);

    // 3. Turn 90 deg left (+90), return to centerline
    turnToYaw(targetYaw + 90.0);
    driveStraightMs(1650, targetYaw + 90.0);

    // 4. Restore original heading
    turnToYaw(targetYaw);
    digitalWrite(STATUS_LED, HIGH);
    Serial.print("Detour complete. Bags cleared: ");
    Serial.println(bagsAvoided);
  } else {
    updateDisplay(dist, yaw, "CRUISE");
    float err = yaw - targetYaw;
    float rate = imu.readYawRate();
    float steer = constrain(HOLD_KP * err + HOLD_KD * rate, -60, 60);
    setMotors(CRUISE_PWM + steer, CRUISE_PWM - steer);
    delay(35);
  }
}
`;

export const QUAD_SPIN_TEST_SKETCH = `// 5-Inch Freestyle Quadcopter — Bench ESC Arming & Motor Ramp Test
// ESC Channels: M1 (FL)=25, M2 (FR)=26, M3 (RL)=27, M4 (RR)=14

const int M1 = 25, M2 = 26, M3 = 27, M4 = 14;

void setAllMotors(int throttle) {
  analogWrite(M1, throttle);
  analogWrite(M2, throttle);
  analogWrite(M3, throttle);
  analogWrite(M4, throttle);
}

void setup() {
  Serial.begin(115200);
  pinMode(M1, OUTPUT); pinMode(M2, OUTPUT);
  pinMode(M3, OUTPUT); pinMode(M4, OUTPUT);
  imu.begin();
  Serial.println("6S 45A 4-in-1 ESC armed. Spooling up idle (18%)...");
  setAllMotors(55);
  delay(800);
}

void loop() {
  // Smooth bench hover throttle pulse (18% -> 58% -> 18%)
  for (int t = 55; t <= 155; t += 10) {
    setAllMotors(t);
    Serial.print("Throttle PWM: ");
    Serial.println(t);
    delay(180);
  }
  for (int t = 155; t >= 55; t -= 10) {
    setAllMotors(t);
    delay(180);
  }
}
`;

export const CALIBRATION_SWEEP_SKETCH = `// RoboForge Reality-Gap Diagnostic Sweep
// Drives straight without heading-hold so you can measure pull/drift
// in the Arena Twin Panel (e.g. set Right Motor Scale to 0.85 to test drift).

const int L_FWD = 25, L_REV = 26, R_FWD = 27, R_REV = 14;
const int STATUS_LED = 4;

void setMotors(int l, int r) {
  analogWrite(L_FWD, l > 0 ? l : 0);
  analogWrite(L_REV, l < 0 ? -l : 0);
  analogWrite(R_FWD, r > 0 ? r : 0);
  analogWrite(R_REV, r < 0 ? -r : 0);
}

void setup() {
  Serial.begin(115200);
  pinMode(L_FWD, OUTPUT); pinMode(L_REV, OUTPUT);
  pinMode(R_FWD, OUTPUT); pinMode(R_REV, OUTPUT);
  pinMode(STATUS_LED, OUTPUT);
  imu.begin();
  Serial.println("Starting open-loop gap test (180 PWM, 2.0 s)...");

  digitalWrite(STATUS_LED, HIGH);
  setMotors(180, 180);
  delay(2000);
  setMotors(0, 0);
  delay(350);

  float drift = imu.readYawDeg();
  Serial.print("Measured straight-run yaw drift: ");
  Serial.print(drift);
  Serial.println(" deg (+left / -right)");

  if (abs(drift) < 3.0) {
    Serial.println("Motors well balanced (< 3 deg drift).");
  } else if (drift < 0) {
    Serial.println("Diagnosis: RIGHT motor weaker (pulled right). Increase trim or check Arena Twin sliders.");
  } else {
    Serial.println("Diagnosis: LEFT motor weaker (pulled left).");
  }
  digitalWrite(STATUS_LED, LOW);
}

void loop() {
  delay(1000);
}
`;

export const TELEMETRY_SERIAL_SKETCH = `// Interactive Serial Console & Live Sensor Monitor
// Send commands in the Serial tab: "f" (forward), "b" (back), "l" (left), "r" (right), "s" (stop)

const int L_FWD = 25, L_REV = 26, R_FWD = 27, R_REV = 14;
const int TRIG = 13, ECHO = 35, STATUS_LED = 4;

void drive(int l, int r) {
  analogWrite(L_FWD, l > 0 ? l : 0);
  analogWrite(L_REV, l < 0 ? -l : 0);
  analogWrite(R_FWD, r > 0 ? r : 0);
  analogWrite(R_REV, r < 0 ? -r : 0);
}

void setup() {
  Serial.begin(115200);
  pinMode(L_FWD, OUTPUT); pinMode(L_REV, OUTPUT);
  pinMode(R_FWD, OUTPUT); pinMode(R_REV, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(STATUS_LED, OUTPUT);
  imu.begin();
  Serial.println("Serial drive ready. Type f, b, l, r, or s below.");
}

void loop() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    if (cmd == "f") { drive(190, 190); digitalWrite(STATUS_LED, HIGH); Serial.println("Forward"); }
    else if (cmd == "b") { drive(-190, -190); Serial.println("Reverse"); }
    else if (cmd == "l") { drive(-175, 175); Serial.println("Turn Left"); }
    else if (cmd == "r") { drive(175, -175); Serial.println("Turn Right"); }
    else { drive(0, 0); digitalWrite(STATUS_LED, LOW); Serial.println("Stopped"); }
  }

  float d = ultrasonicReadCm(TRIG, ECHO);
  float yaw = imu.readYawDeg();
  Serial.print("DIST=");
  Serial.print(d);
  Serial.print("cm  YAW=");
  Serial.print(yaw);
  Serial.println("deg");
  delay(500);
}
`;

export const ROOM_MAPPING_SKETCH = `// RoboForge Autonomous 360-Deg Room Mapper (Zero-Collision SLAM Explorer)
// Uses ONLY MPU6050 gyro + HC-SR04 ultrasonic sensor to explore & map the entire
// 3D Arena room while keeping generous clearance around walls and demo bags.
//   Left motor: GPIO 25/26 | Right motor: GPIO 27/14
//   MPU6050 + OLED I2C: SDA 32, SCL 33 | HC-SR04: TRIG 13, ECHO 35

const int L_FWD = 25;
const int L_REV = 26;
const int R_FWD = 27;
const int R_REV = 14;
const int TRIG = 13;
const int ECHO = 35;
const int STATUS_LED = 4;

const int CRUISE_PWM = 205;
const int TURN_PWM = 185;
const float SAFE_FRONT_CM = 62.0;
const float SAFE_SHOULDER_CM = 54.0;
const float HOLD_KP = 3.2;
const float HOLD_KD = 0.25;

float scans[20];
float lastHeading = 0.0;
int sweepCount = 0;

float wrap180(float a) {
  while (a > 180.0) { a -= 360.0; }
  while (a <= -180.0) { a += 360.0; }
  return a;
}

void setMotors(int leftPwm, int rightPwm) {
  leftPwm = constrain(leftPwm, -255, 255);
  rightPwm = constrain(rightPwm, -255, 255);
  analogWrite(L_FWD, leftPwm > 0 ? leftPwm : 0);
  analogWrite(L_REV, leftPwm < 0 ? -leftPwm : 0);
  analogWrite(R_FWD, rightPwm > 0 ? rightPwm : 0);
  analogWrite(R_REV, rightPwm < 0 ? -rightPwm : 0);
}

void stopMotors() {
  setMotors(0, 0);
}

void turnToYaw(float goalDeg) {
  goalDeg = wrap180(goalDeg);
  for (int i = 0; i < 160; i++) {
    float err = wrap180(goalDeg - imu.readYawDeg());
    if (abs(err) < 5.0) break;
    int p = abs(err) > 22.0 ? TURN_PWM : 162;
    if (err > 0) {
      setMotors(-p, p);
    } else {
      setMotors(p, -p);
    }
    delay(24);
  }
  stopMotors();
  delay(60);
}

float readSafeCm() {
  float d = ultrasonicReadCm(TRIG, ECHO);
  if (d < 0) return 380.0;
  return d;
}

void sweep360() {
  stopMotors();
  digitalWrite(STATUS_LED, LOW);
  for (int i = 0; i < 20; i++) {
    scans[i] = 380.0;
  }
  float prevYaw = imu.readYawDeg();
  float swept = 0.0;
  unsigned long startMs = millis();

  // Smooth continuous 360-deg radar spin (~1.5 s)
  setMotors(-TURN_PWM, TURN_PWM);
  while (swept < 355.0 && millis() - startMs < 2600) {
    float nowYaw = imu.readYawDeg();
    float step = abs(wrap180(nowYaw - prevYaw));
    swept += step;
    prevYaw = nowYaw;

    float rel = wrap180(nowYaw);
    if (rel < 0) rel += 360.0;
    int bin = constrain((int)(rel / 18.0), 0, 19);
    float d = readSafeCm();
    if (d < scans[bin]) scans[bin] = d;
    delay(24);
  }
  stopMotors();
  delay(60);
  digitalWrite(STATUS_LED, HIGH);
}

float pickExplorationHeading() {
  float reverseDir = wrap180(lastHeading + 180.0);
  // Keep turning clockwise (~ -72 deg) around room perimeter when open lanes exist
  float perimeterHint = wrap180(lastHeading - 68.0);
  float bestScore = -9999.0;
  float bestAngle = wrap180(lastHeading - 90.0);
  float fallbackMax = -1.0;
  float fallbackAngle = bestAngle;

  for (int i = 0; i < 20; i++) {
    float cand = wrap180(i * 18.0 + 9.0);
    if (scans[i] > fallbackMax) {
      fallbackMax = scans[i];
      fallbackAngle = cand;
    }

    int prev = (i + 19) % 20;
    int next = (i + 1) % 20;
    int prev2 = (i + 18) % 20;
    int next2 = (i + 2) % 20;
    float shoulder = min(scans[prev], scans[next]);
    float wideShoulder = min(scans[prev2], scans[next2]);
    float corridor = min(scans[i], min(shoulder, wideShoulder * 1.15));
    if (shoulder < SAFE_SHOULDER_CM || scans[i] < 95.0) continue;

    float revDiff = abs(wrap180(cand - reverseDir));
    float hintDiff = abs(wrap180(cand - perimeterHint));
    float sameDiff = abs(wrap180(cand - lastHeading));

    // Strongly favor long unexplored open corridors while avoiding going straight back
    float score = min(corridor, 260.0) * 1.35 - hintDiff * 0.25;
    if (sameDiff < 25.0) score -= 40.0;
    if (revDiff < 60.0) score -= 180.0;

    if (score > bestScore) {
      bestScore = score;
      bestAngle = cand;
    }
  }
  return bestScore > -9000.0 ? bestAngle : fallbackAngle;
}

void updateOled(String phase, float distCm) {
  oled.clear();
  oled.println("SLAM MAPPER");
  oled.print("PHASE: "); oled.println(phase);
  oled.print("SCAN#: "); oled.println(sweepCount);
  oled.print("DIST:  "); oled.print(distCm); oled.println("cm");
}

void setup() {
  Serial.begin(115200);
  pinMode(L_FWD, OUTPUT); pinMode(L_REV, OUTPUT);
  pinMode(R_FWD, OUTPUT); pinMode(R_REV, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(STATUS_LED, OUTPUT);

  imu.begin();
  digitalWrite(STATUS_LED, HIGH);
  Serial.println("Autonomous Room Mapper ready: sweeping 360 deg...");
}

void loop() {
  sweepCount = sweepCount + 1;
  updateOled("360 SCAN", readSafeCm());
  sweep360();

  float nextHeading = pickExplorationHeading();
  turnToYaw(nextHeading);
  lastHeading = nextHeading;

  float frontCm = readSafeCm();
  Serial.print("Sweep #"); Serial.print(sweepCount);
  Serial.print(" -> heading "); Serial.print(nextHeading);
  Serial.print(" deg (clear "); Serial.print(frontCm); Serial.println(" cm)");

  if (frontCm < SAFE_FRONT_CM) {
    return;
  }

  // Cruise smoothly down the open corridor up to ~3.4 s with +/-10 deg fan sweep, halting safely at 62 cm
  updateOled("EXPLORE", frontCm);
  unsigned long startMs = millis();
  while (millis() - startMs < 3400) {
    float d = readSafeCm();
    if (d < SAFE_FRONT_CM) {
      Serial.print("Clearance stop at "); Serial.print(d); Serial.println(" cm.");
      break;
    }
    float elapsed = millis() - startMs;
    float fanOffset = 10.0 * sin(elapsed * 0.006);
    float desired = wrap180(nextHeading + fanOffset);
    float err = wrap180(imu.readYawDeg() - desired);
    float rate = imu.readYawRate();
    float steer = constrain(HOLD_KP * err + HOLD_KD * rate, -55, 55);
    setMotors(CRUISE_PWM + steer, CRUISE_PWM - steer);
    delay(28);
  }
  stopMotors();
  delay(60);
}
`;

export const ACTUATOR_LAB_SKETCH = `// Actuator Lab: SG90 servo, active buzzer, relay with an LED, DHT22.
// Move the BENCH AIR sliders: the servo shows the temperature
// like a gauge (0-40 C over 0-180 degrees), the buzzer beeps above 30 C, and
// the relay turns the LED on while the humidity is above 60 %.
#include <ESP32Servo.h>
#include <DHT.h>

const int SERVO_PIN = 18;
const int BUZZER_PIN = 19;
const int RELAY_PIN = 23;
const int DHT_PIN = 4;

Servo gauge;
DHT dht(DHT_PIN, DHT22);

void setup() {
  Serial.begin(115200);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  gauge.attach(SERVO_PIN);
  dht.begin();
  // one sweep so you can see the servo work
  for (int a = 0; a <= 180; a += 10) {
    gauge.write(a);
    delay(40);
  }
  for (int a = 180; a >= 90; a -= 10) {
    gauge.write(a);
    delay(40);
  }
  Serial.println("Actuator Lab ready");
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    Serial.println("DHT22 read failed: check its wiring");
    delay(2000);
    return;
  }

  int angle = constrain(map(t, 0, 40, 0, 180), 0, 180);
  gauge.write(angle);

  digitalWrite(RELAY_PIN, h > 60 ? HIGH : LOW);

  if (t > 30) {
    // an active buzzer sounds by itself while its signal is HIGH
    digitalWrite(BUZZER_PIN, HIGH);
    delay(120);
    digitalWrite(BUZZER_PIN, LOW);
  }

  Serial.print("T=");
  Serial.print(t, 1);
  Serial.print(" C  H=");
  Serial.print(h, 0);
  Serial.print(" %  servo=");
  Serial.print(angle);
  Serial.println(h > 60 ? "  relay ON" : "  relay off");
  delay(500);
}
`;

export const SKETCH_TEMPLATES: SketchTemplate[] = [
  { id: 'bag_pass', label: 'Bag-Pass + Heading-Hold + OLED', code: BAG_PASS_SKETCH },
  { id: 'room_mapper', label: 'Autonomous 360° Room Mapper', code: ROOM_MAPPING_SKETCH },
  { id: 'quad_spin', label: '5" Quad ESC Motor Ramp Test', code: QUAD_SPIN_TEST_SKETCH },
  { id: 'gap_sweep', label: 'Reality-Gap Drift Sweep', code: CALIBRATION_SWEEP_SKETCH },
  { id: 'serial_cmd', label: 'Serial Console & Sensors', code: TELEMETRY_SERIAL_SKETCH },
  { id: 'oled_dashboard', label: 'Rover OLED Dashboard (Adafruit_SSD1306)', code: OLED_DASHBOARD_SKETCH },
  { id: 'display_lab', label: 'Display Lab: OLED + 16x2 LCD', code: DISPLAY_LAB_SKETCH },
  { id: 'actuator_lab', label: 'Actuator Lab: servo, buzzer, relay, DHT22', code: ACTUATOR_LAB_SKETCH },
  { id: 'i2c_scanner', label: 'I2C Scanner', code: I2C_SCANNER_SKETCH },
];

export const DEFAULT_ARENA_OBSTACLES: StudioProject['obstacles'] = [
  {
    id: 'bag_1',
    kind: 'bag',
    label: 'Demo Bag 1',
    position: [0.0, 0, 0.7],
    size: [0.3, 0.24, 0.24],
    color: '#d97706',
  },
  {
    id: 'bag_2',
    kind: 'bag',
    label: 'Demo Bag 2',
    position: [0.0, 0, -1.05],
    size: [0.3, 0.24, 0.24],
    color: '#b45309',
  },
];

export const DEFAULT_FAULTS: StudioProject['faults'] = {
  leftMotorScale: 1.0,
  rightMotorScale: 0.94,
  minStartPwm: 145,
  gyroDriftDegPerSec: 0.15,
  floorFriction: 0.65,
  usNoiseCm: 0.4,
};

function makeRoboForgeRoverPreset(): StudioProject {
  return {
    version: 1,
    name: 'RoboForge 2WD Rover (Wired)',
    description:
      'Complete ESP32 rover matching hardware pinout (L:25/26, R:27/14, MPU:32/33, HC-SR04:13/35 with 10k/10k divider, 2S->LM2596->5.2V, 1000uF cap, OLED, ESP32-CAM).',
    circuitProtection: true,
    code: BAG_PASS_SKETCH,
    arena: { ...DEFAULT_ARENA_CONFIG },
    obstacles: DEFAULT_ARENA_OBSTACLES,
    faults: DEFAULT_FAULTS,
    components: [
      { id: 'chassis_1', kind: 'chassis_2wd', label: '2WD Carbon Chassis', position: [0, 0, 0], rotationY: 0 },
      { id: 'esp32_1', kind: 'esp32_devkit', label: 'ESP32 Main', position: [-3.5, 0.45, 0.5], rotationY: 0 },
      { id: 'drv_1', kind: 'drv8833', label: 'DRV8833 Driver', position: [3.2, 0.45, 0.2], rotationY: 0 },
      { id: 'mpu_1', kind: 'mpu6050', label: 'MPU6050 IMU', position: [-3.5, 0.45, -5.2], rotationY: 0 },
      { id: 'oled_1', kind: 'oled_ssd1306', label: '0.96" OLED', position: [-0.2, 0.45, -5.5], rotationY: 0 },
      { id: 'us_1', kind: 'hcsr04', label: 'HC-SR04 Front', position: [0.5, 0.45, -8.8], rotationY: 0 },
      { id: 'res_top', kind: 'resistor_10k', label: 'R1 10k (ECHO)', position: [-3.2, 0.45, -8.2], rotationY: 0 },
      { id: 'res_bot', kind: 'resistor_10k', label: 'R2 10k (GND)', position: [-5.8, 0.45, -7.2], rotationY: Math.PI / 2 },
      { id: 'bat_1', kind: 'battery_2s', label: '2S Li-Ion 7.4V', position: [0.0, 0.45, 6.2], rotationY: Math.PI / 2 },
      { id: 'buck_1', kind: 'lm2596_buck', label: 'LM2596 5.2V', position: [3.6, 0.45, -4.6], rotationY: 0 },
      { id: 'cap_1', kind: 'cap_1000uf', label: '1000uF Bulk Cap', position: [5.6, 0.45, -1.8], rotationY: 0 },
      // gearboxes bolted against the chassis' side brackets (deck half-width 7.2 cm + half gearbox 0.94 cm)
      { id: 'motor_l', kind: 'dc_motor', label: 'Left Motor', position: [-8.14, 0.0, 1.2], rotationY: 0, side: 'left' },
      { id: 'motor_r', kind: 'dc_motor', label: 'Right Motor', position: [8.14, 0.0, 1.2], rotationY: 0, side: 'right' },
      { id: 'cam_1', kind: 'esp32_cam', label: 'ESP32-CAM', position: [4.2, 0.45, -8.0], rotationY: 0 },
      { id: 'res_led', kind: 'resistor_10k', label: 'R3 LED Res', position: [0.2, 0.45, -1.2], rotationY: 0 },
      { id: 'led_1', kind: 'led_5mm', label: 'Status LED', position: [0.2, 0.45, -2.8], rotationY: 0, color: '#22c55e' },
      // soldered splices where one ESP32 pin feeds two modules (a header pin takes only one jumper)
      { id: 'sp_3v3', kind: 'wire_splice', label: 'Splice 3V3', position: [-6.0, 0.45, -3.3], rotationY: Math.PI / 2 },
      { id: 'sp_gnd', kind: 'wire_splice', label: 'Splice GND', position: [-5.2, 0.45, -3.3], rotationY: Math.PI / 2 },
      { id: 'sp_sda', kind: 'wire_splice', label: 'Splice SDA', position: [-1.8, 0.45, -3.3], rotationY: Math.PI / 2 },
      { id: 'sp_scl', kind: 'wire_splice', label: 'Splice SCL', position: [-1.0, 0.45, -3.3], rotationY: Math.PI / 2 },
    ],
    wires: [
      { id: 'w1', from: { componentId: 'bat_1', pinId: 'BAT_POS' }, to: { componentId: 'buck_1', pinId: 'IN_POS' }, color: '#ef4444', style: 'routed' },
      { id: 'w2', from: { componentId: 'bat_1', pinId: 'GND' }, to: { componentId: 'buck_1', pinId: 'IN_NEG' }, color: '#1e293b', style: 'routed' },
      { id: 'w3', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'esp32_1', pinId: 'VIN' }, color: '#ef4444', style: 'routed' },
      { id: 'w4', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'cap_1', pinId: 'POS' }, color: '#ef4444', style: 'routed' },
      { id: 'w5', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'us_1', pinId: 'VCC' }, color: '#ef4444', style: 'routed' },
      { id: 'w6', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'cam_1', pinId: '5V' }, color: '#ef4444', style: 'routed' },

      { id: 'w7', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'esp32_1', pinId: 'GND_R' }, color: '#1e293b', style: 'routed' },
      { id: 'w8', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'cap_1', pinId: 'NEG' }, color: '#1e293b', style: 'routed' },
      { id: 'w9', from: { componentId: 'esp32_1', pinId: 'GND_L' }, to: { componentId: 'sp_gnd', pinId: 'J' }, color: '#1e293b', style: 'routed' },
      { id: 'w10', from: { componentId: 'sp_gnd', pinId: 'J' }, to: { componentId: 'mpu_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },
      { id: 'w11', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'us_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },
      { id: 'w12', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'cam_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },

      { id: 'w13', from: { componentId: 'cap_1', pinId: 'POS' }, to: { componentId: 'drv_1', pinId: 'VM' }, color: '#dc2626', style: 'routed' },
      { id: 'w14', from: { componentId: 'cap_1', pinId: 'NEG' }, to: { componentId: 'drv_1', pinId: 'GND' }, color: '#0f172a', style: 'routed' },

      { id: 'w15', from: { componentId: 'esp32_1', pinId: 'GPIO25' }, to: { componentId: 'drv_1', pinId: 'IN1' }, color: '#f97316', style: 'routed' },
      { id: 'w16', from: { componentId: 'esp32_1', pinId: 'GPIO26' }, to: { componentId: 'drv_1', pinId: 'IN2' }, color: '#eab308', style: 'routed' },
      { id: 'w17', from: { componentId: 'esp32_1', pinId: 'GPIO27' }, to: { componentId: 'drv_1', pinId: 'IN3' }, color: '#22c55e', style: 'routed' },
      { id: 'w18', from: { componentId: 'esp32_1', pinId: 'GPIO14' }, to: { componentId: 'drv_1', pinId: 'IN4' }, color: '#06b6d4', style: 'routed' },

      { id: 'w19', from: { componentId: 'drv_1', pinId: 'OUT1' }, to: { componentId: 'motor_l', pinId: 'M_POS' }, color: '#fb923c', style: 'routed' },
      { id: 'w20', from: { componentId: 'drv_1', pinId: 'OUT2' }, to: { componentId: 'motor_l', pinId: 'M_NEG' }, color: '#facc15', style: 'routed' },
      { id: 'w21', from: { componentId: 'drv_1', pinId: 'OUT3' }, to: { componentId: 'motor_r', pinId: 'M_POS' }, color: '#4ade80', style: 'routed' },
      { id: 'w22', from: { componentId: 'drv_1', pinId: 'OUT4' }, to: { componentId: 'motor_r', pinId: 'M_NEG' }, color: '#22d3ee', style: 'routed' },

      { id: 'w23', from: { componentId: 'esp32_1', pinId: '3V3' }, to: { componentId: 'sp_3v3', pinId: 'J' }, color: '#f43f5e', style: 'routed' },
      { id: 'w23b', from: { componentId: 'sp_3v3', pinId: 'J' }, to: { componentId: 'mpu_1', pinId: 'VCC' }, color: '#f43f5e', style: 'routed' },
      { id: 'w24', from: { componentId: 'esp32_1', pinId: 'GPIO32' }, to: { componentId: 'sp_sda', pinId: 'J' }, color: '#3b82f6', style: 'routed' },
      { id: 'w24b', from: { componentId: 'sp_sda', pinId: 'J' }, to: { componentId: 'mpu_1', pinId: 'SDA' }, color: '#3b82f6', style: 'routed' },
      { id: 'w25', from: { componentId: 'esp32_1', pinId: 'GPIO33' }, to: { componentId: 'sp_scl', pinId: 'J' }, color: '#a855f7', style: 'routed' },
      { id: 'w25b', from: { componentId: 'sp_scl', pinId: 'J' }, to: { componentId: 'mpu_1', pinId: 'SCL' }, color: '#a855f7', style: 'routed' },

      // OLED shares I2C bus (3V3, GND, SDA, SCL)
      { id: 'w34', from: { componentId: 'sp_3v3', pinId: 'J' }, to: { componentId: 'oled_1', pinId: 'VCC' }, color: '#f43f5e', style: 'routed' },
      { id: 'w35', from: { componentId: 'sp_gnd', pinId: 'J' }, to: { componentId: 'oled_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },
      { id: 'w36', from: { componentId: 'sp_sda', pinId: 'J' }, to: { componentId: 'oled_1', pinId: 'SDA' }, color: '#3b82f6', style: 'routed' },
      { id: 'w37', from: { componentId: 'sp_scl', pinId: 'J' }, to: { componentId: 'oled_1', pinId: 'SCL' }, color: '#a855f7', style: 'routed' },

      { id: 'w26', from: { componentId: 'esp32_1', pinId: 'GPIO13' }, to: { componentId: 'us_1', pinId: 'TRIG' }, color: '#14b8a6', style: 'routed' },
      { id: 'w27', from: { componentId: 'us_1', pinId: 'ECHO' }, to: { componentId: 'res_top', pinId: 'B' }, color: '#ec4899', style: 'routed' },
      { id: 'w28', from: { componentId: 'res_top', pinId: 'A' }, to: { componentId: 'esp32_1', pinId: 'GPIO35' }, color: '#f472b6', style: 'routed' },
      { id: 'w29', from: { componentId: 'res_top', pinId: 'A' }, to: { componentId: 'res_bot', pinId: 'A' }, color: '#94a3b8', style: 'routed' },
      { id: 'w30', from: { componentId: 'res_bot', pinId: 'B' }, to: { componentId: 'sp_gnd', pinId: 'J' }, color: '#1e293b', style: 'routed' },

      { id: 'w31', from: { componentId: 'esp32_1', pinId: 'GPIO4' }, to: { componentId: 'res_led', pinId: 'A' }, color: '#84cc16', style: 'routed' },
      { id: 'w32', from: { componentId: 'res_led', pinId: 'B' }, to: { componentId: 'led_1', pinId: 'ANODE' }, color: '#84cc16', style: 'routed' },
      { id: 'w33', from: { componentId: 'led_1', pinId: 'CATHODE' }, to: { componentId: 'sp_gnd', pinId: 'J' }, color: '#1e293b', style: 'routed' },
    ],
  };
}

function makeQuad5InPreset(): StudioProject {
  const forest = getArenaTemplate('forest_park');
  return {
    version: 1,
    name: '5-Inch Freestyle Quadcopter',
    description:
      'True-X carbon-fiber 5-inch quad with red anodized standoffs, 4x 2207 brushless motors & 3-blade props, F7+45A ESC stack, 6S LiPo XT60, TPU FPV antenna, and Pine Forest flight arena.',
    circuitProtection: true,
    code: QUAD_SPIN_TEST_SKETCH,
    arena: forest.config,
    obstacles: forest.obstacles,
    faults: DEFAULT_FAULTS,
    components: [
      { id: 'frame_1', kind: 'frame_quad_5in', label: '5" Carbon X-Frame', position: [0, 0, 0], rotationY: 0 },
      { id: 'fc_1', kind: 'fc_esc_stack', label: 'F7 FC + 45A ESC', position: [0, 0.35, 0], rotationY: 0 },
      { id: 'lipo_1', kind: 'battery_6s_lipo', label: '6S 1100mAh LiPo', position: [0, 3.15, -0.3], rotationY: 0 },
      { id: 'vtx_1', kind: 'vtx_antenna', label: '5.8GHz FPV VTX', position: [0, 3.15, 4.1], rotationY: 0 },
      { id: 'm1_fl', kind: 'brushless_2207', label: 'Motor 1 (FL CW)', position: [-8.6, 0.42, -8.6], rotationY: Math.PI / 4, side: 'left' },
      { id: 'm2_fr', kind: 'brushless_2207', label: 'Motor 2 (FR CCW)', position: [8.6, 0.42, -8.6], rotationY: -Math.PI / 4, side: 'right' },
      { id: 'm3_rl', kind: 'brushless_2207', label: 'Motor 3 (RL CCW)', position: [-8.6, 0.42, 8.6], rotationY: (3 * Math.PI) / 4, side: 'right' },
      { id: 'm4_rr', kind: 'brushless_2207', label: 'Motor 4 (RR CW)', position: [8.6, 0.42, 8.6], rotationY: -(3 * Math.PI) / 4, side: 'left' },
    ],
    wires: [
      { id: 'qw1', from: { componentId: 'lipo_1', pinId: 'BAT_POS' }, to: { componentId: 'fc_1', pinId: 'BAT_POS' }, color: '#ef4444', style: 'routed', clearanceCm: 0.35 },
      { id: 'qw2', from: { componentId: 'lipo_1', pinId: 'GND' }, to: { componentId: 'fc_1', pinId: 'GND' }, color: '#18181b', style: 'routed', clearanceCm: 0.35 },
      { id: 'qw3', from: { componentId: 'fc_1', pinId: '5V_BEC' }, to: { componentId: 'vtx_1', pinId: '5V' }, color: '#f97316', style: 'routed', clearanceCm: 0.4 },
      { id: 'qw4', from: { componentId: 'fc_1', pinId: 'GND' }, to: { componentId: 'vtx_1', pinId: 'GND' }, color: '#18181b', style: 'routed', clearanceCm: 0.3 },
      { id: 'qw5', from: { componentId: 'fc_1', pinId: 'M1' }, to: { componentId: 'm1_fl', pinId: 'PHASE' }, color: '#38bdf8', style: 'routed', clearanceCm: 0.2 },
      { id: 'qw6', from: { componentId: 'fc_1', pinId: 'M2' }, to: { componentId: 'm2_fr', pinId: 'PHASE' }, color: '#eab308', style: 'routed', clearanceCm: 0.2 },
      { id: 'qw7', from: { componentId: 'fc_1', pinId: 'M3' }, to: { componentId: 'm3_rl', pinId: 'PHASE' }, color: '#d946ef', style: 'routed', clearanceCm: 0.2 },
      { id: 'qw8', from: { componentId: 'fc_1', pinId: 'M4' }, to: { componentId: 'm4_rr', pinId: 'PHASE' }, color: '#22c55e', style: 'routed', clearanceCm: 0.2 },
    ],
  };
}

function makeFaultLabPreset(): StudioProject {
  const base = makeRoboForgeRoverPreset();
  const removeIds = new Set(['res_top', 'res_bot', 'cap_1', 'res_led', 'oled_1']);
  const components = base.components.filter((c) => !removeIds.has(c.id));
  const wires = base.wires
    .filter(
      (w) =>
        !removeIds.has(w.from.componentId) &&
        !removeIds.has(w.to.componentId) &&
        w.id !== 'w21' &&
        w.id !== 'w22',
    )
    .concat([
      { id: 'wf1', from: { componentId: 'us_1', pinId: 'ECHO' }, to: { componentId: 'esp32_1', pinId: 'GPIO35' }, color: '#ec4899', style: 'routed' },
      { id: 'wf2', from: { componentId: 'esp32_1', pinId: 'GPIO4' }, to: { componentId: 'led_1', pinId: 'ANODE' }, color: '#84cc16', style: 'routed' },
      { id: 'wf3', from: { componentId: 'drv_1', pinId: 'OUT3' }, to: { componentId: 'motor_r', pinId: 'M_NEG' }, color: '#4ade80', style: 'routed' },
      { id: 'wf4', from: { componentId: 'drv_1', pinId: 'OUT4' }, to: { componentId: 'motor_r', pinId: 'M_POS' }, color: '#22d3ee', style: 'routed' },
      { id: 'wf5', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'drv_1', pinId: 'VM' }, color: '#ef4444', style: 'routed' },
      { id: 'wf6', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'drv_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },
    ]);

  return {
    ...base,
    name: 'Wiring Fault Diagnostics Lab',
    description:
      'Intentional beginner wiring mistakes: un-divided 5V ECHO into GPIO35, LED missing resistor, missing bulk cap, and swapped right motor wires.',
    components,
    wires,
  };
}

/** Nothing on the bench and no sketch: where a new project starts, from a prompt or from the parts library. */
function makeEmptyWorkspace(): StudioProject {
  return {
    version: 1,
    name: 'New project',
    description: 'An empty workspace. Describe what to build, or add parts from the library.',
    circuitProtection: true,
    code: '',
    obstacles: DEFAULT_ARENA_OBSTACLES,
    faults: DEFAULT_FAULTS,
    components: [],
    wires: [],
  };
}

function makeBlankBenchPreset(): StudioProject {
  return {
    version: 1,
    name: 'Blank Workbench',
    description: 'Start fresh with an ESP32 DevKit and 2S Battery. Add parts or CAD shapes from the sidebar.',
    circuitProtection: true,
    code: TELEMETRY_SERIAL_SKETCH,
    obstacles: DEFAULT_ARENA_OBSTACLES,
    faults: DEFAULT_FAULTS,
    components: [
      { id: 'esp32_1', kind: 'esp32_devkit', label: 'ESP32 Main', position: [-3.5, 0.1, 0], rotationY: 0 },
      { id: 'bat_1', kind: 'battery_2s', label: '2S Li-Ion 7.4V', position: [5.0, 0.1, 0], rotationY: 0 },
    ],
    wires: [],
  };
}

/**
 * An ESP32 driving a 0.96" OLED and a 16x2 I2C LCD on the default I2C pins (SDA 21, SCL 22), powered from a 2S pack
 * through the buck converter: the LCD from 5 V, the OLED from the ESP32's 3V3.
 */
function makeDisplayLabPreset(): StudioProject {
  return {
    version: 1,
    name: 'Display Lab (OLED + LCD)',
    description: 'ESP32 with a 0.96" SSD1306 OLED and a 16x2 I2C LCD sharing SDA 21 / SCL 22. The sketch uses the real Adafruit_SSD1306 and LiquidCrystal_I2C libraries.',
    circuitProtection: true,
    code: DISPLAY_LAB_SKETCH,
    obstacles: DEFAULT_ARENA_OBSTACLES,
    faults: DEFAULT_FAULTS,
    components: [
      { id: 'esp32_1', kind: 'esp32_devkit', label: 'ESP32 Main', position: [-6.5, 0, 0], rotationY: 0 },
      { id: 'oled_1', kind: 'oled_ssd1306', label: '0.96" OLED', position: [-0.6, 0, -5.6], rotationY: 0 },
      { id: 'lcd_1', kind: 'lcd1602_i2c', label: 'LCD 16x2', position: [6.4, 0, -1.4], rotationY: 0 },
      { id: 'sp_sda', kind: 'wire_splice', label: 'Splice SDA', position: [-1.6, 0, -1.2], rotationY: Math.PI / 2 },
      { id: 'sp_scl', kind: 'wire_splice', label: 'Splice SCL', position: [-0.6, 0, -1.2], rotationY: Math.PI / 2 },
      { id: 'buck_1', kind: 'lm2596_buck', label: 'LM2596 5.2V', position: [-1.2, 0, 6.0], rotationY: 0 },
      { id: 'bat_1', kind: 'battery_2s', label: '2S Li-Ion 7.4V', position: [-8.0, 0, 9.6], rotationY: 0 },
    ],
    wires: [
      { id: 'd1', from: { componentId: 'bat_1', pinId: 'BAT_POS' }, to: { componentId: 'buck_1', pinId: 'IN_POS' }, color: '#ef4444', style: 'routed' },
      { id: 'd2', from: { componentId: 'bat_1', pinId: 'GND' }, to: { componentId: 'buck_1', pinId: 'IN_NEG' }, color: '#1e293b', style: 'routed' },
      { id: 'd3', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'esp32_1', pinId: 'VIN' }, color: '#ef4444', style: 'routed' },
      { id: 'd4', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'esp32_1', pinId: 'GND_L' }, color: '#1e293b', style: 'routed' },
      { id: 'd5', from: { componentId: 'buck_1', pinId: 'OUT_POS' }, to: { componentId: 'lcd_1', pinId: 'VCC' }, color: '#ef4444', style: 'routed' },
      { id: 'd6', from: { componentId: 'buck_1', pinId: 'OUT_NEG' }, to: { componentId: 'lcd_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },
      { id: 'd7', from: { componentId: 'esp32_1', pinId: '3V3' }, to: { componentId: 'oled_1', pinId: 'VCC' }, color: '#f43f5e', style: 'routed' },
      { id: 'd8', from: { componentId: 'esp32_1', pinId: 'GND_R' }, to: { componentId: 'oled_1', pinId: 'GND' }, color: '#1e293b', style: 'routed' },
      { id: 'd9', from: { componentId: 'esp32_1', pinId: 'GPIO21' }, to: { componentId: 'sp_sda', pinId: 'J' }, color: '#3b82f6', style: 'routed' },
      { id: 'd10', from: { componentId: 'esp32_1', pinId: 'GPIO22' }, to: { componentId: 'sp_scl', pinId: 'J' }, color: '#a855f7', style: 'routed' },
      { id: 'd11', from: { componentId: 'sp_sda', pinId: 'J' }, to: { componentId: 'oled_1', pinId: 'SDA' }, color: '#3b82f6', style: 'routed' },
      { id: 'd12', from: { componentId: 'sp_scl', pinId: 'J' }, to: { componentId: 'oled_1', pinId: 'SCL' }, color: '#a855f7', style: 'routed' },
      { id: 'd13', from: { componentId: 'sp_sda', pinId: 'J' }, to: { componentId: 'lcd_1', pinId: 'SDA' }, color: '#3b82f6', style: 'routed' },
      { id: 'd14', from: { componentId: 'sp_scl', pinId: 'J' }, to: { componentId: 'lcd_1', pinId: 'SCL' }, color: '#a855f7', style: 'routed' },
    ],
  };
}

function makeActuatorLabPreset(): StudioProject {
  const w = (id: string, from: [string, string], to: [string, string], color: string): StudioProject['wires'][number] => ({
    id,
    from: { componentId: from[0], pinId: from[1] },
    to: { componentId: to[0], pinId: to[1] },
    color,
    style: 'routed',
  });
  const RED = '#ef4444';
  const BLACK = '#1e293b';
  return {
    version: 1,
    name: 'Actuator Lab (servo, buzzer, relay, DHT22)',
    description:
      'ESP32 with an SG90 servo on GPIO18, an active buzzer on GPIO19, a 5 V relay on GPIO23 switching an LED, and a DHT22 on GPIO4 with its 10 k pull-up. The servo, buzzer and relay run from the 5.2 V buck, the DHT22 from 3V3.',
    circuitProtection: true,
    code: ACTUATOR_LAB_SKETCH,
    obstacles: DEFAULT_ARENA_OBSTACLES,
    faults: DEFAULT_FAULTS,
    components: [
      { id: 'esp32_1', kind: 'esp32_devkit', label: 'ESP32 Main', position: [-6.5, 0, 0], rotationY: 0 },
      { id: 'servo_1', kind: 'servo_sg90', label: 'SG90 Servo', position: [4.6, 0, -6.2], rotationY: Math.PI },
      { id: 'buzzer_1', kind: 'buzzer_active', label: 'Buzzer', position: [-1.8, 0, -4.4], rotationY: 0 },
      { id: 'relay_1', kind: 'relay_1ch', label: 'Relay 5V', position: [4.2, 0, 0.6], rotationY: 0 },
      { id: 'r_led', kind: 'resistor_10k', label: 'R LED', position: [9.2, 0, 0.1], rotationY: 0 },
      { id: 'led_1', kind: 'led_5mm', label: 'Relay LED', position: [11.6, 0, 1.6], rotationY: 0 },
      { id: 'dht_1', kind: 'dht22', label: 'DHT22', position: [0.2, 0, 4.2], rotationY: 0 },
      { id: 'r_pu', kind: 'resistor_10k', label: 'R pull-up', position: [-2.4, 0, 6.2], rotationY: 0 },
      { id: 'sp_3v3', kind: 'wire_splice', label: 'Splice 3V3', position: [-3.4, 0, 3.6], rotationY: Math.PI / 2 },
      { id: 'sp_5v', kind: 'wire_splice', label: 'Splice 5V', position: [1.4, 0, -2.4], rotationY: Math.PI / 2 },
      { id: 'sp_gnd', kind: 'wire_splice', label: 'Splice GND', position: [2.6, 0, -2.4], rotationY: Math.PI / 2 },
      { id: 'buck_1', kind: 'lm2596_buck', label: 'LM2596 5.2V', position: [4.6, 0, 8.4], rotationY: 0 },
      { id: 'bat_1', kind: 'battery_2s', label: '2S Li-Ion 7.4V', position: [-7.2, 0, 8.6], rotationY: 0 },
    ],
    wires: [
      w('a1', ['bat_1', 'BAT_POS'], ['buck_1', 'IN_POS'], RED),
      w('a2', ['bat_1', 'GND'], ['buck_1', 'IN_NEG'], BLACK),
      w('a3', ['buck_1', 'OUT_POS'], ['esp32_1', 'VIN'], RED),
      w('a4', ['buck_1', 'OUT_NEG'], ['esp32_1', 'GND_L'], BLACK),
      w('a5', ['buck_1', 'OUT_POS'], ['sp_5v', 'J'], RED),
      w('a6', ['buck_1', 'OUT_NEG'], ['sp_gnd', 'J'], BLACK),
      w('a7', ['sp_5v', 'J'], ['servo_1', 'VCC'], RED),
      w('a8', ['sp_gnd', 'J'], ['servo_1', 'GND'], BLACK),
      w('a9', ['esp32_1', 'GPIO18'], ['servo_1', 'SIG'], '#f59e0b'),
      w('a10', ['sp_5v', 'J'], ['buzzer_1', 'VCC'], RED),
      w('a11', ['sp_gnd', 'J'], ['buzzer_1', 'GND'], BLACK),
      w('a12', ['esp32_1', 'GPIO19'], ['buzzer_1', 'SIG'], '#22c55e'),
      w('a13', ['sp_5v', 'J'], ['relay_1', 'VCC'], RED),
      w('a14', ['sp_gnd', 'J'], ['relay_1', 'GND'], BLACK),
      w('a15', ['esp32_1', 'GPIO23'], ['relay_1', 'IN'], '#3b82f6'),
      w('a16', ['buck_1', 'OUT_POS'], ['relay_1', 'COM'], RED),
      w('a17', ['relay_1', 'NO'], ['r_led', 'A'], '#eab308'),
      w('a18', ['r_led', 'B'], ['led_1', 'ANODE'], '#eab308'),
      w('a19', ['led_1', 'CATHODE'], ['buck_1', 'OUT_NEG'], BLACK),
      w('a20', ['esp32_1', '3V3'], ['sp_3v3', 'J'], '#f43f5e'),
      w('a21', ['sp_3v3', 'J'], ['dht_1', 'VCC'], '#f43f5e'),
      w('a22', ['sp_3v3', 'J'], ['r_pu', 'A'], '#f43f5e'),
      w('a23', ['r_pu', 'B'], ['dht_1', 'DATA'], '#a855f7'),
      w('a24', ['esp32_1', 'GPIO4'], ['dht_1', 'DATA'], '#a855f7'),
      w('a25', ['dht_1', 'GND'], ['buck_1', 'OUT_NEG'], BLACK),
    ],
  };
}

function makeRoomMapperPreset(): StudioProject {
  const base = makeRoboForgeRoverPreset();
  return {
    ...base,
    name: 'Autonomous 360° Room Mapper',
    description:
      '2WD Rover running the automated 360° ultrasonic SLAM exploration script to map the 3D Arena with zero collisions.',
    code: ROOM_MAPPING_SKETCH,
  };
}

export interface PresetEntry {
  id: string;
  label: string;
  create: () => StudioProject;
}

export const STUDIO_PRESETS: PresetEntry[] = [
  { id: 'empty', label: 'New project', create: makeEmptyWorkspace },
  { id: 'roboforge_rover', label: 'RoboForge 2WD Rover (Wired)', create: makeRoboForgeRoverPreset },
  { id: 'room_mapper', label: 'Autonomous 360° Room Mapper', create: makeRoomMapperPreset },
  { id: 'quad_5in', label: '5-Inch Freestyle Quadcopter', create: makeQuad5InPreset },
  { id: 'fault_lab', label: 'Circuit Fault Diagnostics Lab', create: makeFaultLabPreset },
  { id: 'display_lab', label: 'Display Lab: OLED + 16x2 LCD', create: makeDisplayLabPreset },
  { id: 'actuator_lab', label: 'Actuator Lab: servo, buzzer, relay, DHT22', create: makeActuatorLabPreset },
  { id: 'blank_bench', label: 'Blank Workbench', create: makeBlankBenchPreset },
];

/**
 * Creates a fresh deep copy of the named preset project (an unknown id gives the empty workspace).
 */
export function createPresetProject(presetId: string): StudioProject {
  const found = STUDIO_PRESETS.find((p) => p.id === presetId) ?? STUDIO_PRESETS[0]!;
  return structuredClone(found.create());
}
