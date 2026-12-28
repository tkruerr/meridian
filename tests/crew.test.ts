// Bautrupps: Gold wird zu Baustellen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buildSlots, cashTotals, citiesOf, createGame, crewBlock, crewCost, crewCounsel, CREW_MAX, crewsOf, loadGame, saveGame, tick } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string, gold = 1e6) => { const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); s.countries[p].treasury = gold; tick(s); return { s, p }; };

it('Jeder Trupp bringt eine Baustelle, wird teurer und bleibt im Spielstand', () => {
  const { s, p } = start('US1'), slots = buildSlots(s, p), first = crewCost(s, p), gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'crew' })).toBe(true);
  expect(buildSlots(s, p)).toBe(slots + 1);
  expect(gold - s.countries[p].treasury).toBeCloseTo(first, 6);
  expect(crewCost(s, p)).toBeCloseTo(2 * first, 6);
  expect(cashTotals(s).find((x) => x.key === 'build')?.out).toBeCloseTo(first, 6);
  for (let n = 1; n < CREW_MAX; n++) expect(applyCommand(s, p, { t: 'crew' })).toBe(true);
  expect(crewBlock(s, p)).toBe('full');
  expect(applyCommand(s, p, { t: 'crew' })).toBe(false);
  expect(crewsOf(loadGame(saveGame(s)), p)).toBe(CREW_MAX);
});
it('Ohne Gold oder ohne weitere Städte geht es nicht', () => {
  const { s, p } = start('US1');
  s.countries[p].treasury = 0;
  expect(crewBlock(s, p)).toBe('gold');
  const small = s.countries.find((c) => c.alive && citiesOf(s, c.id).length === 1)!.id;
  s.countries[small].treasury = 1e6;
  expect(crewBlock(s, small)).toBe('towns');
});
it('Der Rat kommt erst, wenn alle Baustellen belegt sind, und lässt eine Reserve', () => {
  const { s, p } = start('US1');
  expect(crewCounsel(s, p)).toBeNull();
  for (const i of citiesOf(s, p).slice(0, buildSlots(s, p))) applyCommand(s, p, { t: 'city', city: i, b: 'factory' });
  expect(crewCounsel(s, p)).toBeCloseTo(crewCost(s, p), 6);
  s.countries[p].treasury = crewCost(s, p) + 1;
  expect(crewCounsel(s, p)).toBeNull();
});
it('Die Wirtschaft auszubauen steht im Kassenbuch unter Bauen', () => {
  const { s, p } = start('DEU');
  expect(applyCommand(s, p, { t: 'invest' })).toBe(true);
  expect(cashTotals(s).map((x) => x.key)).toEqual(['build']);
});
