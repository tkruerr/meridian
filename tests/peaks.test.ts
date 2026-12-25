import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { BERGS, WHALES, seaAt } from '../src/render/sealife';
import { PEAKS, peakAt } from '../src/render/peaks';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Berge und Vulkane stehen auf Land und haben Namen in beiden Sprachen', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4);
  const wet = PEAKS.filter((_, i) => { const [x, y] = peakAt(i, s.W); return s.terrain[Math.floor(y) * s.W + Math.floor(x)] === 0; });
  expect(wet.map((p) => p[3])).toEqual([]);
  expect(PEAKS.every((p) => p[3] && p[4])).toBe(true);
  expect(new Set(PEAKS.map((p) => p[3])).size).toBe(PEAKS.length);
});
test('Wale und Eisberge schwimmen im Meer, mit etwas Abstand zur Küste', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), dry: string[] = [];
  for (const [lat, lon] of [...WHALES, ...BERGS]) {
    const [x, y] = seaAt(lat, lon, s.W).map(Math.floor);
    if ([-2, 0, 2].some((a) => [-1, 0, 1].some((b) => s.terrain[(y + b) * s.W + ((x + a + s.W) % s.W)] !== 0))) dry.push(`${lat}/${lon}`);
  }
  expect(dry).toEqual([]);
});
