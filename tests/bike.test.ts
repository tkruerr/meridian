// Das große Radrennen: Regeln, immer gewinnbar, blindes Vollgas gewinnt selten, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BIKE_DAYS, BIKE_EDGE, BIKE_FIRST, BIKE_LEN, BIKE_MAX, BIKE_REL, BIKE_STAB, BIKE_START, bikeBest, bikeRival, bikeRoute, bikeRun, bikeScore, bikeStep, bikeLeg, createGame, loadGame, openBike, relation, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (pace: number) => applyCommand(s, p, { t: 'bike', pace });
/** Alle fahrbaren Rennen */
const all = (route: number[]): number[][] => { let l: number[][] = [[]]; for (let i = 0; i < BIKE_LEN; i++) l = l.flatMap((q) => [0, 1, 2].filter((v) => bikeLeg(bikeRun(route, q), route[i], v)).map((v) => [...q, v])); return l; };
it('Jede Strecke hat zwei Berge, zwei Abfahrten und ist gewinnbar, blindes Vollgas reicht selten', () => {
  let greedy = 0; const seen = new Set<string>();
  for (let seed = 0; seed < 120; seed++) {
    const r = bikeRoute(seed), best = bikeBest(r); seen.add(r.join('')); expect([...r].sort()).toEqual([0, 0, 1, 1, 2, 2]); expect(bikeRival(r, 0)).toBe(0); expect(bikeRival(r, BIKE_LEN)).toBe(best - BIKE_EDGE);
    if (seed < 12) expect(Math.max(...all(r).map((q) => bikeRun(r, q).way))).toBe(best);
    const hot: number[] = []; for (let i = 0; i < BIKE_LEN; i++) hot.push([2, 1, 0].find((v) => bikeLeg(bikeRun(r, hot), r[i], v))!); if (bikeRun(r, hot).way > best - BIKE_EDGE) greedy++;
  }
  expect(seen.size).toBeGreaterThan(40); expect(greedy).toBeLessThan(60); expect(bikeRun([2, 2], [0, 0]).power).toBe(BIKE_MAX); expect(bikeLeg({ way: 0, power: 3 }, 1, 2)).toBeNull(); expect(BIKE_START).toBeGreaterThan(3);
});
it('Sieg, Fotofinish und zweiter Platz', () => {
  const r = bikeRoute(7), rival = bikeRival(r, BIKE_LEN), runs = all(r);
  for (const [n, q] of [[3, runs.find((v) => bikeRun(r, v).way > rival)!], [2, runs.find((v) => bikeRun(r, v).way === rival)!], [1, runs.find((v) => bikeRun(r, v).way < rival)!]] as const) {
    k.stab = 50; const rel = relation(s, p, foe); openBike(s, foe, 7); expect(go(3)).toBe(false); expect(go(0.5)).toBe(false); for (const v of q) { expect(loadGame(saveGame(s)).bike).toEqual(s.bike); expect(go(v)).toBe(true); }
    expect(s.bike).toBeUndefined(); expect(k.stab).toBe(50 + BIKE_STAB[n]); expect(relation(s, p, foe)).toBeCloseTo(Math.min(100, rel + BIKE_REL)); expect(s.events.at(-1)).toMatchObject({ type: 'bike', how: 'done', foe, n });
  }
  expect([2, 0, -1].map(bikeScore)).toEqual([3, 2, 1]); openBike(s, foe, 4); go(-1); expect(s.bike).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(BIKE_FIRST / 5) * 5 + 56, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.bikeNext; }; s.wars.length = 0; s.day = day; clear(); bikeStep(s); expect(s.bike).toBeDefined(); s.day += BIKE_DAYS + 1; bikeStep(s); expect(s.bike).toBeUndefined();
  s.day = day; declareWar(s, p, foe); clear(); bikeStep(s); expect(s.bike).toBeUndefined();
});
