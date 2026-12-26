// Seen: Nur Eis, das kommt oder geht, verlangt ein neues Bild.
import { expect, it } from 'vitest';
import { iceKey, type Lake } from '../src/render/lakes';

const lake = (y: number, salt = false): Lake => ({ x0: 10, x1: 20, y0: y, y1: y + 10, salt, size: 10, shore: [], isles: [] }) as unknown as Lake;
const box = { x: 0, y: 0, width: 900, height: 450 };
it('ändert sich im Winter des Nordens, nicht am Äquator und nicht außerhalb des Ausschnitts', () => {
  const north = [lake(60)], middle = [lake(220)];
  const seasons = Array.from({ length: 51 }, (_, i) => i / 25 - 1);
  const looks = (l: Lake[], b = box) => new Set(seasons.map((x) => iceKey(l, b, 1, x))).size;
  expect(looks(north)).toBeGreaterThan(1);
  expect(looks(north)).toBeLessThanOrEqual(5);
  expect(looks(middle)).toBe(1);
  expect(looks(north, { ...box, y: 300 })).toBe(1);
  expect(looks([lake(60, true)])).toBe(1);
});
