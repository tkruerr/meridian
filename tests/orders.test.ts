// Wer eine Aufgabe hat, marschiert auch los: Früher bekamen je Beratung nur fünf Armeen eines Landes einen neuen Weg, der Rest stand still.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { commandArmies } from '../src/sim/ai-war';
import { updateStats } from '../src/sim/state';
import { paramsOf } from '../src/sim/ai-params';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
/** So viele Armeen Russlands setzt eine einzige Beratung nach der Kriegserklärung in Bewegung. */
function moving(aiSkill: number): number {
  const s = createGame(scn, 4, { aiAggression: 0, aiSkill }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), a = id('RUS'), b = id('UKR');
  tick(s); s.truces = []; s.alliances = [];
  expect(declareWar(s, a, b)).toBe(true);
  for (const x of s.armies) if (x.owner === a) { x.path = []; x.next = -1; x.morale = 1; x.strength = 20000; delete x.wait; }
  const one = s.armies.find((x) => x.owner === a && x.kind !== 'fleet')!, at = s.stats[a].samples.filter((c) => s.owner[c] === a);
  for (let i = 0; i < 24; i++) s.armies.push({ ...one, id: s.nextArmyId++, cell: at[i % at.length], path: [], next: -1 });
  updateStats(s);
  commandArmies(s, a, [b], paramsOf(s, a)!);
  return s.armies.filter((x) => x.owner === a && x.next >= 0).length;
}
it('Ein großes Heer setzt sich nach der Kriegserklärung als Ganzes in Bewegung, bei Einsteigern bleibt es träge', () => {
  const normal = moving(1), easy = moving(0);
  expect(normal).toBeGreaterThan(8);
  expect(easy).toBeLessThanOrEqual(6);
});
