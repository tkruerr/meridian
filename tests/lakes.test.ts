import { expect, test } from 'vitest';
import { LAKE_NAMES } from '../src/data/lakes';
import { crossings, dim, frozen, inLake, lakeShapes, nightAt } from '../src/render/lakes';

const at = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * 900, ((90 - lat) / 360) * 900];
const lakes = lakeShapes(1);

test('Alle Seen haben gültige Umrisse', () => {
  expect(lakes.length).toBeGreaterThan(50);
  for (const l of lakes) for (const r of [l.shore, ...l.isles]) { expect(r.length).toBeGreaterThanOrEqual(6); expect(r.every(Number.isFinite)).toBe(true); }
});
test('Bekannte Seen liegen am richtigen Ort, Städte daneben auf dem Trockenen', () => {
  for (const [lon, lat] of [[-87, 43.5], [-87.5, 47.7], [33, -1], [108, 53.4], [31.5, 60.8]]) expect(inLake(lakes, ...at(lon, lat))).toBe(true);
  for (const [lon, lat] of [[-87.9, 41.8], [36.8, -1.3], [104.3, 52.3], [13.4, 52.5]]) expect(inLake(lakes, ...at(lon, lat))).toBe(false);
});
test('Die Namen der Seen stehen an ihrem See', () => {
  for (const [x, y, , , de] of LAKE_NAMES) expect(lakes.some((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1), de).toBe(true);
});
test('Eine Straße über den See wird zur Fähre, an Land bleibt sie Straße', () => {
  const [ax, ay] = at(-90, 43.5), [bx, by] = at(-84.5, 43.5), over = crossings(lakes, [ax, ay, (ax + bx) / 2, ay, bx, by])!;
  expect(over.map((p) => p.wet)).toEqual([false, true, false]);
  const [cx, cy] = at(10, 50), [dx, dy] = at(13, 50);
  expect(crossings(lakes, [cx, cy, (cx + dx) / 2, cy, dx, dy])).toBe(null);
});
test('Im Winter frieren nördliche Seen zu, im Süden und im Sommer nicht', () => {
  expect(frozen(61, 1)).toBe(1); expect(frozen(53, 1)).toBe(1);
  expect(frozen(61, -1)).toBe(0); expect(frozen(-1, 1)).toBe(0); expect(frozen(-32, -1)).toBe(0);
  expect(lakes.filter((l) => l.salt)).toHaveLength(3);
});
test('Nachts sind Seen dunkler, mittags unverändert', () => {
  expect(nightAt(0, 0, 0, 0)).toBe(0); expect(nightAt(0.5, 0, 0, 0)).toBe(1); expect(nightAt(0.5, 0, 0, 125)).toBe(0);
  expect(dim(0x2b6280, 0)).toBe(0x2b6280); expect(dim(0xffffff, 1)).toBe(0xabb5d1);
});
