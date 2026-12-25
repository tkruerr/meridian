// Besatzungspolitik und Einleben abgetretener Gebiete.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { OCC_IDS, SETTLED, applyCommand, createGame, loadGame, saveGame, settledShare, type GameState } from '../src/sim';
import { settleStep } from '../src/sim/occupation';
import { revoltChance } from '../src/sim/revolt';
import { updateStats } from '../src/sim/state';
import { captureCell } from '../src/sim/war';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), e = id('POL');
  const land = [...s.landCells].filter((i) => s.owner[i] === e && i !== s.countries[e].capital).slice(0, 100);
  for (const i of land) s.owner[i] = p;
  updateStats(s);
  return { s, p, e, land };
}
const months = (s: GameState, n: number) => { for (let i = 0; i < n; i++) { s.day = 15 + 30 * (Math.floor(s.day / 30) + 1); settleStep(s); } updateStats(s); };

it('abgetretenes Land lebt sich im Frieden ein, bringt mehr und überdehnt weniger', () => {
  const { s, p } = setup(), inc = s.stats[p].income, occ = s.stats[p].occupied;
  months(s, 30);
  expect(settledShare(s, p)).toEqual({ cells: 100, done: 0.5 });
  expect(s.stats[p].income).toBeGreaterThan(inc);
  expect(s.stats[p].occupied).toBeLessThan(occ);
  expect(loadGame(saveGame(s)).stats[p].income).toBeCloseTo(s.stats[p].income);
  months(s, 60);
  expect(settledShare(s, p).done).toBe(1);
});
it('im Krieg mit dem alten Besitzer geht nichts voran, Rückeroberung setzt zurück', () => {
  const { s, p, e, land } = setup();
  months(s, 5);
  s.truces = [];
  applyCommand(s, p, { t: 'declareWar', target: e });
  const done = settledShare(s, p).done;
  months(s, 5);
  expect(settledShare(s, p).done).toBe(done);
  captureCell(s, land[0], e);
  expect(s.settled![land[0]]).toBe(0);
});
it('Ausbeuten, Ansiedeln und Selbstverwaltung wirken, mit Wartezeit dazwischen', () => {
  const { s, p } = setup(), inc = s.stats[p].income, risk = revoltChance(s, p);
  expect(applyCommand(s, p, { t: 'occ', id: 'harsh' })).toBe(true);
  expect(s.stats[p].income).toBeGreaterThan(inc);
  expect(revoltChance(s, p)).toBeGreaterThan(risk);
  expect(applyCommand(s, p, { t: 'occ', id: 'settle' })).toBe(false);
  s.day += 180;
  expect(applyCommand(s, p, { t: 'occ', id: 'settle' })).toBe(true);
  expect(s.stats[p].income).toBeLessThan(inc);
  months(s, 24);
  expect(s.settled!.some((v) => v === SETTLED)).toBe(true);
});
it('Texte in beiden Sprachen', () => {
  for (const tx of [deFront, enFront] as Record<string, string>[]) for (const k of OCC_IDS.flatMap((x) => ['oc_' + x, 'ocd_' + x])) expect(tx[k], k).toBeTruthy();
});
