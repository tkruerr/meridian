// Wettangeln: Zu früh und zu spät fängt nichts, sofort gezogen gibt es drei Punkte, der letzte Wurf zählt doppelt, und niemand sitzt fest.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ANGLING_DAYS, ANGLING_FIRST, ANGLING_N, ANGLING_NIB, ANGLING_STAB, anglingHit, anglingPlan, anglingScore, anglingStep, anglingSum, applyCommand, createGame, loadGame, openAngling, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (ms: number | null) => applyCommand(s, p, { t: 'angling', ms });
it('Knabbern ist kein Biss, und nach dem Biss zählt die Zeit', () => {
  const counts = new Set<number>();
  for (let seed = 0; seed < 200; seed++) for (let r = 0; r < ANGLING_N; r++) {
    const { nibs, bite, lap } = anglingPlan(seed, r); counts.add(nibs.length); for (let i = 0; i < nibs.length; i++) { expect((nibs[i + 1] ?? bite) - nibs[i]).toBeGreaterThan(2 * ANGLING_NIB); expect(anglingHit(seed, r, nibs[i] + 100)).toBe(0); } expect(bite).toBeLessThan(8000);
    expect([-1, 0, 520, 521, 851, 1301].map((d) => anglingHit(seed, r, bite + d))).toEqual([0, 3, 3, 2, 1, 0]); expect(anglingHit(seed, r, lap + bite + 100)).toBe(2); expect(anglingHit(seed, r, lap + 100)).toBe(0);
  }
  expect([...counts].sort()).toEqual([1, 2, 3]); expect(anglingSum([3, 3, 3, 3, 3])).toBe(18); expect([5, 6, 12, 13].map(anglingScore)).toEqual([1, 2, 2, 3]);
});
it('Fünf schnelle Fänge geben die volle Belohnung', () => {
  k.stab = 50; openAngling(s, 7); expect(go(-4)).toBe(false);
  for (let r = 0; r < ANGLING_N; r++) { expect(go(anglingPlan(7, r).bite + 200)).toBe(true); if (!r) { expect(go(null)).toBe(false); expect(loadGame(saveGame(s)).angling).toEqual(s.angling); } }
  expect(s.angling).toBeUndefined(); expect(k.stab).toBe(50 + ANGLING_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'angling', how: 'done', n: 3 }); openAngling(s, 4); expect(go(null)).toBe(true); expect(s.angling).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.anglingNext; }, wait = () => { for (let i = 0; i < 40 && !s.angling; i++) { s.day += 5; s.events.length = 0; anglingStep(s); } };
  s.wars.length = 0; s.day = ANGLING_FIRST; clear(); wait(); expect(s.angling).toBeDefined(); s.day += ANGLING_DAYS + 1; anglingStep(s); expect(s.angling).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.angling).toBeUndefined();
});
