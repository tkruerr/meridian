// Jungfernfahrt: Startstellungen sind lösbar, Wertung nach Zügen, Lohn, Start mit der fertigen Handelsroute, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openTrain, planBlock, planRoad, relation, roadStep, saveGame, TRAIN_DAYS, TRAIN_LIKE, TRAIN_N, TRAIN_STAB, trainStep, yardDone, yardMix, yardMove, yardPar } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], foe = s.countries.findIndex((c) => c.tag === 'POL');
const go = (from: number, to: number) => applyCommand(s, p, { t: 'train', from, to });
/** Ein Zug auf dem kürzesten Weg */
const best = (y: number[][]): [number, number] => { for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) { const m = yardMove(y, a, b); if (m && yardPar(m) === yardPar(y) - 1) return [a, b]; } throw new Error('kein Weg'); };
it('Jede Startstellung ist lösbar und braucht acht bis zehn Züge', () => {
  const seen = new Set<string>(); for (let n = 0; n < 300; n++) { const y = yardMix(n); seen.add(y.join('|')); expect(y[0]).toEqual([]); expect([...y.flat()].sort()).toEqual([0, 1, 2, 3, 4]); expect(yardPar(y)).toBeGreaterThanOrEqual(8); expect(yardPar(y)).toBeLessThanOrEqual(10); }
  expect(seen.size).toBeGreaterThan(20); expect(yardDone([[0, 1, 2, 3, 4], [], []])).toBe(true); expect(yardPar([[0, 1, 2, 3], [4], []])).toBe(1); expect(TRAIN_N).toBe(5);
});
it('Lohn nach Zügen, Unsinn wird abgelehnt', () => {
  for (const [extra, n] of [[0, 3], [2, 2], [6, 1]]) {
    k.stab = 50; const rel = relation(s, p, foe); openTrain(s, foe, 7 + n); expect(loadGame(saveGame(s)).train).toEqual(s.train); expect(go(0, 1)).toBe(false); expect(go(1, 1)).toBe(false); expect(go(1, 3)).toBe(false);
    for (let i = 0; i < extra; i++) go(i % 2 ? 0 : 1, i % 2 ? 1 : 0);
    while (s.train) expect(go(...best(s.train.yard))).toBe(true);
    expect(s.events.at(-1)).toMatchObject({ type: 'train', how: 'done', c: foe, n }); expect(k.stab).toBe(50 + TRAIN_STAB[n]); expect(relation(s, p, foe)).toBeCloseTo(rel + n * TRAIN_LIKE);
  }
  const e = s.events.length; openTrain(s, foe, 1); go(-1, 0); expect(s.train).toBeUndefined(); expect(s.events).toHaveLength(e + 1); openTrain(s, foe, 1); go(1, 0); go(-1, 0); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 });
  openTrain(s, foe, 1); s.day += TRAIN_DAYS + 1; trainStep(s); expect(s.train).toBeUndefined();
});
it('Beginnt mit dem letzten Abschnitt der Handelsroute', () => {
  const to = s.countries.find((c) => planBlock(s, c.id) === '')!.id; expect(planRoad(s, to)).toBe(true); const r = s.road!; r.built = r.path.length - 1; r.doing = s.day; roadStep(s); expect(r.built).toBe(r.path.length); expect(s.train?.c).toBe(to);
});
