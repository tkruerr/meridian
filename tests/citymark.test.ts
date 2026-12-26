// Die Städte-Ebene wird nur neu gezeichnet, wenn sich an Städten etwas ändert.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { cityMark } from '../src/render/citymark';
import { createGame, NONE } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Kennzahl folgt Städten, nicht jeder Grenze', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = id('DEU');
  const was = cityMark(s), towns = new Set(s.cities!.map((c) => c.cell)), town = s.cities!.find((c) => s.owner[c.cell] === s.player && c.cell !== s.countries[s.player].capital)!;
  const field = s.owner.findIndex((o, i) => o !== NONE && o === id('POL') && !towns.has(i));
  s.owner[field] = s.player; expect(cityMark(s)).toBe(was);
  // Von nah zählen auch Fabriken fremder Städte, von fern nicht
  const far = s.cities!.find((c) => s.owner[c.cell] === id('POL'))!, all = () => true, near = cityMark(s, all);
  far.b.factory = (far.b.factory ?? 0) + 1; expect(cityMark(s)).toBe(was); expect(cityMark(s, all)).not.toBe(near); expect(cityMark(s, () => false)).toBe(cityMark(s, () => false));
  town.job = { b: 'factory', done: 90 }; const busy = cityMark(s); expect(busy).not.toBe(was);
  delete town.job; town.b.fort = (town.b.fort ?? 0) + 1; const built = cityMark(s); expect(built).not.toBe(was); expect(built).not.toBe(busy);
  s.owner[town.cell] = id('POL'); expect(cityMark(s)).not.toBe(built);
});
it('die Kennzahl ist schnell gerechnet', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 3); cityMark(s);
  const t = performance.now(); for (let i = 0; i < 50; i++) cityMark(s);
  expect((performance.now() - t) / 50).toBeLessThan(10);
});
