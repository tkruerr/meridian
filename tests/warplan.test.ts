// Geheimer Kriegsplan: Schritte kosten, Verdacht wächst, und im Krieg wirkt nur, was geschafft und geheim geblieben ist.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, loadGame, PREPS, saveGame, type GameState, type PrepId } from '../src/sim';
import { loosest, schemeFx, schemeStep, SCHEME_EDGE, SCHEME_FIGHT, SCHEME_SPAN } from '../src/sim/warplan';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(foeTag = 'POL') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id(foeTag);
  s.countries[p].treasury = 5000;
  s.alliances = s.alliances.filter((x) => !(x.a === p && x.b === foe) && !(x.a === foe && x.b === p));
  return { s, p, foe };
}
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; schemeStep(s); } };
const prep = (s: GameState, id: PrepId) => { expect(applyCommand(s, s.player, { t: 'prep', id })).toBe(true); run(s, PREPS[id].days); };

it('Schritte kosten Gold, brauchen Zeit und wirken erst im Krieg', () => {
  const { s, p, foe } = start('CZE');
  expect(applyCommand(s, p, { t: 'scheme', foe })).toBe(true);
  expect(applyCommand(s, p, { t: 'scheme', foe })).toBe(false);
  const gold = s.countries[p].treasury;
  prep(s, 'scout');
  expect(s.countries[p].treasury).toBeLessThan(gold);
  prep(s, 'cause');
  expect(s.scheme!.done).toEqual(['scout', 'cause']);
  expect([...schemeFx(s)]).toEqual([]);
  expect(loadGame(saveGame(s)).scheme).toEqual(s.scheme);
  const threat = s.countries[p].threat;
  s.truces = []; s.alliances = [];
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  expect(s.countries[p].threat).toBe(threat);
  run(s, 1);
  expect([...schemeFx(s)]).toEqual([PREPS.scout.fx]);
  run(s, SCHEME_FIGHT + 1);
  expect(s.scheme).toBeUndefined();
  expect(applyCommand(s, p, { t: 'scheme', foe })).toBe(false);
});
it('Zu viel Verdacht lässt den Plan auffliegen, Spuren verwischen hilft', () => {
  const { s, p, foe } = start();
  applyCommand(s, p, { t: 'scheme', foe });
  s.scheme!.sus = 40;
  prep(s, 'hide');
  expect(s.scheme!.sus).toBeCloseTo(10);
  prep(s, 'ruse');
  s.scheme!.sus = SCHEME_EDGE + SCHEME_SPAN;
  run(s, 1);
  expect(s.scheme!.out).toBeTruthy();
  expect(applyCommand(s, p, { t: 'prep', id: 'hide' })).toBe(false);
  s.scheme!.hit = s.day + 5;
  expect([...schemeFx(s)]).toEqual([]);
});
it('Ein gekaufter Helfer bleibt dem Krieg fern', () => {
  const { s, p, foe } = start('CZE'), helper = s.countries.findIndex((c) => c.tag === 'ESP');
  s.alliances = [{ a: foe, b: helper, since: 0 } as GameState['alliances'][number]];
  s.guarantees = [];
  applyCommand(s, p, { t: 'scheme', foe });
  expect(loosest(s)).toBe(helper);
  prep(s, 'isolate');
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  expect(atWar(s, p, foe)).toBe(true);
  expect(atWar(s, p, helper)).toBe(false);
});
