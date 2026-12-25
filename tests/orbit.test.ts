import { expect, test } from 'vitest';
import { crafts, overhead } from '../src/render/orbit';

test('Erst der Satellit, ab der dritten Etappe auch die Raumstation', () => {
  expect(crafts(0, 0)).toHaveLength(0);
  expect(crafts(2, 0).map((c) => c.station)).toEqual([false]);
  expect(crafts(3, 1).map((c) => [c.mine, c.station])).toEqual([[true, false], [true, true], [false, false]]);
});

test('Die Bahnen bleiben auf der Karte und laufen ohne Sprung', () => {
  for (const c of crafts(4, 4)) {
    let last = overhead(c, 0, 4000, 2000);
    for (let t = 0.1; t < 400; t += 0.1) {
      const p = overhead(c, t, 4000, 2000), d = Math.abs(p[0] - last[0]);
      expect(p[0]).toBeGreaterThanOrEqual(0); expect(p[0]).toBeLessThan(4000);
      expect(p[1]).toBeGreaterThan(200); expect(p[1]).toBeLessThan(1700);
      expect(Math.min(d, 4000 - d) + Math.abs(p[1] - last[1])).toBeLessThan(20);
      last = p;
    }
  }
});
