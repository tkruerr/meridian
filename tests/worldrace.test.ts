// Weltspiele zum Selberspielen: Ein guter Rhythmus gewinnt, wildes Tippen nicht, und die Medaillen passen zur Reihenfolge im Ziel.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bootAngle, bootFar, bootForce, createGame, openRace, RACE_MAX, raceAt, raceEnd, raceFoes, raceMedal, racePlace, raceStart, raceTap, type Run, worldgamesTable } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
/** Tippt, wenn der Zeiger auf der anderen Seite über at steht, mit einer um late Sekunden zitternden Hand; every tippt stur im Takt */
const race = (at: number, late: number, seed = 1, every = 0): number => {
  let r: Run = raceStart(), due = -1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < RACE_MAX; t += 0.01) { r = raceAt(r, 0.01); if (r.x >= 1) return t; if (every) { if (Math.floor(t / every) !== Math.floor((t - 0.01) / every)) r = raceTap(r).run; continue; } const m = Math.sin(r.ph) * -r.side; if (due < 0 && m > at) due = t + late * rnd(); if (due >= 0 && t >= due) { r = raceTap(r).run; due = -1; } }
  return RACE_MAX;
};
it('Ein guter Rhythmus gewinnt, Hämmern nicht', () => {
  openRace(s, 1); const foes = raceFoes(s), top = race(0.93, 0), good = Array.from({ length: 30 }, (_, i) => race(0.75, 0.3, i + 5)), mid = good.reduce((a, b) => a + b, 0) / 30; if (process.env.SHOW) console.log(top, mid, Math.max(...good), race(0, 0, 1, 0.15), race(0, 0, 1, 0.5), foes);
  expect(foes.map((f) => f.v)).toEqual(foes.map((f) => f.v).sort((a, b) => a - b)); expect(racePlace('tub', foes, top)).toBe(1); expect(racePlace('tub', foes, mid)).toBeLessThanOrEqual(2); expect(racePlace('tub', foes, race(0, 0, 1, 0.15))).toBeGreaterThan(3); expect(race(2, 0)).toBe(RACE_MAX);
  const r = { x: 0.2, v: 0.05, ph: 1, side: 1 }, end = raceEnd({ ...r, x: 0.95 }, 9); expect(raceAt({ ...r, x: 0.95 }, end).x).toBeCloseTo(1, 6); expect(raceTap({ ...r, ph: Math.PI / 2 }).hit).toBe(0); expect(raceTap({ ...r, ph: 1.5 * Math.PI }).hit).toBe(2); expect(raceTap({ ...r, ph: 4 }).hit).toBe(1);
});
it('Stiefelwurf: halb hoch und mit voller Kraft fliegt er am weitesten', () => {
  let best = 0; for (let a = 0; a < 2.2; a += 0.05) for (let f = 0; f < 1.3; f += 0.05) best = Math.max(best, bootFar(bootAngle(a), bootForce(f))); expect(best).toBeGreaterThan(60); expect(bootFar(45, 1)).toBeGreaterThan(bootFar(70, 1)); expect(bootFar(45, 1)).toBeGreaterThan(bootFar(45, 0.5));
  openRace(s, 0); const foes = raceFoes(s); expect(s.worldgames!.list![2]).toBe('boot'); expect(racePlace('boot', foes, 60)).toBe(1); expect(racePlace('boot', foes, 5)).toBe(5);
});
it('Medaillen: jede nur einmal, die Gegner in der Reihenfolge aus dem Bild', () => {
  for (const got of [0, 1, 2, 3]) { openRace(s, 4); const foes = raceFoes(s).map((f) => f.c); expect(applyCommand(s, p, { t: 'worldgames', act: 'play' })).toBe(false); expect(applyCommand(s, p, { t: 'worldgames', act: 'play', got: 4 })).toBe(false); expect(applyCommand(s, p, { t: 'worldgames', act: 'play', got })).toBe(true);
    const l = worldgamesTable(s), pts = (c: number) => l.find((x) => x.c === c)!.p; expect(pts(p)).toBe(got); expect(foes.map(pts)).toEqual([3, 2, 1, 0].filter((x) => x !== got).concat(0, 0).slice(0, 4)); expect(s.worldgames!.card).toBe('end'); }
  expect([1, 2, 3, 4, 5].map(raceMedal)).toEqual([3, 2, 1, 0, 0]);
});
