// Wegerecht für Eingeschlossene: Wer nach einem Frieden rundum von neutralem Land umgeben ist, darf hinausmarschieren.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, loadGame, saveGame } from '../src/sim';
import { orderMove } from '../src/sim/actions';
import { autoStep } from '../src/sim/ai';
import { corridorStep, pocket } from '../src/sim/corridor';
import { openWar } from '../src/sim/diplomacy';
import { cellDistance } from '../src/sim/grid';
import { hasAccess, updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Prag gehört Deutschland, das übrige Tschechien liegt als Ring darum. */
function ring() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), cz = id('CZE');
  const cap = s.countries[cz].capital;
  for (const i of s.landCells) { const d = cellDistance(i, cap, s.W); if (d < 1.1) s.owner[i] = p; else if (d < 3.2) s.owner[i] = cz; }
  updateStats(s);
  const a = s.armies.find((x) => x.owner === p)!;
  Object.assign(a, { cell: cap, path: [], next: -1, progress: 0 });
  s.armies = [a];
  s.day = 17;
  s.events = [];
  return { s, p, cz, cap, a };
}

it('Eingeschlossene dürfen durch das Land rundum, bis sie draußen sind', () => {
  const { s, p, cz, cap, a } = ring(), home = s.countries[p].capital;
  expect(pocket(s, p, cap)).toEqual([cz]);
  expect(orderMove(s, a, home)).toBe(false);
  corridorStep(s);
  expect(hasAccess(s, p, cz)).toBe(true);
  expect(hasAccess(s, cz, p)).toBe(false);
  expect(s.events).toContainEqual({ type: 'corridor', host: cz });
  expect(orderMove(s, a, home)).toBe(true);
  expect(hasAccess(loadGame(saveGame(s)), p, cz)).toBe(true);
  // noch auf dem Ring: Das Recht bleibt, ohne neue Meldung
  a.cell = s.landCells.find((i) => s.owner[i] === cz)!;
  s.day += 10; s.events = [];
  corridorStep(s);
  expect(hasAccess(s, p, cz)).toBe(true);
  expect(s.events).toEqual([]);
  // zu Hause: Es endet
  a.cell = home;
  s.day += 10;
  corridorStep(s);
  expect(hasAccess(s, p, cz)).toBe(false);
  expect(s.transit).toBeUndefined();
});

it('Im Krieg mit dem Nachbarn und im Hauptland braucht es kein Wegerecht', () => {
  const { s, p, cz, cap } = ring();
  expect(pocket(s, p, s.countries[p].capital)).toEqual([]);
  openWar(s, p, cz);
  expect(pocket(s, p, cap)).toEqual([]);
});

it('Nach dem Frieden kommen selbstständige Armeen aus der Ferne heim, eigene Aufstellungen bleiben', () => {
  const { s, p } = ring(), far = s.countries[s.countries.findIndex((c) => c.tag === 'JPN')].capital, home = s.countries[p].capital;
  s.armies = [1, 2].map((id) => ({ ...s.armies[0], id, cell: far, path: [], next: -1, ...(id === 1 ? { auto: true } : {}) }));
  for (let i = 0; i < 20; i++) { s.day++; autoStep(s); }
  expect(s.armies[0].cell === home || s.armies[0].path.length > 0).toBe(true);
  expect(s.armies[1].cell).toBe(far);
});
