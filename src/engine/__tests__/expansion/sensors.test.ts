import { describe, expect, it } from 'vitest';
import { SENSOR_PARTS } from '../../../catalog/expansion/sensors';
import { PARTS_CATALOG, getPinSpec } from '../../../catalog/partsCatalog';
import { SENSOR_KINDS, type SensorKind } from '../../../schema/kinds/sensors';
import { DEFAULT_ARENA_CONFIG, type ComponentInstance, type ComponentKind, type StudioProject } from '../../../schema/projectSchema';
import { analyzeCircuit } from '../../circuit';
import { PART_BUILDERS } from '../../../viewport/parts';

function bench(
  comps: ReadonlyArray<readonly [string, ComponentKind]>,
  wires: ReadonlyArray<readonly [readonly [string, string], readonly [string, string]]>,
): StudioProject {
  return {
    version: 1,
    name: 'lane-c-sensor-bench',
    description: '',
    components: comps.map(
      ([id, kind], idx): ComponentInstance => ({
        id,
        kind,
        label: id,
        position: [idx * 10, 0, 0],
        rotationY: 0,
      }),
    ),
    wires: wires.map(([from, to], idx) => ({
      id: `w${idx}`,
      from: { componentId: from[0], pinId: from[1] },
      to: { componentId: to[0], pinId: to[1] },
      color: '#d83a3a',
    })),
    code: '',
    obstacles: [],
    arena: DEFAULT_ARENA_CONFIG,
    faults: {
      leftMotorScale: 1,
      rightMotorScale: 1,
      minStartPwm: 0,
      gyroDriftDegPerSec: 0,
      floorFriction: 1,
      usNoiseCm: 0,
    },
    circuitProtection: true,
  };
}

// Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
describe('parts expansion, lane C: sensors and power modules', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(SENSOR_PARTS).sort()).toEqual([...SENSOR_KINDS].sort());
    for (const kind of SENSOR_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((SENSOR_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(PARTS_CATALOG[kind].simulated, kind).toBe(false);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });

  it('keeps unique pin ids and valid footprint bounds on every sensor/power part', () => {
    for (const kind of SENSOR_KINDS as readonly SensorKind[]) {
      const spec = SENSOR_PARTS[kind];
      const ids = spec.pins.map((p) => p.id);
      expect(new Set(ids).size, kind).toBe(ids.length);
      for (const pin of spec.pins) {
        expect(Math.abs(pin.localPos[0]), `${kind}.${pin.id} x`).toBeLessThanOrEqual(spec.sizeCm[0] / 2 + 2.5);
        expect(Math.abs(pin.localPos[2]), `${kind}.${pin.id} z`).toBeLessThanOrEqual(spec.sizeCm[2] / 2 + 2.5);
        expect(pin.localPos[1], `${kind}.${pin.id} y`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('gives Batch 1 parts accurate 2.54 mm headers, contacts, and voltage ratings', () => {
    // FC-51 right-angle south header points +Z on 2.54 mm pitch
    const fc51 = SENSOR_PARTS.fc51_ir_obstacle;
    expect(fc51.pins.map((p) => p.id)).toEqual(['OUT', 'GND', 'VCC']);
    expect(fc51.pins.every((p) => p.contact === 'header')).toBe(true);
    expect(fc51.pins[0]?.dir).toEqual([0, 0, 1]);
    expect((fc51.pins[1]!.localPos[0] - fc51.pins[0]!.localPos[0]) * 10).toBeCloseTo(2.54, 3);

    // VL53L1X Pololu #3415: shifted I2C (5.5 V), unshifted XSHUT/GPIO1 (3.6 V)
    expect(getPinSpec('vl53l1x', 'SDA')?.maxVoltage).toBe(5.5);
    expect(getPinSpec('vl53l1x', 'XSHUT')?.maxVoltage).toBe(3.6);

    // BNO055 Adafruit #2472: shifted SDA/SCL/RST (5.5 V), 3.3 V mode/int/adr pins
    expect(getPinSpec('bno055', 'SDA')?.maxVoltage).toBe(5.5);
    expect(getPinSpec('bno055', 'RST')?.maxVoltage).toBe(5.5);
    expect(getPinSpec('bno055', 'INT')?.maxVoltage).toBe(3.6);

    // Tying an unshifted 3.3 V-max pin directly to 5 V triggers an overvoltage diagnostic
    const mpuOvervolt = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['imu', 'mpu9250'],
        ],
        [
          [['uno', '5V'], ['imu', 'VCC']],
          [['uno', 'GND'], ['imu', 'GND']],
          [['uno', '5V'], ['imu', 'NCS']],
        ],
      ),
    );
    expect(mpuOvervolt.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    const bnoClean = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['imu', 'bno055'],
        ],
        [
          [['uno', '5V'], ['imu', 'VIN']],
          [['uno', 'GND'], ['imu', 'GND']],
          [['uno', '5V'], ['imu', 'RST']],
          [['uno', 'A4'], ['imu', 'SDA']],
          [['uno', 'A5'], ['imu', 'SCL']],
        ],
      ),
    );
    expect(bnoClean.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
  });

  it('gives Batch 2 parts accurate leads, RA headers, and strict 3.3 V BMP280 rating', () => {
    const ds = SENSOR_PARTS.ds18b20;
    expect(ds.pins.map((p) => p.id)).toEqual(['VCC', 'DQ', 'GND']);
    expect(ds.pins.every((p) => p.contact === 'lead')).toBe(true);

    const ldr = SENSOR_PARTS.ldr_photoresistor;
    expect(ldr.pins.map((p) => p.id)).toEqual(['AO', 'DO', 'GND', 'VCC']);
    expect(ldr.pins.every((p) => p.contact === 'header')).toBe(true);
    expect(ldr.pins[0]?.dir).toEqual([0, 0, 1]);
    expect((ldr.pins[1]!.localPos[0] - ldr.pins[0]!.localPos[0]) * 10).toBeCloseTo(2.54, 3);

    const sharp = SENSOR_PARTS.sharp_gp2y0a21;
    expect(sharp.pins.map((p) => p.id)).toEqual(['VO', 'GND', 'VCC']);
    expect(sharp.pins.every((p) => p.contact === 'lead')).toBe(true);

    // BMP280 (3.3 V only, no LDO): wiring VCC to 5 V Uno triggers overvoltage vs clean on ESP32 3V3
    const bmp5v = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['baro', 'bmp280'],
        ],
        [
          [['uno', '5V'], ['baro', 'VCC']],
          [['uno', 'GND'], ['baro', 'GND']],
        ],
      ),
    );
    expect(bmp5v.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    const bmp3v = analyzeCircuit(
      bench(
        [
          ['esp', 'esp32_devkit'],
          ['baro', 'bmp280'],
        ],
        [
          [['esp', '3V3'], ['baro', 'VCC']],
          [['esp', 'GND'], ['baro', 'GND']],
        ],
      ),
    );
    expect(bmp3v.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
  });

  it('gives Batch 3 parts accurate contacts, high-side bus bridging, and heater draw', () => {
    // MQ-2 gas heater draw (~150 mA) and sideways east RA header
    expect(SENSOR_PARTS.mq2_gas.idleCurrentMa).toBeGreaterThanOrEqual(150);
    expect(SENSOR_PARTS.mq2_gas.pins[0]?.dir).toEqual([1, 0, 0]);
    expect(SENSOR_PARTS.mq2_gas.pins.every((p) => p.contact === 'header')).toBe(true);

    // Capacitive soil moisture spear exposes 3 north-pointing leads
    expect(SENSOR_PARTS.soil_moisture_cap.pins.map((p) => p.id)).toEqual(['GND', 'VCC', 'AOUT']);
    expect(SENSOR_PARTS.soil_moisture_cap.pins.every((p) => p.contact === 'lead')).toBe(true);

    // INA219 bridges screw terminals BUS_MINUS / BUS_PLUS to VIN- / VIN+ header pins (rated up to 26 V)
    expect(SENSOR_PARTS.ina219.internal).toContainEqual(['VIN-', 'BUS_MINUS']);
    expect(SENSOR_PARTS.ina219.internal).toContainEqual(['VIN+', 'BUS_PLUS']);
    expect(getPinSpec('ina219', 'BUS_PLUS')?.contact).toBe('lead');
    expect(getPinSpec('ina219', 'BUS_PLUS')?.maxVoltage).toBe(26);
  });

  it('gives Batch 4 sensors and 1S 18650 holder accurate contacts and power rail voltage', () => {
    expect(getPinSpec('acs712', 'IP_POS')?.contact).toBe('lead');
    expect(getPinSpec('hall_a3144', 'OUT')?.dir).toEqual([-1, 0, 0]);
    expect(getPinSpec('ky038_sound', 'DO')?.dir).toEqual([1, 0, 0]);
    expect(getPinSpec('vs1838b_ir_rx', 'OUT')?.dir).toEqual([1, 0, 0]);

    const bat = SENSOR_PARTS.battery_1s_18650;
    expect(bat.category).toBe('Power');
    expect(bat.idleCurrentMa).toBe(0);
    expect(bat.peakCurrentMa).toBe(0);
    expect(bat.pins.map((p) => p.id)).toEqual(['BAT_POS', 'GND']);

    // 1S 18650 cell cleanly powers 3.3-5.5 V sensors (like VL53L1X) with zero overvoltage
    const batTest = analyzeCircuit(
      bench(
        [
          ['bat', 'battery_1s_18650'],
          ['tof', 'vl53l1x'],
        ],
        [
          [['bat', 'BAT_POS'], ['tof', 'VIN']],
          [['bat', 'GND'], ['tof', 'GND']],
        ],
      ),
    );
    expect(batTest.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
  });

  it('gives Batch 5 power modules accurate 9 V / 5 V regulation and wide RCWL-0516 VIN tolerance', () => {
    expect(SENSOR_PARTS.battery_9v_snap.category).toBe('Power');
    expect(SENSOR_PARTS.lm7805.category).toBe('Power');
    expect(SENSOR_PARTS.mp1584_buck.category).toBe('Power');
    expect(SENSOR_PARTS.dc_barrel_jack.category).toBe('Power');

    // Connecting 9 V directly to a 5.5 V sensor (VL53L1X) warns; stepping through MP1584 (set to 5.0 V) is clean
    const direct9v = analyzeCircuit(
      bench(
        [
          ['bat9', 'battery_9v_snap'],
          ['tof', 'vl53l1x'],
        ],
        [
          [['bat9', 'BAT_POS'], ['tof', 'VIN']],
          [['bat9', 'GND'], ['tof', 'GND']],
        ],
      ),
    );
    expect(direct9v.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    const viaBuck = analyzeCircuit(
      bench(
        [
          ['bat9', 'battery_9v_snap'],
          ['buck', 'mp1584_buck'],
          ['radar', 'rcwl0516_radar'],
          ['tof', 'vl53l1x'],
        ],
        [
          [['bat9', 'BAT_POS'], ['buck', 'IN_POS']],
          [['bat9', 'GND'], ['buck', 'IN_NEG']],
          [['bat9', 'BAT_POS'], ['radar', 'VIN']],
          [['bat9', 'GND'], ['radar', 'GND']],
          [['buck', 'OUT_POS'], ['tof', 'VIN']],
          [['buck', 'OUT_NEG'], ['tof', 'GND']],
        ],
      ),
    );
    expect(viaBuck.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
  });

  it('enforces Batch 6 voltage ratings: 12 V AM312 VIN and 3.3 V signal limits on ADXL345 / TF-Luna', () => {
    const am312On12v = analyzeCircuit(
      bench(
        [
          ['src', 'dc_barrel_jack'],
          ['bat9', 'battery_9v_snap'],
          ['pir', 'am312_pir'],
          ['vib', 'sw420_vibration'],
        ],
        [
          [['bat9', 'BAT_POS'], ['pir', 'VCC']],
          [['bat9', 'GND'], ['pir', 'GND']],
        ],
      ),
    );
    expect(am312On12v.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

    const adxl5vBus = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['acc', 'adxl345'],
        ],
        [
          [['uno', '5V'], ['acc', 'VCC']],
          [['uno', 'GND'], ['acc', 'GND']],
          [['uno', '5V'], ['acc', 'CS']],
        ],
      ),
    );
    const overvolt = adxl5vBus.diagnostics.find((d) => d.id.startsWith('overvolt'));
    expect(overvolt).toBeDefined();

    const tfLuna5vRx = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['lidar', 'tfluna_lidar'],
        ],
        [
          [['uno', '5V'], ['lidar', 'VCC_5V']],
          [['uno', 'GND'], ['lidar', 'GND']],
          [['uno', '5V'], ['lidar', 'RXD_SDA']],
        ],
      ),
    );
    expect(tfLuna5vRx.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);
  });

  it('enforces Batch 7 ratings: MLX90614 3.3 V I2C limit, AHT20 native 5 V, TCS3200 rail bridge, MQ-135 heater', () => {
    const aht5v = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['aht', 'aht20'],
        ],
        [
          [['uno', '5V'], ['aht', 'VIN']],
          [['uno', 'GND'], ['aht', 'GND']],
          [['uno', '5V'], ['aht', 'SDA']],
        ],
      ),
    );
    expect(aht5v.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

    const mlx5vBus = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['ir', 'mlx90614'],
        ],
        [
          [['uno', '5V'], ['ir', 'VIN']],
          [['uno', 'GND'], ['ir', 'GND']],
          [['uno', '5V'], ['ir', 'SDA']],
        ],
      ),
    );
    expect(mlx5vBus.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    // TCS3200 bridges VCC/VCC2 and GND/GND2 internally; passing 5 V through VCC -> VCC2 powers AHT20 cleanly
    const tcsBridge = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['rgb', 'tcs3200_color'],
          ['aht', 'aht20'],
        ],
        [
          [['uno', '5V'], ['rgb', 'VCC']],
          [['uno', 'GND'], ['rgb', 'GND']],
          [['rgb', 'VCC2'], ['aht', 'VIN']],
          [['rgb', 'GND2'], ['aht', 'GND']],
        ],
      ),
    );
    expect(tcsBridge.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    expect(SENSOR_PARTS.mq135_air.idleCurrentMa).toBeGreaterThanOrEqual(150);
  });

  it('enforces Batch 8 strict 3.3 V ratings (CCS811, INMP441) and 3S 11.1 V power pack/BMS metadata', () => {
    expect(SENSOR_PARTS.battery_3s_lipo.category).toBe('Power');
    expect(SENSOR_PARTS.battery_3s_lipo.idleCurrentMa).toBe(0);
    expect(SENSOR_PARTS.battery_3s_lipo.peakCurrentMa).toBe(0);
    expect(SENSOR_PARTS.bms_2s_3s.category).toBe('Power');
    expect(SENSOR_PARTS.bms_2s_3s.pins.every((p) => p.contact === 'lead')).toBe(true);

    const ccs5v = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['voc', 'ccs811_voc'],
        ],
        [
          [['uno', '5V'], ['voc', 'VCC']],
          [['uno', 'GND'], ['voc', 'GND']],
        ],
      ),
    );
    expect(ccs5v.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    const mic5v = analyzeCircuit(
      bench(
        [
          ['uno', 'arduino_uno'],
          ['mic', 'inmp441_mic'],
        ],
        [
          [['uno', '5V'], ['mic', 'VDD']],
          [['uno', 'GND'], ['mic', 'GND']],
        ],
      ),
    );
    expect(mic5v.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    // 11.1 V 3S LiPo feeds BMS B+ cleanly and triggers overvolt if connected directly to 5 V sensor
    const lipoDirect = analyzeCircuit(
      bench(
        [
          ['bat', 'battery_3s_lipo'],
          ['aht', 'aht20'],
        ],
        [
          [['bat', 'BAT_POS'], ['aht', 'VIN']],
          [['bat', 'GND'], ['aht', 'GND']],
        ],
      ),
    );
    expect(lipoDirect.diagnostics.some((d) => d.id.startsWith('overvolt'))).toBe(true);

    const lipoToBms = analyzeCircuit(
      bench(
        [
          ['bat', 'battery_3s_lipo'],
          ['bms', 'bms_2s_3s'],
        ],
        [
          [['bat', 'BAT_POS'], ['bms', 'B_PLUS']],
          [['bat', 'GND'], ['bms', 'B_MINUS']],
        ],
      ),
    );
    expect(lipoToBms.diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
  });
});
