// Jagd über die Dächer: Jede Strecke ist ohne Stolpern zu schaffen, auch mit etwas zittriger Hand, und ohne Tippen holt Waldi Mimi nie ein.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openRoof, type Paws, ROOF_DAYS, ROOF_FIRST, ROOF_LIVES, ROOF_STAB, ROOF_TIME, roofBars, roofFree, roofHigh, roofScore, roofStep, roofTrip, roofWay, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (trips: number | null) => applyCommand(s, p, { t: 'roof', trips });
/** Springt, wenn das nächste Hindernis noch ahead Sekunden entfernt ist, um bis zu shake Sekunden zu spät */
const chase = (seed: number, ahead: number, shake: number, tap = true): number => {
  const bars = roofBars(seed), P: Paws = { jump: -9, flop: -9, bar: -1 }; let trips = 0, due = -1, rnd = seed + 11;
  for (let t = 0; t < ROOF_TIME; t += 1 / 60) { const hit = roofTrip(bars, P, t, t + 1 / 60); if (hit) { trips++; P.flop = hit.t; P.bar = hit.bar; due = -1; } if (!tap) continue; const x = roofWay(t), next = bars.find((b, i) => i > P.bar && b.x > x); if (due < 0 && roofFree(P, t) && next && next.x - x < ahead * (290 + 5 * t)) { rnd = (rnd * 16807) % 2147483647; due = t + (shake * rnd) / 2147483647; } if (due >= 0 && t >= due && roofFree(P, t)) { P.jump = t; due = -1; } }
  return trips;
};
it('Jede Strecke ist zu schaffen', () => {
  let sum = 0, n = 0; for (let seed = 0; seed < 120; seed++) { const bars = roofBars(seed); expect(bars.length).toBeGreaterThan(12); expect(chase(seed, 0.21, 0), String(seed)).toBe(0); n += bars.length; sum += chase(seed, 0.27, 0.14); expect(chase(seed, 0, 0, false)).toBeGreaterThan(ROOF_LIVES); } if (process.env.SHOW) console.log(n / 120, sum / 120); expect(sum / 120).toBeLessThan(1);
  expect(roofHigh({ jump: 1, flop: -9, bar: -1 }, 1.34)).toBeCloseTo(104, 0); expect(roofHigh({ jump: 1, flop: -9, bar: -1 }, 2)).toBe(0); expect(roofFree({ jump: 1, flop: -9, bar: -1 }, 1.3)).toBe(false);
});
it('Belohnung nach Stolperern', () => {
  expect([0, 1, 2, 3].map(roofScore)).toEqual([3, 2, 2, 1]); k.stab = 50; openRoof(s, 7); expect(loadGame(saveGame(s)).roof).toEqual(s.roof); expect(go(4)).toBe(false); expect(go(-1)).toBe(false);
  expect(go(0)).toBe(true); expect(s.roof).toBeUndefined(); expect(k.stab).toBe(50 + ROOF_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'roof', how: 'done', n: 3 }); openRoof(s, 4); expect(go(null)).toBe(true); expect(s.roof).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.roofNext; }, wait = () => { for (let i = 0; i < 40 && !s.roof; i++) { s.day += 5; s.events.length = 0; roofStep(s); } };
  s.wars.length = 0; s.day = ROOF_FIRST; clear(); wait(); expect(s.roof).toBeDefined(); s.day += ROOF_DAYS + 1; roofStep(s); expect(s.roof).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.roof).toBeUndefined();
});
