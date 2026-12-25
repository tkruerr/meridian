// Grenzbefestigungen: Bau, Unterhalt, Wirkung im Krieg, Durchbruch und Abriss.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, type Army, type GameState, type WallWork } from '../src/sim';
import { WALL_COVER, WALL_DAYS, WALL_MAX, WALL_MINE, borderCells, wallAwe, wallBlock, wallCosts, wallCover, wallEnter, wallOf, wallPay, wallRent, wallSlow, wallStep, walled } from '../src/sim/wall';
import { openWar } from '../src/sim/diplomacy';
import { occupyAround } from '../src/sim/war';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('POL');
  s.countries[p].treasury = 5000;
  s.alliances = [];
  return { s, p, foe, id };
}
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; s.events = []; wallStep(s); } };
const build = (s: GameState, foe: number, id: WallWork) => { expect(applyCommand(s, s.player, { t: 'wall', foe, id })).toBe(true); run(s, WALL_DAYS); };

it('Bau kostet Gold, Zeit und Beziehung, danach laufenden Unterhalt', () => {
  const { s, p, foe } = start(), n = s.countries.length, rel = s.relations[p * n + foe], cells = borderCells(s, foe);
  expect(cells.length).toBeGreaterThan(3);
  expect(applyCommand(s, p, { t: 'wall', foe, id: 'bunker' })).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(5000 - wallPay(s, cells.length), 3);
  expect(s.relations[p * n + foe]).toBeLessThan(rel);
  expect(wallBlock(s, foe)).toBe('busy');
  expect(walled(s, cells[0])).toBe(false);
  expect(wallRent(s)).toBe(0);
  run(s, WALL_DAYS);
  expect(walled(s, cells[0])).toBe(true);
  const up = s.stats[p].upkeep;
  updateStats(s);
  expect(s.stats[p].upkeep - up).toBeCloseTo(wallRent(s), 1);
  expect(wallAwe(s, foe, p)).toBeGreaterThan(1);
  expect(applyCommand(s, p, { t: 'wall', foe, id: 'bunker' })).toBe(false);
  build(s, foe, 'mines');
  expect(wallBlock(s, foe)).toBe('slots');
  expect(loadGame(saveGame(s)).walls).toEqual(s.walls);
  for (const x of s.stats[p].neighbors) applyCommand(s, p, { t: 'wall', foe: x, id: 'guns' });
  expect(s.walls!.length).toBe(WALL_MAX);
  expect(applyCommand(s, p, { t: 'wall', foe, id: 'drop' })).toBe(true);
  expect(wallOf(s, foe)).toBeUndefined();
});

it('Im Krieg bremst die Linie, kostet den Feind Leute und fällt nur Feld für Feld', () => {
  const { s, p, foe } = start();
  build(s, foe, 'mines');
  build(s, foe, 'guns');
  s.armies = [];
  openWar(s, foe, p);
  expect(wallBlock(s, foe)).toBe('war');
  const w = wallOf(s, foe)!, cell = w.cells.find((c) => w.cells.includes(c + 1) || w.cells.includes(c + s.W))!;
  const a = { id: 9001, owner: foe, cell, next: cell, path: [], progress: 0, strength: 20000, morale: 1 } as unknown as Army;
  s.armies.push(a);
  expect(wallSlow(s, a)).toBeLessThan(1);
  expect(wallCosts(s, foe)!(cell)).toBeGreaterThan(0);
  expect(wallCosts(s, p)).toBeNull();
  wallEnter(s, a);
  expect(a.strength).toBeCloseTo(20000 * (1 - WALL_MINE), 0);
  occupyAround(s, a);
  expect(s.owner[cell]).toBe(foe);
  expect(w.cells.filter((c) => s.owner[c] === p).length).toBe(w.cells.length - 1);
  const before = a.strength;
  run(s, 1);
  expect(a.strength).toBeLessThan(before);
  expect(wallOf(s, foe)!.hurt).toBeGreaterThan(800);
  // Die halbe Linie ist verloren: Durchbruch
  for (const c of w.cells.slice(0, Math.ceil(w.full / 2) + 1)) s.owner[c] = foe;
  run(s, 1);
  expect(wallOf(s, foe)).toBeUndefined();
  expect(s.events.some((e) => e.type === 'wall' && e.how === 'broken')).toBe(true);
});

it('Bunker schützen nur die eigenen Armeen', () => {
  const { s, p, foe } = start();
  build(s, foe, 'bunker');
  const cell = wallOf(s, foe)!.cells[0], of = (owner: number) => ({ id: 1, owner, cell, strength: 1, morale: 1 }) as unknown as Army;
  expect(wallCover(s, of(p))).toBeCloseTo(1 - WALL_COVER);
  expect(wallCover(s, of(foe))).toBe(1);
});
