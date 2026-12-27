import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick, type GameState } from '../src/sim';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Ein geschlagenes Heer und eine fast leere Kasse: Was ist nach n Tagen Frieden übrig? */
function run(mode: 'all' | 'half' | 'none', days = 40): { s: GameState; gold: number; men: number } {
  const s = createGame(scn, 4), p = s.countries.findIndex((c) => c.tag === 'THA'), men = () => s.armies.filter((a) => a.owner === p).reduce((n, a) => n + a.strength, 0);
  s.player = p; s.settings.aiAggression = 0;
  tick(s); tick(s);
  if (mode !== 'half') expect(applyCommand(s, p, { t: 'refill', mode })).toBe(true);
  for (const a of s.armies) if (a.owner === p) a.strength *= 0.5;
  s.countries[p].treasury = 3;
  const m = men();
  for (let i = 0; i < days; i++) tick(s);
  return { s, gold: s.countries[p].treasury, men: men() - m };
}
it('Im Frieden bleibt mindestens die Hälfte vom Überschuss in der Kasse', () => {
  const all = run('all'), half = run('half'), none = run('none');
  expect(all.gold).toBeLessThan(2);
  expect(half.gold).toBeGreaterThan(6);
  expect(none.gold).toBeGreaterThan(half.gold);
  expect(half.men).toBeGreaterThan(3000);
  expect(all.men).toBeGreaterThan(half.men);
  expect(none.men).toBe(0);
  expect(half.s.fillPay).toBeGreaterThan(0);
  expect(none.s.fillPay).toBeUndefined();
}, 60000);
it('Dieselbe Vorgabe noch einmal oder von einem anderen Land zählt nicht', () => {
  const { s } = run('all', 1), p = s.player;
  expect(applyCommand(s, p, { t: 'refill', mode: 'all' })).toBe(false);
  expect(applyCommand(s, p === 0 ? 1 : 0, { t: 'refill', mode: 'none' })).toBe(false);
  expect(applyCommand(s, p, { t: 'refill', mode: 'half' })).toBe(true);
  expect('refill' in s).toBe(false);
}, 60000);
