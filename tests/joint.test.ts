// Gemeinsames Ziel: Verbündete im selben Krieg marschieren auf die Stadt, die der Spieler nennt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, JOINT_DAYS, jointBlock, jointCities, jointMates, loadGame, relation, saveGame, tick } from '../src/sim';
import { commandArmies } from '../src/sim/ai-war';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { cellDistance } from '../src/sim/grid';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { rebuildAccessMatrix } from '../src/sim/state';
import { captureCell } from '../src/sim/war';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('LTU')), pol = id('POL'), foe = id('BLR');
  s.truces = []; s.alliances = [{ a: p, b: pol, since: 0 }]; s.guarantees = []; s.leagues = [];
  addRelation(s, p, pol, 60 - relation(s, p, pol));
  openWar(s, p, foe);
  return { s, p, pol, foe };
}
it('Ohne Mitstreiter kein Ziel; mit einem zieht sein Heer auf die genannte Stadt', () => {
  const { s, p, pol, foe } = setup(), list = jointCities(s, foe), i = list[1];
  expect(s.cities![list[0]].cell).toBe(s.countries[foe].capital);
  expect(jointBlock(s, i)).toBe('none');
  expect(applyCommand(s, p, { t: 'joint', city: i })).toBe(false);
  openWar(s, pol, foe); rebuildAccessMatrix(s);
  expect(jointMates(s, foe)).toEqual([pol]);
  s.armies = s.armies.filter((a) => a.owner !== foe); // niemand verteidigt
  const cell = s.cities![i].cell, headed = () => s.armies.filter((a) => a.owner === pol && a.path.length && cellDistance(a.path[a.path.length - 1], cell, s.W) < 3).length;
  s.armies = s.armies.filter((a) => a.owner !== pol || a.kind !== 'fleet');
  const own = s.armies.filter((a) => a.owner === pol); s.armies = s.armies.filter((a) => a.owner !== pol || a === own[0]);
  commandArmies(s, pol, [foe], DEFAULT_PARAMS);
  expect(headed()).toBe(0); // von selbst will es zur Hauptstadt
  expect(applyCommand(s, p, { t: 'joint', city: i })).toBe(true);
  expect(jointBlock(s, i)).toBe('busy');
  expect(loadGame(saveGame(s)).joint).toEqual(s.joint);
  commandArmies(s, pol, [foe], DEFAULT_PARAMS);
  expect(headed()).toBe(1);
});
it('Fällt die Stadt, wächst die Freundschaft; verstreicht die Zeit, sinkt sie', () => {
  for (const win of [true, false]) {
    const { s, p, pol, foe } = setup(), i = jointCities(s, foe)[1];
    openWar(s, pol, foe);
    applyCommand(s, p, { t: 'joint', city: i });
    s.armies = [];
    const before = relation(s, p, pol);
    if (win) captureCell(s, s.cities![i].cell, pol); else s.day += JOINT_DAYS;
    tick(s);
    expect(s.joint).toBeUndefined();
    expect(s.events.some((e) => e.type === 'joint' && e.how === (win ? 'won' : 'late'))).toBe(true);
    expect(Math.sign(relation(s, p, pol) - before)).toBe(win ? 1 : -1);
  }
});
