// Gegenbündnis: Mitstreiter gewinnen, auffliegen, gemeinsam losschlagen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, relation, saveGame, tick } from '../src/sim';
import { RING_DUE, ringAskBlock, ringBlock, ringGiant, ringOdds, ringOpen, ringStep, ringWant } from '../src/sim/ring';
import { atWar } from '../src/sim/state';
import { addRelation } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'UKR', foe = 'RUS') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag));
  s.countries[p].treasury = 5000;
  s.alliances = [];
  return { s, p, foe: id(foe), id };
}
const days = (s: ReturnType<typeof start>['s'], n: number) => { for (let i = 0; i < n; i++) { s.day++; s.events = []; ringStep(s); } };

it('Nur gegen Stärkere, und der starke Nachbar wird vorgeschlagen', () => {
  const { s, p, foe, id } = start();
  expect(ringBlock(s, foe)).toBe('');
  expect(ringBlock(s, id('MDA'))).toBe('weak');
  expect(ringGiant(s)).toBe(foe);
  expect(applyCommand(s, p, { t: 'ring', act: 'plan', id: foe })).toBe(true);
  expect(ringBlock(s, foe)).toBe('busy');
  expect(ringGiant(s)).toBe(-1);
  for (const c of ringOpen(s)) expect(relation(s, c, foe)).toBeLessThan(25);
});

it('Groll und Gold überzeugen sofort, Vorsichtige erst bei genug Stärke', () => {
  const { s, p, foe } = start();
  applyCommand(s, p, { t: 'ring', act: 'plan', id: foe });
  const small = ringOpen(s).filter((c) => ringWant(s, c) !== 'sure'), a = small[0] ?? -1, b = ringOpen(s).find((c) => c !== a)!;
  for (const c of ringOpen(s)) if (ringWant(s, c) === 'sure' && ringOdds(s) < 0.6) expect(ringAskBlock(s, c)).toBe('sure');
  expect(a).toBeGreaterThanOrEqual(0);
  addRelation(s, a, foe, -100);
  expect(ringWant(s, a)).toBe('grudge');
  const before = ringOdds(s);
  expect(applyCommand(s, p, { t: 'ring', act: 'ask', id: a })).toBe(true);
  expect(ringAskBlock(s, b)).toBe('talk');
  expect(loadGame(saveGame(s)).ring).toEqual(s.ring);
  days(s, 12);
  expect(s.ring!.members).toEqual([a]);
  expect(ringOdds(s)).toBeGreaterThan(before);
});

it('Gemeinsam losschlagen; wer allein Frieden schließt, enttäuscht die anderen', () => {
  const { s, p, foe } = start();
  applyCommand(s, p, { t: 'ring', act: 'plan', id: foe });
  const a = ringOpen(s)[0];
  addRelation(s, a, foe, -100);
  s.truces = [];
  s.ring!.members.push(a);
  expect(applyCommand(s, p, { t: 'ring', act: 'strike' })).toBe(true);
  expect(atWar(s, p, foe) && atWar(s, a, foe)).toBe(true);
  tick(s);
  const rel = relation(s, p, a);
  s.wars = s.wars.filter((w) => !(w.a === p && w.b === foe) && !(w.b === p && w.a === foe));
  s.warMatrix.fill(0);
  for (const w of s.wars) { const n = s.countries.length; s.warMatrix[w.a * n + w.b] = 1; s.warMatrix[w.b * n + w.a] = 1; }
  days(s, 1);
  expect(s.ring).toBeUndefined();
  expect(relation(s, p, a)).toBeLessThan(rel);
  expect(ringBlock(s, foe)).toBe('wait');
});

it('Fliegt der Plan auf, zerfällt die Runde nach Ablauf der Frist', () => {
  const { s, p, foe } = start();
  applyCommand(s, p, { t: 'ring', act: 'plan', id: foe });
  const a = ringOpen(s)[0];
  s.ring!.members.push(a);
  s.ring!.due = s.day + RING_DUE;
  const rel = relation(s, p, a);
  days(s, RING_DUE);
  expect(s.ring).toBeUndefined();
  expect(relation(s, p, a)).toBe(Math.max(-100, rel - 30));
});
