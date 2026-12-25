import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { wallFacing } from '../src/render/wallmark';
import { createGame } from '../src/sim';
import { borderCells } from '../src/sim/wall';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Gezeichnete Grenzbefestigungen schauen zum Gegner', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag), foe = id('POL');
  s.player = id('DEU');
  const cells = borderCells(s, foe), look = wallFacing(s, { foe, cells, full: cells.length, works: ['bunker'], hurt: 0 });
  expect(look.size).toBeGreaterThan(cells.length / 3);
  let east = 0;
  for (const [x, y] of look.values()) { expect(Math.hypot(x, y)).toBeCloseTo(1); east += x; }
  expect(east / look.size).toBeGreaterThan(0.6); // Polen liegt im Osten
  s.owner[[...look.keys()][0]] = foe;
  expect(wallFacing(s, { foe, cells, full: cells.length, works: [], hurt: 0 }).has([...look.keys()][0])).toBe(false);
});
