import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { UNITS } from '../src/sim';
import { grade } from '../src/ui/traits';

it('zeigt die Stärken der Gattungen so, wie sie im Kampf zählen', () => {
  expect([UNITS.inf.atk, UNITS.inf.def, UNITS.inf.speed, UNITS.inf.siege].map(grade)).toEqual([2, 2, 2, 2]);
  expect(grade(UNITS.art.siege)).toBe(4);
  expect(grade(UNITS.art.def)).toBe(1);
  expect(grade(UNITS.tank.atk)).toBeGreaterThan(grade(UNITS.art.atk));
  expect(grade(UNITS.fleet.siege)).toBe(0);
});
