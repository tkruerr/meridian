// Radio Heimat: Der Störwagen fährt nach einem Muster, das man vorher gesehen hat, und ein gutes Haus gibt es bei jeder Sendung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openRadio, RADIO_AID, RADIO_DAYS, RADIO_FIRST, RADIO_GUEST, RADIO_HOUSES, RADIO_SENDS, radioBest, radioHeard, radioJam, radioPlan, radioStep, radioSum, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), go = (picks: number[] | null) => applyCommand(s, p, { t: 'radio', picks });
const best = (seed: number): number[] => radioPlan(seed).flatMap((r) => r.ears.map((e, i) => e.findIndex((_, h) => radioHeard(r, i, h) === radioBest(r, i))));
it('Das Muster ist vorher zu sehen, und es gibt genau ein bestes Haus', () => {
  for (let seed = 0; seed < 400; seed++) radioPlan(seed).forEach((r) => {
    const hop = (i: number): number => (r.stops[i + 1] - r.stops[i] + RADIO_HOUSES) % RADIO_HOUSES, k = r.steps.length; expect(r.shown - 1).toBeGreaterThan(k); // jeder Schritt war mindestens einmal da, der erste zweimal
    for (let i = 0; i + 1 < r.stops.length; i++) expect(hop(i)).toBe(hop(i % k));
    for (let i = 0; i < RADIO_SENDS; i++) { const free = r.ears[i].map((_, h) => radioHeard(r, i, h)), top = Math.max(...free); expect(top).toBeGreaterThan(3); expect(free.filter((v) => v === top)).toHaveLength(1); expect(free[radioJam(r, i)]).toBe(0); }
  });
});
it('Ein Fehler kostet keinen Stern, und wer nur nach den Zuhörern geht, bekommt nicht alle drei', () => {
  let greedy = 0; for (let seed = 0; seed < 300; seed++) {
    const good = best(seed); expect(radioSum(seed, good).n).toBe(3); expect(radioSum(seed, [radioJam(radioPlan(seed)[0], 0), ...good.slice(1)]).n).toBe(3);
    greedy += radioSum(seed, radioPlan(seed).flatMap((r) => r.ears.map((e) => e.indexOf(Math.max(...e))))).n > 2 ? 1 : 0;
  } expect(greedy).toBeLessThan(10);
});
it('Kommt nur im Exil, bringt Rückhalt und geht nach der Frist', () => {
  const day = (n: number): void => { for (let i = 0; i < n; i++) { s.day++; radioStep(s); } };
  day(120); expect(s.radio).toBeUndefined(); s.events.length = 0; delete s.asked; s.exile = { from: s.day, base: 1, support: 20, arms: 0, next: s.day }; day(RADIO_FIRST - 1); expect(s.radio).toBeUndefined(); day(1); expect(s.radio).toBeDefined(); expect(s.events).toEqual([{ type: 'radio', how: 'start' }]);
  expect(loadGame(saveGame(s)).radio).toEqual(s.radio); expect(go([1, 2])).toBe(false); expect(go(Array(12).fill(6))).toBe(false); expect(go(best(s.radio!.seed))).toBe(true); expect(s.radio).toBeUndefined(); expect(s.exile.support).toBe(20 + RADIO_AID[3]); expect(s.events.at(-1)).toEqual({ type: 'radio', how: 'done', n: 3 });
  openRadio(s, 4); expect(go(null)).toBe(true); expect(s.exile.support).toBe(20 + RADIO_AID[3]); openRadio(s, 4); day(RADIO_DAYS + 1); expect(s.radio).toBeUndefined(); openRadio(s, 4); delete s.exile; day(1); expect(s.radio).toBeUndefined(); expect(s.radioNext).toBeUndefined();
  // Nach einem Besuch wartet der Sender
  s.exile = { from: s.day - 200, base: 1, support: 20, arms: 0, next: s.day }; delete s.asked; s.guests = { next: 9e9, seen: [], due: [], last: s.day }; day(RADIO_GUEST - 1); expect(s.radio).toBeUndefined(); day(1); expect(s.radio?.nth).toBe(4);
});
it('Jede Aktion der Exilregierung meldet sich und zählt mit', () => {
  s.exile = { from: s.day, base: 1, support: 20, arms: 0, next: s.day }; s.countries[p].treasury = 1e4; const land = s.landCells.filter((i) => s.owner[i] === p), foe = s.countries.findIndex((c) => c.tag === 'POL'); for (const i of land) s.owner[i] = foe;
  for (const n of [1, 2]) { s.events.length = 0; s.exile.next = s.day; expect(applyCommand(s, p, { t: 'exile', act: 'cells' })).toBe(true); expect(s.events).toEqual([{ type: 'exact', act: 'cells', n }]); }
  for (const i of land) s.owner[i] = p; delete s.exile;
});
