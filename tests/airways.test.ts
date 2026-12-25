import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { airways } from '../src/render/airways';
import { createGame } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Linienflüge verbinden Städte verschiedener Länder und meiden Länder im Krieg', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), all = airways(s, () => false);
  expect(all.length).toBeGreaterThan(8);
  for (const r of all) { expect(s.owner[r.from]).not.toBe(s.owner[r.to]); expect(r.len).toBeGreaterThan(20); }
  const shut = s.owner[all[0].from];
  expect(airways(s, (c) => c === shut).some((r) => s.owner[r.from] === shut || s.owner[r.to] === shut)).toBe(false);
  expect(airways(s, () => true)).toEqual([]);
});
