// Große Handelsroute: Planung, Bau, Einnahmen, Unterbrechung, Umweg und Forderungen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { ROUTE_DAYS, detour, moveRoad, nextBlock, planBlock, roadAsk, roadCounsel, roadGold, roadOpen, roadPath, roadStep, roadWilling, sectionState } from '../src/sim/road';
import { addRelation, relation } from '../src/sim/diplomacy';
import { openWar } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'DEU') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag)), n = s.countries.length;
  s.countries[p].treasury = 5000;
  for (let i = 0; i < n; i++) if (i !== p) s.relations[p * n + i] = s.relations[i * n + p] = 30;
  return { s, p, id, n };
}
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; s.events = []; roadStep(s); } };
function built(s: GameState, to: number) {
  expect(applyCommand(s, s.player, { t: 'road', act: 'plan', to })).toBe(true);
  for (const _ of s.road!.path) { expect(applyCommand(s, s.player, { t: 'road', act: 'build' })).toBe(true); run(s, ROUTE_DAYS); }
}

it('Die Route wächst Land für Land und bringt am Ziel am meisten', () => {
  const { s, p, id } = start(), to = id('TUR');
  expect(planBlock(s, id('POL'))).toBe('near');
  expect(applyCommand(s, p, { t: 'road', act: 'plan', to })).toBe(true);
  const path = s.road!.path;
  expect(path.at(-1)).toBe(to);
  let last = 0;
  for (let i = 0; i < path.length; i++) {
    expect(applyCommand(s, p, { t: 'road', act: 'build' })).toBe(true);
    expect(nextBlock(s)).toBe('busy');
    run(s, ROUTE_DAYS);
    expect(roadOpen(s)).toBe(i + 1);
    expect(roadGold(s)).toBeGreaterThan(last);
    last = roadGold(s);
  }
  expect(nextBlock(s)).toBe('done');
  const before = s.stats[p].income;
  updateStats(s);
  expect(s.stats[p].road).toBeGreaterThan(0);
  expect(s.stats[p].income).toBeGreaterThan(before);
  expect(roadGold(s)).toBeCloseTo(s.stats[p].road!, 5); // die Route verzinst sich nicht selbst
  expect(loadGame(saveGame(s)).road).toEqual(s.road);
});

it('Krieg unterwegs sperrt die Strecke, ein Umweg führt vorbei', () => {
  const { s, p, id } = start(), to = id('TUR');
  built(s, to);
  const bad = s.road!.path[1], full = roadGold(s);
  openWar(s, p, bad);
  expect(sectionState(s, 1)).toBe('war');
  expect(roadOpen(s)).toBe(1);
  expect(roadGold(s)).toBeLessThan(full);
  const way = detour(s);
  expect(way).not.toBeNull();
  expect(way).not.toContain(bad);
  expect(applyCommand(s, p, { t: 'road', act: 'detour' })).toBe(true);
  expect(s.road!.built).toBe(1);
  expect(s.road!.path.at(-1)).toBe(to);
});

it('Ein Land fordert mehr: zahlen, teilen oder ablehnen', () => {
  for (const act of ['gift', 'share', 'refuse'] as const) {
    const { s, p, id } = start();
    built(s, id('TUR'));
    for (let i = 0; i < 400 && roadAsk(s) < 0; i++) run(s, 1);
    const c = roadAsk(s), gold = s.countries[p].treasury, v = roadGold(s);
    expect(c).toBeGreaterThanOrEqual(0);
    expect(moveRoad(s, act)).toBe(true);
    expect(roadAsk(s)).toBe(-1);
    if (act === 'gift') expect(s.countries[p].treasury).toBeLessThan(gold);
    else expect(roadGold(s)).toBeLessThan(v);
  }
});

it('Auch Inselländer kommen aufs Festland', () => {
  const { s, p, id } = start('JPN');
  expect(roadPath(s, p, id('CH1'))).not.toBeNull();
  expect(planBlock(s, id('IND'))).toBe('');
});
it('Der Rat nennt eine Strecke, die sofort geht, und meidet unwillige Länder', () => {
  const { s, p, n } = start(), tip = roadCounsel(s)!;
  expect(planBlock(s, tip.to)).toBe('');
  expect(roadPath(s, p, tip.to)).toHaveLength(tip.n);
  expect(tip.n).toBeGreaterThan(3);
  const first = roadPath(s, p, tip.to)![0];
  s.relations[p * n + first] = s.relations[first * n + p] = -50;
  const next = roadCounsel(s)!;
  expect(roadPath(s, p, next.to)).not.toContain(first);
  expect(applyCommand(s, p, { t: 'road', act: 'plan', to: next.to })).toBe(true);
  expect(roadCounsel(s)).toBeNull();
});
it('Der Wirtschaftsminister plant und baut die Route und einigt sich mit den Ländern am Weg', () => {
  const { s, p } = start();
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  for (let i = 0; i < 200; i++) { tick(s); s.events = []; }
  expect(s.road!.built).toBeGreaterThan(1);
  s.road!.ask = { c: s.road!.path[0], until: s.day + 40 };
  for (let i = 0; i < 12; i++) tick(s);
  expect(roadAsk(s)).toBe(-1);
  expect(s.road!.shut).toBeUndefined();
});

it('Ein Umweg meidet alle, die nicht mitmachen, und springt nicht hin und her', () => {
  const { s, p, id } = start(), to = id('TUR'), cool = (x: number) => { const d = -30 - relation(s, p, x); addRelation(s, p, x, d); };
  expect(applyCommand(s, p, { t: 'road', act: 'plan', to })).toBe(true);
  cool(s.road!.path[0]);
  let moves = 0;
  for (; moves < 12 && moveRoad(s, 'detour'); moves++) {
    expect(s.road!.path.slice(0, -1).every((x) => roadWilling(s, x))).toBe(true); // ein Umweg führt gleich an allen Unwilligen vorbei
    expect(detour(s)).toBeNull(); // und braucht keinen zweiten
    if (moves < 2) cool(s.road!.path[0]);
  }
  expect(moves).toBeGreaterThan(0);
  expect(moves).toBeLessThan(4);
});
