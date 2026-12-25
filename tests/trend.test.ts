import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, replayFrameAt } from '../src/sim';
import { landTrend } from '../src/ui/trend';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Rangliste: zeigt, wer in einem Jahr Land gewonnen und verloren hat', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), de = id('DEU'), fr = id('POL');
  s.replay = [];
  expect(landTrend(s).size).toBe(0);
  s.day = 1; s.replay = [replayFrameAt(s)];
  expect(landTrend(s).size).toBe(0); // nichts verändert
  for (let i = 0; i < s.owner.length; i++) if (s.owner[i] === de) s.owner[i] = fr;
  s.day = 200;
  expect(landTrend(s).get(de)).toBe(-100);
  expect(landTrend(s).get(fr)).toBeGreaterThan(20);
  s.replay.push(replayFrameAt(s)); s.day = 700; // länger als ein Jahr her: zählt nicht mehr
  expect(landTrend(s).size).toBe(0);
});
