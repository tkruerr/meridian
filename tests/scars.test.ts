import { expect, test } from 'vitest';
import { blot, SCAR_DAYS, scarAlpha, type Scar } from '../src/render/scars';

test('Narben sind erst voll zu sehen, verblassen und verschwinden', () => {
  const q: Scar = { x: 0, y: 0, kind: 'missile', since: 100, shown: 0 };
  expect(scarAlpha(q, 100)).toBe(1);
  expect(scarAlpha(q, 100 + SCAR_DAYS.missile * 0.75)).toBeCloseTo(0.5);
  expect(scarAlpha(q, 100 + SCAR_DAYS.missile)).toBe(0);
  expect(scarAlpha(q, 99)).toBe(0); // älterer Spielstand geladen
});
test('Eine Atomrakete zeichnet das Land am längsten', () => {
  expect(SCAR_DAYS.nuke).toBeGreaterThan(SCAR_DAYS.missile);
  expect(SCAR_DAYS.nuke).toBeGreaterThan(SCAR_DAYS.air);
});
test('Verbrannte Erde endet an der Küste', () => {
  const p = blot(0, 0, 20, 3, 26, (x) => x < 5);
  for (let i = 0; i < p.length; i += 2) expect(p[i]).toBeLessThan(5);
  expect(Math.min(...p)).toBeLessThan(-12);
});
