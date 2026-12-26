// Waldbrand: Jede Lage ist zu schaffen, aber nicht von allein; Lohn nach geretteten Häusern, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BLAZE_DAYS, BLAZE_FIRST, BLAZE_ROUNDS, BLAZE_STAB, blazeCost, blazeHomes, blazeMake, blazeNext, blazeOver, blazePlan, blazeRound, blazeStep, createGame, loadGame, openBlaze, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const drop = (at: number[]) => applyCommand(s, p, { t: 'blaze', at });
it('Jede Lage hat eine Lösung, und Zusehen kostet Häuser', () => {
  for (let n = 0; n < 150; n++) {
    const x = blazeMake(n * 7 + 1); expect(x.kind.filter((v) => v === 2)).toHaveLength(3); expect(blazeNext(x).length).toBeGreaterThan(0);
    let q = x; for (const w of blazePlan(x)!) q = blazeRound(q, w); expect(blazeOver(q)).toBe(true); expect(blazeHomes(q)).toBe(3); q = x; while (!blazeOver(q)) q = blazeRound(q, []); expect(blazeHomes(q)).toBeLessThan(2);
  }
});
it('Rauch kündigt an, wo es brennt, Wasser schützt', () => {
  const x = blazeMake(5), n = blazeNext(x), y = blazeRound(x, [n[0]]); expect(y.st[n[0]]).toBe(4); for (const i of blazeNext(x, [n[0]])) expect(y.st[i]).toBe(1); expect(y.round).toBe(1);
});
it('Gerettet macht beliebt, abgebrannt kostet Rückhalt', () => {
  s.day = 40; openBlaze(s, 11); expect(loadGame(saveGame(s)).blaze).toEqual(s.blaze); k.stab = 50; const way = blazePlan(s.blaze!)!;
  expect(drop([])).toBe(false); expect(drop([s.blaze!.kind.indexOf(1)])).toBe(false); expect(drop([way[0][0], way[0][0]])).toBe(false);
  for (const w of way) expect(drop(w)).toBe(true); expect(s.blaze).toBeUndefined(); expect(k.stab).toBe(50 + BLAZE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'blaze', how: 'done', n: 3 }); expect(BLAZE_ROUNDS).toBeGreaterThanOrEqual(way.length);
  openBlaze(s, 11); k.treasury = 0; expect(drop([-1])).toBe(false); k.treasury = 1e4; const v = blazeCost(s); expect(drop([-1])).toBe(true); expect(k.treasury).toBeCloseTo(1e4 - v);
});
it('Kommt von allein, und nach der Frist brennt es ohne dich weiter', () => {
  s.day = BLAZE_FIRST + 2; delete s.blazeNext; delete s.asked; delete s.adventure; blazeStep(s); expect(s.blaze).toBeDefined(); s.day += BLAZE_DAYS + 1; blazeStep(s); expect(s.blaze).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ how: 'done' });
});
