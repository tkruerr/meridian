// Tortenkrimi: Jeder Fall hat genau eine Lösung, nur der Täter lügt, der zweite Versuch zählt weniger, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CAKE_DAYS, CAKE_FIRST, CAKE_FOLK, CAKE_SIZES, CAKE_STAB, cakeCase, cakeClash, cakeScore, cakeStep, cakeTrue, createGame, loadGame, openCake, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'cake', pick });
it('Jeder Fall geht genau auf eine Weise auf', () => {
  expect(new Set(CAKE_FOLK.map((f) => [...f.marks].sort().join())).size).toBe(CAKE_FOLK.length);
  CAKE_SIZES.forEach((n, r) => {
    const spots = Array(n).fill(0), seen = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      const q = cakeCase(seed, r); spots[q.right]++; seen.add(JSON.stringify(q)); expect(q.folk.length).toBe(n); expect(new Set(q.folk).size).toBe(n);
      q.says.forEach((y, i) => expect(cakeTrue(q.folk, y, i, q.right)).toBe(i !== q.right)); expect(q.folk.map((_, c) => cakeClash(q, c)).filter((v) => v < 0).length).toBe(1); expect(cakeClash(q, q.right)).toBe(-1);
      if (r) q.says.forEach((y, i) => { if (y.k === 'is') expect(i).toBe(q.right); });
    }
    expect(seen.size).toBeGreaterThan(200); for (const v of spots) expect(v / 300).toBeGreaterThan(0.4 / n);
  });
});
it('Erster Versuch zwei Punkte, zweiter einer', () => {
  expect([0, 2, 3, 4, 5, 6].map(cakeScore)).toEqual([1, 1, 2, 2, 3, 3]); const right = (r: number) => cakeCase(7, r).right, wrong = (r: number, d = 1) => (right(r) + d) % CAKE_SIZES[r];
  k.stab = 50; openCake(s, 7); expect(go(9)).toBe(false); for (let r = 0; r < 3; r++) { expect(go(right(r))).toBe(true); if (!r) { expect(go(-1)).toBe(false); expect(loadGame(saveGame(s)).cake).toEqual(s.cake); } } expect(s.cake).toBeUndefined(); expect(k.stab).toBe(50 + CAKE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'cake', how: 'done', n: 3 });
  openCake(s, 7); const x = s.cake!; expect(go(wrong(0))).toBe(true); expect(x).toMatchObject({ round: 0, tried: wrong(0), pts: 0 }); expect(go(-1)).toBe(false); expect(go(wrong(0))).toBe(false); expect(go(right(0))).toBe(true); expect(x).toMatchObject({ round: 1, pts: 1 }); expect(x.tried).toBeUndefined();
  expect(go(wrong(1))).toBe(true); expect(go(wrong(1, 2))).toBe(true); expect(x).toMatchObject({ round: 2, pts: 1 }); expect(go(right(2))).toBe(true); expect(x.done).toBe(2);
  openCake(s, 4); expect(go(-1)).toBe(true); expect(s.cake).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(CAKE_FIRST / 5) * 5 + 60, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.cakeNext; }; s.wars.length = 0; s.day = day; clear(); cakeStep(s); expect(s.cake).toBeDefined(); s.day += CAKE_DAYS + 1; cakeStep(s); expect(s.cake).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); cakeStep(s); expect(s.cake).toBeUndefined();
});
