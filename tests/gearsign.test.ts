import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import type { GameState } from '../src/sim';
import { signCell, signKey } from '../src/ui/gearsign';

const at = (day: number, player = 0, on = true) => ({ day, player, gears: on ? { n: 1, next: 0, cur: { id: 'gold', by: 0, from: 40, until: 340 } } : undefined }) as unknown as GameState;
it('Die Marke der Weltmaschine erscheint mit der Ankündigung und verschwindet mit der Regel', () => {
  expect(signKey(at(10))).toBe('gold?');
  expect(signKey(at(40))).toBe('gold');
  expect(signKey(at(340))).toBe('');
  expect(signKey(at(50, -1))).toBe('');
  expect(signKey(at(50, 0, false))).toBe('');
});
it('Sie steckt auf dem Nullmeridian', () => { expect(signCell({ W: 720 }) % 720).toBe(360); });
