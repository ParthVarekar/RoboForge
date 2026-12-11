import { PARTS_CATALOG } from '../../catalog/partsCatalog';
import type { ComponentKind } from '../../schema/projectSchema';
import type { Platform, PlanPart } from './plan';

/**
 * Starting part lists for common DIY project ideas, so a request that names a goal instead of parts ("an automatic
 * plant watering system", "a muscle-controlled gripper") still gets a concrete plan built from catalog parts. The
 * user's own named parts always come first; a recipe only fills in what the request leaves open.
 */

export interface ProjectRecipe {
  id: string;
  /** What the recipe builds, for replies ("plant watering system"). */
  name: string;
  words: RegExp;
  platform: Platform;
  parts: ReadonlyArray<readonly [kind: string, qty: number, role: string]>;
}

export const PROJECT_RECIPES: readonly ProjectRecipe[] = [
  { id: 'plant_watering', name: 'plant watering system', words: /\b(plant|garden|irrigat\w*|watering|soil moisture|greenhouse|farm\w*|agri\w*)\b/, platform: 'bench',
    parts: [['soil_moisture_cap', 1, 'soil moisture'], ['relay_1ch', 1, 'pump switch'], ['water_pump_5v', 1, 'water pump'], ['dht22', 1, 'air temperature and humidity'], ['oled_ssd1306', 1, 'status screen']] },
  { id: 'weather_station', name: 'weather station', words: /\b(weather|meteo\w*|climate station|rain gauge|barometer)\b/, platform: 'bench',
    parts: [['bme280', 1, 'temperature, humidity and pressure'], ['rain_water_level', 1, 'rain detection'], ['lib_guva_s12sd', 1, 'UV index'], ['lib_anemometer_pulse', 1, 'wind speed'], ['oled_ssd1306', 1, 'readout']] },
  { id: 'air_quality', name: 'air quality monitor', words: /\b(air quality|pollution|aqi|pm2\.?5|dust|co2|smog)\b/, platform: 'bench',
    parts: [['lib_pms5003', 1, 'particulate matter'], ['mq135_air', 1, 'gas level'], ['lib_scd40', 1, 'CO2'], ['oled_ssd1306', 1, 'readout']] },
  { id: 'gas_leak', name: 'gas leak alarm', words: /\b(gas leak|lpg|smoke (alarm|detector)|fire alarm|kitchen safety)\b/, platform: 'bench',
    parts: [['mq2_gas', 1, 'gas and smoke'], ['lib_ky026_flame', 1, 'flame'], ['buzzer_active', 1, 'alarm'], ['led_5mm', 1, 'warning light'], ['relay_1ch', 1, 'exhaust fan switch']] },
  { id: 'home_automation', name: 'home automation controller', words: /\b(home automation|smart home|smart switch|iot (home|switch|control\w*)|alexa|google home|appliance control\w*|light control\w*)\b/, platform: 'bench',
    parts: [['lib_relay_4ch', 1, 'appliance switching'], ['pir_hcsr501', 1, 'motion'], ['dht22', 1, 'room climate'], ['ldr_photoresistor', 1, 'ambient light'], ['oled_ssd1306', 1, 'status screen']] },
  { id: 'security', name: 'security alarm', words: /\b(security|burglar|intruder|alarm system|anti.?theft|motion alarm)\b/, platform: 'bench',
    parts: [['pir_hcsr501', 1, 'motion'], ['lib_door_sensor_mc38', 1, 'door contact'], ['keypad_4x4', 1, 'arm / disarm code'], ['lib_siren_12v_piezo', 1, 'siren'], ['sim800l_gsm', 1, 'SMS alert']] },
  { id: 'door_lock', name: 'smart door lock', words: /\b(door lock|smart lock|lock system|access control|rfid lock|keyless|fingerprint lock|attendance)\b/, platform: 'bench',
    parts: [['rc522_rfid', 1, 'card reader'], ['keypad_4x4', 1, 'PIN entry'], ['lib_fingerprint_as608', 1, 'fingerprint'], ['relay_1ch', 1, 'lock driver'], ['lib_sol_solenoid_lock_12v', 1, 'lock'], ['lcd1602_i2c', 1, 'prompts']] },
  { id: 'line_follower', name: 'line follower', words: /\b(line follow\w*|follow\w* (a |the )?line|track follow\w*|black line)\b/, platform: 'rover',
    parts: [['lib_line_array_5', 1, 'line position'], ['led_5mm', 1, 'status light'], ['tactile_button', 1, 'start button']] },
  { id: 'obstacle_avoider', name: 'obstacle-avoiding robot', words: /\b(obstacle avoid\w*|avoid\w* obstacles?|self.?driving|autonomous car)\b/, platform: 'rover',
    parts: [['hcsr04', 1, 'distance ahead'], ['servo_sg90', 1, 'sensor sweep'], ['led_5mm', 1, 'status light']] },
  { id: 'bluetooth_car', name: 'Bluetooth / Wi-Fi controlled car', words: /\b(bluetooth (car|robot|rc)|phone.?controlled|app.?controlled|wifi (car|robot)|remote.?control(led)? (car|robot))\b/, platform: 'rover',
    parts: [['hc05_bt', 1, 'Bluetooth link'], ['hcsr04', 1, 'distance ahead'], ['led_5mm', 2, 'headlights'], ['buzzer_active', 1, 'horn']] },
  { id: 'robot_arm', name: 'robot arm', words: /\b(robot(ic)? arm|arm robot|manipulator|pick and place|gripper|claw machine)\b/, platform: 'bench',
    parts: [['lib_robot_arm_4dof_acrylic', 1, 'arm frame'], ['servo_sg90', 4, 'joints and gripper'], ['pca9685', 1, 'servo driver'], ['joystick_ky023', 2, 'manual control']] },
  { id: 'biosignal_emg', name: 'muscle-signal (EMG) controller', words: /\b(emg|muscle|myoelectric|prosthe\w*|bionic)\b/, platform: 'bench',
    parts: [['lib_udl_muscle_bioamp_candy', 1, 'muscle signal'], ['servo_mg996r', 1, 'gripper or finger'], ['oled_ssd1306', 1, 'signal level']] },
  { id: 'biosignal_ecg', name: 'heart (ECG) monitor', words: /\b(ecg|ekg|heart ?beat|heart rate|cardiac|pulse oximeter|spo2|oximeter|heart monitor)\b/, platform: 'bench',
    parts: [['lib_udl_heart_bioamp_candy', 1, 'ECG signal'], ['lib_max30102', 1, 'pulse and SpO2'], ['oled_ssd1306', 1, 'waveform screen'], ['buzzer_active', 1, 'beat tone']] },
  { id: 'biosignal_bci', name: 'brain-computer interface', words: /\b(eeg|bci|brain.?computer|brain ?wave|neuro\w*|mind.?control\w*|eog|eye blink|hci)\b/, platform: 'layout',
    parts: [['lib_udl_npg_lite', 1, 'BioAmp and ESP32-C6 controller'], ['lib_udl_bioamp_exg_pill', 1, 'extra biopotential channel']] },
  { id: 'smart_dustbin', name: 'smart dustbin', words: /\b(dustbin|trash ?can|garbage|waste bin|smart bin)\b/, platform: 'bench',
    parts: [['hcsr04', 1, 'hand detection'], ['servo_mg996r', 1, 'lid'], ['led_5mm', 1, 'status light']] },
  { id: 'parking_sensor', name: 'parking sensor', words: /\b(parking (sensor|assist|aid)|reverse sensor|garage)\b/, platform: 'bench',
    parts: [['hcsr04', 1, 'distance'], ['buzzer_active', 1, 'beeper'], ['led_5mm', 3, 'distance lights']] },
  { id: 'clock', name: 'digital clock', words: /\b(clock|alarm clock|timer display|stopwatch|calendar)\b/, platform: 'bench',
    parts: [['rtc_ds3231', 1, 'time keeping'], ['tm1637_4digit', 1, 'time display'], ['buzzer_active', 1, 'alarm'], ['tactile_button', 2, 'set buttons']] },
  { id: 'solar_tracker', name: 'solar tracker', words: /\b(solar track\w*|sun track\w*|track(s|ing)? the sun|sun ?follow\w*)\b/, platform: 'bench',
    parts: [['lib_solar_6v_2w', 1, 'panel'], ['ldr_photoresistor', 4, 'light sensing'], ['servo_sg90', 2, 'pan and tilt']] },
  { id: 'weighing_scale', name: 'weighing scale', words: /\b(weigh\w*|scale|load cell|kitchen scale)\b/, platform: 'bench',
    parts: [['hx711_loadcell', 1, 'weight'], ['lcd1602_i2c', 1, 'readout'], ['tactile_button', 1, 'tare']] },
  { id: 'thermostat', name: 'temperature controller', words: /\b(thermostat|temperature control\w*|incubator|heater control\w*|fridge|cooler)\b/, platform: 'bench',
    parts: [['ds18b20', 1, 'temperature probe'], ['relay_1ch', 1, 'heater / cooler switch'], ['lib_heater_ptc_12v', 1, 'heater'], ['oled_ssd1306', 1, 'readout']] },
  { id: 'water_level', name: 'water level controller', words: /\b(water level|tank level|overflow|water tank|sump)\b/, platform: 'bench',
    parts: [['jsn_sr04t', 1, 'water level'], ['lib_float_switch', 1, 'high-level backup'], ['relay_1ch', 1, 'pump switch'], ['water_pump_5v', 1, 'pump'], ['buzzer_active', 1, 'alarm']] },
  { id: 'aquarium', name: 'aquarium controller', words: /\b(aquarium|fish tank|aquaponic\w*|hydroponic\w*|water quality)\b/, platform: 'bench',
    parts: [['ds18b20', 1, 'water temperature'], ['lib_tds_meter', 1, 'water quality'], ['lib_ph_sensor', 1, 'pH'], ['water_pump_5v', 1, 'circulation'], ['ws2812_strip', 1, 'lighting']] },
  { id: 'gps_tracker', name: 'GPS tracker', words: /\b(gps track\w*|vehicle track\w*|location track\w*|tracker|geofenc\w*)\b/, platform: 'bench',
    parts: [['gps_neo6m', 1, 'position'], ['sim800l_gsm', 1, 'SMS / GPRS link'], ['battery_1s_18650', 1, 'battery'], ['tp4056_charger', 1, 'charger']] },
  { id: 'music', name: 'music / sound player', words: /\b(mp3|music player|audio player|speaker|sound board|doorbell|piano|keyboard instrument|talking)\b/, platform: 'bench',
    parts: [['dfplayer_mini', 1, 'MP3 player'], ['speaker_pam8403', 1, 'amplifier and speaker'], ['tactile_button', 3, 'play controls']] },
  { id: 'led_display', name: 'LED display', words: /\b(led matrix|scrolling (text|message)|led cube|light show|led sign|notice board|neopixel|rgb lights?|mood light|ambient light)\b/, platform: 'bench',
    parts: [['max7219_matrix', 1, 'matrix display'], ['ws2812_stick8', 1, 'RGB lights'], ['ldr_photoresistor', 1, 'brightness sensing']] },
  { id: 'cnc', name: 'CNC / plotter', words: /\b(cnc|plotter|laser engraver|3d printer|gantry|pen plotter|drawing machine)\b/, platform: 'layout',
    parts: [['arduino_uno', 1, 'GRBL controller'], ['lib_arduino_cnc_shield_v3', 1, 'driver shield'], ['a4988', 3, 'stepper drivers'], ['lib_nema17_40', 3, 'axes'], ['limit_switch_kw11', 3, 'end stops']] },
  { id: 'self_balancing', name: 'self-balancing robot', words: /\b(self.?balanc\w*|balancing robot|inverted pendulum|segway)\b/, platform: 'rover',
    parts: [['mpu6050', 1, 'tilt angle'], ['led_5mm', 1, 'status light']] },
  { id: 'walking_robot', name: 'walking robot', words: /\b(hexapod|spider robot|quadruped|robot dog|biped|humanoid|walking robot|legged)\b/, platform: 'bench',
    parts: [['lib_quadruped_frame', 1, 'frame'], ['servo_sg90', 4, 'leg joints'], ['pca9685', 1, 'servo driver'], ['mpu6050', 1, 'balance']] },
  { id: 'game_controller', name: 'game controller', words: /\b(game ?pad|game controller|joystick controller|arcade|macro ?pad|custom keyboard)\b/, platform: 'bench',
    parts: [['joystick_ky023', 2, 'sticks'], ['tactile_button', 4, 'buttons'], ['vibration_motor', 1, 'rumble']] },
  { id: 'lora_iot', name: 'long-range IoT sensor node', words: /\b(lora\w*|long range (sensor|link|iot)|thingsboard|iot dashboard|mqtt|telemetry|remote monitoring)\b/, platform: 'bench',
    parts: [['lora_sx1278', 1, 'LoRa radio'], ['bme280', 1, 'environment'], ['battery_1s_18650', 1, 'battery'], ['lib_solar_6v_2w', 1, 'solar charging']] },
  { id: 'energy_meter', name: 'energy meter', words: /\b(energy meter|power meter|electricity (meter|usage)|current monitor\w*|watt ?meter)\b/, platform: 'bench',
    parts: [['lib_pzem004t', 1, 'AC energy'], ['ina219', 1, 'DC power'], ['oled_ssd1306', 1, 'readout']] },
  { id: 'camera_robot', name: 'surveillance camera', words: /\b(surveillance|security camera|cctv|face recogni\w*|object detect\w*|spy cam\w*)\b/, platform: 'bench',
    parts: [['esp32_cam', 1, 'camera'], ['pir_hcsr501', 1, 'motion trigger'], ['pan_tilt_bracket', 1, 'pan and tilt']] },
];

/** The recipe a request is about, if any (the first whose words match). */
export function recipeFor(text: string): ProjectRecipe | null {
  return PROJECT_RECIPES.find((recipe) => recipe.words.test(text)) ?? null;
}

/** The recipe's parts that exist in the catalog, as plan parts. */
export function recipeParts(recipe: ProjectRecipe): PlanPart[] {
  return recipe.parts.filter(([kind]) => kind in PARTS_CATALOG).map(([kind, qty, role]) => ({ kind: kind as ComponentKind, qty, role, placement: 'any' as const, locked: false }));
}

/** One line per recipe, for the AI's instructions. */
export function recipesForPrompt(): string {
  return PROJECT_RECIPES.map((recipe) => `  - ${recipe.name} (${recipe.platform}): ${recipe.parts.map(([kind, qty]) => `${qty > 1 ? `${qty}x ` : ''}${kind}`).join(', ')}`).join('\n');
}
