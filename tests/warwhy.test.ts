// Gründe hinter der Kriegsbilanz
import { expect, it } from 'vitest';
import { warWhyKeys } from '../src/ui/warwhy';

const war = (x: object) => ({ a: 0, b: 1, start: 0, takenA: 0, takenB: 0, cellsA0: 100, cellsB0: 100, capA0: 0, capB0: 1, ...x }) as never;
const state = (mine: number, theirs: number, owner = [0, 1]) => ({
  owner, stats: [{ armyStrength: mine }, { armyStrength: theirs }], countries: [0, 1].map((id) => ({ id, tag: 'X' + id, tech: 1, stab: 60, techs: [] })), armies: [], wars: [], day: 1,
}) as never;
it('Gleich starke Gegner ohne Eroberungen haben keinen Grund', () => {
  expect(warWhyKeys(state(100, 100), war({}), 0)).toEqual({ good: [], bad: [] });
});
it('Der gewichtigste Grund steht vorn, und die Gegenseite sieht ihn umgekehrt', () => {
  const s = state(300, 100, [0, 0]), w = war({ takenA: 90 });
  expect(warWhyKeys(s, w, 0)).toEqual({ good: ['ww_land1', 'ww_cap1', 'ww_men1'], bad: [] });
  expect(warWhyKeys(s, w, 1)).toEqual({ good: [], bad: ['ww_land0', 'ww_cap0', 'ww_men0'] });
});
it('Dafür und Dagegen können zugleich gelten', () => {
  expect(warWhyKeys(state(300, 100), war({ takenB: 30 }), 0)).toEqual({ good: ['ww_men1'], bad: ['ww_land0'] });
});
