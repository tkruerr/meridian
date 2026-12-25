// Vermittlung in einem fremden Krieg: Bedingungen, Nachhelfen, Unterschrift.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, findWar, relation, talkReady, talksOpen, talkWill, TALK_MOVES } from '../src/sim';
import { declareWar, heldCoreOf } from '../src/sim/actions';
import { talksStep } from '../src/sim/mediate';
import { hasTruce, updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('DEU')), a = id('POL'), b = id('CZE');
  declareWar(s, a, b);
  const land = s.landCells.filter((i) => s.core[i] === b).slice(0, 12);
  for (const i of land) s.owner[i] = a;
  s.ownerVersion++; updateStats(s);
  s.countries[p].treasury = 1e5; s.countries[p].manpower = 1e6; s.day = 200;
  return { s, p, a, b };
}
it('Bedingungen verschieben die Bereitschaft, höchstens drei Züge', () => {
  const { s, p, a, b } = setup();
  expect(applyCommand(s, p, { t: 'mediate', a: p, b })).toBe(false);
  expect(applyCommand(s, p, { t: 'mediate', a, b })).toBe(true);
  expect(talkWill(s, a, 'hold')).toBeGreaterThan(talkWill(s, a, 'status'));
  expect(talkWill(s, b, 'hold')).toBeLessThan(talkWill(s, b, 'status'));
  const w = talkWill(s, a);
  for (let i = 0; i < TALK_MOVES; i++) expect(applyCommand(s, p, { t: 'talks', act: 'pay', id: a })).toBe(true);
  expect(talkWill(s, a)).toBeGreaterThan(w);
  expect(applyCommand(s, p, { t: 'talks', act: 'pay', id: a })).toBe(false);
});
it('Unterschrift bringt Frieden, Land und Freunde', () => {
  const { s, p, a, b } = setup(), rel = relation(s, p, b), held = heldCoreOf(s, a, b);
  expect(held).toBeGreaterThan(0);
  applyCommand(s, p, { t: 'mediate', a, b });
  expect(applyCommand(s, p, { t: 'talks', act: 'terms', id: 'split' })).toBe(true);
  s.talks!.plusA = s.talks!.plusB = -100;
  expect(applyCommand(s, p, { t: 'talks', act: 'sign' })).toBe(false);
  s.talks!.plusA = s.talks!.plusB = 100;
  expect(talkReady(s)).toBe(true);
  expect(applyCommand(s, p, { t: 'talks', act: 'sign' })).toBe(true);
  expect(findWar(s, a, b)).toBeUndefined();
  expect(hasTruce(s, a, b)).toBe(true);
  expect(heldCoreOf(s, a, b)).toBe(held - Math.ceil(held / 2));
  expect(relation(s, p, b)).toBeGreaterThan(rel);
  expect(s.counters!.mediated).toBe(1);
  expect(applyCommand(s, p, { t: 'mediate', a, b })).toBe(false);
});
it('Endet der Krieg von selbst oder die Frist, ist das Gespräch vorbei', () => {
  const { s, p, a, b } = setup();
  applyCommand(s, p, { t: 'mediate', a, b });
  s.day = s.talks!.until + 1;
  talksStep(s);
  expect(talksOpen(s)).toBe(false);
  expect(s.events.some((e) => e.type === 'talks' && e.how === 'fail')).toBe(true);
});
