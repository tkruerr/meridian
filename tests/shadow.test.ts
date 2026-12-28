// Schattentheater: Vier verschiedene Dinge, die Antwort liegt überall gleich oft, ab vier Treffern volle Belohnung, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openShadow, saveGame, SHADOW_DAYS, SHADOW_FIRST, SHADOW_KINDS, SHADOW_SETS, SHADOW_STAB, shadowRound, shadowScore, shadowStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'shadow', pick });
it('Rätsel haben vier verschiedene Dinge und wechseln', () => {
  expect(new Set(SHADOW_SETS.flat()).size).toBe(4 * SHADOW_SETS.length);
  SHADOW_KINDS.forEach((kind, r) => { const at = [0, 0, 0, 0], seen = new Set<string>(); for (let seed = 0; seed < 400; seed++) { const q = shadowRound(seed, r); at[q.right]++; seen.add(q.items[q.right]); expect(q.kind).toBe(kind); expect(new Set(q.items).size).toBe(4); if (kind === 'tilt') { expect(q.turn).toBeGreaterThanOrEqual(80); expect(q.turn).toBeLessThan(280); } } for (const v of at) expect(v).toBeGreaterThan(60); expect(seen.size).toBe(4 * SHADOW_SETS.length); });
  for (let seed = 0; seed < 50; seed++) expect(new Set([0, 1, 2].map((r) => SHADOW_SETS.findIndex((l) => (l as readonly string[]).includes(shadowRound(seed, r).items[0])))).size).toBe(3);
});
it('Treffer zählen, danach gibt es Stabilität', () => {
  expect([0, 1, 2, 3, 4, 5].map(shadowScore)).toEqual([1, 1, 2, 2, 3, 3]); const right = (r: number) => shadowRound(7, r).right;
  k.stab = 50; openShadow(s, 7); expect(go(4)).toBe(false); expect(go(right(0))).toBe(true); expect(go(-1)).toBe(false); expect(loadGame(saveGame(s)).shadow).toEqual(s.shadow); for (let r = 1; r < 5; r++) expect(go(right(r) ^ (r === 2 ? 1 : 0))).toBe(true);
  expect(s.shadow).toBeUndefined(); expect(k.stab).toBe(50 + SHADOW_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'shadow', how: 'done', n: 3 }); openShadow(s, 4); expect(go(-1)).toBe(true); expect(s.shadow).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(SHADOW_FIRST / 5) * 5 + 60, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.shadowNext; }; s.wars.length = 0; s.day = day; clear(); shadowStep(s); expect(s.shadow).toBeDefined(); s.day += SHADOW_DAYS + 1; shadowStep(s); expect(s.shadow).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); shadowStep(s); expect(s.shadow).toBeUndefined();
});
