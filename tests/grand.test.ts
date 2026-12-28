// Prachtbauten: große Häuser in gut ausgebauten Städten, die dem ganzen Land nützen und mit der Stadt den Besitzer wechseln.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, citiesOf, createGame, GRAND_DAYS, GRANDS, grandBlock, grandCost, grandSlots, loadGame, saveGame, type GameState } from '../src/sim';
import { cityStep, onCityTaken } from '../src/sim/cities';
import { mods, refreshMods } from '../src/sim/mods';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number; own: number[] } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), own = citiesOf(s, p);
  s.countries[p].treasury = 1e4;
  for (const i of own.slice(0, 5)) s.cities![i].b = { factory: 3, university: 3, barracks: 2 };
  return { s, p, own };
}
const until = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; cityStep(s); } refreshMods(s); };

it('Braucht eine gut ausgebaute Stadt und wirkt erst, wenn er steht', () => {
  const { s, p, own } = start(), poor = own[own.length - 1];
  s.cities![poor].b = { factory: 3 };
  expect(applyCommand(s, p, { t: 'grand', city: poor, id: 'bourse' })).toBe(false);
  refreshMods(s);
  const before = mods(s, p).income, cost = grandCost(s, p);
  expect(applyCommand(s, p, { t: 'grand', city: own[0], id: 'bourse' })).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(1e4 - cost);
  until(s, GRAND_DAYS - 1);
  expect(mods(s, p).income).toBeCloseTo(before);
  until(s, 1);
  expect(mods(s, p).income).toBeCloseTo(before + GRANDS.bourse.income!);
  expect(s.events.filter((e) => e.type === 'grand')).toHaveLength(1);
  expect(loadGame(saveGame(s)).cities![own[0]].grand).toEqual(s.cities![own[0]].grand);
});
it('Jede Art nur einmal, und nur so viele, wie das Land groß ist', () => {
  const { s, p, own } = start(), ids = ['opera', 'bourse', 'planet', 'fair'] as const, n = grandSlots(s, p);
  expect(applyCommand(s, p, { t: 'grand', city: own[0], id: 'opera' })).toBe(true);
  expect(grandBlock(s, p, own[0], 'fair')).toBe('here');
  expect(grandBlock(s, p, own[1], 'opera')).toBe('have');
  for (let k = 1; k < n; k++) expect(applyCommand(s, p, { t: 'grand', city: own[k], id: ids[k] })).toBe(true);
  expect(grandBlock(s, p, own[n], ids[n])).toBe('full');
});
it('Fällt die Stadt, nützt der Bau dem Eroberer; eine Baustelle ist verloren', () => {
  const { s, p, own } = start(), foe = s.countries.find((c) => c.alive && c.id !== p)!.id, [a, b] = own;
  s.cities![a].grand = { id: 'planet', done: s.day };
  s.cities![b].grand = { id: 'fair', done: s.day + 50 };
  refreshMods(s);
  const mine = mods(s, p).research, his = mods(s, foe).research;
  s.events = [];
  for (const i of [a, b]) { s.owner[s.cities![i].cell] = foe; onCityTaken(s, s.cities![i].cell, p, foe); }
  refreshMods(s);
  expect(mods(s, p).research).toBeCloseTo(mine - GRANDS.planet.research!);
  expect(mods(s, foe).research).toBeCloseTo(his + GRANDS.planet.research!);
  expect(s.cities![b].grand).toBeUndefined();
  expect(s.events.filter((e) => e.type === 'grand')).toMatchObject([{ country: foe, from: p, city: a }]);
});
