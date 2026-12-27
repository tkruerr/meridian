// Hilfe aus der Luft: Der Wind verschiebt die Landung um ganze Pfosten, der richtige Punkt liegt immer im Bild, volle Belohnung ab neun Punkten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openParcel, PARCEL_DAYS, PARCEL_FIRST, PARCEL_N, PARCEL_POST, PARCEL_STAB, parcelOff, parcelPoints, parcelScore, parcelStep, parcelWind, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'parcel', at });
const best = (seed: number, r: number): number => { const w = parcelWind(seed, r); return w.goal - (w.high + w.low) * PARCEL_POST; };
it('Wind weht immer, und der richtige Punkt liegt im Bild', () => {
  const sides = new Set<number>(); let mixed = 0;
  for (let seed = 0; seed < 300; seed++) for (let r = 0; r < PARCEL_N; r++) { const w = parcelWind(seed, r), at = best(seed, r); sides.add(Math.sign(w.low)); expect(w.high + w.low).not.toBe(0); expect(w.high !== 0).toBe(r > 1); if (r > 1 && w.high * w.low < 0) mixed++; expect(at).toBeGreaterThan(210); expect(at).toBeLessThan(790); expect(parcelOff(seed, r, at)).toBe(0); }
  expect(sides.size).toBe(2); expect(mixed).toBeGreaterThan(200); expect([0, 26, -27, 60, 61, 111, -400].map(parcelPoints)).toEqual([3, 3, 2, 2, 1, 0, 0]);
});
it('Vier Treffer geben die volle Belohnung', () => {
  expect([0, 4, 5, 8, 9, 12].map(parcelScore)).toEqual([1, 1, 2, 2, 3, 3]); k.stab = 50; openParcel(s, 7); expect(go(1200)).toBe(false);
  for (let r = 0; r < PARCEL_N; r++) { expect(go(best(7, r))).toBe(true); if (!r) { expect(go(-1)).toBe(false); expect(loadGame(saveGame(s)).parcel).toEqual(s.parcel); } }
  expect(s.parcel).toBeUndefined(); expect(k.stab).toBe(50 + PARCEL_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'parcel', how: 'done', n: 3 }); openParcel(s, 4); expect(go(-1)).toBe(true); expect(s.parcel).toBeUndefined();
});
it('Kommt im Frieden wie im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.parcelNext; }, wait = () => { for (let i = 0; i < 40 && !s.parcel; i++) { s.day += 5; s.events.length = 0; parcelStep(s); } };
  s.wars.length = 0; s.day = PARCEL_FIRST + 5; clear(); wait(); expect(s.parcel).toBeDefined(); s.day += PARCEL_DAYS + 1; parcelStep(s); expect(s.parcel).toBeUndefined();
  s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); wait(); expect(s.parcel).toBeDefined();
});
