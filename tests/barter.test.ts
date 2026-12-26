// Der Tauschmarkt: jeder Markt hat genau einen Weg ans Ziel, Raten hilft selten, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BARTER_DAYS, BARTER_FAILS, BARTER_FIRST, BARTER_MARKETS, BARTER_ROUNDS, BARTER_STAB, barterHeld, barterLuck, barterMarket, barterScore, barterStep, barterStuck, barterWays, createGame, loadGame, openBarter, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (stall: number) => applyCommand(s, p, { t: 'barter', stall });
it('Tauschen, bis es passt oder niemand mehr will', () => {
  const m = { from: 0, to: 2, steps: 2, stalls: [{ want: 0, give: 4 }, { want: 4, give: 2 }, { want: 0, give: 5 }] };
  expect(barterHeld(m, [])).toBe(0); expect(barterHeld(m, [0])).toBe(4); expect(barterWays(m)).toEqual([[0, 1]]); expect(barterLuck(m)).toBe(0.5); expect(barterStuck(m, [0])).toBe(false); expect(barterStuck(m, [2])).toBe(true); expect(barterStuck(m, [0, 1])).toBe(false);
});
it('Jeder Markt hat genau einen Weg, und Raten hilft selten', () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 200; seed++) for (let r = 0; r < BARTER_ROUNDS; r++) {
    const m = barterMarket(seed, r), w = BARTER_MARKETS[r], ways = barterWays(m); seen.add(JSON.stringify(m)); expect(m.stalls).toHaveLength(w.stalls); expect(ways).toHaveLength(1); expect(ways[0]).toHaveLength(w.steps); expect(barterLuck(m)).toBeLessThanOrEqual(0.26);
    expect(m.stalls.filter((q) => q.want === m.from).length).toBeGreaterThan(1); for (const q of m.stalls) { expect(q.want).not.toBe(m.to); expect(q.give).not.toBe(q.want); }
  }
  expect(seen.size).toBe(400);
});
it('Ohne Fehltausch, mit einem und mit dreien', () => {
  expect([0, 1, 2, 3].map(barterScore)).toEqual([3, 2, 2, 1]);
  const play = (fails: number): void => { for (let i = 0; s.barter; i++) { const x = s.barter, m = barterMarket(x.seed, x.round), right = barterWays(m, x.way)[0]?.[x.way.length]; expect(loadGame(saveGame(s)).barter).toEqual(x); expect(i).toBeLessThan(60);
    const can = m.stalls.flatMap((q, j) => (q.want === barterHeld(m, x.way) ? [j] : [])), pick = x.fails < fails ? can.find((j) => j !== right) ?? can[0] : right; expect(go(pick)).toBe(true); } };
  for (const f of [0, 1, BARTER_FAILS]) { k.stab = 50; openBarter(s, 7); expect(go(9)).toBe(false); expect(go(0.5)).toBe(false); play(f); expect(k.stab).toBe(50 + BARTER_STAB[barterScore(f)]); expect(s.events.at(-1)).toMatchObject({ type: 'barter', how: 'done', n: barterScore(f) }); }
  openBarter(s, 4); const m = barterMarket(4, 0); expect(go(m.stalls.findIndex((q) => q.want !== m.from))).toBe(false); go(-1); expect(s.barter).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(BARTER_FIRST / 5) * 5 + 58, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.barterNext; }; s.wars.length = 0; s.day = day; clear(); barterStep(s); expect(s.barter).toBeDefined(); s.day += BARTER_DAYS + 1; barterStep(s); expect(s.barter).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); barterStep(s); expect(s.barter).toBeUndefined();
});
