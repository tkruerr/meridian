// Grenzen begradigen: Schläuche in besetztem Land verschwinden, Städte und das Land des Spielers bleiben.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick, type GameState } from '../src/sim';
import { borderStep, borderSwaps } from '../src/sim/border';
import { openWar } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = () => { const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t); s.player = id('BRA'); return { s, cn: id('CH1'), np: id('NPL') }; };
/** Nepal hält einen drei Felder breiten Streifen quer durch China. */
function hose(s: GameState, cn: number, np: number): number[] {
  const W = s.W, y0 = Math.floor(s.countries[cn].capital / W) + 14, cells = [...s.landCells].filter((i) => s.owner[i] === cn && s.core[i] === cn && Math.abs(Math.floor(i / W) - y0) <= 1 && !s.cities!.some((c) => c.cell === i));
  for (const i of cells) s.owner[i] = np;
  s.ownerVersion++;
  return cells;
}
const run = (s: GameState, n: number) => { for (let k = 0; k < 10 * n; k++) { s.day++; borderStep(s); } };
const left = (s: GameState, cells: number[], who: number) => cells.filter((i) => s.owner[i] === who).length;

it('Am ersten Tag gibt es nichts zu begradigen', () => {
  expect(borderSwaps(start().s)).toEqual([]);
});
it('Ein schmaler Schlauch geht an das Land, das ihn umgibt', () => {
  const { s, cn, np } = start(), cells = hose(s, cn, np);
  expect(cells.length).toBeGreaterThan(60);
  run(s, 12);
  expect(left(s, cells, np)).toBeLessThan(cells.length * 0.1);
});
it('Eine gehaltene Stadt behält ihr Land ringsum', () => {
  const { s, cn, np } = start(), c = s.cities!.find((x) => s.owner[x.cell] === cn && x.cell !== s.countries[cn].capital)!;
  const near = [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x) => c.cell + y * s.W + x)).filter((i) => s.owner[i] === cn);
  for (const i of near) s.owner[i] = np;
  run(s, 12);
  expect(s.owner[c.cell]).toBe(np);
});
it('Im Krieg bleibt die Front, wie sie ist', () => {
  const { s, cn, np } = start(), cells = hose(s, cn, np);
  openWar(s, np, cn);
  run(s, 6);
  expect(left(s, cells, np)).toBe(cells.length);
});
it('Der Spieler verliert dabei nie ein Feld', () => {
  const { s, cn, np } = start(), cells = hose(s, cn, np);
  s.player = np;
  run(s, 12);
  expect(left(s, cells, np)).toBe(cells.length);
});
it('Die verlorene Heimat des Spielers kommt nicht von selbst zurück', () => {
  const { s, cn, np } = start(), cells = hose(s, cn, np);
  s.player = cn;
  run(s, 12);
  expect(left(s, cells, np)).toBe(cells.length);
});
it('Getauschtes Land macht niemanden bedrohlicher', () => {
  const { s, cn, np } = start();
  hose(s, cn, np);
  for (let d = 0; d < 40; d++) tick(s);
  const was = s.countries[cn].threat;
  for (let d = 0; d < 60; d++) tick(s);
  expect(s.countries[cn].threat).toBeLessThanOrEqual(was + 0.01);
});
