// Eroberte Gebiete ohne Verbindung zum Hauptland bekommen einen eigenen Namen auf der Karte.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { conquests } from '../src/render/conquests';
import { createGame } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Nur Eroberungen in der Ferne tragen den Namen ein zweites Mal', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const main = new Map(s.countries.map((c) => [c.id, { x: s.stats[c.id].labelX, y: s.stats[c.id].labelY }]));
  expect(conquests(s, main)).toEqual([]); // am Anfang steht jeder Name nur einmal
  const by = id('BRA'), on = id('ESP');
  for (const i of s.landCells) if (s.owner[i] === on) s.owner[i] = by;
  const out = conquests(s, main);
  expect(out.length).toBeGreaterThan(0);
  expect(out.every((q) => q.c === by)).toBe(true);
  expect(Math.abs(out.reduce((a, b) => (a.w > b.w ? a : b)).y - s.stats[on].labelY)).toBeLessThan(6);
});
