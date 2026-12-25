import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { PEAKS, peakAt } from '../src/render/peaks';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Berge und Vulkane stehen auf Land und haben Namen in beiden Sprachen', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4);
  const wet = PEAKS.filter((_, i) => { const [x, y] = peakAt(i, s.W); return s.terrain[Math.floor(y) * s.W + Math.floor(x)] === 0; });
  expect(wet.map((p) => p[3])).toEqual([]);
  expect(PEAKS.every((p) => p[3] && p[4])).toBe(true);
  expect(new Set(PEAKS.map((p) => p[3])).size).toBe(PEAKS.length);
});
