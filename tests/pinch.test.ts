// Handelssperre gegen den Spieler: einlenken, neue Märkte, zurückschlagen oder aussitzen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, pinchCost, pinchOpen, saveGame, squeezeBlock, type GameState, type PinchAct } from '../src/sim';
import { pinchStep, PINCH_DAYS, PINCH_FIRST, PINCH_SHORT } from '../src/sim/pinch';
import { hasTruce } from '../src/sim/state';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(rel = -90): { s: GameState; p: number; f: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), f = id('FR1'), n = s.countries.length;
  s.relations.fill(0);
  s.alliances = [];
  s.relations[p * n + f] = s.relations[f * n + p] = rel;
  s.countries[p].treasury = 1e3;
  s.day = PINCH_FIRST + 3;
  expect(hasTruce(s, p, f)).toBe(false);
  pinchStep(s);
  return { s: loadGame(saveGame(s)), p, f };
}
const go = (act: PinchAct) => { const g = setup(), before = g.s.pinch!.loss, inc = g.s.stats[g.p].income; expect(applyCommand(g.s, g.p, { t: 'pinch', act })).toBe(true); return { ...g, before, inc }; };
it('Nur wer uns grollt, sperrt den Markt', () => {
  expect(setup(0).s.pinch).toBeUndefined();
  const { s, f } = setup();
  expect(s.pinch!.by).toBe(f);
  expect(pinchOpen(s)).toBe(true);
  expect(squeezeBlock(s, f)).toBe('busy');
});
it('Einlenken kostet Gold und beendet die Sperre', () => {
  const v = pinchCost(setup().s, 'yield'), { s, p, inc } = go('yield');
  expect(s.countries[p].treasury).toBeCloseTo(1e3 - v);
  expect(s.pinch).toBeUndefined();
  expect(s.stats[p].income).toBeGreaterThan(inc);
});
it('Neue Märkte halbieren den Verlust', () => {
  const { s, before } = go('route');
  expect(s.pinch!.loss).toBeCloseTo(before / 2);
});
it('Zurückschlagen trifft beide und verkürzt die Sperre', () => {
  const g = setup(), foe = g.s.stats[g.f].income;
  applyCommand(g.s, g.p, { t: 'pinch', act: 'back' });
  expect(g.s.stats[g.f].income).toBeLessThan(foe);
  g.s.day += PINCH_SHORT;
  pinchStep(g.s);
  expect(g.s.pinch).toBeUndefined();
});
it('Wer aussitzt oder nicht antwortet, wartet die ganze Zeit', () => {
  const { s, p } = go('wait');
  expect(applyCommand(s, p, { t: 'pinch', act: 'yield' })).toBe(false);
  s.day += PINCH_DAYS - 1; pinchStep(s);
  expect(s.pinch).toBeDefined();
  s.day++; pinchStep(s);
  expect(s.pinch).toBeUndefined();
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  for (const d of [deFront, enFront] as Record<string, string>[]) for (const k of ['pi', 'pi_t', 'sit_pi', ...['yield', 'route', 'back', 'wait'].flatMap((a) => ['pi_' + a, `pi_${a}_s`]), ...['start', 'over', 'off', 'yield', 'route', 'back'].map((x) => 'ev_pi_' + x)]) expect(d[k], k).toBeTruthy();
});
