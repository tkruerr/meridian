// Orden gibt es nur für eigene Taten, nicht für das, was ein Land beim Start schon hat.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, earned, markGiven } from '../src/sim';
import { loadGame, saveGame } from '../src/sim/save';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Was beim Start schon erfüllt ist, bringt keinen Orden', () => {
  const s = createGame(scn, 2, { mode: 'future' });
  s.player = s.countries.findIndex((c) => c.tag === 'DEU');
  expect(earned(s).length).toBeGreaterThan(0);
  markGiven(s);
  expect(earned(s)).toEqual([]);
  expect(earned(loadGame(saveGame(s)))).toEqual([]);
});
it('Selbst Geschafftes zählt, auch wenn es zwischendurch verloren war', () => {
  const s = createGame(scn, 2);
  s.player = s.countries.findIndex((c) => c.tag === 'DEU');
  const k = s.countries[s.player], had = k.treasury;
  s.day = 500; k.treasury = 1e6; markGiven(s);
  expect(earned(s)).not.toContain('rich');
  k.treasury = Math.min(had, 1); earned(s);
  k.treasury = 1e6;
  expect(earned(s)).toContain('rich');
});
