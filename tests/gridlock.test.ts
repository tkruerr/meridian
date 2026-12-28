// Stau an der Grenze: Jede Lage ist lösbar, der Tipp führt auf dem kürzesten Weg hinaus.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GRID_DAYS, GRID_FIRST, GRID_N, GRID_STAB, GRIDS, gridBlock, gridBoard, gridFree, gridGo, gridLevel, gridlockStep, gridScore, gridTip, loadGame, openGridlock, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (over: number | null, jam?: number) => applyCommand(s, p, { t: 'gridlock', over, jam });
it('Jedes Brett ist lösbar, erst leicht, dann knifflig', () => {
  GRIDS.forEach((set, r) => set.forEach((b) => {
    expect(b).toHaveLength(GRID_N * GRID_N); const l = gridLevel(b), at = [...l.start]; expect(l.cars[0]).toEqual({ len: 2, down: false }); expect(Math.floor(at[0] / GRID_N)).toBe(2); expect(gridBlock(l.cars, at)).toBeGreaterThan(0);
    if (r) { expect(l.best).toBeGreaterThan(8); expect(l.best).toBeLessThan(12); } else { expect(l.best).toBeGreaterThan(4); expect(l.best).toBeLessThan(7); }
    let n = 0; for (let q = gridTip(b, at); q && n < 20; q = gridTip(b, at)) { expect(gridGo(l.cars, at, q[0])).toContain(q[1]); at[q[0]] = q[1]; n++; } expect(n).toBe(l.best); expect(gridFree(at)).toBe(true); expect(gridBlock(l.cars, at)).toBe(0);
  }));
  for (const r of [0, 1]) expect(new Set(Array.from({ length: 200 }, (_, i) => gridBoard(i, r))).size).toBe(GRIDS[r].length);
});
it('Belohnung nach Umwegen', () => {
  expect([[0, 0], [4, 0], [5, 0], [12, 0], [13, 0], [0, 1]].map(([a, b]) => gridScore(a, b))).toEqual([3, 3, 2, 2, 1, 1]); k.stab = 50; openGridlock(s, 7); expect(loadGame(saveGame(s)).gridlock).toEqual(s.gridlock); expect(go(-1)).toBe(false); expect(go(0, 3)).toBe(false);
  expect(go(0)).toBe(true); expect(s.gridlock).toBeUndefined(); expect(k.stab).toBe(50 + GRID_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'gridlock', how: 'done', n: 3 }); openGridlock(s, 4); expect(go(null)).toBe(true); expect(s.gridlock).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.gridlockNext; }, wait = () => { for (let i = 0; i < 40 && !s.gridlock; i++) { s.day += 5; s.events.length = 0; gridlockStep(s); } };
  s.wars.length = 0; s.day = GRID_FIRST; clear(); wait(); expect(s.gridlock).toBeDefined(); s.day += GRID_DAYS + 1; gridlockStep(s); expect(s.gridlock).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.gridlock).toBeUndefined();
});
