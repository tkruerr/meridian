// Feldküche: Die Wünsche werden länger, die Geduld reicht immer, und wer alle satt macht, bekommt die volle Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CANTEEN_DAYS, CANTEEN_FIRST, CANTEEN_FOOD, CANTEEN_N, CANTEEN_STAB, canteenLeft, canteenQueue, canteenScore, canteenStep, createGame, loadGame, openCanteen, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (served: number | null, spilt = 0) => applyCommand(s, p, { t: 'canteen', served, spilt });
it('Wünsche und Geduld passen zusammen', () => {
  for (let seed = 0; seed < 400; seed++) canteenQueue(seed).forEach((g, i, all) => {
    expect(g.want.length).toBeGreaterThan(1); expect(g.want.length).toBeLessThan(6); if (i) expect(g.want.length).toBeGreaterThanOrEqual(all[i - 1].want.length); expect(g.want.every((f) => f >= 0 && f < CANTEEN_FOOD)).toBe(true); expect(g.want.length - new Set(g.want).size).toBeLessThan(2); expect(g.time / g.want.length).toBeGreaterThan(1.3); expect(canteenLeft(g, g.want)).toEqual([]); expect(canteenLeft(g, [g.want[0]])).toEqual(g.want.slice(1));
  });
});
it('Belohnung nach satten Gästen', () => {
  expect([canteenScore(9, 0), canteenScore(8, 1), canteenScore(8, 2), canteenScore(5, 1), canteenScore(4, 0)]).toEqual([3, 3, 2, 2, 1]); k.stab = 50; openCanteen(s, 7); expect(loadGame(saveGame(s)).canteen).toEqual(s.canteen); expect(go(CANTEEN_N + 1)).toBe(false); expect(go(3, -1)).toBe(false);
  expect(go(CANTEEN_N)).toBe(true); expect(s.canteen).toBeUndefined(); expect(k.stab).toBe(50 + CANTEEN_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'canteen', how: 'done', n: 3 }); openCanteen(s, 4); expect(go(null)).toBe(true); expect(s.canteen).toBeUndefined();
});
it('Kommt im Frieden wie im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.canteenNext; }, wait = () => { for (let i = 0; i < 40 && !s.canteen; i++) { s.day += 5; s.events.length = 0; canteenStep(s); } };
  s.wars.length = 0; s.day = CANTEEN_FIRST; clear(); wait(); expect(s.canteen).toBeDefined(); s.day += CANTEEN_DAYS + 1; canteenStep(s); expect(s.canteen).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.canteen).toBeDefined();
});
