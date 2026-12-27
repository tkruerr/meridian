// Kofferpacken: Jeder Koffer geht genau auf, nichts liegt übereinander, Herausnehmen kostet, und zwei volle Koffer geben die Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSuitcase, saveGame, SUITCASE_DAYS, SUITCASE_FIRST, SUITCASE_ROUNDS, SUITCASE_STAB, suitcaseGrid, suitcaseScore, suitcaseSet, suitcaseStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (part: number | null, at = 0) => applyCommand(s, p, { t: 'suitcase', part, at });
it('Jeder Koffer geht genau auf', () => {
  for (let seed = 0; seed < 300; seed++) for (let r = 0; r < SUITCASE_ROUNDS; r++) {
    const m = suitcaseSet(seed, r), g = suitcaseGrid(m, m.home); expect(g).not.toContain(-1); expect(m.parts.reduce((a, q) => a + q.length, 0)).toBe(m.w * m.h);
    for (const q of m.parts) { expect(q[0]).toEqual([0, 0]); expect(q.length).toBeGreaterThan(1); expect(q.length).toBeLessThan(6); expect(Math.max(...q.map((v) => v[1]))).toBeLessThan(4); }
  }
});
it('Zwei Koffer geben die volle Belohnung', () => {
  expect([0, 3, 4, 8, 9].map(suitcaseScore)).toEqual([3, 3, 2, 2, 1]); k.stab = 50; openSuitcase(s, 7); const x = s.suitcase!;
  for (let r = 0; r < SUITCASE_ROUNDS; r++) { const m = suitcaseSet(7, r); m.home.forEach((at, i) => { expect(go(i, at)).toBe(true); if (!i) { expect(go(0, at)).toBe(false); expect(go(1, at)).toBe(false); expect(go(null)).toBe(false); if (!r) { expect(go(0, -1)).toBe(true); expect(x.outs).toBe(1); expect(go(0, at)).toBe(true); expect(loadGame(saveGame(s)).suitcase).toEqual(s.suitcase); } } }); }
  expect(s.suitcase).toBeUndefined(); expect(k.stab).toBe(50 + SUITCASE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'suitcase', how: 'done', n: 3 }); openSuitcase(s, 4); expect(go(null)).toBe(true); expect(s.suitcase).toBeUndefined();
  openSuitcase(s, 4); expect(go(0, suitcaseSet(4, 0).home[0])).toBe(true); expect(go(-1)).toBe(true); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 });
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.suitcaseNext; }, wait = () => { for (let i = 0; i < 40 && !s.suitcase; i++) { s.day += 5; s.events.length = 0; suitcaseStep(s); } };
  s.wars.length = 0; s.day = SUITCASE_FIRST; clear(); wait(); expect(s.suitcase).toBeDefined(); s.day += SUITCASE_DAYS + 1; suitcaseStep(s); expect(s.suitcase).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.suitcase).toBeUndefined();
});
