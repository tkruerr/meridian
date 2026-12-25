import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { routeRoads } from '../src/render/caravan';
import { createGame } from '../src/sim';
import { planRoad } from '../src/sim/road';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Die Bögen der Handelsroute hängen lückenlos aneinander und beginnen in der eigenen Hauptstadt', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag);
  s.player = id('DEU');
  expect(routeRoads(s, 8)).toEqual([]);
  expect(planRoad(s, id('TUR'))).toBe(true);
  const roads = routeRoads(s, 8), home = s.countries[s.player].capital, goal = s.countries[id('TUR')].capital, xy = (c: number) => [((c % s.W) + 0.5) * 8, (Math.floor(c / s.W) + 0.5) * 8];
  expect(roads.length).toBe(s.road!.path.length);
  expect(roads[0]!.slice(0, 2)).toEqual(xy(home));
  expect(roads[roads.length - 1]!.slice(4)).toEqual(xy(goal));
  for (let i = 1; i < roads.length; i++) expect(roads[i]!.slice(0, 2)).toEqual(roads[i - 1]!.slice(4));
});
