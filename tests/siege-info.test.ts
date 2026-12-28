// Auskunft zur Belagerung: Die genannten Tage müssen zur Belagerung selbst passen, und ein Verteidiger in der Nähe muss als Grund genannt werden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, siegeInfo } from '../src/sim';
import { siegeStep, updateGuard } from '../src/sim/war';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));

it('nennt Dauer und Hindernis einer Belagerung', () => {
  const s = createGame(scn, 7), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), q = id('LUX'), cap = s.countries[q].capital;
  applyCommand(s, p, { t: 'declareWar', target: q });
  const a = s.armies.find((x) => x.owner === p && x.kind !== 'fleet')!;
  delete a.rest; a.next = -1;
  expect(siegeInfo(s, a)).toBeNull(); // zu weit weg
  a.cell = cap - 1;
  updateGuard(s);
  expect(siegeInfo(s, a)).toMatchObject({ cell: cap, block: 'guard' });
  s.armies = s.armies.filter((x) => x.owner !== q);
  updateGuard(s);
  for (const kind of ['inf', 'art'] as const) {
    a.kind = kind; delete a.siege; s.owner[cap] = q;
    const x = siegeInfo(s, a)!;
    expect(x).toMatchObject({ cell: cap, block: '', left: x.total });
    let n = 0;
    while (s.owner[cap] === q && n < 400) { siegeStep(s); n++; if (n === 3) expect(siegeInfo(s, a)!.left).toBe(x.total - 3); }
    expect(n).toBe(x.total);
    s.countries[q].capital = cap; s.countries[q].alive = true;
  }
});
