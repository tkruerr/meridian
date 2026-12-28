// Ausbrechen: Das Ziel muss eigenes Land mit Nachschub und ohne Feind sein.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, supplied } from '../src/sim';
import { cellDistance } from '../src/sim/grid';
import { safeCell } from '../src/ui/breakout';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));

it('findet für eine eingekesselte Armee den nächsten sicheren Ort', () => {
  const s = createGame(scn, 7), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), q = id('POL');
  applyCommand(s, p, { t: 'declareWar', target: q });
  const a = s.armies.find((x) => x.owner === p && x.kind !== 'fleet')!;
  delete a.rest; a.next = -1; a.cell = s.countries[q].capital;
  expect(supplied(s, a)).toBe(false);
  const c = safeCell(s, a);
  expect(c).toBeGreaterThan(0);
  expect(s.owner[c]).toBe(p);
  expect(supplied(s, { ...a, cell: c })).toBe(true);
  for (const b of s.armies) if (b.owner === q && b.kind !== 'fleet') expect(cellDistance(b.cell, c, s.W)).toBeGreaterThanOrEqual(3);
  expect(safeCell(s, a, (cell) => applyCommand(s, p, { t: 'move', ids: [a.id], cell }))).toBe(c);
  expect(a.path.length).toBeGreaterThan(0);
  expect(safeCell(s, a, () => false)).toBe(-1); // kein Weg: nach wenigen Versuchen ist Schluss
});
