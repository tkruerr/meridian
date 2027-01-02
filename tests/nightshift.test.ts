// Nachtschicht: halbe Restzeit gegen Gold, einmal je Ausbau.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, cashTotals, citiesOf, createGame, loadGame, nightBlock, nightCost, nightCounsel, nightLeft, saveGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(b: 'factory' | 'fort') {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), i = citiesOf(s, p)[0];
  s.countries[p].treasury = 1e5; tick(s);
  const gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'city', city: i, b })).toBe(true);
  return { s, p, i, paid: gold - s.countries[p].treasury };
}
it('Halbiert die Restzeit, kostet am Anfang so viel wie der Bau und geht nur einmal', () => {
  const { s, p, i, paid } = start('factory'), left = nightLeft(s, i), gold = s.countries[p].treasury;
  expect(nightCost(s, p, i)).toBeCloseTo(paid, 6);
  expect(applyCommand(s, p, { t: 'night', city: i })).toBe(true);
  expect(nightLeft(s, i)).toBe(Math.ceil(left / 2));
  expect(gold - s.countries[p].treasury).toBeCloseTo(paid, 6);
  expect(cashTotals(s).find((x) => x.key === 'build')?.out).toBeCloseTo(2 * paid, 6);
  expect(applyCommand(s, p, { t: 'night', city: i })).toBe(false);
  const q = loadGame(saveGame(s));
  expect(nightBlock(q, p, i)).toBe('had');
  const was = s.cities![i].b.factory ?? 0;
  for (let n = 0; n <= Math.ceil(left / 2); n++) tick(s);
  expect(s.cities![i].b.factory).toBe(was + 1);
});
it('Später ist es billiger, kurz vor Schluss und ohne Gold oder Baustelle geht es nicht', () => {
  const { s, p, i } = start('factory'), first = nightCost(s, p, i), other = citiesOf(s, p)[1], done = s.cities![i].job!.done;
  s.cities![i].job!.done = s.day + Math.round((done - s.day) / 2);
  expect(nightCost(s, p, i) / first).toBeCloseTo(0.5, 1);
  expect(nightBlock(s, p, other)).toBe('none');
  expect(nightBlock(s, (p + 1) % s.countries.length, i)).toBe('none');
  s.countries[p].treasury = 0;
  expect(nightBlock(s, p, i)).toBe('gold');
  s.countries[p].treasury = 1e5; s.cities![i].job!.done = s.day + 5;
  expect(nightBlock(s, p, i)).toBe('late');
});
it('Im Krieg rät das Spiel bei Festungen dazu, und der Minister tut es', () => {
  const { s, p, i } = start('fort');
  expect(nightCounsel(s)).toBeNull();
  declareWar(s, p, s.stats[p].neighbors[0]);
  expect(nightCounsel(s)?.city).toBe(i);
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  for (let n = 0; n < 40 && !s.cities![i].job?.night; n++) tick(s);
  expect(s.cities![i].job?.night).toBe(true);
});
