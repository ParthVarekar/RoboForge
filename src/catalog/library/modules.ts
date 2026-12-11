import type { PartCategory } from '../partsCatalog';
import { module, type Feature, type ModuleOpts } from './core';

/**
 * Breakout boards and modules of the kind sold by DIY electronics shops. Pin rows follow the common breakout's
 * silkscreen order; board sizes are typical. Tokens: see `parsePins` in core.ts.
 */

const V5 = { vmax: 5.5, vio: 5.5 };
const V3 = { vmax: 3.6, vio: 3.6 };
const V35 = { vmax: 5.5, vio: 3.6 };

const chipF = (w: number, d: number, label?: string, color?: string): Feature => ({ f: 'chip', w, d, label, color });
const screenF = (w: number, d: number, color = '#0b0d12'): Feature => ({ f: 'screen', w, d, color });

export function mod(id: string, name: string, category: PartCategory, description: string, aliases: readonly string[], o: ModuleOpts): void {
  module(id, { name, category, description, aliases }, o);
}

function sensors(): void {
  const S: PartCategory = 'Sensors';
  // MQ gas sensors on the FC-22 style board
  for (const [mq, gas, alias] of [['MQ-3', 'alcohol / ethanol vapour', ['alcohol sensor', 'breath alcohol sensor']], ['MQ-4', 'methane and CNG', ['methane sensor', 'cng sensor']], ['MQ-5', 'LPG and natural gas', ['lpg sensor']],
    ['MQ-6', 'LPG, butane and propane', ['butane sensor']], ['MQ-7', 'carbon monoxide', ['co sensor', 'carbon monoxide sensor']], ['MQ-8', 'hydrogen', ['hydrogen sensor']], ['MQ-9', 'carbon monoxide and flammable gases', []],
    ['MQ-131', 'ozone', ['ozone sensor']], ['MQ-136', 'hydrogen sulfide', ['h2s sensor']], ['MQ-137', 'ammonia', ['ammonia sensor']]] as const) {
    mod(`gas_${mq}`, `${mq} Gas Sensor Module`, S, `Heated metal-oxide gas sensor for ${gas} on a comparator board: analog output plus an adjustable digital threshold. Needs about 150 mA for its heater and a warm-up period`,
      [mq.toLowerCase(), mq.toLowerCase().replace('-', ''), `${mq.toLowerCase()} sensor`, ...alias], { w: 32, d: 22, color: '#1c4f9c', ...V5, S: 'VCC GND DO AO', feature: { f: 'can', dia: 18, h: 16 }, tall: 18 });
  }
  mod('gas_MG-811', 'MG-811 CO2 Sensor Module', S, 'Electrochemical CO₂ sensor with amplifier; analog and digital outputs, 6 V heater supply', ['mg811', 'mg 811', 'co2 sensor analog'], { w: 42, d: 32, color: '#1c4f9c', vmax: 6.5, vio: 5.5, S: 'VCC GND DO AO', feature: { f: 'can', dia: 16, h: 18 }, tall: 20 });

  const i2c = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts> = {}) =>
    mod(id, name, S, desc, aliases, { w: 20, d: 15, color: '#6b2fa0', ...V35, N: 'VIN GND SCL SDA', feature: chipF(3, 3), ...o });
  i2c('sht31', 'SHT31-D Temperature & Humidity Sensor', 'Sensirion SHT31 breakout: ±2% RH, ±0.3 °C, I2C 0x44', ['sht31', 'sht31d', 'sht 31'], { N: 'VIN GND SCL SDA ADR ALERT' });
  i2c('sht40', 'SHT40 Temperature & Humidity Sensor', 'Sensirion SHT40 breakout: ±1.8% RH, ±0.2 °C, I2C 0x44', ['sht40', 'sht41', 'sht45']);
  i2c('sht20', 'SHT20 Temperature & Humidity Sensor', 'Sensirion SHT20 I2C humidity and temperature sensor', ['sht20']);
  i2c('htu21d', 'HTU21D (GY-21) Humidity Sensor', 'I2C humidity and temperature sensor, 3.3 V logic', ['htu21d', 'gy 21', 'gy21'], { N: 'VIN GND SCL SDA' });
  i2c('si7021', 'Si7021 Humidity & Temperature Sensor', 'I2C relative humidity and temperature sensor', ['si7021']);
  i2c('aht10', 'AHT10 Temperature & Humidity Sensor', 'Aosong AHT10 I2C sensor module, 1.8–3.6 V core with regulator', ['aht10']);
  i2c('aht21_ens160', 'ENS160 + AHT21 Air Quality Module', 'ENS160 metal-oxide air-quality sensor (TVOC, eCO₂, AQI) with AHT21 temperature and humidity on one I2C board', ['ens160', 'ens160 aht21', 'aqi sensor'], { N: 'VIN 3V3>3.3 GND SCL SDA ADD CS INT', w: 25 });
  i2c('hdc1080', 'HDC1080 Humidity Sensor', 'TI HDC1080 I2C humidity and temperature sensor', ['hdc1080']);
  i2c('bmp180', 'BMP180 (GY-68) Barometric Pressure Sensor', 'Bosch BMP180 pressure and temperature sensor, 300–1100 hPa, I2C', ['bmp180', 'gy 68', 'gy68', 'barometer'], { N: 'VIN GND SCL SDA', color: '#1c4f9c' });
  i2c('bmp388', 'BMP388 Precision Barometric Sensor', 'Bosch BMP388 pressure sensor for altitude hold, ±8 Pa', ['bmp388', 'bmp390'], { N: 'VIN 3Vo>3.3 GND SCK SDO SDI CS INT' });
  i2c('bme680', 'BME680 Gas, Pressure, Humidity & Temperature Sensor', 'Bosch BME680 4-in-1 environmental sensor with VOC gas resistance, I2C/SPI', ['bme680', 'voc sensor bosch'], { N: 'VCC GND SCL SDA SDO CS' });
  i2c('bme688', 'BME688 AI Gas Sensor', 'Bosch BME688 environmental sensor with gas scanning, I2C/SPI', ['bme688'], { N: 'VCC GND SCL SDA SDO CS' });
  i2c('dps310', 'DPS310 Precision Pressure Sensor', 'Infineon DPS310 barometric sensor, ±0.002 hPa', ['dps310']);
  i2c('ms5611', 'MS5611 (GY-63) Barometric Sensor', 'High-resolution altimeter sensor, 10 cm resolution, I2C/SPI', ['ms5611', 'gy 63'], { N: 'VCC GND SCL SDA CSB SDO' });
  i2c('lps22hb', 'LPS22HB Pressure Sensor', 'ST MEMS barometer, 260–1260 hPa', ['lps22hb', 'lps22']);
  i2c('scd40', 'SCD40 CO2 Sensor', 'Sensirion photoacoustic CO₂ sensor, 400–2000 ppm, with temperature and humidity, I2C', ['scd40', 'scd41', 'co2 sensor', 'ndir co2'], { w: 25, d: 20 });
  i2c('scd30', 'SCD30 NDIR CO2 Sensor', 'Sensirion NDIR CO₂, temperature and humidity module, I2C/Modbus', ['scd30'], { N: 'VIN GND TX_SCL RX_SDA RDY PWM SEL', w: 35, d: 23, color: '#1a1a1a', tall: 7 });
  i2c('sgp30', 'SGP30 TVOC / eCO2 Gas Sensor', 'Sensirion multi-pixel gas sensor for indoor air quality, I2C', ['sgp30', 'tvoc sensor']);
  i2c('sgp40', 'SGP40 VOC Index Sensor', 'Sensirion VOC sensor with VOC index algorithm, I2C', ['sgp40']);
  i2c('tmp102', 'TMP102 Digital Temperature Sensor', 'TI ±0.5 °C I2C temperature sensor', ['tmp102'], { N: 'VCC GND SDA SCL ALT ADD0' });
  i2c('mcp9808', 'MCP9808 Precision Temperature Sensor', 'Microchip ±0.25 °C I2C temperature sensor', ['mcp9808'], { N: 'VDD GND SCL SDA ALERT A2 A1 A0' });
  i2c('mlx90640', 'MLX90640 32x24 Thermal Camera', 'Melexis far-infrared thermal array, 768 pixels, I2C', ['mlx90640', 'thermal camera'], { N: 'VIN 3Vo>3.3 GND SCL SDA', w: 25, d: 18, feature: { f: 'lens', dia: 8 } });
  i2c('amg8833', 'AMG8833 8x8 Thermal Camera', 'Panasonic Grid-EYE 64-pixel infrared array, I2C', ['amg8833', 'grid eye'], { N: 'VIN 3Vo>3.3 GND SCL SDA INT', feature: { f: 'lens', dia: 6 } });
  i2c('mlx90393', 'MLX90393 3-Axis Magnetometer', 'Melexis triaxis magnetic field sensor, I2C/SPI', ['mlx90393']);
  i2c('hmc5883l', 'HMC5883L (GY-273) Compass', '3-axis digital compass, I2C', ['hmc5883l', 'gy 273', 'gy273', 'digital compass'], { N: 'VCC GND SCL SDA DRDY', color: '#1c4f9c' });
  i2c('mpu6500', 'MPU-6500 6-Axis IMU', 'InvenSense 6-axis accelerometer and gyroscope, I2C/SPI', ['mpu6500', 'mpu 6500'], { N: 'VCC GND SCL SDA EDA ECL AD0 INT NCS FSYNC', w: 25, color: '#1c4f9c' });
  i2c('icm20948', 'ICM-20948 9-Axis IMU', 'TDK InvenSense 9-DoF IMU with magnetometer, I2C/SPI', ['icm20948', 'icm 20948', '9dof imu'], { N: 'VIN GND SCL SDA AD0 INT FSYNC CS' });
  i2c('lsm6ds3', 'LSM6DS3 6-Axis IMU', 'ST iNEMO accelerometer and gyroscope, I2C/SPI', ['lsm6ds3', 'lsm6dso']);
  i2c('lsm9ds1', 'LSM9DS1 9-Axis IMU', 'ST 9-DoF accelerometer, gyroscope and magnetometer', ['lsm9ds1'], { N: 'VIN GND SCL SDA CSAG CSM SDOAG SDOM INT1 INT2' });
  i2c('bmi160', 'BMI160 6-Axis IMU', 'Bosch low-power accelerometer and gyroscope', ['bmi160'], { N: 'VIN 3V3>3.3 GND SCL SDA CS SAO INT1 INT2' });
  i2c('bmi270', 'BMI270 6-Axis IMU', 'Bosch wearable-grade IMU', ['bmi270']);
  i2c('bno085', 'BNO085 9-DoF Orientation Sensor', 'CEVA/Hillcrest BNO085 with on-chip sensor fusion, I2C/UART/SPI', ['bno085', 'bno080'], { N: 'VIN 3Vo>3.3 GND SCL SDA INT RST P0 P1', w: 25, d: 20 });
  i2c('mma8452q', 'MMA8452Q Accelerometer', 'NXP 3-axis 12-bit accelerometer, I2C', ['mma8452', 'mma8452q']);
  i2c('lis3dh', 'LIS3DH Accelerometer', 'ST 3-axis accelerometer with ADC inputs', ['lis3dh']);
  i2c('l3g4200d', 'L3G4200D (GY-50) Gyroscope', 'ST 3-axis digital gyroscope', ['l3g4200d', 'gy 50']);
  i2c('lsm303dlhc', 'LSM303DLHC Accelerometer + Compass', 'ST e-compass module', ['lsm303', 'lsm303dlhc']);
  i2c('gy87', 'GY-87 10-DoF IMU (MPU6050 + HMC5883L + BMP180)', 'Accelerometer, gyro, compass and barometer on one I2C board', ['gy 87', 'gy87', '10dof imu'], { N: 'VCC_IN 3V3>3.3 GND SCL SDA FSYNC INTA DRDY', w: 22, d: 17, color: '#1c4f9c' });
  i2c('gy85', 'GY-85 9-DoF IMU (ADXL345 + ITG3205 + HMC5883L)', '9-axis sensor stick on one I2C board', ['gy 85', 'gy85'], { N: 'VCC_IN 3V3>3.3 GND SCL SDA INTA INTB DRDY', w: 22, d: 17, color: '#1c4f9c' });
  mod('adxl335', 'ADXL335 (GY-61) Analog Accelerometer', S, '3-axis ±3 g accelerometer with analog X, Y, Z outputs', ['adxl335', 'gy 61', 'gy61', 'analog accelerometer'], { w: 20, d: 15, color: '#1c4f9c', ...V35, N: 'VCC X_OUT Y_OUT Z_OUT GND', feature: chipF(4, 4) });
  i2c('vl6180x', 'VL6180X ToF Range & Light Sensor', 'ST time-of-flight sensor, 0–100 mm, with ambient light', ['vl6180x', 'vl6180']);
  i2c('vl53l4cd', 'VL53L4CD ToF Distance Sensor', 'ST time-of-flight sensor, 1–1300 mm', ['vl53l4cd']);
  i2c('vl53l5cx', 'VL53L5CX 8x8 Multizone ToF Sensor', 'ST multizone time-of-flight ranging, 64 zones up to 4 m', ['vl53l5cx', 'multizone tof']);
  i2c('tsl2561', 'TSL2561 Luminosity Sensor', 'Digital light sensor with IR compensation, I2C', ['tsl2561', 'lux sensor']);
  i2c('tsl2591', 'TSL2591 High-Dynamic-Range Light Sensor', '600M:1 dynamic range lux sensor', ['tsl2591']);
  i2c('veml7700', 'VEML7700 Ambient Light Sensor', 'Vishay 16-bit lux sensor, 0–120k lux', ['veml7700']);
  i2c('veml6075', 'VEML6075 UVA/UVB Sensor', 'Vishay UV index sensor', ['veml6075']);
  i2c('ltr390', 'LTR390 UV Light Sensor', 'Lite-On UV and ambient light sensor', ['ltr390']);
  i2c('max44009', 'MAX44009 Ambient Light Sensor', 'Ultra-low-power 0.045–188k lux sensor', ['max44009', 'gy 49']);
  i2c('apds9960', 'APDS-9960 Gesture, Proximity & Colour Sensor', 'Broadcom gesture, RGB colour, ambient light and proximity sensor', ['apds9960', 'gesture sensor'], { N: 'VIN GND SCL SDA INT' });
  i2c('paj7620', 'PAJ7620U2 Gesture Sensor', 'Recognises 9 hand gestures, I2C', ['paj7620', 'paj7620u2', 'hand gesture sensor'], { N: 'VCC GND SCL SDA INT' });
  i2c('tcs34725', 'TCS34725 RGB Colour Sensor', 'Colour light-to-digital sensor with IR filter and white LED', ['tcs34725', 'rgb color sensor', 'colour sensor'], { N: 'LED INT SDA SCL 3V3>3.3 GND VIN', w: 20, d: 20 });
  i2c('as7341', 'AS7341 11-Channel Spectral Sensor', 'ams visible spectrometer sensor, 11 channels', ['as7341', 'spectral sensor']);
  i2c('max30102', 'MAX30102 Pulse Oximeter & Heart-Rate Sensor', 'Red and IR LED optical sensor for SpO₂ and heart rate, I2C', ['max30102', 'heart rate sensor', 'pulse oximeter', 'spo2 sensor', 'oximeter'], { N: 'VIN SCL SDA INT IRD RD GND', w: 14, d: 13 });
  i2c('max30100', 'MAX30100 Pulse Oximeter Sensor', 'Integrated pulse oximetry and heart-rate sensor, I2C', ['max30100'], { N: 'VIN SCL SDA INT IRD RD GND', w: 14, d: 13 });
  i2c('max30205', 'MAX30205 Body Temperature Sensor', 'Clinical-grade ±0.1 °C human body temperature sensor', ['max30205', 'body temperature sensor']);
  i2c('ina226', 'INA226 Current & Power Monitor', '36 V, 16-bit bidirectional current, voltage and power monitor, I2C', ['ina226'], { N: 'VCC GND SCL SDA ALE VBS', pads: [['S', 'IN+ IN-']] });
  i2c('ina260', 'INA260 Current & Power Sensor (integrated shunt)', '15 A, 36 V current/voltage/power sensor with built-in 2 mΩ shunt', ['ina260'], { N: 'VCC GND SCL SDA ALERT VBUS', pads: [['S', 'VIN+ VIN-']] });
  i2c('ina3221', 'INA3221 3-Channel Current Monitor', 'Three-channel shunt and bus voltage monitor, I2C', ['ina3221'], { N: 'VS GND SCL SDA WAR CRI PV TC', pads: [['S', 'CH1+ CH1- CH2+ CH2- CH3+ CH3-']], w: 30 });
  i2c('ads1015', 'ADS1015 12-bit 4-Channel ADC', 'TI 12-bit I2C ADC with PGA', ['ads1015'], { N: 'VDD GND SCL SDA ADDR ALRT A0 A1 A2 A3', w: 28 });
  i2c('mcp4725', 'MCP4725 12-bit DAC Module', 'Microchip single-channel I2C DAC', ['mcp4725', 'i2c dac', 'dac module'], { N: 'VCC GND SCL SDA OUT A0' });
  i2c('pcf8591', 'PCF8591 ADC/DAC Module', '8-bit 4-channel ADC and 1 DAC with on-board LDR, thermistor and pot', ['pcf8591'], { N: 'AOUT AIN0 AIN1 AIN2 AIN3', S: 'SCL SDA GND VCC', w: 35, d: 22, color: '#1c4f9c' });
  i2c('ds3231_mini', 'DS3231 Mini RTC Module (Raspberry Pi)', 'Small DS3231 RTC with coin cell for Pi and microcontrollers', ['ds3231 mini', 'pi rtc'], { N: '3V3 SDA SCL NC GND', w: 15, d: 14 });
  i2c('ds1307_tiny', 'DS1307 Tiny RTC Module', 'I2C real-time clock with 24C32 EEPROM and CR2032 holder', ['ds1307', 'tiny rtc', 'ds1307 module'], { W: 'SQ DS SCL SDA VCC GND BAT', w: 27, d: 28, color: '#1c4f9c' });
  i2c('at24c256_mod', 'AT24C256 EEPROM Module', '32 KB I2C EEPROM board', ['at24c256 module', 'eeprom module'], { N: 'A0 A1 A2 WP', S: 'VCC GND SCL SDA' });
  i2c('ttp229_16', 'TTP229 16-Key Capacitive Touch Pad', '16-key capacitive keypad with 2-wire serial output', ['ttp229', 'touch keypad', 'capacitive keypad'], { N: 'VCC GND SCL SDO OUT1 OUT2 OUT3 OUT4 OUT5 OUT6 OUT7 OUT8', w: 50, d: 60, feature: { f: 'none' } });
  i2c('ttp226_8', 'TTP226 8-Channel Touch Sensor', '8 capacitive touch pads with one output each', ['ttp226'], { N: 'VCC GND OUT1 OUT2 OUT3 OUT4 OUT5 OUT6 OUT7 OUT8', w: 60, d: 22 });

  const ky = (id: string, name: string, desc: string, aliases: string[], tokens = 'S + -', o: Partial<ModuleOpts> = {}) =>
    mod(id, name, S, desc, aliases, { w: 18.5, d: 15, color: '#18191c', ...V5, S: tokens, feature: chipF(4, 4), ...o });
  ky('ky013_ntc', 'KY-013 Analog Temperature Module', 'NTC thermistor voltage divider giving an analog temperature signal', ['ky 013', 'ky013', 'thermistor module']);
  ky('ky024_hall', 'KY-024 Linear Hall Sensor Module', 'SS49E linear Hall sensor with comparator: analog and digital outputs', ['ky 024', 'ky024', 'linear hall module'], 'AO G + DO');
  ky('ky026_flame', 'KY-026 Flame Sensor Module', 'IR phototransistor flame detector (760–1100 nm) with analog and digital outputs', ['ky 026', 'ky026', 'flame sensor', 'fire sensor'], 'AO G + DO');
  ky('flame_3pin', 'IR Flame Sensor Module (3-pin)', 'Single IR flame detector with LM393 comparator, digital output', ['flame sensor module', 'fire detector'], 'VCC GND DO');
  mod('flame_5ch', '5-Channel IR Flame Sensor', S, 'Five IR flame detectors in an arc, analog outputs for fire-fighting robots', ['5 channel flame sensor', 'flame array'], { w: 60, d: 20, color: '#1c4f9c', ...V5, S: 'GND VCC A1 A2 A3 A4 A5 D0', feature: { f: 'eyes', dia: 5, gap: 10 } });
  ky('ky037_sound', 'KY-037 High-Sensitivity Sound Module', 'Large electret microphone with comparator: analog and digital outputs', ['ky 037', 'ky037', 'sound sensor high sensitivity'], 'AO G + DO');
  ky('sound_lm393', 'LM393 Sound Detection Module (3-pin)', 'Electret microphone with LM393 comparator, digital clap detection output', ['sound detection module', 'clap sensor'], 'OUT GND VCC');
  ky('ky031_knock', 'KY-031 Knock Sensor Module', 'Spring knock / shock switch', ['ky 031', 'knock sensor']);
  ky('ky020_tilt', 'KY-020 Tilt Switch Module', 'Ball tilt switch', ['ky 020', 'ky020', 'tilt switch module']);
  ky('sw520d_tilt', 'SW-520D Tilt Sensor Module', 'Ball tilt switch with comparator and LED, digital output', ['sw520d', 'tilt sensor'], 'VCC GND DO');
  ky('ky021_reed', 'KY-021 Mini Reed Switch Module', 'Reed switch with pull-up resistor', ['ky 021', 'reed module']);
  ky('ky025_reed', 'KY-025 Reed Switch Module', 'Reed switch with comparator, analog and digital outputs', ['ky 025', 'ky025'], 'AO G + DO');
  ky('ky003_hall', 'KY-003 Hall Magnetic Switch Module', 'A3144 Hall switch with LED', ['ky 003', 'ky003']);
  ky('ky039_heartbeat', 'KY-039 Finger Heartbeat Sensor', 'IR LED and phototransistor across a fingertip', ['ky 039', 'ky039', 'finger heartbeat sensor']);
  ky('ky008_laser', 'KY-008 Laser Transmitter Module', '650 nm 5 mW laser diode module (no lens adjust). Never aim at eyes', ['ky 008', 'ky008', 'laser module'], 'S + -', { feature: { f: 'lens', dia: 6 } });
  ky('ky005_ir_tx', 'KY-005 IR Transmitter Module', '940 nm IR LED for sending remote-control codes', ['ky 005', 'ky005', 'ir transmitter', 'ir led module']);
  ky('ky018_ldr', 'KY-018 Photoresistor Module', 'LDR voltage divider with analog output', ['ky 018', 'ky018']);
  ky('ldr_lm393', 'LDR Light Sensor Module (4-pin)', 'Photoresistor with LM393 comparator: analog and digital outputs', ['light sensor module', 'ldr module 4 pin'], 'VCC GND DO AO');
  ky('temt6000', 'TEMT6000 Ambient Light Sensor', 'Vishay phototransistor light sensor, analog output', ['temt6000'], 'VCC GND OUT');
  ky('guva_s12sd', 'GUVA-S12SD UV Sensor Module', 'UV-B photodiode with amplifier, analog output proportional to UV index', ['guva s12sd', 'uv sensor'], '- + OUT');
  ky('ml8511', 'ML8511 UV Sensor Module', 'UV light sensor (280–390 nm), analog output', ['ml8511'], '3V3 GND OUT EN', { ...V3 });
  ky('piezo_vibration', 'Piezo Vibration Sensor Module (analog)', 'Ceramic piezo disc vibration sensor with analog output', ['piezo vibration sensor', 'piezo sensor module']);
  ky('vib801s', '801S Vibration Sensor Module', 'Adjustable-sensitivity vibration sensor, analog and digital outputs', ['801s', 'vibration sensor analog'], 'VCC GND DO AO');
  ky('soil_yl69', 'YL-69 / FC-28 Soil Moisture Sensor (resistive)', 'Two-prong resistive soil probe with comparator board: analog and digital outputs', ['yl 69', 'yl69', 'fc 28', 'fc28', 'soil moisture sensor resistive', 'soil sensor'], 'VCC GND DO AO', { w: 30, d: 16 });
  ky('rain_fc37', 'FC-37 Rain Sensor', 'Rain plate with comparator board: analog and digital outputs', ['fc 37', 'fc37', 'rain sensor'], 'VCC GND DO AO', { w: 30, d: 16 });
  ky('tds_meter', 'TDS Meter (Gravity-style)', 'Total dissolved solids sensor board with waterproof probe, analog output', ['tds sensor', 'tds meter', 'water quality sensor'], 'A + -', { w: 42, d: 32 });
  ky('ph_sensor', 'pH Sensor Kit (PH-4502C)', 'pH probe amplifier with temperature output; BNC probe included', ['ph sensor', 'ph meter', 'ph4502c', 'ph 4502c'], 'TO DO PO G G V+', { w: 42, d: 32 });
  ky('turbidity', 'Turbidity Sensor Module', 'Optical water turbidity probe with analog and digital outputs', ['turbidity sensor'], 'V G OUT', { w: 30, d: 20 });
  ky('gsr_sensor', 'GSR Galvanic Skin Response Sensor', 'Skin conductance sensor with finger electrodes, analog output', ['gsr sensor', 'galvanic skin response', 'skin conductance sensor'], 'SIG NC VCC GND', { w: 24, d: 20 });
  ky('pulse_sensor', 'Pulse Sensor (optical, round)', 'Optical heart-rate sensor for a fingertip or earlobe, analog output', ['pulse sensor', 'heartbeat sensor', 'heart beat sensor'], 'S + -', { w: 16, d: 16 });
  ky('max4466', 'MAX4466 Electret Microphone Amplifier', 'Electret microphone with adjustable-gain amplifier, analog audio output', ['max4466', 'microphone amplifier'], 'OUT GND VCC', { w: 20, d: 14 });
  ky('max9814', 'MAX9814 Microphone Amplifier with AGC', 'Electret microphone with automatic gain control', ['max9814', 'agc microphone'], 'AR OUT GAIN VDD GND', { w: 25, d: 15 });
  ky('sph0645', 'SPH0645 I2S MEMS Microphone', 'Knowles digital I2S microphone breakout', ['sph0645', 'i2s microphone'], '3V GND BCLK DOUT LRCL SEL', { ...V3 });
  ky('zmpt101b', 'ZMPT101B AC Voltage Sensor', 'Isolated AC mains voltage sensor transformer with op-amp, analog output', ['zmpt101b', 'ac voltage sensor'], 'VCC OUT GND GND', { w: 50, d: 20, pads: [['N', 'AC_L~ AC_N~']] });
  ky('voltage_25v', 'Voltage Sensor Module 0–25 V', '5:1 resistor divider for measuring up to 25 V with a 5 V ADC', ['voltage sensor', '25v voltage sensor', 'voltage divider module'], 'S + -', { w: 28, d: 14, pads: [['N', 'VCC<25 GND~']] });
  ky('acs758_50a', 'ACS758 50 A Hall Current Sensor', 'Isolated bidirectional ±50 A Hall current sensor, analog output', ['acs758', 'acs758 50a', '50a current sensor'], 'VCC GND OUT', { w: 32, d: 22, pads: [['N', 'IP+~ IP-~']] });
  ky('acs758_100a', 'ACS758 100 A Hall Current Sensor', 'Isolated bidirectional ±100 A Hall current sensor', ['acs758 100a', '100a current sensor'], 'VCC GND OUT', { w: 32, d: 22, pads: [['N', 'IP+~ IP-~']] });
  ky('acs723', 'ACS723 Current Sensor', '5 A isolated low-noise current sensor', ['acs723'], 'VCC GND OUT', { pads: [['N', 'IP+~ IP-~']] });
  ky('wcs1800', 'WCS1800 Hall Current Sensor (through-hole)', 'Wire-through Hall current sensor, ±35 A, analog and threshold outputs', ['wcs1800'], 'VCC GND AO DO', { w: 30, d: 24 });
  ky('max471', 'MAX471 Current & Voltage Sensor', '3 A high-side current sense and voltage divider', ['max471'], 'AT VT GND', { pads: [['N', 'RS+~ RS-~ VIN~ GND~']] });
  mod('pzem004t', 'PZEM-004T v3 AC Energy Meter Module', S, 'Measures AC voltage, current, power, energy, frequency and power factor; TTL serial, with a current transformer', ['pzem004t', 'pzem 004t', 'energy meter', 'power meter'],
    { w: 73, d: 31, color: '#1d6b3a', ...V5, W: '5V GND RX TX', pads: [['E', 'AC_L~ AC_N~ CT1~ CT2~']], feature: chipF(10, 10) });
  mod('max31855', 'MAX31855 K-Type Thermocouple Amplifier', S, 'Cold-junction-compensated thermocouple-to-digital converter, SPI, −200 to 1350 °C', ['max31855'], { w: 25, d: 18, color: '#1c4f9c', ...V35, S: 'VIN 3Vo>3.3 GND DO CS CLK', pads: [['N', 'TC+~ TC-~']] });
  mod('max31865', 'MAX31865 PT100/PT1000 RTD Amplifier', S, 'RTD-to-digital converter for 2/3/4-wire PT100 or PT1000, SPI', ['max31865', 'pt100 amplifier', 'rtd amplifier'], { w: 28, d: 25, color: '#1c4f9c', ...V35, S: 'VIN 3V3>3.3 GND CLK SDO SDI CS RDY', pads: [['N', 'F+~ RTD+~ RTD-~ F-~']] });
  mod('ad8232', 'AD8232 ECG Heart Monitor Module', S, 'Single-lead ECG front end with lead-off detection and a 3.5 mm electrode jack', ['ad8232', 'ecg sensor', 'ecg module', 'heart monitor'], { w: 36, d: 28, color: '#b71c1c', ...V3, W: 'GND 3V3 OUTPUT LO- LO+ SDN', pads: [['E', 'RA~ LA~ RL~']] });
  mod('emg_v3', 'Muscle Sensor V3 (EMG)', S, 'Advancer-style EMG muscle sensor with rectified, smoothed output; needs ±Vs supply', ['muscle sensor', 'emg sensor', 'emg module'], { w: 25, d: 25, color: '#1f1f1f', vmax: 9, vio: 5, S: '+VS GND -VS SIG', pads: [['N', 'MID~ END~ REF~']] });
  mod('myoware2', 'MyoWare 2.0 Muscle Sensor', S, 'Wearable EMG sensor with snap electrodes; ENV, RAW and REF outputs', ['myoware', 'myoware 2', 'myoware 2.0'], { w: 52, d: 20, color: '#c62828', ...V5, pads: [['S', '+ - ENV RAW REF']], feature: { f: 'none' } });
  mod('fingerprint_as608', 'AS608 Optical Fingerprint Sensor', S, 'Optical fingerprint module storing up to 162 templates, TTL UART', ['as608', 'fingerprint sensor', 'fingerprint module'], { w: 21, d: 21, color: '#1a1a1a', ...V35, S: 'V+ TX RX GND TOUCH 3V3', feature: { f: 'lens', dia: 14 }, tall: 18 });
  mod('fingerprint_r307', 'R307 Optical Fingerprint Module', S, 'Optical fingerprint scanner, 1000 templates, UART at 57600 baud', ['r307', 'r307s', 'r305'], { w: 56, d: 20, color: '#1a1a1a', ...V5, S: '5V GND TXD RXD TOUCH 3V3', feature: { f: 'lens', dia: 15 }, tall: 20 });
  mod('fingerprint_r503', 'R503 Capacitive Fingerprint Sensor', S, 'Round capacitive fingerprint sensor with RGB ring, UART', ['r503', 'capacitive fingerprint'], { w: 28, d: 28, color: '#1a1a1a', ...V35, S: 'VCC GND TX RX WAKE 3V3', feature: { f: 'lens', dia: 22 }, tall: 18 });
  mod('rdm6300', 'RDM6300 125 kHz RFID Reader', S, 'EM4100 125 kHz RFID reader with antenna coil, UART output', ['rdm6300', '125khz rfid', 'em4100 reader'], { w: 38, d: 19, color: '#1c4f9c', ...V5, N: 'TX RX NC GND 5V', S: 'ANT1 ANT2 GND 5V LED', feature: chipF(6, 6) });
  mod('gm65_barcode', 'GM65 Barcode / QR Scanner Module', S, '1D/2D barcode and QR code scanner, UART/USB', ['gm65', 'barcode scanner', 'qr code scanner'], { w: 60, d: 44, color: '#1a1a1a', ...V5, S: 'VCC GND TX RX', feature: { f: 'lens', dia: 10 }, tall: 25 });
  mod('huskylens', 'HuskyLens AI Vision Sensor', S, 'Kendryte K210 camera with on-board face, object, line, colour and tag recognition; UART or I2C', ['huskylens', 'ai camera', 'ai vision sensor'], { w: 52, d: 44, color: '#2a2a2a', ...V35, S: 'T R - +', feature: screenF(40, 30, '#0d1a2b'), tall: 20 });
  mod('pixy2', 'Pixy2 Smart Vision Camera', S, 'Colour-signature, line-following and barcode camera with SPI/I2C/UART', ['pixy2', 'pixy cam', 'pixy'], { w: 38, d: 42, color: '#1a1a1a', ...V5, S: 'VIN GND SDA SCL MOSI MISO SCK SS', feature: { f: 'lens', dia: 12 }, tall: 20 });
  mod('ov7670', 'OV7670 Camera Module (VGA)', S, '0.3 MP CMOS camera with SCCB control and 8-bit parallel output', ['ov7670', 'camera module ov7670'], { w: 35, d: 35, color: '#1c4f9c', ...V3, rows: [['3V3 SCL VS PCLK D7 D5 D3 D1 RESET', 5, 30, 'x'], ['GND SDA HS XCLK D6 D4 D2 D0 PWDN', 5, 32.5, 'x']], feature: { f: 'lens', dia: 14 }, tall: 18 });
  mod('arducam_mini_2mp', 'ArduCAM Mini 2MP (OV2640)', S, 'SPI camera with frame buffer for microcontrollers', ['arducam', 'arducam mini', 'ov2640 spi camera'], { w: 34, d: 24, color: '#1a1a1a', ...V5, S: 'CS MOSI MISO SCK GND VCC SDA SCL', feature: { f: 'lens', dia: 10 }, tall: 16 });
  mod('openmv_h7', 'OpenMV Cam H7', S, 'MicroPython machine-vision camera with STM32H7', ['openmv', 'openmv cam'], { w: 45, d: 36, color: '#1a1a1a', ...V3, W: 'P0 P1 P2 P3 P4 P5 RST BOOT', E: 'VIN<6 GND 3V3>3.3 P9 P8 P7 P6', feature: { f: 'lens', dia: 14 }, tall: 25 });

  const uart = (id: string, name: string, desc: string, aliases: string[], tokens: string, o: Partial<ModuleOpts> = {}) =>
    mod(id, name, S, desc, aliases, { w: 25, d: 35, color: '#1c4f9c', ...V5, S: tokens, feature: { f: 'shield', w: 16, d: 12 }, ...o });
  uart('gps_neo_m8n', 'u-blox NEO-M8N GPS Module', 'Multi-GNSS (GPS, GLONASS, Galileo, BeiDou) receiver with ceramic antenna', ['neo m8n', 'neo-m8n', 'neom8n', 'gps m8n'], 'VCC RX TX GND PPS', { feature: { f: 'shield', w: 16, d: 12 } });
  uart('gps_neo_7m', 'u-blox NEO-7M GPS Module', 'GPS receiver with patch antenna, UART', ['neo 7m', 'neo-7m', 'neo7m'], 'VCC RX TX GND PPS');
  uart('gps_bn880', 'Beitian BN-880 GPS + Compass', 'GNSS receiver with HMC5883 compass for drones; UART and I2C', ['bn880', 'bn 880', 'gps compass module'], 'GND TX RX VCC SDA SCL', { w: 28, d: 28, color: '#1a1a1a' });
  uart('gps_atgm336h', 'ATGM336H GPS/BeiDou Module', 'Low-cost GNSS receiver with patch antenna', ['atgm336h'], 'VCC GND TX RX PPS', { w: 26, d: 26 });
  uart('gps_l80', 'Quectel L80 GPS Module', 'GPS receiver with integrated patch antenna', ['l80 gps', 'quectel l80'], 'VCC GND TX RX', { w: 18, d: 18 });
  uart('pms5003', 'PMS5003 Particulate Matter Sensor', 'Laser-scattering PM1.0/PM2.5/PM10 dust sensor, UART', ['pms5003', 'pm2.5 sensor', 'dust sensor', 'particulate sensor', 'pm sensor'], 'VCC GND SET RX TX RESET', { w: 50, d: 38, color: '#b0b5ba', tall: 21 });
  uart('pms7003', 'PMS7003 Particulate Matter Sensor', 'Slim laser PM2.5 sensor, UART', ['pms7003'], 'VCC GND SET RX TX RESET', { w: 48, d: 37, color: '#b0b5ba', tall: 12 });
  uart('sds011', 'SDS011 PM2.5 Sensor', 'Nova Fitness laser particulate sensor with fan', ['sds011'], 'NC PM25 5V PM10 GND RX TX', { w: 71, d: 70, color: '#2b2b2b', tall: 23 });
  uart('mhz19b', 'MH-Z19B NDIR CO2 Sensor', 'Infrared CO₂ sensor, 0–5000 ppm, UART and PWM', ['mhz19b', 'mh z19b', 'mh-z19', 'mhz19'], 'VIN GND RX TX PWM HD', { w: 33, d: 20, color: '#c9a646', tall: 9 });
  uart('gp2y1010', 'Sharp GP2Y1010AU0F Dust Sensor', 'Optical dust sensor with analog output (pulsed IR LED)', ['gp2y1010', 'gp2y1010au0f', 'sharp dust sensor'], 'V-LED LED-GND LED S-GND VO VCC', { w: 46, d: 30, color: '#2b2b2b', tall: 18 });
  uart('us100', 'US-100 Ultrasonic Sensor', 'Temperature-compensated ultrasonic ranger with UART or trigger/echo mode', ['us100', 'us 100'], 'VCC TRIG_TX ECHO_RX GND GND', { w: 45, d: 20, feature: { f: 'eyes', dia: 16, gap: 26 }, tall: 14 });
  uart('hcsr05', 'HC-SR05 Ultrasonic Sensor', 'Five-pin ultrasonic distance sensor, 2–450 cm', ['hc sr05', 'hcsr05', 'hc-sr05'], 'VCC TRIG ECHO OUT GND', { w: 45, d: 20, feature: { f: 'eyes', dia: 16, gap: 26 }, tall: 14 });
  uart('rcwl1601', 'RCWL-1601 Ultrasonic Sensor (3.3 V)', 'HC-SR04-compatible ultrasonic ranger that works from 3 to 5 V', ['rcwl1601', 'rcwl 1601', '3.3v ultrasonic'], 'VCC TRIG ECHO GND', { w: 45, d: 20, feature: { f: 'eyes', dia: 16, gap: 26 }, tall: 14 });
  uart('a02yyuw', 'A02YYUW Waterproof Ultrasonic Sensor', 'Sealed ultrasonic ranger 3–450 cm, UART output', ['a02yyuw', 'waterproof ultrasonic uart'], 'VCC GND RX TX', { w: 30, d: 30, color: '#1a1a1a', feature: { f: 'can', dia: 24, h: 18 }, tall: 20 });
  uart('maxbotix_lv_ez1', 'MaxBotix LV-MaxSonar-EZ1', 'Ultrasonic rangefinder with analog, PWM and serial outputs', ['maxbotix', 'lv ez1', 'maxsonar'], 'GND +5 TX RX AN PW BW', { w: 22, d: 20, feature: { f: 'can', dia: 16, h: 14 } });
  uart('ld2410', 'HLK-LD2410 24 GHz Human Presence Radar', 'mmWave radar that detects moving and still people; UART and OUT pin', ['ld2410', 'mmwave sensor', 'presence sensor', 'human presence sensor'], 'VCC GND TX RX OUT', { w: 22, d: 16, color: '#1a1a1a' });
  uart('ld2450', 'HLK-LD2450 24 GHz Tracking Radar', 'mmWave radar that tracks up to three people', ['ld2450'], 'VCC GND TX RX', { w: 35, d: 15, color: '#1a1a1a' });
  uart('tfmini', 'Benewake TF-Mini LiDAR', 'Single-point ToF LiDAR, 0.3–12 m, UART', ['tfmini', 'tf mini', 'tf-mini'], '5V GND TX RX', { w: 42, d: 15, color: '#1a1a1a', feature: { f: 'eyes', dia: 8, gap: 14 }, tall: 16 });
  uart('tfmini_plus', 'Benewake TF-Mini Plus LiDAR', 'IP65 single-point LiDAR, 0.1–12 m, UART/I2C', ['tfmini plus', 'tf mini plus'], '5V GND TX RX', { w: 35, d: 21, color: '#1a1a1a', feature: { f: 'eyes', dia: 8, gap: 14 }, tall: 18 });
  uart('tf02_pro', 'Benewake TF02-Pro LiDAR', 'Long-range single-point LiDAR, 0.1–40 m', ['tf02', 'tf02 pro'], '5V GND TX RX', { w: 69, d: 41, color: '#1a1a1a', feature: { f: 'eyes', dia: 12, gap: 24 }, tall: 30 });
  uart('gp2y0a02', 'Sharp GP2Y0A02YK0F IR Distance Sensor', 'Analog IR rangefinder, 20–150 cm', ['gp2y0a02', 'gp2y0a02yk0f', 'long range ir sensor'], 'VO GND VCC', { w: 44, d: 18, color: '#1a1a1a', feature: { f: 'eyes', dia: 7, gap: 20 }, tall: 21 });
  uart('gp2y0a41', 'Sharp GP2Y0A41SK0F IR Distance Sensor', 'Analog IR rangefinder, 4–30 cm', ['gp2y0a41', 'gp2y0a41sk0f', 'short range ir sensor'], 'VO GND VCC', { w: 40, d: 13, color: '#1a1a1a', feature: { f: 'eyes', dia: 6, gap: 18 }, tall: 13 });
  uart('gp2y0a710', 'Sharp GP2Y0A710K0F IR Distance Sensor', 'Analog IR rangefinder, 100–550 cm', ['gp2y0a710'], 'VO GND VCC', { w: 58, d: 20, color: '#1a1a1a', feature: { f: 'eyes', dia: 10, gap: 30 }, tall: 23 });
  uart('xkc_y25', 'XKC-Y25 Non-Contact Liquid Level Sensor', 'Capacitive level sensor that works through a plastic tank wall', ['xkc y25', 'non contact water level sensor', 'liquid level sensor'], 'VCC OUT GND MODE', { w: 28, d: 28, color: '#1a1a1a' });
  uart('apds9930', 'APDS-9930 Proximity & Light Sensor', 'Digital proximity and ambient light sensor, I2C', ['apds9930'], 'VL GND VCC SDA SCL INT', { w: 18, d: 14, color: '#6b2fa0', ...V3 });
  uart('tcs230', 'TCS230 Colour Sensor Module', '8x8 photodiode colour sensor with frequency output and 4 white LEDs', ['tcs230'], 'S0 S1 S2 S3 OUT OE VCC GND', { w: 28, d: 28 });
  uart('line_array_8', '8-Channel IR Line Sensor Array', 'Eight TCRT5000-style reflective sensors for line following, analog or digital outputs', ['line sensor array', 'qtr 8a', 'qtr8a', '8 channel line sensor', 'ir array'], 'GND VCC D1 D2 D3 D4 D5 D6 D7 D8 LED', { w: 75, d: 14, color: '#1a1a1a', feature: { f: 'eyes', dia: 4, gap: 9 } });
  uart('line_array_5', '5-Channel IR Line Tracking Sensor', 'Five reflective IR sensors with digital outputs and a front bump switch', ['5 channel line sensor', 'tcrt5000 array', 'line tracker'], 'GND 5V OUT1 OUT2 OUT3 OUT4 OUT5 CLP NEAR', { w: 70, d: 25, color: '#1c4f9c', feature: { f: 'eyes', dia: 4, gap: 14 } });
  uart('yfs201_board', 'Water Flow Sensor YF-S201 (1/2")', 'Hall-effect turbine flow meter, 1–30 L/min, pulse output', ['yf s201', 'yfs201', 'water flow sensor', 'flow meter'], 'VCC GND PULSE', { w: 60, d: 35, color: '#1a1a1a', feature: { f: 'can', dia: 25, h: 28 }, tall: 30 });
  uart('yfs401_board', 'Water Flow Sensor YF-S401 (mini)', 'Small turbine flow sensor, 0.3–6 L/min', ['yf s401', 'yfs401', 'mini flow sensor'], 'VCC GND PULSE', { w: 50, d: 22, color: '#f2f2f2', feature: { f: 'can', dia: 16, h: 20 }, tall: 22 });
  uart('float_switch', 'Float Level Switch (vertical)', 'Magnetic reed float switch for tank level, two wires', ['float switch', 'float sensor', 'water level switch'], 'A~ B~', { w: 25, d: 25, color: '#f2f2f2', feature: { f: 'can', dia: 22, h: 28 }, tall: 55 });
  uart('flex_22', 'Flex Sensor 2.2"', 'Resistive bend sensor, 25 kΩ flat to about 100 kΩ bent', ['flex sensor', 'bend sensor', 'flex sensor 2.2'], 'A~ B~', { w: 73, d: 7, color: '#3a3a3a', feature: { f: 'none' } });
  uart('flex_45', 'Flex Sensor 4.5"', 'Resistive bend sensor, 4.5 inch', ['flex sensor 4.5', 'long flex sensor'], 'A~ B~', { w: 114, d: 7, color: '#3a3a3a', feature: { f: 'none' } });
  uart('fsr406', 'FSR406 Square Force Sensor', 'Interlink 38 mm square force-sensing resistor', ['fsr406', 'force sensor square'], 'A~ B~', { w: 44, d: 44, color: '#d4b25a', feature: { f: 'none' } });
  uart('fsr408', 'FSR408 Strip Force Sensor', 'Interlink 622 mm force-sensing strip', ['fsr408', 'force sensing strip'], 'A~ B~', { w: 100, d: 10, color: '#d4b25a', feature: { f: 'none' } });

  // load cells
  for (const kg of [1, 5, 10, 20, 50, 100, 200]) {
    mod(`load_cell_${kg}kg`, `${kg} kg Load Cell (strain gauge bar)`, S, `Aluminium bar load cell, ${kg} kg, full Wheatstone bridge (E+ red, E− black, A− white, A+ green). Pair it with an HX711`,
      [`${kg}kg load cell`, `${kg} kg load cell`, ...(kg === 5 ? ['load cell', 'weight sensor', 'strain gauge'] : [])], { w: kg >= 50 ? 130 : 80, d: 13, color: '#b9bec4', pads: [['W', 'E+~ E-~ A-~ A+~']], feature: { f: 'none' } });
  }
  mod('load_cell_half_50kg', '50 kg Half-Bridge Load Cell (body scale)', S, 'Bathroom-scale half-bridge strain gauge; use four with a combinator board', ['half bridge load cell', 'body scale load cell'], { w: 34, d: 34, color: '#b9bec4', pads: [['W', 'RED~ BLACK~ WHITE~']], feature: { f: 'none' } });
}

function displays(): void {
  const D: PartCategory = 'Displays';
  const disp = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts> & { sw: number; sd: number; sc?: string }) =>
    mod(id, name, D, desc, aliases, { w: o.sw + 6, d: o.sd + 8, color: '#1c4f9c', ...V35, feature: screenF(o.sw, o.sd, o.sc), tall: 4, ...o });
  disp('oled_091', '0.91" OLED 128x32 I2C (SSD1306)', 'Small monochrome OLED, 128x32 pixels, I2C', ['0.91 oled', '128x32 oled', '0.91 inch oled'], { sw: 24, sd: 7, w: 38, d: 12, N: 'GND VCC SCL SDA', color: '#1a1a1a' });
  disp('oled_096_spi', '0.96" OLED 128x64 SPI (SSD1306, 7-pin)', 'Monochrome OLED with 4-wire SPI', ['0.96 oled spi', 'spi oled', '7 pin oled'], { sw: 22, sd: 11, w: 27, d: 28, N: 'GND VCC D0 D1 RES DC CS', color: '#1a1a1a' });
  disp('oled_096_yb', '0.96" OLED Yellow/Blue I2C', 'Two-colour (yellow top band, blue) 128x64 OLED, I2C', ['yellow blue oled', 'two color oled'], { sw: 22, sd: 11, w: 27, d: 27, N: 'GND VCC SCL SDA', color: '#1a1a1a', sc: '#0d1a3a' });
  disp('oled_13_spi', '1.3" OLED 128x64 SPI (SH1106)', 'Larger monochrome OLED with SPI', ['1.3 oled spi'], { sw: 30, sd: 15, w: 35, d: 34, N: 'GND VCC CLK MOSI RES DC CS', color: '#1a1a1a' });
  disp('oled_15_rgb', '1.5" RGB OLED 128x128 (SSD1351)', 'Full-colour 16-bit OLED, SPI', ['ssd1351', '1.5 rgb oled', 'color oled'], { sw: 27, sd: 27, w: 34, d: 40, N: 'GND VCC DIN CLK CS DC RST', color: '#1a1a1a' });
  disp('oled_242', '2.42" OLED 128x64 (SSD1309)', 'Large monochrome OLED, SPI or I2C', ['2.42 oled', 'ssd1309'], { sw: 55, sd: 28, w: 62, d: 40, N: 'GND VCC SCL SDA RES DC CS', color: '#1a1a1a' });
  disp('tft_144_st7735', '1.44" TFT 128x128 (ST7735)', 'Colour TFT LCD, SPI', ['1.44 tft', 'st7735 1.44'], { sw: 26, sd: 26, w: 32, d: 38, N: 'VCC GND CS RESET A0 SDA SCK LED', color: '#b71c1c' });
  disp('tft_18_st7735', '1.8" TFT 128x160 (ST7735) with SD slot', 'Colour TFT LCD with microSD socket, SPI', ['1.8 tft', 'st7735', 'st7735 1.8', '1.8 inch tft'], { sw: 28, sd: 35, w: 34, d: 56, W: 'LED SCK SDA A0 RESET CS GND VCC', color: '#b71c1c' });
  disp('tft_096_st7735', '0.96" IPS TFT 80x160 (ST7735)', 'Tiny colour IPS display, SPI', ['0.96 tft', '80x160 tft'], { sw: 22, sd: 11, w: 30, d: 24, N: 'GND VCC SCL SDA RES DC CS BLK', color: '#1a1a1a' });
  disp('tft_13_st7789', '1.3" IPS TFT 240x240 (ST7789)', 'Square colour IPS display, SPI, no CS pin', ['st7789', '1.3 tft', '240x240 tft', 'st7789 1.3'], { sw: 23, sd: 23, w: 28, d: 39, N: 'GND VCC SCL SDA RES DC BLK', color: '#1a1a1a' });
  disp('tft_154_st7789', '1.54" IPS TFT 240x240 (ST7789)', 'Square colour IPS display, SPI', ['1.54 tft', 'st7789 1.54'], { sw: 28, sd: 28, w: 32, d: 40, N: 'GND VCC SCL SDA RES DC CS BLK', color: '#1a1a1a' });
  disp('tft_169_st7789', '1.69" IPS TFT 240x280 (ST7789)', 'Rounded-corner IPS display used in watch projects', ['1.69 tft'], { sw: 28, sd: 33, w: 32, d: 45, N: 'GND VCC SCL SDA RES DC CS BLK', color: '#1a1a1a' });
  disp('tft_20_st7789', '2.0" IPS TFT 240x320 (ST7789)', 'Colour IPS display, SPI', ['2.0 tft', 'st7789 2.0'], { sw: 32, sd: 41, w: 38, d: 55, N: 'GND VCC SCL SDA RES DC CS BL', color: '#1a1a1a' });
  for (const [size, w, d] of [['2.4', 37, 49], ['2.8', 43, 58], ['3.2', 49, 65]] as const) {
    disp(`tft_${size.replace('.', '')}_ili9341`, `${size}" TFT 240x320 SPI with Touch (ILI9341)`, `Colour TFT with resistive touch (XPT2046) and SD slot, SPI`, [`${size} tft`, `${size} inch tft`, `ili9341 ${size}`, ...(size === '2.8' ? ['ili9341', 'touch screen', 'tft touch'] : [])],
      { sw: w, sd: d, w: w + 10, d: d + 16, W: 'VCC GND CS RESET DC SDI SCK LED SDO T_CLK T_CS T_DIN T_DO T_IRQ', color: '#b71c1c' });
  }
  disp('tft_35_ili9488', '3.5" TFT 320x480 SPI with Touch (ILI9488)', 'Large colour TFT with touch, SPI', ['3.5 tft', 'ili9488', '3.5 inch tft'], { sw: 49, sd: 74, w: 60, d: 90, W: 'VCC GND CS RESET DC SDI SCK LED SDO T_CLK T_CS T_DIN T_DO T_IRQ', color: '#b71c1c' });
  disp('tft_24_uno_shield', '2.4" TFT Touch Shield for Arduino Uno (ILI9341, 8-bit)', 'Plug-on Uno shield: 8-bit parallel TFT, resistive touch and microSD', ['2.4 tft shield', 'tft shield', 'uno tft shield'], { sw: 37, sd: 49, w: 72, d: 54, N: 'LCD_RST LCD_CS LCD_RS LCD_WR LCD_RD GND 5V 3V3', S: 'LCD_D2 LCD_D3 LCD_D4 LCD_D5 LCD_D6 LCD_D7 LCD_D0 LCD_D1 SD_SS SD_DI SD_DO SD_SCK', color: '#1a1a1a' });
  disp('tft_35_uno_shield', '3.5" TFT Shield for Arduino Uno/Mega (ILI9486)', 'Plug-on 320x480 8-bit TFT shield', ['3.5 tft shield', 'ili9486'], { sw: 49, sd: 74, w: 85, d: 56, N: 'LCD_RST LCD_CS LCD_RS LCD_WR LCD_RD GND 5V 3V3', S: 'LCD_D2 LCD_D3 LCD_D4 LCD_D5 LCD_D6 LCD_D7 LCD_D0 LCD_D1 SD_SS SD_DI SD_DO SD_SCK', color: '#1a1a1a' });
  disp('tft_gc9a01_128', '1.28" Round IPS TFT 240x240 (GC9A01)', 'Round colour display for gauges and eyes, SPI', ['1.28 round tft', 'round display'], { sw: 32, sd: 32, w: 36, d: 44, N: 'VCC GND SCL SDA DC CS RST BLK', color: '#1a1a1a' });
  for (const [model, size, w, d] of [['NX3224T024', '2.4', 37, 49], ['NX3224T028', '2.8', 43, 58], ['NX4832T035', '3.5', 49, 74], ['NX4827T043', '4.3', 95, 54], ['NX8048T050', '5.0', 108, 65], ['NX8048T070', '7.0', 154, 86]] as const) {
    disp(`nextion_${model}`, `Nextion ${size}" HMI Touch Display (${model})`, 'Smart HMI display with its own processor; design screens in the Nextion Editor and talk over UART', [model.toLowerCase(), `nextion ${size}`, ...(size === '3.5' ? ['nextion', 'hmi display'] : [])],
      { sw: w, sd: d, w: w + 12, d: d + 14, S: '5V TX RX GND', color: '#1a1a1a', ...V5 });
  }
  disp('lcd1602_parallel', '16x2 Character LCD (parallel, HD44780)', 'Classic 16-pin HD44780 LCD with backlight; use 4- or 8-bit mode', ['16x2 lcd parallel', 'lcd 16x2 without i2c', 'hd44780', 'lcd1602 parallel'], { sw: 64, sd: 14, w: 80, d: 36, N: 'VSS VDD V0 RS RW E D0 D1 D2 D3 D4 D5 D6 D7 A K', color: '#1f7a3a', sc: '#2f6f2f', ...V5 });
  disp('lcd2004_parallel', '20x4 Character LCD (parallel, HD44780)', '16-pin HD44780 20x4 LCD with backlight', ['20x4 lcd parallel', 'lcd2004 parallel'], { sw: 76, sd: 26, w: 98, d: 60, N: 'VSS VDD V0 RS RW E D0 D1 D2 D3 D4 D5 D6 D7 A K', color: '#1f7a3a', sc: '#2f4f8f', ...V5 });
  disp('lcd1602_keypad_shield', '16x2 LCD Keypad Shield for Arduino', 'Uno shield with a 16x2 LCD and five buttons on A0', ['lcd keypad shield', 'lcd shield'], { sw: 64, sd: 14, w: 80, d: 58, N: 'D4 D5 D6 D7 D8 D9 D10', S: 'A0 5V GND RST', color: '#1c4f9c', ...V5 });
  disp('lcd12864_st7920', '128x64 Graphic LCD (ST7920)', 'Monochrome graphic LCD with serial or parallel interface', ['12864 lcd', 'st7920', 'graphic lcd'], { sw: 72, sd: 40, w: 93, d: 70, N: 'VSS VDD V0 RS RW E DB0 DB1 DB2 DB3 DB4 DB5 DB6 DB7 PSB NC RST VOUT BLA BLK', color: '#1c4f9c', sc: '#2f4f8f', ...V5 });
  for (const [size, w, d] of [['1.54', 28, 28], ['2.13', 49, 24], ['4.2', 85, 64], ['7.5', 164, 98]] as const) {
    disp(`epaper_${size.replace('.', '')}`, `${size}" E-Paper Display Module (SPI)`, 'Black/white e-ink display that keeps its image without power, SPI', [`${size} epaper`, `${size} e paper`, `${size} eink`, ...(size === '4.2' ? ['e paper', 'eink', 'e ink display'] : [])],
      { sw: w, sd: d, w: w + 8, d: d + 10, W: 'VCC GND DIN CLK CS DC RST BUSY', color: '#1a1a1a', sc: '#dcdcd4' });
  }
  disp('tm1638_ledkey', 'TM1638 LED&KEY Module', '8-digit 7-segment display, 8 LEDs and 8 buttons on a 3-wire bus', ['tm1638', 'led and key'], { sw: 60, sd: 14, w: 76, d: 50, W: 'VCC GND STB CLK DIO', color: '#1c4f9c', sc: '#221010', ...V5 });
  disp('max7219_8digit', 'MAX7219 8-Digit 7-Segment Module', 'Eight 0.36" digits driven by a MAX7219, daisy-chainable SPI', ['8 digit 7 segment', 'max7219 7 segment', '8 digit display'], { sw: 60, sd: 14, w: 82, d: 15, W: 'VCC GND DIN CS CLK', E: 'VCC GND DOUT CS CLK', color: '#1c4f9c', sc: '#221010', ...V5 });
  disp('seg7_4digit_595', '4-Digit 7-Segment Display with 74HC595', 'Four 0.36" digits driven by two 74HC595s', ['74hc595 7 segment', '4 digit 595'], { sw: 30, sd: 14, w: 44, d: 22, W: 'VCC SCLK RCLK DIO GND', color: '#1c4f9c', sc: '#221010', ...V5 });
  disp('p10_led_panel', 'P10 32x16 LED Matrix Panel (HUB12)', 'Outdoor single-colour LED panel, 320 x 160 mm, HUB12 16-pin input', ['p10 panel', 'p10 led', 'led sign board'], { sw: 300, sd: 150, w: 320, d: 160, S: 'OE GND A GND B GND NC GND CLK GND SCLK GND R GND NC GND', color: '#1a1a1a', sc: '#251010', ...V5 });
  disp('hub75_64x32', '64x32 RGB LED Matrix Panel P4 (HUB75)', 'Full-colour LED matrix, 256 x 128 mm, HUB75 16-pin input; needs a 5 V 4 A supply', ['hub75', 'rgb matrix', '64x32 led matrix', 'p4 led panel'], { sw: 240, sd: 120, w: 256, d: 128, S: 'R1 G1 B1 GND R2 G2 B2 E A B C D CLK LAT OE GND', color: '#1a1a1a', sc: '#151515', ...V5 });
  for (const n of [8, 12, 16, 24, 60]) {
    const dia = { 8: 32, 12: 50, 16: 68, 24: 86, 60: 172 }[n]!;
    mod(`ws2812_ring_${n}`, `WS2812B RGB LED Ring (${n} LEDs)`, D, `Ring of ${n} addressable RGB LEDs (NeoPixel compatible), ${dia} mm`, [`${n} led ring`, `neopixel ring ${n}`, `ws2812 ring ${n}`, ...(n === 16 ? ['neopixel ring', 'led ring'] : [])],
      { w: dia, d: dia, color: '#1a1a1a', ...V5, pads: [['S', 'DIN 5V GND DOUT']], feature: { f: 'blocks', color: '#f2f2f2', n, h: 1.6 } });
  }
  mod('ws2812_matrix_8x8', 'WS2812B 8x8 RGB LED Matrix', D, '64 addressable RGB LEDs in an 8x8 grid', ['8x8 neopixel', 'neopixel matrix', 'ws2812 matrix', 'rgb led matrix 8x8'], { w: 65, d: 65, color: '#1a1a1a', ...V5, pads: [['S', 'DIN 5V GND DOUT']], feature: { f: 'blocks', color: '#f2f2f2', n: 64, h: 1.6 } });
  mod('ws2812_matrix_16x16', 'WS2812B 16x16 Flexible LED Matrix', D, '256 addressable RGB LEDs on a flexible panel, 160 mm square', ['16x16 led matrix', 'flexible led matrix'], { w: 160, d: 160, color: '#1a1a1a', ...V5, pads: [['S', 'DIN 5V GND DOUT']], feature: { f: 'blocks', color: '#f2f2f2', n: 256, h: 1.6 } });
  mod('neopixel_jewel', 'NeoPixel Jewel (7 LEDs)', D, 'Seven addressable RGB LEDs on a 23 mm disc', ['neopixel jewel', '7 led ring'], { w: 23, d: 23, color: '#1a1a1a', ...V5, pads: [['S', 'DIN 5V GND DOUT']], feature: { f: 'blocks', color: '#f2f2f2', n: 7, h: 1.6 } });
  for (const [id, name, desc, tokens, aliases] of [
    ['apa102_strip_1m', 'APA102 (DotStar) RGB LED Strip, 1 m / 60 LEDs', 'Clocked addressable LEDs with separate data and clock lines, 5 V', '5V CI DI GND', ['apa102', 'dotstar']],
    ['sk6812_rgbw_1m', 'SK6812 RGBW LED Strip, 1 m / 60 LEDs', 'Addressable RGB plus white LEDs, NeoPixel protocol, 5 V', '5V DIN GND', ['sk6812', 'rgbw strip']],
    ['ws2811_12v_strip', 'WS2811 12 V LED Strip, 5 m', 'Addressable 12 V strip, one IC per three LEDs', '12V<13 DIN GND', ['ws2811', '12v addressable strip']],
    ['led_strip_5050_12v', '5050 RGB LED Strip 12 V (non-addressable), 5 m', 'Analog RGB strip with common +12 V; drive R, G and B low with MOSFETs', '12V<13 G~ R~ B~', ['rgb led strip', '5050 strip', '12v led strip']],
    ['led_strip_white_12v', 'White LED Strip 12 V (2835), 5 m', 'Single-colour 12 V LED strip', '12V<13 GND~', ['white led strip', '12v white strip']],
    ['cob_strip_12v', 'COB LED Strip 12 V, 5 m', 'Dotless continuous chip-on-board LED strip', '12V<13 GND~', ['cob strip']],
  ] as const) {
    mod(id, name, D, desc, [...aliases], { w: 100, d: 10, color: '#f2f2f2', ...V5, pads: [['W', tokens]], feature: { f: 'blocks', color: '#fff8e1', n: 6, h: 1.6 } });
  }
}

function comms(): void {
  const C: PartCategory = 'Communication';
  mod('esp12f', 'ESP-12F Wi-Fi Module (ESP8266)', C, 'Castellated ESP8266 module with PCB antenna, 4 MB flash, 3.3 V only. Its 16 pads are shown at 2.54 mm spacing (2.0 mm on the real module)', ['esp12f', 'esp 12f', 'esp12e', 'esp-12e', 'esp8266 module'],
    { w: 16, d: 24, color: '#1a1a1a', ...V3, pads: [['W', 'RST ADC EN GPIO16 GPIO14 GPIO12 GPIO13 VCC'], ['E', 'TXD RXD GPIO5 GPIO4 GPIO0 GPIO2 GPIO15 GND']], feature: { f: 'shield', w: 12, d: 15 } });
  mod('esp_wroom_32', 'ESP32-WROOM-32E Module', C, 'Castellated dual-core ESP32 Wi-Fi and Bluetooth module, 3.3 V only. The main pads are shown at 2.54 mm spacing (1.27 mm castellations on the real module)', ['esp32 wroom', 'esp32-wroom-32', 'esp32 module', 'wroom 32'],
    { w: 18, d: 25.5, color: '#1a1a1a', ...V3, pads: [['W', 'GND 3V3 EN SENSOR_VP SENSOR_VN IO34 IO35 IO32 IO33'], ['S', 'GND IO13 SD2 IO15 IO2'], ['E', 'GND IO23 IO22 TXD0 RXD0 IO21 IO19 IO18 IO5']], feature: { f: 'shield', w: 15, d: 17 } });
  const bt = (id: string, name: string, desc: string, aliases: string[], tokens: string, o: Partial<ModuleOpts> = {}) =>
    mod(id, name, C, desc, aliases, { w: 16, d: 37, color: '#1c4f9c', vmax: 6, vio: 3.6, S: tokens, feature: chipF(10, 14), ...o });
  bt('hc06', 'HC-06 Bluetooth Serial Module (slave)', 'Classic Bluetooth SPP UART module, slave only', ['hc06', 'hc 06', 'hc-06'], 'VCC GND TXD RXD');
  bt('hc08', 'HC-08 BLE 4.0 Serial Module', 'Bluetooth Low Energy UART module', ['hc08', 'hc 08', 'hc-08'], 'STATE VCC GND TXD RXD KEY');
  bt('jdy31', 'JDY-31 Bluetooth SPP Module', 'HC-05/06 compatible Bluetooth 3.0 SPP module', ['jdy31', 'jdy 31'], 'STATE RXD TXD GND VCC EN');
  bt('hm19', 'HM-19 BLE 5.0 Module', 'Bluetooth 5 Low Energy UART module', ['hm19', 'hm 19'], 'STATE VCC GND TXD RXD BRK');
  bt('jdy40', 'JDY-40 2.4 GHz Serial Transceiver', 'Wireless UART link up to about 120 m', ['jdy40'], 'VCC RXD TXD SET CS GND', { w: 15, d: 28 });
  bt('ble_nrf52840_dongle', 'nRF52840 USB Dongle', 'Nordic Bluetooth 5 / Thread / Zigbee USB dongle with GPIO pads', ['nrf52840 dongle', 'nrf52840'], 'VBUS GND P0_13 P0_15 P0_17 P0_20', { w: 15, d: 45, color: '#1a1a1a' });
  const lora = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts>) =>
    mod(id, name, C, desc, aliases, { w: 17, d: 16, color: '#1c4f9c', ...V3, feature: { f: 'shield', w: 13, d: 12 }, ...o });
  lora('lora_ra02', 'Ai-Thinker Ra-02 LoRa Module (SX1278, 433 MHz)', 'Long-range LoRa transceiver, SPI, IPEX antenna connector', ['ra02', 'ra-02', 'sx1278 module'], { pads: [['W', 'ANT GND 3V3 RESET DIO0 DIO1 DIO2 DIO3'], ['E', 'GND DIO4 DIO5 SCK MISO MOSI NSS GND']] });
  lora('lora_rfm95w', 'HopeRF RFM95W LoRa Module (868/915 MHz)', 'LoRa transceiver, SPI', ['rfm95', 'rfm95w', 'lora 915'], { pads: [['W', 'GND MISO MOSI SCK NSS RESET DIO5 GND'], ['E', 'ANT GND DIO3 DIO4 3V3 DIO0 DIO1 DIO2']] });
  lora('lora_sx1262', 'SX1262 LoRa Module (Core1262)', 'Next-generation LoRa transceiver, SPI, lower current', ['sx1262', 'lora sx1262'], { N: '3V3 GND MISO MOSI SCK NSS RESET BUSY DIO1', w: 25, d: 20 });
  lora('lora_e32_433t20d', 'Ebyte E32-433T20D LoRa UART Module', 'LoRa with UART interface and M0/M1 mode pins, 100 mW', ['e32', 'e32 433t20d', 'lora uart'], { N: 'M0 M1 RXD TXD AUX VCC GND', w: 21, d: 36, vmax: 5.5, vio: 5.5 });
  lora('lora_e220_900t22d', 'Ebyte E220-900T22D LoRa UART Module', 'LLCC68 LoRa with UART, 160 mW', ['e220', 'e220 900t22d'], { N: 'M0 M1 RXD TXD AUX VCC GND', w: 21, d: 36, vmax: 5.5, vio: 5.5 });
  lora('cc1101', 'CC1101 Sub-GHz Transceiver (433 MHz)', 'TI sub-1 GHz radio, SPI, 2x4 header', ['cc1101'], { rows: [['VCC SI SO CSN', 4, 22, 'x'], ['GND SCK GDO2 GDO0', 4, 24.54, 'x']], w: 16, d: 30 });
  lora('nrf905', 'nRF905 433/868/915 MHz Transceiver', 'Nordic sub-GHz transceiver, SPI', ['nrf905'], { rows: [['VCC TXEN CE PWR CLK CD AM DR', 4, 28, 'x'], ['GND MISO MOSI SCK CSN NC NC NC', 4, 30.54, 'x']], w: 25, d: 34 });
  lora('rxb6_433', 'RXB6 433 MHz Superheterodyne Receiver', 'Sensitive ASK/OOK receiver for 433 MHz remotes', ['rxb6', '433mhz receiver superhet'], { S: 'GND DATA DATA VCC', w: 30, d: 14, vmax: 5.5, vio: 5.5 });
  lora('xbee_s2c', 'Digi XBee 3 / S2C Zigbee Module', 'Zigbee mesh radio, 2 mm pin pitch', ['xbee', 'xbee s2c', 'zigbee module'], { W: 'VCC DOUT DIN DIO12 RESET PWM0 DIO11 RSVD SLEEP_RQ GND', E: 'AD0 AD1 AD2 AD3 RTS AD5 VREF ON_SLEEP CTS AD4', w: 25, d: 28 });
  lora('cc2530', 'CC2530 Zigbee Module', 'TI 8051 + 2.4 GHz IEEE 802.15.4 Zigbee SoC module', ['cc2530'], { W: 'GND VCC P0_0 P0_1 P0_2 P0_3 P0_4 P0_5 P0_6 P0_7', E: 'P1_0 P1_1 P1_2 P1_3 P1_4 P1_5 P1_6 P1_7 RESET GND', w: 18, d: 30 });
  const gsm = (id: string, name: string, desc: string, aliases: string[], tokens: string, o: Partial<ModuleOpts> = {}) =>
    mod(id, name, C, desc, aliases, { w: 50, d: 45, color: '#1a1a1a', vmax: 5.5, vio: 5.5, W: tokens, feature: { f: 'shield', w: 24, d: 24 }, ...o });
  gsm('sim900a', 'SIM900A GSM/GPRS Module', '2G GSM module for SMS, calls and GPRS; needs up to 2 A bursts', ['sim900a', 'sim900', 'gsm module sim900'], 'VCC GND TXD RXD RST');
  gsm('sim800c', 'SIM800C GSM Module', 'Quad-band 2G GSM/GPRS module', ['sim800c'], 'VCC GND TXD RXD RST');
  gsm('sim7600', 'SIM7600 4G LTE Module', 'LTE Cat-1/Cat-4 module with GNSS, UART and USB', ['sim7600', '4g module', 'lte module'], 'VCC GND TXD RXD PWRKEY RST');
  gsm('a7670c', 'A7670C 4G LTE Cat-1 Module', 'Low-cost LTE module for India and Asia bands', ['a7670c', 'a7670'], 'VCC GND TXD RXD PWRKEY');
  gsm('sim7000', 'SIM7000 NB-IoT / LTE-M Module', 'Low-power cellular IoT module with GNSS', ['sim7000', 'nb iot module', 'nbiot'], 'VCC GND TXD RXD PWRKEY');
  mod('enc28j60', 'ENC28J60 Ethernet Module', C, '10BASE-T SPI Ethernet controller with RJ45 jack', ['enc28j60', 'ethernet module spi'], { w: 56, d: 34, color: '#1c4f9c', ...V3, rows: [['CLKOUT WOL SI CS VCC', 50, 8, 'y'], ['INT SO SCK RESET GND', 52.54, 8, 'y']], feature: { f: 'shield', w: 16, d: 20 } });
  mod('w5100_module', 'W5100 Ethernet Module', C, 'Hardwired TCP/IP Ethernet, SPI', ['w5100', 'w5100 module'], { w: 52, d: 26, color: '#1c4f9c', ...V5, W: 'GND 5V MOSI MISO SCK SS RST NC', feature: { f: 'shield', w: 16, d: 20 } });
  mod('max3232_db9', 'MAX3232 RS-232 to TTL Module (DB9)', C, 'RS-232 level shifter with DB9 socket, 3–5.5 V', ['max3232', 'rs232 module', 'rs232 to ttl'], { w: 33, d: 30, color: '#1c4f9c', ...V5, W: 'VCC TXD RXD GND', feature: { f: 'shield', w: 16, d: 30 } });
  mod('sn65hvd230', 'SN65HVD230 CAN Transceiver Module', C, '3.3 V CAN bus transceiver for ESP32 and STM32', ['sn65hvd230', 'can transceiver 3.3v'], { w: 22, d: 16, color: '#1c4f9c', ...V3, W: '3V3 GND CTX CRX', E: 'CANH CANL', feature: chipF(5, 4) });
  mod('tja1050', 'TJA1050 CAN Transceiver Module', C, '5 V high-speed CAN bus transceiver', ['tja1050'], { w: 22, d: 16, color: '#1c4f9c', ...V5, W: 'VCC GND CTX CRX', E: 'CANH CANL', feature: chipF(5, 4) });
  for (const [id, name, chipName, tokens, aliases] of [
    ['ch340g_usb_ttl', 'CH340G USB to TTL Serial Adapter', 'CH340G', '5V>5 VCC TXD RXD GND 3V3>3.3', ['ch340', 'ch340g', 'usb to ttl', 'usb serial adapter']],
    ['cp2102_usb_ttl', 'CP2102 USB to TTL Serial Adapter', 'CP2102', 'DTR RXD TXD VCC CTS GND', ['cp2102', 'cp2102 usb to ttl']],
    ['pl2303_usb_ttl', 'PL2303 USB to TTL Cable', 'PL2303', '5V>5 GND RXD TXD', ['pl2303']],
    ['ch340c_usb_ttl', 'CH340C USB-C to TTL Adapter (3.3/5 V)', 'CH340C', 'GND CTS 5V>5 TXD RXD DTR', ['ch340c', 'usb c to ttl']],
    ['usb_rs485', 'USB to RS-485 Adapter', 'CH340', 'A B GND', ['usb to rs485', 'rs485 usb']],
  ] as const) {
    mod(id, name, C, `USB to serial bridge (${chipName}) for programming and debugging`, [...aliases], { w: 18, d: 50, color: '#b71c1c', ...V5, S: tokens, feature: chipF(6, 6, chipName) });
  }
  mod('vs1053_mp3', 'VS1053 MP3 / Audio Codec Module', 'Communication', 'MP3/AAC/OGG/WAV decoder and recorder with headphone jack and SD socket, SPI', ['vs1053', 'mp3 decoder module'], { w: 50, d: 32, color: '#1c4f9c', ...V5, W: '5V GND CARDCS MISO MOSI SCK XRST XCS XDCS DREQ', feature: chipF(9, 9, 'VS1053') });
}

function drivers(): void {
  const D: PartCategory = 'Drivers';
  const drv = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts>) =>
    mod(id, name, D, desc, aliases, { w: 20, d: 20, color: '#b71c1c', ...V5, feature: chipF(5, 5), ...o });
  drv('drv8871', 'DRV8871 Brushed DC Motor Driver', 'Single H-bridge, 3.6 A peak, 6.5–45 V, two-pin PWM control', ['drv8871'], { N: 'GND VM~ IN1 IN2', pads: [['S', 'OUT1~ OUT2~']] });
  drv('drv8835', 'DRV8835 Dual Motor Driver Carrier', 'Dual low-voltage H-bridge, 1.2 A per channel, 0–11 V motors', ['drv8835'], { W: 'VIN GND AIN1 AIN2 BIN1 BIN2 MODE', E: 'VM~ GND AOUT1~ AOUT2~ BOUT1~ BOUT2~ VCC', vmax: 11 });
  drv('mx1508', 'MX1508 Dual DC Motor Driver', 'Tiny dual H-bridge, 1.5 A, 2–10 V', ['mx1508', 'mx 1508'], { N: 'IN1 IN2 IN3 IN4', pads: [['S', '+~ -~ MOTOR_A1~ MOTOR_A2~ MOTOR_B1~ MOTOR_B2~']], w: 24, d: 21 });
  drv('l298_mini', 'Mini L298N-Style Dual Motor Driver', 'Compact dual H-bridge for 2–10 V motors', ['mini motor driver'], { N: 'IN1 IN2 IN3 IN4', pads: [['S', '+~ -~ MA1~ MA2~ MB1~ MB2~']] });
  const step = (id: string, name: string, desc: string, aliases: string[]) =>
    drv(id, name, desc, aliases, { w: 15.2, d: 20.3, color: id.includes('tmc') ? '#1a1a1a' : '#1d6b3a', W: 'EN MS1 MS2 MS3 RST SLP STEP DIR', E: 'VMOT<36 GND 2B~ 2A~ 1A~ 1B~ VDD GND', feature: { f: 'heatsink', w: 9, d: 9, h: 6 } });
  step('tmc2208', 'TMC2208 Silent Stepper Driver (StepStick)', 'Trinamic StealthChop stepper driver, 2 A peak, UART configurable', ['tmc2208']);
  step('tmc2130', 'TMC2130 SPI Stepper Driver (StepStick)', 'Trinamic stepper driver with SPI and StallGuard', ['tmc2130']);
  step('tmc5160', 'TMC5160 High-Power Stepper Driver (StepStick)', 'Trinamic driver with external MOSFETs, up to 4.4 A', ['tmc5160']);
  step('lv8729', 'LV8729 Stepper Driver (StepStick)', '128-microstep stepper driver', ['lv8729']);
  const big = (id: string, name: string, desc: string, aliases: string[], tokens: string, pads: string, o: Partial<ModuleOpts> = {}) =>
    drv(id, name, desc, aliases, { w: 96, d: 72, color: '#1a1a1a', W: tokens, pads: [['E', pads]], feature: { f: 'heatsink', w: 50, d: 60, h: 30 }, tall: 34, ...o });
  big('tb6600', 'TB6600 Stepper Motor Driver', 'Enclosed stepper driver, 4 A, 9–42 V, opto-isolated inputs', ['tb6600', 'stepper driver tb6600'], 'ENA- ENA+ DIR- DIR+ PUL- PUL+', 'B-~ B+~ A-~ A+~ GND VCC<42');
  big('dm542', 'DM542 Digital Stepper Driver', 'Digital stepper driver, 4.2 A, 20–50 V, for NEMA 17/23', ['dm542', 'dm542t'], 'PUL+ PUL- DIR+ DIR- ENA+ ENA-', 'A+~ A-~ B+~ B-~ +VDC<50 GND');
  big('dm556', 'DM556 Digital Stepper Driver', 'Digital stepper driver, 5.6 A, 20–50 V', ['dm556'], 'PUL+ PUL- DIR+ DIR- ENA+ ENA-', 'A+~ A-~ B+~ B-~ +VDC<50 GND');
  big('md10c', 'Cytron MD10C 13 A Motor Driver', 'Single-channel 13 A brushed DC driver, 5–30 V, PWM/DIR', ['md10c', 'cytron md10c'], 'PWM DIR GND', 'POWER+<30 POWER-~ MA~ MB~', { w: 75, d: 43, color: '#1c4f9c', feature: chipF(10, 10) });
  big('zs_x11h', 'ZS-X11H Brushless (BLDC) Motor Controller', 'Sensored BLDC/hoverboard motor driver, 6–60 V, 16 A', ['zs x11h', 'bldc driver', 'hoverboard motor driver', 'brushless motor driver'], '5V EL Z_F VR SIGNAL GND', 'VCC<60 GND~ MA~ MB~ MC~ HA~ HB~ HC~', { w: 63, d: 45, color: '#1d6b3a' });
  big('sabertooth_2x12', 'Dimension Engineering Sabertooth 2x12', 'Dual 12 A regenerative motor driver, R/C, analog or serial input', ['sabertooth', 'sabertooth 2x12'], '0V 5V S1 S2', 'B+<30 B-~ M1A~ M1B~ M2A~ M2B~', { w: 65, d: 76, color: '#1c4f9c' });
  big('l298n_heatsink_big', 'High-Power Dual 7 A Motor Driver (VNH2SP30 shield)', 'Monster Moto-style dual 14 A H-bridge shield', ['vnh2sp30', 'monster moto shield'], 'A0 A1 A2 A3 D4 D5 D6 D7 D8 D9 5V GND', 'VIN<16 GND~ A1~ B1~ A2~ B2~', { w: 70, d: 54, color: '#b71c1c', feature: chipF(10, 10) });
  for (const amps of [10, 20, 40, 60, 80] as const) {
    big(`esc_${amps}a`, `${amps} A Brushless ESC (BLHeli/SimonK)`, `Electronic speed controller for brushless motors, ${amps} A, 2–${amps >= 40 ? 6 : 4}S, servo-pulse input${amps <= 40 ? ' with 5 V BEC' : ''}`,
      [`${amps}a esc`, `esc ${amps}a`, ...(amps === 40 ? ['brushless esc', 'esc'] : [])], 'SIGNAL BEC_5V>5 GND', `BAT+<${amps >= 40 ? 26 : 17} BAT-~ MOTOR_A~ MOTOR_B~ MOTOR_C~`, { w: 50, d: 25, color: '#2b5fb0', feature: { f: 'shield', w: 40, d: 20 }, tall: 8 });
  }
  big('esc_4in1_45a', '4-in-1 45 A BLHeli_32 ESC', 'Four ESCs on one 30.5 mm stack board for quadcopters, DShot', ['4 in 1 esc', '4in1 esc'], 'M1 M2 M3 M4 CURR GND', 'BAT+<26 BAT-~ M1A~ M1B~ M1C~ M2A~ M2B~ M2C~', { w: 36, d: 36, color: '#1a1a1a', feature: chipF(8, 8) });
  // relays and power switching
  for (const n of [2, 4, 8, 16]) {
    const ins = Array.from({ length: n }, (_, i) => `IN${i + 1}`).join(' ');
    const contacts = Array.from({ length: Math.min(n, 8) }, (_, i) => `NO${i + 1}~ COM${i + 1}~ NC${i + 1}~`).join(' ');
    drv(`relay_${n}ch`, `${n}-Channel 5 V Relay Module (opto-isolated)`, `${n} SRD-05VDC relays, 10 A 250 V AC contacts, active-low inputs with optocouplers`,
      [`${n} channel relay`, `${n}ch relay`, `${n} relay module`, ...(n === 4 ? ['relay board', 'multi relay'] : [])],
      { w: n === 16 ? 180 : n === 8 ? 140 : n === 4 ? 75 : 39, d: n === 16 ? 90 : 55, color: '#1c4f9c', W: `GND ${ins} VCC`, pads: [['N', contacts]], feature: { f: 'relay', n: Math.min(n, 8) }, tall: 16 });
  }
  for (const v of [12, 24]) {
    drv(`relay_1ch_${v}v`, `1-Channel ${v} V Relay Module`, `Single ${v} V coil relay, 10 A contacts, optocoupler input`, [`${v}v relay module`, `${v}v relay`], { w: 50, d: 26, color: '#1c4f9c', vmax: v + 2, vio: 5.5, W: `DC+<${v + 2} DC- IN`, pads: [['E', 'NO~ COM~ NC~']], feature: { f: 'relay', n: 1 }, tall: 16 });
  }
  drv('ssr_40da', 'SSR-40DA Solid-State Relay (40 A)', 'DC-controlled 40 A 24–380 V AC solid-state relay, 3–32 V input', ['ssr 40da', 'ssr40da', 'solid state relay 40a', 'ssr'], { w: 62, d: 45, color: '#1a1a1a', vmax: 32, vio: 32, pads: [['W', 'INPUT+ INPUT-~'], ['E', 'LOAD1~ LOAD2~']], feature: { f: 'shield', w: 40, d: 30 }, tall: 23 });
  drv('ssr_2ch', '2-Channel Solid-State Relay Module (G3MB)', 'Two 2 A AC SSRs with zero-cross switching', ['2 channel ssr'], { w: 40, d: 55, color: '#b71c1c', N: 'DC+ DC- CH1 CH2', pads: [['S', 'SW1~ SW1_2~ SW2~ SW2_2~']], feature: { f: 'relay', n: 2 } });
  drv('irf520_module', 'IRF520 MOSFET Driver Module', 'Low-side MOSFET switch board for DC loads up to 24 V (IRF520 needs about 10 V gate for full current)', ['irf520 module', 'mosfet module'], { w: 33, d: 24, color: '#b71c1c', S: 'SIG VCC GND', pads: [['N', 'VIN<24 GND~ V+~ V-~']], feature: { f: 'heatsink', w: 10, d: 5, h: 15 } });
  drv('xy_mos', 'XY-MOS Dual MOSFET Trigger Switch (15 A)', 'Dual-MOSFET PWM switch, 5–36 V, 15 A, logic-level trigger', ['xy mos', 'xy-mos', 'dual mosfet module'], { w: 34, d: 17, color: '#1c4f9c', vmax: 36, pads: [['W', 'TRIG GND~'], ['E', 'DC+ DC-~ OUT+~ OUT-~']] });
  drv('ac_dimmer', 'AC Light Dimmer Module (zero-cross, triac)', 'Phase-control dimmer for AC lamps and heaters; zero-cross output and PWM gate input. Mains voltage', ['ac dimmer', 'light dimmer module', 'robotdyn dimmer'], { w: 50, d: 30, color: '#1c4f9c', S: 'VCC GND Z_C PWM', pads: [['N', 'AC_IN~ AC_IN2~ LOAD~ LOAD2~']], feature: { f: 'heatsink', w: 10, d: 5, h: 15 } });
  drv('pwm_led_driver', 'Constant-Current LED Driver (PT4115)', 'Buck LED driver, 1.2 A, 6–30 V, PWM dimming', ['pt4115', 'led driver', 'constant current led driver'], { w: 25, d: 18, color: '#1c4f9c', vmax: 30, pads: [['W', 'VIN<30 GND~ DIM'], ['E', 'LED+~ LED-~']] });
  drv('servo_shield_pca9685', '16-Channel Servo Shield for Arduino (PCA9685)', 'Uno shield version of the PCA9685 servo driver with terminal block for servo power', ['servo shield'], { w: 68, d: 53, color: '#1c4f9c', S: 'SDA SCL 5V GND VIN', pads: [['N', 'V+~ GND~']], feature: chipF(6, 6, 'PCA9685') });
}

function power(): void {
  const P: PartCategory = 'Power';
  const pm = (id: string, name: string, desc: string, aliases: string[], o: Partial<ModuleOpts>) =>
    mod(id, name, P, desc, aliases, { w: 43, d: 21, color: '#1c4f9c', vmax: 40, vio: 40, feature: { f: 'coil', dia: 10 }, ...o });
  pm('xl6009', 'XL6009 Boost Converter Module', 'Adjustable step-up converter, 3–32 V in, 5–35 V out, 4 A switch', ['xl6009', 'boost converter', 'step up converter'], { pads: [['W', 'IN+<32 IN-'], ['E', 'OUT+~ OUT-~']], w: 48 });
  pm('xl4015', 'XL4015 5 A Buck Converter (CC/CV)', 'Step-down with adjustable voltage and current limit, 4–38 V in', ['xl4015', '5a buck converter'], { pads: [['W', 'IN+<38 IN-'], ['E', 'OUT+~ OUT-~']], w: 54, d: 23 });
  pm('xl4016', 'XL4016 8 A Buck Converter', 'High-current step-down converter, 4–40 V in', ['xl4016'], { pads: [['W', 'IN+<40 IN-'], ['E', 'OUT+~ OUT-~']], w: 65, d: 37 });
  pm('lm2577_boost', 'LM2577 Boost Converter Module', 'Adjustable step-up converter, 3.5–35 V', ['lm2577'], { pads: [['W', 'IN+<35 IN-'], ['E', 'OUT+~ OUT-~']], w: 48, d: 24 });
  pm('xl6019_buckboost', 'XL6019 Buck-Boost Converter', 'Automatic step-up/step-down, 5–32 V in, 1.25–26 V out', ['xl6019', 'buck boost converter'], { pads: [['W', 'IN+<32 IN-'], ['E', 'OUT+~ OUT-~']], w: 60, d: 30 });
  pm('ltc3780', 'LTC3780 Buck-Boost Converter (10 A)', 'High-power automatic buck-boost, 5–32 V in, 1–30 V out', ['ltc3780'], { pads: [['W', 'IN+<32 IN-'], ['E', 'OUT+~ OUT-~']], w: 60, d: 50 });
  pm('mini360', 'Mini-360 Buck Converter', 'Tiny adjustable step-down, 4.75–23 V in, 1.8 A', ['mini 360', 'mini360', 'mini buck converter'], { pads: [['W', 'IN+<23 IN-'], ['E', 'OUT+~ OUT-~']], w: 17, d: 11 });
  pm('ams1117_5v', 'AMS1117-5.0 Regulator Module', 'Linear 5 V 800 mA regulator board', ['ams1117 5v'], { pads: [['W', 'VIN<15 GND'], ['E', 'VOUT>5 GND~']], w: 26, d: 11, feature: chipF(6, 3.5, '1117') });
  pm('lm317_module', 'LM317 Adjustable Regulator Module', 'Linear 1.25–37 V adjustable regulator board with trimmer', ['lm317 module', 'adjustable regulator module'], { pads: [['W', 'IN+<40 IN-'], ['E', 'OUT+~ OUT-~']], w: 44, d: 20, feature: { f: 'heatsink', w: 10, d: 5, h: 15 } });
  pm('dc_dc_display', 'Adjustable Buck Converter with Voltmeter (LM2596)', 'Step-down converter with LED voltage display', ['buck converter with display'], { pads: [['W', 'IN+<40 IN-'], ['E', 'OUT+~ OUT-~']], w: 66, d: 36, feature: screenF(25, 12, '#2a0b0b') });
  pm('b0505s', 'B0505S Isolated DC-DC Converter (1 W)', '5 V to isolated 5 V, 200 mA, SIP-4', ['b0505s', 'isolated dc dc'], { pads: [['S', 'GND VIN<5.5 0V +VO>5']], w: 12, d: 7, color: '#1a1a1a', feature: { f: 'none' } });
  pm('hlk_pm01', 'Hi-Link HLK-PM01 AC-DC 5 V 3 W', 'Encapsulated mains to 5 V 600 mA power module. Mains voltage on the AC pins', ['hlk pm01', 'hlk-pm01', 'hi link', 'ac to dc 5v'], { pads: [['W', 'AC1~ AC2~'], ['E', '-VO +VO>5']], w: 34, d: 20, color: '#1a1a1a', feature: { f: 'none' }, tall: 15 });
  pm('hlk_pm03', 'Hi-Link HLK-PM03 AC-DC 3.3 V 3 W', 'Encapsulated mains to 3.3 V power module. Mains voltage on the AC pins', ['hlk pm03', 'hlk-pm03'], { pads: [['W', 'AC1~ AC2~'], ['E', '-VO +VO>3.3']], w: 34, d: 20, color: '#1a1a1a', feature: { f: 'none' }, tall: 15 });
  pm('hlk_5m05', 'Hi-Link HLK-5M05 AC-DC 5 V 5 W', 'Encapsulated mains to 5 V 1 A power module', ['hlk 5m05', 'hlk-5m05'], { pads: [['W', 'AC1~ AC2~'], ['E', '-VO +VO>5']], w: 38, d: 23, color: '#1a1a1a', feature: { f: 'none' }, tall: 18 });
  for (const [model, v, a, w, d, h] of [['LRS-35-5', 5, 7, 99, 82, 30], ['LRS-35-12', 12, 3, 99, 82, 30], ['LRS-50-12', 12, 4.2, 99, 82, 30], ['LRS-100-12', 12, 8.5, 129, 97, 30], ['LRS-150-24', 24, 6.5, 159, 97, 30], ['LRS-350-12', 12, 29, 215, 115, 30], ['LRS-350-24', 24, 14.6, 215, 115, 30], ['S-120-12', 12, 10, 199, 98, 38]] as const) {
    pm(`smps_${model}`, `Mean Well ${model} Switching Power Supply (${v} V ${a} A)`, `Enclosed AC-DC power supply, 100–240 V AC in, ${v} V ${a} A out. Mains voltage on L/N`, [model.toLowerCase(), `${v}v ${a}a power supply`, `${v}v smps`, ...(model === 'LRS-100-12' ? ['smps', 'switching power supply', '12v power supply'] : [])],
      { pads: [['W', `L~ N~ FG~ COM- COM- V+>${v} V+>${v}`]], w, d, color: '#b9bec4', feature: { f: 'none' }, tall: h });
  }
  pm('battery_shield_18650', '18650 Battery Shield V3 (USB charge + 5 V/3 V out)', 'Single-cell holder with charger, protection, 5 V USB and 3 V/5 V header outputs', ['18650 shield', 'battery shield'], { N: '3V>3 3V>3 GND GND 5V>5 5V>5', w: 98, d: 30, color: '#1a1a1a', feature: { f: 'can', dia: 18, h: 18 }, tall: 20 });
  pm('tp5100', 'TP5100 2S/1S Li-ion Charger (2 A)', 'Switching charger for one or two Li-ion cells, 5–18 V in', ['tp5100', '2s charger'], { pads: [['W', 'VIN<18 GND'], ['E', 'BAT+~ BAT-~']], w: 25, d: 20 });
  pm('ip5306', 'IP5306 Power-Bank Module (2.1 A)', 'Li-ion charge and 5 V boost module for power banks', ['ip5306', 'power bank module'], { pads: [['W', 'BAT+ BAT-'], ['E', 'VOUT>5 GND~']], w: 26, d: 16 });
  pm('cn3791_mppt', 'CN3791 MPPT Solar Charger (6/9/12 V panel)', 'Single-cell Li-ion charger with maximum-power-point tracking for small solar panels', ['cn3791', 'mppt charger', 'solar charger'], { pads: [['W', 'SOLAR+<28 SOLAR-'], ['E', 'BAT+~ BAT-~']], w: 32, d: 25 });
  pm('bms_1s', '1S Li-ion Protection Board (DW01)', 'Over-charge, over-discharge and short protection for one cell, 3 A', ['1s bms', 'dw01', 'battery protection board'], { pads: [['W', 'B+ B-'], ['E', 'P+~ P-~']], w: 30, d: 4.5 });
  pm('bms_4s_40a', '4S 40 A Li-ion BMS with Balance', 'Protection board for four Li-ion cells in series, 40 A', ['4s bms', 'bms 4s'], { pads: [['W', 'B- B1 B2 B3 B+'], ['E', 'P+~ P-~']], w: 60, d: 45 });
  pm('pd_trigger', 'USB-C PD Trigger (ZY12PDN)', 'Negotiates 5/9/12/15/20 V from a USB-C Power Delivery charger', ['pd trigger', 'usb c pd', 'zy12pdn', 'usb pd decoy'], { pads: [['E', 'VOUT+~ VOUT-~']], w: 28, d: 10, feature: { f: 'none' } });
  pm('usbc_breakout', 'USB-C Female Breakout Board', 'USB-C receptacle with 5.1 kΩ CC pull-downs, 5 V power and data pins', ['usb c breakout', 'type c breakout', 'usb c connector board'], { N: 'VBUS>5 GND CC1 CC2 D+ D-', w: 18, d: 16, feature: { f: 'shield', w: 9, d: 7 } });
  pm('microusb_breakout', 'Micro-USB Breakout Board', 'Micro-USB socket broken out to 2.54 mm pins', ['micro usb breakout'], { N: 'VCC>5 D- D+ ID GND', w: 16, d: 14, feature: { f: 'shield', w: 8, d: 5 } });
  pm('usba_breakout', 'USB-A Female Breakout Board', 'USB-A socket for powering USB gadgets', ['usb a breakout', 'usb female board'], { N: 'VBUS~ D- D+ GND', w: 20, d: 18, feature: { f: 'shield', w: 13, d: 14 } });
  pm('volt_amp_meter', 'DC Voltmeter-Ammeter 0–100 V / 10 A', 'Dual LED panel meter with built-in shunt', ['voltmeter ammeter', 'panel meter', 'volt amp meter'], { pads: [['W', 'VCC<30 GND V_IN<100 I_IN I_COM']], w: 48, d: 29, color: '#1a1a1a', feature: screenF(40, 22, '#2a0b0b') });
  pm('voltmeter_028', '0.28" 3-Wire DC Voltmeter (0–100 V)', 'Tiny LED voltmeter powered separately from the measured voltage', ['voltmeter', 'mini voltmeter'], { pads: [['W', 'VCC<30 GND V_IN<100']], w: 23, d: 15, color: '#1a1a1a', feature: screenF(20, 9, '#2a0b0b') });
  pm('batt_indicator', 'Li-ion Battery Level Indicator (1S–8S)', 'Four-LED or LCD battery capacity indicator', ['battery level indicator', 'battery indicator'], { pads: [['W', 'B+<36 B-']], w: 45, d: 20, color: '#1a1a1a', feature: screenF(30, 12, '#0b2a0b') });
  pm('mb102_dual', 'Breadboard Power Supply (AMS1117 dual 3.3/5 V)', 'Plugs on a breadboard: barrel jack or USB in, 3.3 V and 5 V rails', ['breadboard power supply 3.3v'], { N: '5V>5 GND 3V3>3.3 GND', S: '5V>5 GND 3V3>3.3 GND', w: 53, d: 33, color: '#b71c1c', feature: chipF(6, 4) });
}

function upsideDownLabs(): void {
  const S: PartCategory = 'Sensors';
  const note = 'Upside Down Labs open-source bio-potential hardware (docs.upsidedownlabs.tech).';
  mod('udl_bioamp_exg_pill', 'Upside Down Labs BioAmp EXG Pill', S, `${note} One-channel analog front end for ECG, EMG, EOG and EEG; 3.3 or 5 V; 25.4 x 10 mm. Pads VCC, GND, OUT; electrode inputs IN+, IN−, REF (JST PH cable)`,
    ['bioamp exg pill', 'exg pill', 'bioamp pill', 'eeg sensor', 'eog sensor', 'exg sensor', 'brain computer interface sensor', 'bci sensor'],
    { w: 25.4, d: 10, color: '#1a1a1a', ...V5, pads: [['W', 'VCC GND OUT'], ['E', 'IN+~ IN-~ REF~']], feature: chipF(4, 4) });
  mod('udl_muscle_bioamp_candy', 'Upside Down Labs Muscle BioAmp Candy', S, `${note} One-channel EMG sensor, gain 2420, 72–720 Hz band-pass, 35 x 15 mm. Pads VCC, GND, OUT; electrodes IN+, IN−, REF`,
    ['muscle bioamp candy', 'bioamp candy', 'emg candy'], { w: 35, d: 15, color: '#c2185b', ...V5, pads: [['W', 'VCC GND OUT'], ['E', 'IN+~ IN-~ REF~']], feature: chipF(4, 4) });
  mod('udl_heart_bioamp_candy', 'Upside Down Labs Heart BioAmp Candy', S, `${note} One-channel ECG sensor, gain 2157, 0.5–34 Hz band-pass, 2.7–5 V, 35 x 15 mm. Pads VCC, GND, OUT; electrodes IN+, IN−, REF`,
    ['heart bioamp candy', 'ecg candy'], { w: 35, d: 15, color: '#b71c1c', vmax: 5.5, vio: 5.5, pads: [['W', 'VCC GND OUT'], ['E', 'IN+~ IN-~ REF~']], feature: chipF(4, 4) });
  mod('udl_muscle_bioamp_patchy', 'Upside Down Labs Muscle BioAmp Patchy', S, `${note} Wearable one-channel EMG sensor with snap connectors, gain 2420, 5 V, 47 x 14 mm. VCC, GND, OUT and a reference lead`,
    ['muscle bioamp patchy', 'bioamp patchy', 'patchy'], { w: 47, d: 14, color: '#1a1a1a', ...V5, pads: [['W', 'VCC GND OUT'], ['E', 'REF~']], feature: { f: 'eyes', dia: 6, gap: 16 } });
  mod('udl_muscle_bioamp_biscute', 'Upside Down Labs Muscle BioAmp BisCute', S, `${note} DIY-kit EMG sensor, gain 2420, 72–720 Hz, 30 x 45 mm. Pads VCC, GND, OUT; electrodes IN+, IN−, REF`,
    ['muscle bioamp biscute', 'bioamp biscute', 'biscute'], { w: 30, d: 45, color: '#6a1b9a', ...V5, pads: [['W', 'VCC GND OUT'], ['E', 'IN+~ IN-~ REF~']], feature: chipF(6, 6) });
  mod('udl_muscle_bioamp_shield', 'Upside Down Labs Muscle BioAmp Shield v0.3', S, `${note} Arduino Uno shield: one-channel EMG (gain 2420, 72–720 Hz), LED bar, two buttons, STEMMA I2C/analog/digital ports, 3.5 mm jack and 9 V snap. 60 x 53 mm. Simplified to the Uno signals it uses`,
    ['muscle bioamp shield', 'bioamp shield', 'emg shield'], { w: 60, d: 53, color: '#1a1a1a', ...V5, S: 'GND 5V A0 A2 D6 SDA SCL', pads: [['N', 'IN+~ IN-~ REF~']], feature: { f: 'blocks', color: '#e53935', n: 6, h: 2 } });
}

export function registerModules(): void {
  sensors();
  displays();
  comms();
  drivers();
  power();
  upsideDownLabs();
}
