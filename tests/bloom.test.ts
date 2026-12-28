// Städte wachsen, wenn es ihnen gut geht, und schrumpfen in Krieg und Hunger.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { bloomIncome, bloomOf, bloomRate, bloomWhy, citiesOf, createGame, loadGame, saveGame, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { BLOOM_CAP, BLOOM_MAX, BLOOM_MIN, bloomStep } from '../src/sim/bloom';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number; i: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), i = citiesOf(s, p)[0];
  s.countries[p].stab = 60; delete s.countries[p].supply;
  updateStats(s);
  return { s, p, i };
}
const month = (s: GameState, n = 1) => { for (let k = 0; k < n; k++) { s.day += 30; bloomStep(s); } };
const align = (s: GameState) => { s.day = 12; };

it('Ausbau lockt Leute an, Hunger, Krieg und schlechte Stimmung vertreiben sie', () => {
  const { s, p, i } = start(), plain = bloomRate(s, i);
  s.cities![i].b = { factory: 3, university: 3 };
  const built = bloomRate(s, i);
  expect(built).toBeGreaterThan(plain);
  s.countries[p].stab = 20;
  const angry = bloomRate(s, i);
  expect(angry).toBeLessThan(built);
  s.countries[p].supply = [0.5, 1, 1];
  expect(bloomRate(s, i)).toBeLessThan(0);
  s.countries[p].stab = 60; delete s.countries[p].supply;
  expect(declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL'))).toBe(true);
  expect(bloomWhy(s, i).some(([k]) => k === 'war')).toBe(true);
});
it('Wachstum hebt das Einkommen, hat aber Grenzen und bleibt im Spielstand', () => {
  const { s, p, i } = start();
  align(s);
  for (const k of citiesOf(s, p)) s.cities![k].b = { factory: 3, university: 3, barracks: 3, fort: 3 };
  updateStats(s);
  const before = s.stats[p].income, was = s.cities![i].pop;
  month(s, 12);
  updateStats(s);
  expect(s.cities![i].pop).toBeGreaterThan(was);
  expect(bloomOf(s, p)).toBeGreaterThan(0.01);
  expect(s.stats[p].income).toBeGreaterThan(before);
  expect(loadGame(saveGame(s)).cities![i].pop).toBe(s.cities![i].pop);
  month(s, 1200);
  expect(s.cities![i].pop).toBeCloseTo(was * BLOOM_MAX, 0);
  expect(bloomIncome(9)).toBe(BLOOM_CAP);
  s.countries[p].stab = 0; s.countries[p].supply = [0, 1, 1];
  month(s, 1200);
  expect(s.cities![i].pop).toBeCloseTo(was * BLOOM_MIN, 0);
});
it('Jede runde Einwohnerzahl wird beim Spieler genau einmal gefeiert', () => {
  const { s, p, i } = start(), x = s.cities![i], feasts = () => s.events.filter((e) => e.type === 'bloom' && e.city === i).length;
  align(s);
  x.b = { factory: 3, university: 3 }; x.pop = 999.5; s.events = [];
  month(s);
  expect(s.events.find((e) => e.type === 'bloom' && e.city === i)).toMatchObject({ n: 1000 });
  expect(s.countries[p].stab).toBeGreaterThan(60);
  x.pop = 999.5;
  month(s);
  expect(feasts()).toBe(1);
  s.player = -1; s.events = [];
  month(s, 100);
  expect(s.events).toEqual([]);
});
