// Bots auf See: Ein Heer kehrt nicht mitten auf dem Meer um, und niemand fährt ohne Übermacht um die halbe Welt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, type GameState } from '../src/sim';
import { orderMove } from '../src/sim/actions';
import { SAIL_CELLS, commandArmies } from '../src/sim/ai-war';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { openWar } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const wet = (s: GameState, path: readonly number[]) => path.filter((c) => s.terrain[c] === 0).length;
const war = (at: string, dt: string) => {
  const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), a = id(at), d = id(dt);
  s.player = -1;
  openWar(s, a, d);
  return { s, a, d };
};

it('Wer auf See ist, fährt weiter zu seinem Ziel', () => {
  const { s, a, d } = war('ITA', 'TUN'), x = s.armies.find((y) => y.owner === a && y.kind !== 'fleet')!;
  expect(orderMove(s, x, s.countries[d].capital, 25000)).toBe(true);
  const sea = x.path.findIndex((c) => s.terrain[c] === 0);
  expect(sea).toBeGreaterThanOrEqual(0);
  x.cell = x.path[sea];
  x.path = x.path.slice(sea + 1);
  x.next = -1;
  const was = [...x.path];
  // daheim lockt ein kleiner Trupp des Gegners
  s.armies.find((y) => y.owner === d && y.kind !== 'fleet')!.cell = s.countries[a].capital;
  commandArmies(s, a, [d], DEFAULT_PARAMS);
  expect(x.path).toEqual(was);
});
it('Ohne klare Übermacht fährt kein Bot weiter als nötig übers Meer', () => {
  let far = 0;
  for (const [at, dt] of [['PRT', 'GRC'], ['NOR', 'ITA'], ['MAR', 'TUR']] as const) {
    const { s, a, d } = war(at, dt), pow = (o: number) => s.armies.filter((y) => y.owner === o && y.kind !== 'fleet').reduce((v, y) => v + y.strength, 0);
    expect(pow(a)).toBeLessThan(1.5 * pow(d));
    commandArmies(s, a, [d], DEFAULT_PARAMS);
    for (const y of s.armies) if (y.owner === a && y.kind !== 'fleet' && wet(s, y.path) > SAIL_CELLS * 1.7) far++;
  }
  expect(far).toBe(0);
});
