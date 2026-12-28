// „Wer bekommt die Beute?“: Befreites Land geht an den Freund zurück, und Verbündete teilen nach dem Krieg wie abgemacht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, relation, saveGame, spoilsAsk, spoilsBlock, spoilsCut, SPL_LEAST, tick } from '../src/sim';
import { makePeace } from '../src/sim/actions';
import { addRelation, formAlliance, openWar } from '../src/sim/diplomacy';
import { atWar } from '../src/sim/state';
import { spoilsStep } from '../src/sim/spoils';
import { captureCell } from '../src/sim/war';
import type { SpoilsDeal } from '../src/sim/types';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
/** Polen gegen Belarus, Deutschland ist verbündet. */
function start() {
  const s = createGame(scn, 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), foe = id('BLR'), ally = id('DEU');
  tick(s); addRelation(s, p, ally, 100); addRelation(s, foe, ally, -60); formAlliance(s, p, ally); openWar(s, p, foe);
  const land = [...s.landCells].filter((i) => s.owner[i] === foe && s.core[i] === foe && i !== s.countries[foe].capital);
  return { s, p, foe, ally, land, home: [...s.landCells].filter((i) => s.core[i] === p && s.owner[i] === p && i !== s.countries[p].capital) };
}
/** Bitte mit Abmachung, der Freund erobert 40 Felder, dann ist Frieden. */
function war(deal: SpoilsDeal) {
  const x = start(), { s, p, foe, ally, land } = x;
  expect(applyCommand(s, p, { t: 'spoils', act: 'ask', target: ally, foe })).toBe(true); expect(spoilsAsk(s)).toBe(true);
  expect(applyCommand(s, p, { t: 'spoils', act: deal })).toBe(true); expect(atWar(s, ally, foe)).toBe(true); expect(spoilsAsk(s)).toBe(false);
  for (const i of land.slice(0, 40)) captureCell(s, i, ally);
  spoilsStep(s); expect(spoilsCut(s)).toBe(false); // solange gekämpft wird, teilt niemand
  makePeace(s, ally, foe); spoilsStep(s);
  return x;
}
it('Befreit ein Verbündeter Heimatland, gehört es sofort wieder dem Freund', () => {
  const { s, p, foe, ally, home } = start(); openWar(s, ally, foe);
  captureCell(s, home[0], foe); expect(s.owner[home[0]]).toBe(foe);
  captureCell(s, home[0], ally); expect(s.owner[home[0]]).toBe(p);
});
it('Ohne gemeinsamen Krieg oder ohne Bündnis bleibt es beim Eroberer', () => {
  const { s, foe, home } = start(), x = s.countries.findIndex((c) => c.tag === 'UKR'); openWar(s, x, foe);
  captureCell(s, home[0], foe); captureCell(s, home[0], x); expect(s.owner[home[0]]).toBe(x);
});
it('Halbe-halbe: Die Hälfte kommt zum Spieler, auch über einen Spielstand hinweg', () => {
  const { s, p } = war('half'); expect(spoilsCut(s)).toBe(true); expect(s.spoils!.cut!.cells).toHaveLength(20);
  const x = loadGame(saveGame(s)), land = x.spoils!.cut!.cells; expect(applyCommand(x, p, { t: 'spoils', act: 'take' })).toBe(true);
  expect(land.every((i) => x.owner[i] === p)).toBe(true); expect(spoilsCut(x)).toBe(false);
});
it('Was der Spieler selbst erobert hat, zählt bei der Teilung mit', () => {
  const x = start(), { s, p, foe, ally, land } = x;
  applyCommand(s, p, { t: 'spoils', act: 'ask', target: ally, foe }); applyCommand(s, p, { t: 'spoils', act: 'half' });
  for (const i of land.slice(0, 30)) captureCell(s, i, ally); for (const i of land.slice(30, 60)) captureCell(s, i, p);
  makePeace(s, ally, foe); spoilsStep(s); expect(spoilsCut(s)).toBe(false); expect(SPL_LEAST).toBeGreaterThan(0);
});
it('Alles für mich braucht mehr Freundschaft, behalten weniger, und verzichten macht beliebt', () => {
  const m = war('mine'); expect(m.s.spoils!.cut!.cells).toHaveLength(40);
  const r = relation(m.s, m.p, m.ally); addRelation(m.s, m.p, m.ally, -r); expect(applyCommand(m.s, m.p, { t: 'spoils', act: 'waive' })).toBe(true); expect(relation(m.s, m.p, m.ally)).toBeGreaterThan(20);
  expect(spoilsCut(war('keep').s)).toBe(false);
  const { s, p, foe, ally } = start(); addRelation(s, p, ally, 25 - relation(s, p, ally));
  expect(spoilsBlock(s, 'mine', ally, foe)).toBe('relation'); expect(spoilsBlock(s, 'half', ally, foe)).toBe('relation'); expect(spoilsBlock(s, 'keep', ally, foe)).toBe('');
});
