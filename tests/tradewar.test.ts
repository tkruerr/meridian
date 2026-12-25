// Handelskrieg: Druck ohne Waffen, mit Partnern, Rückschlägen und einem Ziel.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { alliesOf, answerBlock, applyCommand, createGame, loadGame, pactBlock, propCost, saveGame, squeezeBite, squeezeBlock, squeezeDays, squeezeFriend, type GameState, type SqueezeAim } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { squeezeStep, SQ_DAYS, SQ_REST } from '../src/sim/tradewar';
import { updateStats } from '../src/sim/state';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(aim: SqueezeAim = 'repar', foe = 'POL'): { s: GameState; p: number; f: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), f = id(foe);
  s.alliances = s.alliances.filter((x) => !(x.a === p || x.b === p));
  if (aim === 'allies' && !alliesOf(s, f).length) s.alliances.push({ a: f, b: id('CZE'), since: 0 } as never);
  s.countries[p].treasury = 1e4;
  updateStats(s);
  expect(applyCommand(s, p, { t: 'squeeze', target: f, aim })).toBe(true);
  return { s: loadGame(saveGame(s)), p, f };
}
const wait = (s: GameState, n: number) => { for (let i = 0; i < n && s.squeeze; i++) { s.day++; squeezeStep(s); } };
it('Beide verlieren Einkommen, der Kleinere mehr, und der Markt ist zu', () => {
  const g = setup(), { s, p, f } = g, mine = s.stats[p].income, theirs = s.stats[f].income;
  expect(s.squeeze!.grip).toBeGreaterThan(s.squeeze!.cost);
  expect(pactBlock(s, p, f)).toBe('sanction');
  expect(squeezeBlock(s, f)).toBe('busy');
  delete s.squeeze;
  updateStats(s);
  expect(s.stats[p].income).toBeGreaterThan(mine);
  expect(s.stats[f].income).toBeGreaterThan(theirs);
});
it('Genug Druck bringt Entschädigungen', () => {
  const { s, p, f } = setup(), est = squeezeDays(s, f, 'repar');
  wait(s, est + 200);
  expect(s.squeeze).toBeUndefined();
  expect(s.treaties).toContainEqual(expect.objectContaining({ kind: 'repar', by: p, on: f }));
  expect(squeezeBlock(s, f)).toBe('wait');
  s.day += SQ_REST;
  expect(squeezeBlock(s, f, 'allies')).not.toBe('wait');
});
it('Andere Ziele lösen Bündnisse oder verkleinern das Heer', () => {
  const a = setup('allies');
  a.s.squeeze!.p = 99.9; wait(a.s, 10);
  expect(alliesOf(a.s, a.f)).toEqual([]);
  const b = setup('disarm'), men = b.s.armies.filter((x) => x.owner === b.f).reduce((n, x) => n + x.strength, 0);
  b.s.squeeze!.p = 99.9; wait(b.s, 10);
  expect(b.s.armies.filter((x) => x.owner === b.f).reduce((n, x) => n + x.strength, 0)).toBeLessThan(men * 0.7);
});
it('Partner erhöhen den Druck, ein Lieferant senkt ihn', () => {
  const { s, p, f } = setup(), n = s.countries.length, h = s.countries.findIndex((c) => c.tag === 'NLD' || c.tag === 'NL1');
  s.relations[p * n + h] = s.relations[h * n + p] = 60;
  s.relations[f * n + h] = s.relations[h * n + f] = -20;
  const before = s.squeeze!.grip, by = squeezeFriend(s);
  expect(by).toBeGreaterThanOrEqual(0);
  expect(applyCommand(s, p, { t: 'squeezeAct', act: 'join' })).toBe(true);
  expect(s.squeeze!.helpers).toEqual([by]);
  expect(s.squeeze!.grip).toBeGreaterThan(before);
  expect(squeezeBite(s, f, [], h).grip).toBeLessThan(squeezeBite(s, f).grip);
});
it('Der Gegner schlägt einmal zurück: aushalten oder zahlen', () => {
  const { s, p } = setup();
  wait(s, 60);
  expect(s.squeeze!.ask?.kind).toBe('hit');
  expect(applyCommand(s, p, { t: 'squeezeAnswer', id: 'warn' })).toBe(false);
  const t = loadGame(saveGame(s)), cost = t.squeeze!.cost;
  applyCommand(t, p, { t: 'squeezeAnswer', id: 'bear' });
  expect(t.squeeze!.cost).toBeGreaterThan(cost);
  const gold = s.countries[p].treasury, v = propCost(s);
  applyCommand(s, p, { t: 'squeezeAnswer', id: 'aid' });
  expect(s.countries[p].treasury).toBeCloseTo(gold - v);
  expect(answerBlock(s, 'aid')).toBe(true);
});
it('Zu wenig Druck scheitert, Krieg beendet ihn', () => {
  const a = setup();
  a.s.squeeze!.p = -1000; wait(a.s, SQ_DAYS + 5);
  expect(a.s.squeeze).toBeUndefined();
  expect(a.s.treaties ?? []).toEqual([]);
  const b = setup();
  declareWar(b.s, b.p, b.f); wait(b.s, 1);
  expect(b.s.squeeze).toBeUndefined();
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = [...['busy', 'wait', 'small', 'friend', 'vassal', 'allies', 'arms', 'money'].map((x) => 'sq_no_' + x), ...['bear', 'aid', 'let', 'buy', 'warn'].flatMap((x) => ['sqa_' + x, `sqa_${x}_s`]), ...['hit', 'leak'].flatMap((x) => ['sqk_' + x, `sqk_${x}_t`]), ...['start', 'join', 'hit', 'leak', 'cowed', 'defied', 'won', 'stop', 'fail', 'off'].map((x) => 'ev_sq_' + x)];
  for (const d of [deFront, enFront] as Record<string, string>[]) for (const k of keys) expect(d[k], k).toBeTruthy();
});
