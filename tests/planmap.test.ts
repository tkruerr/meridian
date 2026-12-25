import { expect, test } from 'vitest';
import { planFrame } from '../src/ui/planmap';

test('Der Ausschnitt zeigt Ziel und Ausgangspunkt, auch über den Kartenrand', () => {
  const W = 400, H = 200, inside = (f: ReturnType<typeof planFrame>, c: number) => { const x = (((c % W) - f.x) % W + W) % W, y = Math.floor(c / W) - f.y; return x < f.w && y >= 0 && y < f.h; };
  for (const [a, b] of [[80 * W + 200, 84 * W + 188], [60 * W + 3, 62 * W + 395], [5 * W + 100, 9 * W + 104]]) { const f = planFrame(W, H, a, b); expect(inside(f, a)).toBe(true); expect(inside(f, b)).toBe(true); }
  expect(inside(planFrame(W, H, 80 * W + 20, 120 * W + 190), 80 * W + 20)).toBe(true); // Übersee
});
