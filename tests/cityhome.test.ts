// Städte an Grenzen und Küsten liegen im Land, zu dem sie gehören, auch wenn das grobe Raster sie daneben setzt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Grenzstädte gehören zum richtigen Land', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), at = (n: string) => scn.cities!.filter((c) => c[0] === n).map((c) => scn.countries[scn.grid[c[2]]].tag);
  for (const [city, tag] of [['Busan', 'KOR'], ['Seoul', 'KOR'], ['Detroit', 'US1'], ['Asunción', 'PRY'], ['Posadas', 'ARG'], ['Oujda', 'MAR'], ['Puerto Ayacucho', 'VEN']]) expect([city, at(city)]).toEqual([city, [tag]]);
  expect(scn.cities!.every((c) => scn.grid[c[2]] < scn.countries.length)).toBe(true);
  expect(new Set(scn.cities!.map((c) => c[2])).size).toBe(scn.cities!.length);
});
