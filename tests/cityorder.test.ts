// Städteliste: Größe, Ausbau und Grenznähe ordnen dieselben Städte, Kriegsgegner rücken näher.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { citiesOf, createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { CITY_ORDERS, edgeOf, levels, orderCities } from '../src/ui/cityorder';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Jede Ordnung zeigt alle Städte und sortiert, was sie verspricht', () => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA')), own = citiesOf(s, p).sort((a, b) => s.cities![b].pop - s.cities![a].pop);
  tick(s);
  for (const o of CITY_ORDERS) expect([...orderCities(s, own, o)].sort((a, b) => a - b)).toEqual([...own].sort((a, b) => a - b));
  expect(orderCities(s, own, 'pop')).toEqual(own);
  const b = orderCities(s, own, 'built').map((i) => levels(s, i)), f = orderCities(s, own, 'free').map((i) => levels(s, i)), e = orderCities(s, own, 'edge').map((i) => edgeOf(s, i));
  expect(b).toEqual([...b].sort((x, y) => y - x));
  expect(f).toEqual([...f].sort((x, y) => x - y));
  expect(e).toEqual([...e].sort((x, y) => x - y));
  expect(e[0]).toBeLessThan(e[e.length - 1]);
});
it('Krieg macht eine Grenze gefährlicher', () => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  tick(s);
  const i = orderCities(s, citiesOf(s, p), 'edge')[0], was = edgeOf(s, i);
  for (const n of [...s.stats[p].neighbors]) declareWar(s, p, n);
  expect(edgeOf(s, i)).toBeLessThan(was);
});
