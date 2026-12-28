// Zugvorschläge im Krieg: nur mit freien Armeen, nur gegen Feinde, und der Befehl geht durch.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, siegeDays, tick } from '../src/sim';
import { bestGuard, bestStrike, siegeLeft } from '../src/ui/tactics';
import { rebuildWarMatrix } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Angriffe und Hilfe lassen sich ausführen', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('TUR'));
  tick(s);
  expect(bestStrike(s)).toBeNull(); // im Frieden kein Angriff
  expect(bestGuard(s)).toBeNull();
  expect(applyCommand(s, p, { t: 'declareWar', target: id('SYR') })).toBe(true);
  applyCommand(s, p, { t: 'standing', mode: 'near' });
  let strikes = 0, guards = 0;
  for (let d = 0; d < 250; d++) {
    for (const [x, own] of [[bestGuard(s), true], [bestStrike(s), false]] as const) {
      if (!x) continue;
      const holder = s.owner[x.cell], list = s.armies.filter((a) => x.ids.includes(a.id));
      expect(own ? holder === p : atWar(s, p, holder)).toBe(true);
      expect(list.length).toBe(x.ids.length);
      expect(list.every((a) => a.owner === p && !a.battle && !a.retreating && a.kind !== 'fleet')).toBe(true);
      expect(applyCommand(s, p, { t: 'move', ids: x.ids, cell: x.cell })).toBe(true);
      if (own) guards++; else strikes++;
    }
    tick(s);
  }
  expect(strikes).toBeGreaterThan(0);
  expect(guards).toBeGreaterThan(0);
  applyCommand(s, p, { t: 'standing', mode: 'guard' });
  expect(bestGuard(s)).toBeNull(); // sie verteidigen schon von selbst
});

it('Schätzt, wann die belagerte Hauptstadt fällt', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), e = id('POL');
  s.wars.push({ a: e, b: p, start: 0 } as (typeof s.wars)[number]);
  rebuildWarMatrix(s);
  const a = s.armies.find((x) => x.owner === e && (x.kind ?? 'inf') === 'inf')!;
  a.cell = s.countries[p].capital + 1;
  expect(siegeLeft(s, p)).toBe(-1); // steht davor, belagert noch nicht
  a.siege = 10; const first = siegeLeft(s, p);
  expect(first).toBeGreaterThan(0); expect(first).toBeLessThanOrEqual(siegeDays(s, p));
  a.siege = 20; expect(siegeLeft(s, p)).toBeLessThan(first);
});
