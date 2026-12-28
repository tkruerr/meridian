import fs from 'node:fs';
import { expect, test, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { fitting } from '../src/ui/targets';
import type { WinCtx } from '../src/ui/windows';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Zielwahl: Bei gleicher Beziehung stehen echte Nachbarn vor Inselzwergen', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag);
  s.player = id('FR1'); s.relations.fill(0);
  const near = s.stats[s.player].neighbors, list = fitting({ s } as WinCtx, true, () => true, near), rest = near.filter((x) => !list.includes(x));
  expect(list).toContain(id('DEU'));
  expect(Math.min(...list.map((x) => s.stats[x].income))).toBeGreaterThanOrEqual(Math.max(...rest.map((x) => s.stats[x].income)));
});
