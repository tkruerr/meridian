import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick, type GameState } from '../src/sim';
import { commandArmies, HOME } from '../src/sim/ai-war';
import { MASTER } from '../src/sim/ai-params';
import { cellDistance } from '../src/sim/grid';
import { orderMove } from '../src/sim/actions';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
/** Ein Feind steht in Nordaustralien und marschiert auf die Hauptstadt zu; dort wartet unsere einzige Armee. */
function start(march: boolean): { s: GameState; end: number; foe: number; cap: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('AU1')), e = id('PNG'), cap = s.countries[p].capital; tick(s);
  applyCommand(s, p, { t: 'declareWar', target: e });
  const own = s.armies.find((a) => a.owner === p && a.kind !== 'fleet')!, foe = s.armies.find((a) => a.owner === e && a.kind !== 'fleet')!; s.armies = [own, foe]; own.cell = cap; own.path = []; own.next = -1; foe.strength = own.strength * 0.5;
  foe.path = []; foe.next = -1; foe.cell = s.landCells.filter((c) => s.core[c] === p).sort((a, b) => Math.abs(cellDistance(a, cap, s.W) - 35) - Math.abs(cellDistance(b, cap, s.W) - 35))[0];
  if (march) expect(orderMove(s, foe, cap, 40000)).toBe(true);
  commandArmies(s, p, [e], MASTER, (a) => a.owner === p, HOME);
  return { s, end: own.path.at(-1) ?? own.next, foe: foe.cell, cap };
}
it('Die Heimatwache stellt sich einem marschierenden Feind in den Weg', () => { const { s, end, foe, cap } = start(true); expect(end).toBeGreaterThanOrEqual(0); expect(cellDistance(end, foe, s.W)).toBeGreaterThan(8); expect(cellDistance(end, cap, s.W)).toBeLessThan(cellDistance(foe, cap, s.W)); });
it('Steht der Feind still, geht sie zu ihm', () => { const { s, end, foe } = start(false); expect(cellDistance(end, foe, s.W)).toBeLessThan(3); });
