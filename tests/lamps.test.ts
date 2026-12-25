import { describe, expect, it } from 'vitest';
import { cityLamps } from '../src/render/terrain';

const city = (cell: number, pop: number) => ({ de: 'A', en: 'A', cell, pop, b: {} });

describe('Lichter der Städte', () => {
  it('leuchten bei großen Städten heller und weiter', () => {
    const W = 20, H = 9, a = cityLamps({ W, H, cities: [city(4 * W + 5, 200), city(4 * W + 14, 12000)] });
    expect(a[4 * W + 14]).toBeGreaterThan(a[4 * W + 5]);
    expect(a[4 * W + 7]).toBe(0);
    expect(a[4 * W + 16]).toBeGreaterThan(0);
    expect(Math.max(...a)).toBeLessThanOrEqual(1);
  });
  it('reichen über den Kartenrand und kommen ohne Städte aus', () => {
    const a = cityLamps({ W: 10, H: 5, cities: [city(0, 500)] });
    expect(a[9]).toBeGreaterThan(0);
    expect(cityLamps({ W: 4, H: 4 }).every((v) => v === 0)).toBe(true);
  });
});
