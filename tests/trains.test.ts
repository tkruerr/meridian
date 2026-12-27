// Truppen im Zug und neue Truppen dort, wo der Feind im Land steht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { byTrain, createGame, tick, TRAIN_FAST, TRAIN_SPEED } from '../src/sim';
import { frontCamp, orderMove, recruit } from '../src/sim/actions';
import { openWar } from '../src/sim/diplomacy';
import { cellDistance } from '../src/sim/grid';
import { speedOf } from '../src/sim/war';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start() { const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t); s.player = id('JPN'); tick(s); s.wars = []; return { s, rus: id('RUS'), jpn: id('JPN') }; }
it('Auf langen Wegen im eigenen Land geht es mit dem Zug, nahe am Feind zu Fuß', () => {
  const { s, rus, jpn } = start(), a = s.armies.find((x) => x.owner === rus && x.kind !== 'fleet')!; a.cell = s.countries[rus].capital; a.path = []; a.next = -1; delete a.stance;
  const far = s.cities!.map((c) => c.cell).filter((c) => s.owner[c] === rus && s.core[c] === rus && cellDistance(c, a.cell, s.W) > 40).sort((x, y) => cellDistance(x, a.cell, s.W) - cellDistance(y, a.cell, s.W))[0];
  expect(orderMove(s, a, far, 60000)).toBe(true); s.countries[rus].techs = []; expect(byTrain(s, a)).toBe(true); const v = speedOf(s, a);
  s.countries[rus].techs = ['rail']; expect(speedOf(s, a) / v).toBeGreaterThan(TRAIN_FAST / TRAIN_SPEED - 0.01);
  openWar(s, jpn, rus); expect(byTrain(s, a)).toBe(true); const foe = s.armies.find((x) => x.owner === jpn && x.kind !== 'fleet')!; foe.cell = a.path[3]; expect(byTrain(s, a)).toBe(false);
  foe.cell = s.countries[jpn].capital; a.path = a.path.slice(0, 2); expect(byTrain(s, a)).toBe(false);
});
it('Steht der Feind fern der Hauptstadt im Land, sammeln sich neue Truppen von Bots dort', () => {
  const { s, rus, jpn } = start(), cap = s.countries[rus].capital, foe = s.armies.find((x) => x.owner === jpn && x.kind !== 'fleet')!; expect(frontCamp(s, rus)).toBe(-1); openWar(s, jpn, rus); expect(frontCamp(s, rus)).toBe(-1);
  foe.cell = s.landCells.filter((i) => s.core[i] === rus).sort((x, y) => cellDistance(y, cap, s.W) - cellDistance(x, cap, s.W))[0];
  const camp = frontCamp(s, rus); expect(camp).toBeGreaterThanOrEqual(0); expect(cellDistance(camp, foe.cell, s.W)).toBeLessThan(cellDistance(cap, foe.cell, s.W) / 2);
  s.countries[rus].treasury = 999; s.countries[rus].manpower = 90000; expect(recruit(s, rus)!.cell).toBe(camp); s.player = rus; expect(frontCamp(s, rus)).toBe(-1);
});
