// Zuschauen nach dem Aufgeben: Die Welt läuft ohne Spieler weiter, auch wenn vorher viel im Gange war.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { roadOpen } from '../src/sim/road';
import { watchOnly } from '../src/ui/watching';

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
