import { expect, it } from 'vitest';
import { kmBetween } from '../src/sim/grid';

const W = 900, H = 450;
const at = (lon: number, lat: number) => Math.round(((90 - lat) * H) / 180 - 0.5) * W + Math.round(((lon + 180) * W) / 360 - 0.5);

it('misst weite Wege auf der Kugel', () => {
  const london = at(-0.1, 51.5), haiti = at(-72.3, 18.5);
  expect(kmBetween(london, london, W, H)).toBeCloseTo(0, 0);
  expect(kmBetween(london, haiti, W, H)).toBeGreaterThan(6800);
  expect(kmBetween(london, haiti, W, H)).toBeLessThan(7300);
  // über die Datumsgrenze hinweg der kurze Weg
  expect(kmBetween(at(179, 0), at(-179, 0), W, H)).toBeLessThan(400);
});
