// Konfetti-Alarm: Jedes Viertel geht auf und hat Sackgassen, Wertung, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSweep, saveGame, SWEEP_CELLS, SWEEP_DAYS, SWEEP_FIRST, SWEEP_ROUNDS, SWEEP_STAB, SWEEP_TRIES, sweepEnds, sweepMap, sweepRun, sweepStep, sweepWay } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (dir: number) => applyCommand(s, p, { t: 'sweep', dir });
it('Fährt geradeaus bis zum Haus, zum Rand oder zu Geputztem', () => {
  expect(sweepRun({ house: [4], done: [0] }, 1)).toEqual([1, 2, 3]); expect(sweepRun({ house: [], done: [0] }, 1)).toEqual([1, 2, 3, 4, 5, 6]); expect(sweepRun({ house: [], done: [2, 1, 0] }, 1)).toEqual([]); expect(sweepRun({ house: [], done: [0] }, 0)).toEqual([]); expect(sweepRun({ house: [], done: [0] }, 2)).toEqual([7, 14, 21]);
});
it('Jedes Viertel geht auf, hat Sackgassen und ist schnell gebaut', () => {
  let top = 0; const all = new Set<string>();
  for (let n = 0; n < 150; n++) for (let r = 0; r < SWEEP_ROUNDS; r++) { const a = performance.now(), m = sweepMap(n * 79, r), x = { house: m.house, done: [m.start] }; top = Math.max(top, performance.now() - a); all.add(m.house.join() + m.start); expect(sweepWay(x)).not.toBeNull(); expect(sweepEnds(x).bad).toBeGreaterThan(0); expect(SWEEP_CELLS - m.house.length).toBeGreaterThanOrEqual(9 + 3 * r); }
  expect(top).toBeLessThan(150); expect(all.size).toBeGreaterThan(400);
});
it('Lohn nach Neustarts', () => {
  for (const [fails, n] of [[0, 3], [2, 2], [9, 1]]) {
    k.stab = 50; openSweep(s, 7 + n); const x = s.sweep!; expect(loadGame(saveGame(s)).sweep).toEqual(x); expect(go(7)).toBe(false); let left = fails, guard = 0;
    while (s.sweep && guard++ < 200) { const stuckDir = [0, 1, 2, 3].filter((d) => sweepRun(x, d).length).find((d) => { const e = sweepEnds({ house: x.house, done: [...x.done, ...sweepRun(x, d)] }); return e.bad > 0; }); const resets = x.resets; if (left > 0 && stuckDir !== undefined) { expect(go(stuckDir)).toBe(true); if (x.resets > resets) left--; } else expect(go(sweepWay(x)![0])).toBe(true); }
    expect(s.sweep).toBeUndefined(); expect(k.stab).toBe(50 + SWEEP_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'sweep', how: 'done', n });
  }
  expect(SWEEP_TRIES * SWEEP_ROUNDS).toBe(9); const e = s.events.length + 1; openSweep(s, 9); go(-1); expect(s.sweep).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(SWEEP_FIRST / 5) * 5; delete s.sweepNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; sweepStep(s); expect(s.sweep).toBeDefined(); s.day += SWEEP_DAYS + 1; sweepStep(s); expect(s.sweep).toBeUndefined();
});
