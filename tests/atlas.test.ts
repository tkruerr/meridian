// Die neue Landkarte: Jede Karte hat genau eine Lösung, Übermalen kostet, und zwei fertige Karten geben die Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, ATLAS_DAYS, ATLAS_FIRST, ATLAS_ROUNDS, ATLAS_STAB, atlasClash, atlasDone, atlasMap, atlasScore, atlasStart, atlasStep, createGame, loadGame, openAtlas, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (at: number | null, ink = 1) => applyCommand(s, p, { t: 'atlas', at, ink });
it('Jede Karte hat genau eine Lösung und zusammenhängende Länder', () => {
  for (let seed = 0; seed < 120; seed++) for (let r = 0; r < ATLAS_ROUNDS; r++) {
    const m = atlasMap(seed, r); expect(new Set(m.land).size).toBe(m.n); expect(atlasDone(m, m.sol)).toBe(true); expect(m.given.length).toBeGreaterThan(1); expect(m.given.length).toBeLessThan(4); expect(atlasDone(m, atlasStart(m))).toBe(false);
    let found = 0; const ink = atlasStart(m), free = ink.flatMap((v, i) => (v ? [] : [i])), walk = (i: number): void => { if (i === free.length) { found++; return; } for (const v of [1, 2, 3]) { ink[free[i]] = v; if (!atlasClash(m, ink).length) walk(i + 1); } ink[free[i]] = 0; }; walk(0); expect(found).toBe(1);
    for (let l = 0; l < m.n; l++) { const own = m.land.flatMap((v, i) => (v === l ? [i] : [])), seen = new Set([own[0]]); for (const q of seen) for (const o of own) if (Math.abs((q % m.w) - (o % m.w)) + Math.abs(Math.floor(q / m.w) - Math.floor(o / m.w)) === 1) seen.add(o); expect(seen.size).toBe(own.length); }
  }
});
it('Zwei Karten ohne Übermalen geben die volle Belohnung', () => {
  expect([0, 1, 2, 5, 6].map(atlasScore)).toEqual([3, 3, 2, 2, 1]); k.stab = 50; openAtlas(s, 7); const x = s.atlas!; expect(go(atlasMap(7, 0).given[0], 2)).toBe(false); expect(go(0, 9)).toBe(false);
  for (let r = 0; r < ATLAS_ROUNDS; r++) { const m = atlasMap(7, r), free = m.sol.flatMap((_, i) => (m.given.includes(i) ? [] : [i])); if (!r) { expect(go(free[0], (m.sol[free[0]] % 3) + 1)).toBe(true); expect(x.fixes).toBe(0); expect(go(null)).toBe(false); } for (const i of free) expect(go(i, m.sol[i])).toBe(true); if (!r) { expect(x.round).toBe(1); expect(loadGame(saveGame(s)).atlas).toEqual(s.atlas); } }
  expect(x.fixes).toBe(1); expect(s.atlas).toBeUndefined(); expect(k.stab).toBe(50 + ATLAS_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'atlas', how: 'done', n: 3 }); openAtlas(s, 4); expect(go(-1)).toBe(false); expect(go(null)).toBe(true); expect(s.atlas).toBeUndefined();
  openAtlas(s, 4); expect(go(atlasMap(4, 0).sol.findIndex((_, i) => !atlasMap(4, 0).given.includes(i)), 1)).toBe(true); expect(go(-1)).toBe(true); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 });
});
it('Kommt im Frieden wie im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.atlasNext; }, wait = () => { for (let i = 0; i < 40 && !s.atlas; i++) { s.day += 5; s.events.length = 0; atlasStep(s); } };
  s.wars.length = 0; s.day = ATLAS_FIRST; clear(); wait(); expect(s.atlas).toBeDefined(); s.day += ATLAS_DAYS + 1; atlasStep(s); expect(s.atlas).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.atlas).toBeDefined();
});
