// Passkontrolle: Genau eine Sache stimmt nicht, wenn jemand schummelt, sonst gar keine, und nur sechs richtige Entscheidungen geben die volle Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openPasses, PASSES_DAYS, PASSES_FIRST, PASSES_LIES, PASSES_N, PASSES_STAB, passesCase, passesScore, passesStamp, passesStep, passesSum, saveGame, type PassLook } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (ok: boolean | null) => applyCommand(s, p, { t: 'passes', ok });
it('Jeder falsche Pass hat genau einen Fehler, jeder echte keinen', () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 300; seed++) {
    const all = Array.from({ length: PASSES_N }, (_, r) => passesCase(seed, r)), lies = all.flatMap((q) => q.lie ?? []); expect([3, 4]).toContain(lies.length); expect(new Set(lies).size).toBe(lies.length); lies.forEach((l) => seen.add(l));
    for (const { face, pass, lie } of all) { expect((Object.keys(face) as (keyof PassLook)[]).filter((q) => face[q] !== pass[q])).toEqual(lie ? [lie] : []); expect(face.stamp).toBe(passesStamp(seed)); if (face.beard || pass.beard) expect(face.cut).toBe(0); for (const q of [face, pass]) { expect(q.bags).toBeGreaterThan(0); expect(q.bags).toBeLessThan(4); } }
  }
  expect(seen.size).toBe(PASSES_LIES.length); expect(passesSum([true, false, true])).toBe(2); expect([0, 3, 4, 5, 6].map(passesScore)).toEqual([1, 1, 2, 2, 3]);
});
it('Sechs richtige Entscheidungen geben die volle Belohnung', () => {
  k.stab = 50; openPasses(s, 7);
  for (let r = 0; r < PASSES_N; r++) { expect(go(!passesCase(7, r).lie)).toBe(true); if (!r) { expect(go(null)).toBe(false); expect(loadGame(saveGame(s)).passes).toEqual(s.passes); } }
  expect(s.passes).toBeUndefined(); expect(k.stab).toBe(50 + PASSES_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'passes', how: 'done', n: 3 }); openPasses(s, 4); expect(go(null)).toBe(true); expect(s.passes).toBeUndefined();
});
it('Kommt im Frieden wie im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.passesNext; }, wait = () => { for (let i = 0; i < 40 && !s.passes; i++) { s.day += 5; s.events.length = 0; passesStep(s); } };
  s.wars.length = 0; s.day = PASSES_FIRST; clear(); wait(); expect(s.passes).toBeDefined(); s.day += PASSES_DAYS + 1; passesStep(s); expect(s.passes).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.passes).toBeDefined();
});
