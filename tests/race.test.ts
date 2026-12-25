// Wettlauf ums Weltwunder und Einweihung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, dealCost, loadGame, openingDue, raceRival, relation, saveGame, wonderBlock, type GameState } from '../src/sim';
import { addRelation } from '../src/sim/diplomacy';
import { wonderStep } from '../src/sim/wonders';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(): { s: GameState; p: number; r: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('DEU')), r = id('BRA');
  s.day = 1000;
  s.countries[p].treasury = 1e6;
  s.countries[p].wonder = { id: 'canal', done: 1300, paid: 100 };
  s.countries[r].wonder = { id: 'canal', done: 1250, paid: 50 };
  return { s, p, r };
}
it('Meldet nur Mitbewerber, die vorn oder dicht dahinter liegen', () => {
  const { s, r } = setup();
  expect(raceRival(s)).toBe(r);
  s.countries[r].wonder!.done = 1361;
  expect(raceRival(s)).toBe(-1);
  s.countries[r].wonder!.done = 1360;
  expect(raceRival(s)).toBe(r);
  s.countries[r].wonder!.id = 'expo';
  expect(raceRival(s)).toBe(-1);
});
it('Schneller bauen kostet Gold und Stabilität und wird nur einmal je Mitbewerber gefragt', () => {
  const { s, p } = setup(), gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'race', act: 'push' })).toBe(true);
  expect(s.countries[p].wonder!.done).toBe(1200);
  expect(s.countries[p].treasury).toBeLessThan(gold);
  expect(raceRival(s)).toBe(-1);
  expect(applyCommand(s, p, { t: 'race', act: 'push' })).toBe(false);
});
it('Abkaufen braucht gute Beziehungen und hält das andere Land fern', () => {
  const { s, p, r } = setup();
  addRelation(s, p, r, 5 - relation(s, p, r));
  expect(applyCommand(s, p, { t: 'race', act: 'deal' })).toBe(false);
  addRelation(s, p, r, 20);
  const cost = dealCost(s, r), had = s.countries[r].treasury;
  expect(applyCommand(s, p, { t: 'race', act: 'deal' })).toBe(true);
  expect(s.countries[r].wonder).toBeUndefined();
  expect(s.countries[r].treasury).toBeCloseTo(had + cost);
  expect(wonderBlock(loadGame(saveGame(s)), r, 'canal')).not.toBe('');
});
it('Sabotage gelingt oder fliegt auf', () => {
  let hit = 0, miss = 0;
  for (let i = 0; i < 40; i++) {
    const { s, p, r } = setup();
    s.rng = (s.rng + i * 7919) | 0;
    const rel = relation(s, p, r);
    expect(applyCommand(s, p, { t: 'race', act: 'sabotage' })).toBe(true);
    if (s.countries[r].wonder!.done === 1400) hit++; else { miss++; expect(relation(s, p, r)).toBeLessThan(rel); }
  }
  expect(hit).toBeGreaterThan(0);
  expect(miss).toBeGreaterThan(0);
});
it('Ein knapper Verfolger legt einmal nach, die Einweihung folgt auf den Bau', () => {
  let { s, p, r } = setup();
  s.day = 1020;
  s.countries[r].wonder!.done = 1390;
  s.countries[r].treasury = 1e6;
  wonderStep(s);
  expect(s.countries[r].wonder!.done).toBe(1290);
  expect(raceRival(s)).toBe(r);
  delete s.countries[r].wonder;
  s.day = 1300;
  wonderStep(s);
  s = loadGame(saveGame(s));
  expect(openingDue(s)).toBe(true);
  const gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'opening', id: 'toll' })).toBe(true);
  expect(s.countries[p].treasury).toBeGreaterThan(gold);
  expect(openingDue(s)).toBe(false);
});
it('Texte in beiden Sprachen', () => {
  const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
  for (const k of Object.keys(de).filter((x) => /^(ra|ra_|ev_race|ev_op_|op2_|opT)/.test(x))) expect(en[k], k).toBeTruthy();
});
