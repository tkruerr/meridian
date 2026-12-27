// Eine Armee steht auf ihrer verlorenen Stadt, ein kleiner Trupp nebenan deckt sie: Dann greift sie ihn an, statt ewig zu warten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { cellDistance } from '../src/sim/grid';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
it.each([true, false])('Der Trupp neben der Stadt wird vertrieben (Spieler: %s)', (mine) => {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = id('PER'), f = id('PAN');
  s.player = mine ? p : id('NZ1'); tick(s); s.wars = []; openWar(s, f, p);
  const cap = s.countries[p].capital, city = s.cities!.filter((c) => s.owner[c.cell] === p && c.cell !== cap && cellDistance(c.cell, cap, s.W) > 8).sort((a, b) => cellDistance(a.cell, cap, s.W) - cellDistance(b.cell, cap, s.W))[0].cell;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const c = city + dy * s.W + dx; if (s.owner[c] === p && s.terrain[c]) s.owner[c] = f; }
  const spot = s.landCells.filter((c) => s.owner[c] === f && s.core[c] === p && Math.round(cellDistance(c, city, s.W)) === 2)[0]; expect(spot).toBeDefined();
  const own = s.armies.find((a) => a.owner === p && a.kind !== 'fleet')!, foe = s.armies.find((a) => a.owner === f && a.kind !== 'fleet')!;
  s.armies = s.armies.filter((a) => (a.owner !== p && a.owner !== f) || a === own || a === foe);
  Object.assign(own, { cell: city, path: [], next: -1, strength: 20000, morale: 1 }); Object.assign(foe, { cell: spot, path: [], next: -1, strength: 2000, morale: 1, stance: 'hold' }); delete own.rest;
  let fought = false; for (let d = 0; d < 70 && s.armies.includes(foe); d++) { foe.path = []; if (!foe.retreating) foe.next = -1; tick(s); fought ||= own.battle; }
  expect(fought).toBe(true); expect(foe.strength).toBeLessThan(1600); expect(own.strength).toBeGreaterThan(foe.strength * 5); // Bots schließen dann oft Frieden, beim Spieler geht der Trupp ganz unter
  if (mine) expect(s.armies.includes(foe)).toBe(false);
});
