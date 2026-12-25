import { expect, it } from 'vitest';
import { thumbOrigin } from '../src/ui/mapthumb';

it('hält den Kartenausschnitt auf der Karte', () => {
  for (const cell of [0, 359, 180 * 360 - 1, 90 * 360 + 3]) {
    const o = thumbOrigin(360, 180, cell);
    expect(o.x).toBeGreaterThanOrEqual(0); expect(o.x).toBeLessThan(360);
    expect(o.y).toBeGreaterThanOrEqual(0); expect(o.y).toBeLessThanOrEqual(154);
  }
  expect(thumbOrigin(360, 180, 90 * 360 + 3).x).toBe(340); // über die Datumsgrenze
});
