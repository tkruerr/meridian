// Stützpunkte im Ausland: Miete, Durchmarsch, Reichweite und das Ende bei Streit oder Eroberung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { BASE_DAYS, baseBlock, baseCells, baseCities, baseRent, baseStep, nearBase } from '../src/sim/base';
import { cellDistance } from '../src/sim/grid';
import { strikeBlock } from '../src/sim/strikes';
import { openWar } from '../src/sim/diplomacy';
import { hasAccess, updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), host = id('JPN'), n = s.countries.length;
  s.countries[p].treasury = 1000;
  s.relations[p * n + host] = s.relations[host * n + p] = 50;
  return { s, p, host, id, n };
}
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; s.events = []; baseStep(s); } };

it('Ein Stützpunkt kostet Gold und Miete und wird nach dem Bau nutzbar', () => {
  const { s, p, host, id } = start(), seoul = s.countries[id('KOR')].capital;
  const city = baseCities(s, host).sort((a, b) => cellDistance(s.cities![a].cell, seoul, s.W) - cellDistance(s.cities![b].cell, seoul, s.W))[0];
  expect(applyCommand(s, p, { t: 'base', city, on: true })).toBe(true);
  expect(applyCommand(s, p, { t: 'base', city, on: true })).toBe(false);
  expect(s.countries[p].treasury).toBeLessThan(1000);
  expect(baseCells(s, p)).toEqual([]);
  const up = s.stats[p].upkeep;
  updateStats(s);
  expect(s.stats[p].upkeep - up).toBeCloseTo(baseRent(s), 1);
  run(s, BASE_DAYS);
  expect(hasAccess(s, p, host)).toBe(true);
  expect(hasAccess(s, host, p)).toBe(false);
  expect(nearBase(s, p, s.cities![city].cell)).toBe(true);
  expect(loadGame(saveGame(s)).bases).toEqual(s.bases);
  // Flugzeuge erreichen von dort Korea, von Deutschland aus nicht
  const kor = id('KOR'), cell = s.countries[kor].capital;
  openWar(s, p, kor);
  s.countries[p].air = 1;
  expect(strikeBlock(s, p, 'air', cell)).toBe('');
  applyCommand(s, p, { t: 'base', city, on: false });
  expect(strikeBlock(s, p, 'air', cell)).toBe('range');
  expect(hasAccess(s, p, host)).toBe(false);
});
it('Schlechte Beziehungen verhindern oder beenden ihn', () => {
  const { s, p, host, n } = start(), city = baseCities(s, host)[0], stab = s.countries[p].stab ?? 60;
  applyCommand(s, p, { t: 'base', city, on: true });
  s.relations[p * n + host] = s.relations[host * n + p] = -10;
  run(s, 1);
  expect(s.bases).toEqual([]);
  expect(s.events.some((e) => e.type === 'base' && e.how === 'out')).toBe(true);
  expect(s.countries[p].stab).toBeLessThan(stab);
  expect(baseBlock(s, host)).toBe('relation');
});
it('Fällt die Stadt, ist der Stützpunkt verloren', () => {
  const { s, p, host, id } = start(), city = baseCities(s, host)[0];
  applyCommand(s, p, { t: 'base', city, on: true });
  s.owner[s.cities![city].cell] = id('CHN');
  run(s, 1);
  expect(s.events.some((e) => e.type === 'base' && e.how === 'lost')).toBe(true);
  for (let i = 0; i < 30; i++) tick(s);
}, 60000);
