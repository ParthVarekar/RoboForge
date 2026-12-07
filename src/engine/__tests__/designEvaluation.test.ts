import { describe, expect, it } from 'vitest';
import type { ComponentKind } from '../../schema/projectSchema';
import { assemble } from '../design/assemble';
import { offlineTurn } from '../design/offline';
import type { BuildPlan } from '../design/plan';
import { verifyDesign } from '../design/verify';

const requests: Array<{ name: string; parts: ComponentKind[] }> = [
  { name: 'an LED', parts: ['led_5mm'] },
  { name: 'a button', parts: ['tactile_button'] },
  { name: 'an OLED', parts: ['oled_ssd1306'] },
  { name: 'a 16x2 LCD', parts: ['lcd1602_i2c'] },
  { name: 'a 20x4 LCD', parts: ['lcd2004_i2c'] },
  { name: 'an MPU6050', parts: ['mpu6050'] },
  { name: 'an HC-SR04', parts: ['hcsr04'] },
  { name: 'an LED and a button', parts: ['led_5mm', 'tactile_button'] },
  { name: 'an OLED and a button', parts: ['oled_ssd1306', 'tactile_button'] },
  { name: 'an OLED and an HC-SR04', parts: ['oled_ssd1306', 'hcsr04'] },
  { name: 'a 16x2 LCD and an MPU6050', parts: ['lcd1602_i2c', 'mpu6050'] },
  { name: 'an MPU6050 and a button', parts: ['mpu6050', 'tactile_button'] },
];
const phrasing = [
  (parts: string) => `Build a bench project with ${parts}.`,
  (parts: string) => `On the bench, I'd like ${parts}.`,
  (parts: string) => `Can you plan a desk project using ${parts}?`,
  (parts: string) => `A simple bench demo should include ${parts}.`,
  (parts: string) => `Use ${parts} for a standalone station.`,
];
const fixtures = requests.flatMap(({ name, parts }) => phrasing.map((format) => ({ prompt: format(name), parts })));

describe('offline design prompt evaluation', () => {
  it.each(fixtures)('retains requested parts and verifies the build for $prompt', ({ prompt, parts }) => {
    const plan = offlineTurn(prompt, null).plan;
    expect(plan).not.toBeNull();
    expect(plan!.parts.map(({ kind }) => kind)).toEqual(expect.arrayContaining(parts));
    expect(verifyDesign(assemble(plan!), plan!)).toEqual([]);
  });

  it('retains locked parts when switching to a platform without their automatic wiring recipe', () => {
    const original = offlineTurn('Build a rover with an OLED.', null).plan!;
    const result = offlineTurn('Switch to a drone instead.', original);
    expect(result.plan?.platform).toBe('drone');
    expect(result.plan?.parts).toEqual(original.parts);
    expect(result.reply).toContain('staged for manual wiring');
    expect(assemble(result.plan!).project.components.some(({ kind }) => kind === 'oled_ssd1306')).toBe(true);
  });

  it('rejects a preview that leaves out an exact requested part', () => {
    const requested: BuildPlan = {
      title: 'Rover with large display',
      summary: '',
      platform: 'rover',
      parts: [{ kind: 'lcd2004_i2c', qty: 1, role: 'display', placement: 'any', locked: true }],
    };
    const build = assemble(requested);
    expect(verifyDesign(build, requested)).toEqual([]);
    build.project.components = build.project.components.filter(({ kind }) => kind !== 'lcd2004_i2c');
    expect(verifyDesign(build, requested).some((error) => error.includes('lcd2004_i2c'))).toBe(true);
  });
});
