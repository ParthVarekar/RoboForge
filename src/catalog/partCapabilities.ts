import { getPartSpec } from './partsCatalog';
import { canEditResistance, nominalResistance } from './resistance';
import type { ComponentKind } from '../schema/projectSchema';

type ModeledFeature = { label: string; limit: string };

const modeled: Partial<Record<ComponentKind, ModeledFeature>> = {
  esp32_devkit: { label: 'Virtual sketch HAL', limit: 'Arduino C++ subset and explicit HAL calls. CPU instructions and radio are outside this model.' },
  fc_esc_stack: { label: 'Quad drive model', limit: 'The arena drives the four-motor model. Flight-controller firmware and ESC protocol are outside this model.' },
  drv8833: { label: 'Motor output behavior', limit: 'GPIO duty and direction drive the motor model.' },
  tb6612fng: { label: 'Motor output behavior', limit: 'The TT motor model follows direction, PWM and standby. Braking current, thermal protection and load are outside this model.' },
  dc_motor: { label: 'Wheel drive behavior', limit: 'Speed and direction respond to the driver and arena settings.' },
  brushless_2207: { label: 'Propeller drive behavior', limit: 'Propeller state follows the quad model. Bench thrust and loaded current are estimates.' },
  led_5mm: { label: 'LED output behavior', limit: 'Brightness follows the virtual pin state.' },
  tactile_button: { label: 'Switch input behavior', limit: 'Press and release feed a virtual GPIO input.' },
  mpu6050: { label: 'Synthetic yaw', limit: 'The virtual IMU helper reports simulated yaw and yaw rate.' },
  line_tcrt5000: { label: 'Floor line sensing', limit: 'In the arena, DO reads HIGH over the black line and AO follows floor reflectance under the sensor. Ambient IR, height and the trimmer threshold are outside this model.' },
  hcsr04: { label: 'Synthetic range', limit: 'Distance comes from the bench input or the arena ray model.' },
  esp32_cam: { label: 'Synthetic camera view', limit: 'Power enables an arena view. Camera firmware and Wi-Fi are outside this model.' },
  oled_ssd1306: { label: 'Display library behavior', limit: 'Supported Adafruit_SSD1306 and Adafruit_GFX calls draw to a framebuffer.' },
  lcd1602_i2c: { label: 'Display library behavior', limit: 'Supported LiquidCrystal_I2C calls drive the character buffer.' },
  lcd2004_i2c: { label: 'Display library behavior', limit: 'Supported LiquidCrystal_I2C calls drive the character buffer.' },
  servo_sg90: { label: 'Servo angle behavior', limit: 'Pulses drive the horn model. Load and stall behavior are outside this model.' },
  servo_mg996r: { label: 'Servo angle behavior', limit: 'Pulses drive the horn model. Load and stall behavior are outside this model.' },
  servo_fs90r: { label: 'Continuous rotation behavior', limit: 'Pulse width and supply voltage interpolate the V1.0 no-load speed. The model centers the deadband at 1500 µs and omits load, stall and trim drift.' },
  buzzer_active: { label: 'Buzzer output behavior', limit: 'GPIO and tone commands drive synthetic audio.' },
  buzzer_passive: { label: 'External-drive tone behavior', limit: 'Bench audio follows sketch tone commands. The model omits sound pressure, resonance response and drive current.' },
  relay_1ch: { label: 'Relay output behavior', limit: 'Coil input switches the supported contact model.' },
  dht22: { label: 'Temperature and humidity behavior', limit: 'Bench inputs feed the DHT library subset.' },
  dht11: { label: 'Temperature and humidity behavior', limit: 'Aosong V1.3 bench readings with a powered, pulled-up data pin. Single-wire waveforms are outside this model.' },
};

const resistanceBehavior = {
  label: 'DC resistance',
  limit: 'The DC solver uses the nominal resistance. Tolerance, temperature drift, parasitics and thermal limits are outside the model.',
};

export function getPartCapabilities(kind: ComponentKind) {
  const part = getPartSpec(kind);
  const behavior = modeled[kind] ?? (nominalResistance(kind) !== undefined && !canEditResistance(kind) ? resistanceBehavior : null);
  return {
    wiring: part.pins.length > 0,
    behavior,
    label: behavior?.label ?? (part.pins.length ? 'Wiring only' : 'Mechanical'),
    provenance: part.variantSource ? 'dated-manufacturer-datasheet' : 'legacy-audit-pending',
  };
}
