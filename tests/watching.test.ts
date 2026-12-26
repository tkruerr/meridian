// Zuschauen nach dem Aufgeben: Die Welt läuft ohne Spieler weiter, auch wenn vorher viel im Gange war.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { roadOpen } from '../src/sim/road';
import { takeOver, watchOnly } from '../src/ui/watching';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));

it('Nach drei Jahren Spiel läuft die Welt als Zuschauer fehlerfrei weiter', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  for (let i = 0; i < 1000; i++) { tick(s); s.events = []; }
  s.road = { path: [s.stats[p].neighbors[0]], built: 1, share: [], since: 0 } as never;
  watchOnly(s);
  expect(s.player).toBe(-1);
  expect(s.road).toBeUndefined();
  expect(roadOpen(s)).toBe(0);
  for (let i = 0; i < 200; i++) { tick(s); s.events = []; }
  expect(s.countries.filter((c) => c.alive).length).toBeGreaterThan(50);
}, 60000);

it('Beim Zuschauen lässt sich ein Land übernehmen, ohne Altlasten des ersten', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag), next = id('POL');
  s.player = id('DEU');
  for (let i = 0; i < 700; i++) { tick(s); s.events = []; }
  expect(takeOver(s, next)).toBe(false); // nur als Zuschauer
  s.loans = [{ a: s.player, b: next, sum: 5, rate: 0.1, pay: 1, left: 5 }]; s.counters = { x: 3 }; s.boat = {} as never;
  s.settings.victory = { type: 'campaign', id: 'DEU' }; s.settings.asks = 0;
  s.result = { won: false, goal: 'campaign', day: s.day, resigned: true };
  watchOnly(s);
  const cells = s.stats[next].cells;
  expect(takeOver(s, next)).toBe(true);
  expect(s.player).toBe(next);
  expect(s.stats[next].cells).toBe(cells);
  expect(s.result).toBeNull();
  expect(s.loans).toBeUndefined();
  expect(s.boat).toBeUndefined();
  expect(s.cities?.length).toBeGreaterThan(100);
  expect(s.counters?.x).toBeUndefined();
  expect(s.settings.victory.type).toBe('endless');
  expect(s.settings.asks).toBeUndefined();
  for (let i = 0; i < 400; i++) { tick(s); s.events = []; }
  expect(Number.isFinite(s.countries[next].treasury)).toBe(true);
}, 90000);
