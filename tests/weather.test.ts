import { expect, test } from 'vitest';
import { flashes, showers } from '../src/render/weather';

const W = 900, H = 450, times = Array.from({ length: 60 }, (_, i) => i * 17);
const lat = (y: number) => 90 - (y / H) * 180;

test('Schauer liegen auf der Karte, und der Himmel ist meistens klar', () => {
  for (const t of times) {
    const list = showers(t, 100, W, H);
    expect(list.length).toBeLessThan(30);
    for (const q of list) { expect(q.x).toBeGreaterThan(0); expect(q.x).toBeLessThan(W); expect(q.force).toBeGreaterThanOrEqual(0); expect(q.force).toBeLessThanOrEqual(1); }
  }
});
test('Schnee fällt nur auf der Winterseite der Erde', () => {
  const all = (day: number) => times.flatMap((t) => showers(t, day, W, H)).filter((q) => q.sky === 'snow').map((q) => lat(q.y));
  expect(all(10).length).toBeGreaterThan(0);
  expect(Math.min(...all(10))).toBeGreaterThan(30);
  expect(all(195).every((v) => v < -30)).toBe(true);
});
test('Blitze sind selten, damit nichts flackert', () => {
  const q = { x: 0, y: 0, sky: 'thunder' as const, seed: 12, force: 1 };
  let n = 0;
  for (let i = 0; i < 4000; i++) if (flashes(q, i * 0.26 + 0.01)) n++;
  expect(n).toBeGreaterThan(20);
  expect(n).toBeLessThan(300);
  expect(flashes({ ...q, sky: 'rain' }, 5)).toBe(false);
});
