import { expect, test } from 'vitest';
import { cellsFrame, mainland, planFrame } from '../src/ui/planmap';

test('Der Ausschnitt zeigt Ziel und Ausgangspunkt, auch über den Kartenrand', () => {
  const W = 400, H = 200, inside = (f: ReturnType<typeof planFrame>, c: number) => { const x = (((c % W) - f.x) % W + W) % W, y = Math.floor(c / W) - f.y; return x < f.w && y >= 0 && y < f.h; };
  for (const [a, b] of [[80 * W + 200, 84 * W + 188], [60 * W + 3, 62 * W + 395], [5 * W + 100, 9 * W + 104]]) { const f = planFrame(W, H, a, b); expect(inside(f, a)).toBe(true); expect(inside(f, b)).toBe(true); }
  expect(inside(planFrame(W, H, 80 * W + 20, 120 * W + 190), 80 * W + 20)).toBe(true); // Übersee
});

test('Der Ausschnitt um Vertragsland fasst alle Zellen, auch über den Kartenrand', () => {
  const W = 720, H = 360, f = cellsFrame(W, H, [100 * W + 718, 104 * W + 2]);
  expect(f.w).toBeLessThan(60);
  for (const [x, y] of [[718, 100], [722, 104]]) { expect(x).toBeGreaterThanOrEqual(f.x); expect(x).toBeLessThan(f.x + f.w); expect(y).toBeGreaterThanOrEqual(f.y); expect(y).toBeLessThan(f.y + f.h); }
});

test('Ferne Inseln ziehen den Ausschnitt nicht vom Hauptland weg', () => {
  const W = 720, home = [100 * W + 718, 100 * W + 1, 104 * W + 20], far = 160 * W + 600;
  expect(mainland(W, [far, ...home], home[0]).sort()).toEqual([...home].sort());
  expect(mainland(W, [far], home[0])).toEqual([far]);
  expect(mainland(W, [], home[0])).toEqual([]);
});
