// Murmelbahn: Aus genau einem Loch rollt die Murmel zum Stern, keine Rampe zielt auf eine andere, und vier Treffer geben die volle Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, marbleBoard, marblePath, MARBLES_COLS, MARBLES_DAYS, MARBLES_FIRST, MARBLES_N, MARBLES_ROWS, MARBLES_STAB, marblesScore, marblesStep, openMarbles, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (hole: number | null) => applyCommand(s, p, { t: 'marbles', hole });
it('Genau ein Loch führt zum Stern, und jede Rampe endet über freiem Fall', () => {
  const holes = new Set<number>();
  for (let seed = 0; seed < 300; seed++) for (let r = 0; r < MARBLES_N; r++) {
    const { ramps, goal, best } = marbleBoard(seed, r); holes.add(best); expect(ramps).toHaveLength(MARBLES_ROWS[r]); expect(best).not.toBe(goal);
    expect(Array.from({ length: MARBLES_COLS }, (_, i) => i).filter((i) => marblePath(ramps, i).at(-1) === goal)).toEqual([best]);
    for (const row of ramps) row.forEach((d, x) => { if (d) { expect(x + d).toBeGreaterThanOrEqual(0); expect(x + d).toBeLessThan(MARBLES_COLS); expect(row[x + d]).toBe(0); } });
  }
  expect(holes.size).toBe(MARBLES_COLS); expect([0, 1, 2, 3, 4].map(marblesScore)).toEqual([1, 1, 2, 2, 3]);
});
it('Vier Treffer geben die volle Belohnung', () => {
  k.stab = 50; openMarbles(s, 7); expect(go(5)).toBe(false);
  for (let r = 0; r < MARBLES_N; r++) { expect(go(marbleBoard(7, r).best)).toBe(true); if (!r) { expect(go(null)).toBe(false); expect(loadGame(saveGame(s)).marbles).toEqual(s.marbles); } }
  expect(s.marbles).toBeUndefined(); expect(k.stab).toBe(50 + MARBLES_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'marbles', how: 'done', n: 3 }); openMarbles(s, 4); expect(go(null)).toBe(true); expect(s.marbles).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.marblesNext; }, wait = () => { for (let i = 0; i < 40 && !s.marbles; i++) { s.day += 5; s.events.length = 0; marblesStep(s); } };
  s.wars.length = 0; s.day = MARBLES_FIRST; clear(); wait(); expect(s.marbles).toBeDefined(); s.day += MARBLES_DAYS + 1; marblesStep(s); expect(s.marbles).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.marbles).toBeUndefined();
});
