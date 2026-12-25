import { expect, test } from 'vitest';
import { join, riverLines } from '../src/render/rivers';

test('Teilstücke gleichen Rangs werden verbunden, Quellen erkannt', () => {
  const out = join([{ rank: 1, pts: [5, 0, 9, 0] }, { rank: 1, pts: [0, 0, 5, 0] }, { rank: 2, pts: [7, 7, 5, 0] }]);
  expect(out).toHaveLength(2);
  expect(out.find((r) => r.rank === 1)).toEqual({ rank: 1, pts: [0, 0, 5, 0, 9, 0], spring: true });
  expect(out.find((r) => r.rank === 2)?.spring).toBe(true);
});
test('Ein Fluss, der aus einem anderen Stück hervorgeht, hat keine eigene Quelle', () => {
  const out = join([{ rank: 1, pts: [0, 0, 5, 0] }, { rank: 2, pts: [5, 0, 9, 0] }]);
  expect(out.find((r) => r.rank === 2)?.spring).toBe(false);
});
test('Alle Flüsse haben gültige Punkte, die Stufen an der Quelle liegen der Reihe nach', () => {
  for (const r of riverLines(8)) {
    expect(r.pts.every(Number.isFinite)).toBe(true);
    expect(r.spring.every((v, i) => v % 2 === 0 && v < r.pts.length && (!i || v > r.spring[i - 1]))).toBe(true);
  }
});
test('Große Ströme erreichen das Meer', () => {
  // Mündungen in Zellen: Jangtse, Amazonas, Seine
  const at = (lon: number, lat: number) => [((lon + 180) / 360) * 900, ((90 - lat) / 360) * 900];
  for (const [lon, lat] of [[121.5, 32], [-50.5, 0], [0.2, 49.5]]) {
    const [x, y] = at(lon, lat);
    expect(riverLines(1).some((r) => Math.hypot(r.pts[r.pts.length - 2] - x, r.pts[r.pts.length - 1] - y) < 3), `${lon} ${lat}`).toBe(true);
  }
});
