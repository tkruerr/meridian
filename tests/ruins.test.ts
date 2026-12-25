import { expect, it } from 'vitest';
import { houseState, HURT, hurtNow, type Hurt } from '../src/render/ruins';

const q: Hurt = { kind: 'siege', since: 100, shown: 0 };

it('baut eine eroberte Stadt nach und nach wieder auf', () => {
  expect(hurtNow(q, 99)).toBe(0);
  expect(hurtNow(q, 100)).toBeCloseTo(0.6);
  let last = 1;
  for (let d = 100; d <= 100 + HURT.siege.days; d += 5) { const h = hurtNow(q, d); expect(h).toBeLessThanOrEqual(last); last = h; }
  expect(last).toBe(0);
});

it('führt jedes Haus von der Ruine über das Gerüst zum heilen Haus', () => {
  expect(houseState(0.3, 0.6)).toBe('ruin');
  expect(houseState(0.3, 0.2)).toBe('repair');
  expect(houseState(0.3, 0.1)).toBe('whole');
  expect(houseState(0, 0)).toBe('whole');
  expect(houseState(0.3, 0.2, false)).toBe('whole'); // solange es brennt, steht noch kein Gerüst
});

it('zerstört nach einer Atombombe jedes Haus', () => {
  for (const luck of [0, 0.5, 0.999]) expect(houseState(luck, hurtNow({ ...q, kind: 'nuke' }, 100))).toBe('ruin');
});
