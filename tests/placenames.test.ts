// Meere liegen im Wasser, Landschaften an Land.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { LANDS, SEAS } from '../src/render/placenames';
import { createGame } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Jeder Name steht dort, wo er hingehört', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 1), land = new Set(s.landCells);
  const cell = (lat: number, lon: number) => Math.floor(((90 - lat) / 180) * s.H) * s.W + (Math.floor(((lon + 180) / 360) * s.W) % s.W);
  expect(SEAS.filter(([lat, lon]) => land.has(cell(lat, lon))).map((x) => x[3])).toEqual([]);
  expect(LANDS.filter(([lat, lon]) => !land.has(cell(lat, lon))).map((x) => x[4])).toEqual([]);
});
