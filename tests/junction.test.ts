// Stellwerk: jede Runde lösbar, Weichen springen um, Wertung, nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, JUNCTION_DAYS, JUNCTION_FIRST, JUNCTION_MISS, JUNCTION_PLAN, JUNCTION_ROUNDS, JUNCTION_STAB, junctionDeal, junctionHits, junctionRun, junctionStep, loadGame, openJunction, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (at: number | 'go' | 'no') => applyCommand(s, p, { t: 'junction', at });
const fix = (rows: number, n: number, to: readonly number[]) => { for (let m = 0; m < 1 << n; m++) { const sw = Array.from({ length: n }, (_, i) => (m >> i) & 1); if (junctionHits(rows, sw, to) === to.length) return sw; } };
it('Weichen springen nach jedem Zug um', () => {
  expect(junctionRun(2, [0, 0, 0], 4)).toEqual([[0, 0, 0], [0, 1, 1], [0, 0, 1], [0, 1, 2]]); expect(junctionHits(2, [0, 0, 0], [0, 1])).toBe(2);
});
it('Jede Runde ist lösbar und steht am Anfang falsch', () => {
  const all = new Set<string>(); for (let seed = 0; seed < 300; seed++) JUNCTION_PLAN.forEach(([rows, n], i) => { const { sw, to } = junctionDeal(seed, i); all.add(`${i}${sw}${to}`); expect(to).toHaveLength(n); expect(new Set(to).size).toBeGreaterThan(1); expect(junctionHits(rows, sw, to)).toBeLessThan(2); expect(fix(rows, sw.length, to)).toBeDefined(); }); expect(all.size).toBeGreaterThan(300);
});
it('Fehlfahrten kosten Sterne, am Ende übernimmt der Stellwerker', () => {
  const solve = () => { const x = s.junction!, f = fix(JUNCTION_PLAN[x.round][0], x.sw.length, x.to)!; f.forEach((v, i) => { if (x.sw[i] !== v) expect(go(i)).toBe(true); }); expect(go('go')).toBe(true); };
  for (const [miss, n] of [[0, 3], [2, 2], [4, 1]]) { k.stab = 50; openJunction(s, foe, 11); expect(loadGame(saveGame(s)).junction).toEqual(s.junction); expect(go(3)).toBe(false); expect(go(-1)).toBe(false); expect(go(0.5)).toBe(false); for (let i = 0; i < miss; i++) go('go'); expect(s.junction!.miss).toBe(miss); for (let i = 0; i < JUNCTION_ROUNDS; i++) solve(); expect(s.junction).toBeUndefined(); expect(k.stab).toBe(50 + JUNCTION_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'junction', how: 'done', n }); }
  k.stab = 50; openJunction(s, foe, 11); for (let i = 0; i < JUNCTION_MISS; i++) go('go'); expect(s.junction).toBeUndefined(); expect(k.stab).toBe(50 + JUNCTION_STAB[0]); openJunction(s, foe, 4); go('no'); expect(s.junction).toBeUndefined();
});
it('Kommt nur im Krieg und geht nach der Frist', () => {
  s.day = Math.ceil(JUNCTION_FIRST / 5) * 5 + 33; delete s.junctionNext; const clear = () => { delete s.asked; delete s.adventure; delete s.tales; }; clear(); junctionStep(s); expect(s.junction).toBeUndefined();
  s.day -= 20; declareWar(s, p, foe); s.day += 20; clear(); junctionStep(s); expect(s.junction?.foe).toBe(foe); s.day += JUNCTION_DAYS + 1; junctionStep(s); expect(s.junction).toBeUndefined();
});
