import { describe, expect, it } from 'vitest';
import { searchParts, searchTokens } from '../../catalog/catalogSearch';
import { getPartSpec } from '../../catalog/partsCatalog';

const top = (query: string, n = 5) => searchParts(query).hits.slice(0, n).map(({ kind }) => getPartSpec(kind));
const names = (query: string, n = 5) => top(query, n).map(({ name }) => name).join(' | ');

describe('parts search', () => {
  it('ranks parts named by the words before parts that only mention them', () => {
    // "LED" used to list a servo first: its description says "stalled"
    const leds = top('LED', 10);
    expect(leds[0]!.kind).toBe('led_5mm');
    expect(leds.every(({ name }) => /\bLEDs?\b/i.test(name))).toBe(true);
    expect(searchParts('LED').hits.some(({ kind }) => kind === 'servo_mg996r')).toBe(false);
    expect(names('relay', 3)).toMatch(/^1-Channel 5 V Relay Module/);
    expect(top('ultrasonic', 3).every(({ name }) => /ultrasonic/i.test(name))).toBe(true);
  });

  it('reads values the way parts and shops write them', () => {
    for (const query of ['10k resistor', '10 k resistor', '10kΩ resistor', '10 kohm resistor']) expect(names(query, 3), query).toMatch(/^10 k(Ω|Ohm)/);
    expect(top('4k7', 5).every(({ name }) => name.startsWith('4.7 kΩ'))).toBe(true);
    expect(top('100uF', 5).every(({ name }) => /100 µF/.test(name))).toBe(true);
    expect(top('22µF', 5).every(({ name }) => /22 µF/.test(name))).toBe(true);
    expect(names('zener 5.1v', 2)).toMatch(/Zener Diode 5\.1 V/);
    expect(names('crystal 16mhz', 1)).toMatch(/16 MHz Crystal/);
  });

  it('finds part numbers whole, joined and in fragments', () => {
    expect(top('hcsr04', 1)[0]!.kind).toBe('hcsr04');
    expect(top('HC-SR04', 1)[0]!.kind).toBe('hcsr04');
    expect(top('328p', 5).every(({ name }) => /328P/i.test(name))).toBe(true);
    expect(names('bc547', 1)).toMatch(/^BC547/);
    expect(names('ne555', 1)).toMatch(/NE555P/);
    expect(names('esp32 s3', 1)).toMatch(/ESP32-S3/);
  });

  it('matches prefixes while typing, synonyms and typos', () => {
    expect(top('esp', 5).every(({ name }) => /ESP/i.test(name))).toBe(true);
    expect(top('capac', 1)[0]!.name).toMatch(/Capacit/);
    expect(names('pot 10k', 3)).toMatch(/Potentiometer/);
    expect(names('resistr', 1)).toMatch(/Resistor/);
    expect(top('ultrasonc', 1)[0]!.kind).toBe('hcsr04');
    expect(names('jumper wire', 1)).toMatch(/Jumper Wires/);
  });

  it('puts a part before its mounts and cases unless the query asks for one', () => {
    expect(top('camera', 5).some(({ name }) => /mount/i.test(name))).toBe(false);
    expect(names('camera mount', 1)).toMatch(/Camera Mount/);
    expect(names('arduino uno', 1)).toMatch(/^Arduino Uno R3/);
  });

  it('falls back to the closest parts when no part has every word', () => {
    const result = searchParts('ws2812 zzzz');
    expect(result.exact).toBe(false);
    expect(getPartSpec(result.hits[0]!.kind).name).toMatch(/WS2812/);
    expect(searchParts('qqqqqq').hits).toEqual([]);
    expect(searchTokens('the and with')).toEqual([]);
  });
});
