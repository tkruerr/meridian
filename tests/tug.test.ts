// Tauziehen: Genau auf den Schlag gewinnt schnell, immer daneben verliert, jeder dritte Zug ist leichter, und das Ergebnis zählt für den Pokal.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, cupOf, cupScore, loadGame, openTug, saveGame, TUG_DAYS, TUG_FIRST, TUG_PULLS, TUG_STAB, TUG_WIN, tugAt, tugBeat, tugBreath, tugHit, tugScore, tugStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('POL'), k = s.countries[p], go = (off: number | null) => applyCommand(s, p, { t: 'tug', off });
it('Treffer, Atempausen und Takt', () => {
  expect([0, -18, 19, 41, 76].map(tugHit)).toEqual([3, 3, 2, 1, 0]); expect([10, 2, 1, -1, -2].map(tugScore)).toEqual([3, 3, 2, 2, 1]);
  for (let seed = 0; seed < 100; seed++) { const all = Array.from({ length: TUG_PULLS }, (_, i) => tugBreath(seed, i)); for (let b = 0; b < 3; b++) expect(all.slice(b * 3, b * 3 + 3).filter(Boolean)).toHaveLength(1); expect(tugAt(seed, Array(5).fill(3))).toBe(TUG_WIN); expect(tugAt(seed, Array(TUG_PULLS).fill(2))).toBe(TUG_WIN); expect(tugScore(tugAt(seed, Array(TUG_PULLS).fill(1)))).toBe(3); expect(tugAt(seed, Array(TUG_PULLS).fill(0))).toBeLessThan(-8); }
  for (let i = 1; i < TUG_PULLS; i++) expect(tugBeat(i)).toBeLessThanOrEqual(tugBeat(i - 1));
});
it('Sieg gibt Stabilität und zählt für den Pokal', () => {
  k.stab = 50; const was = cupScore(s, foe).w; openTug(s, foe, 7); expect(go(200)).toBe(false); expect(go(3)).toBe(true); expect(go(null)).toBe(false); expect(loadGame(saveGame(s)).tug).toEqual(s.tug); for (let i = 0; i < TUG_PULLS && s.tug; i++) expect(go(0)).toBe(true);
  expect(s.tug).toBeUndefined(); expect(k.stab).toBe(50 + TUG_STAB[3]); expect(cupOf({ type: 'tug', how: 'done', foe, n: 3 })).toBe('won'); expect(cupScore(s, foe).w).toBe(was + 1); openTug(s, foe); expect(go(null)).toBe(true); expect(s.tug).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.tugNext; }, wait = () => { for (let i = 0; i < 40 && !s.tug; i++) { s.day += 5; s.events.length = 0; tugStep(s); } };
  s.wars.length = 0; s.day = TUG_FIRST; clear(); wait(); expect(s.tug).toBeDefined(); s.day += TUG_DAYS + 1; tugStep(s); expect(s.tug).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, foe); clear(); wait(); expect(s.tug).toBeUndefined();
});
