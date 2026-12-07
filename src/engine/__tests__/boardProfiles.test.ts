import { describe, expect, it } from 'vitest';
import { selectBoard } from '../boardProfiles';
import { preloadSketchRuntime, VirtualEsp32Runtime, type SerialEntry } from '../runtime';

describe('virtual board ADC', () => {
  it('selects an available runtime and explains unsupported controllers', () => {
    expect(selectBoard(['esp32_devkit']).profile?.adc?.defaultBits).toBe(12);
    expect(selectBoard(['fc_esc_stack']).profile?.adc).toBeNull();
    expect(selectBoard(['arduino_uno']).reason).toContain('no sketch runtime');
    expect(selectBoard(['esp32_devkit', 'esp32_devkit']).reason).toContain('one controller');
  });

  it('quantizes the nominal voltage, clips the range and reports unavailable inputs from firmware', async () => {
    await preloadSketchRuntime();
    const serial: SerialEntry[] = [];
    const errors: string[] = [];
    const runtime = new VirtualEsp32Runtime({
      isEsp32Powered: () => true,
      isMpuReady: () => false,
      isUltrasonicReady: () => false,
      readUltrasonicCm: () => null,
      readYawDeg: () => 0,
      readYawRateDegPerSec: () => 0,
      zeroYaw: () => undefined,
      readAnalogVolts: (pin) => pin === 32 ? 1.55 : pin === 33 ? 3.3 : null,
      onSerial: (entry) => serial.push(entry),
      onRuntimeError: (message) => errors.push(message),
    });
    expect(runtime.start(`void setup() {
      Serial.println(analogRead(32));
      analogReadResolution(8);
      Serial.println(analogRead(32));
      Serial.println(analogRead(33));
      Serial.println(analogRead(34));
      analogRead(5);
    }`).ok).toBe(true);
    await runtime.waitUntilStopped();
    expect(serial.filter(({ level }) => level === 'info').map(({ text }) => text)).toEqual(['2048', '128', '255', '0']);
    expect(serial.some(({ text, level }) => level === 'warn' && text.includes('GPIO34'))).toBe(true);
    expect(errors[0]).toContain('GPIO5 has no modeled ADC input');
  });
});
