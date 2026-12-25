// Börsenfieber: einsteigen, Warnzeichen lesen, rechtzeitig verkaufen, Banken absichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bubbleOpen, bubbleSigns, bubbleWorth, createGame, guardCost, loadGame, saveGame, SLUMP_DAYS, slumpLoss, stakeCost, STAKES, type BubbleAct, type GameState } from '../src/sim';
import { bubbleStep, BUBBLE_FIRST, CRASH_LEFT } from '../src/sim/bubble';
import { counter } from '../src/sim/counters';
import { updateStats } from '../src/sim/state';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(seed = 4): { s: GameState; p: number } {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.countries[p].treasury = 1e4;
  s.day = BUBBLE_FIRST;
  while (!s.bubble) { s.day++; bubbleStep(s); }
  return { s: loadGame(saveGame(s)), p };
}
const act = (g: { s: GameState; p: number }, a: BubbleAct) => applyCommand(g.s, g.p, { t: 'bubble', act: a });
const to = (s: GameState, day: number) => { while (s.day < day && s.bubble) { s.day++; bubbleStep(s); } };

it('Kaufen und verkaufen zum Tageskurs, höchstens viermal', () => {
  const g = setup(), v = stakeCost(g.s);
  expect(bubbleOpen(g.s)).toBe(true);
  expect(act(g, 'sell')).toBe(false);
  for (let i = 0; i < STAKES; i++) expect(act(g, 'buy')).toBe(true);
  expect(act(g, 'buy')).toBe(false);
  expect(g.s.countries[g.p].treasury).toBeCloseTo(1e4 - STAKES * v);
  to(g.s, g.s.bubble!.crash - 1);
  const w = bubbleWorth(g.s);
  expect(act(g, 'half')).toBe(true);
  expect(act(g, 'sell')).toBe(true);
  expect(g.s.countries[g.p].treasury).toBeCloseTo(1e4 - STAKES * v + w);
  expect(counter(g.s, 'bubbles')).toBe(w >= 1.8 * STAKES * v ? 1 : 0);
  expect(act(g, 'sell')).toBe(false);
});
it('Beim Einbruch bleibt ein Viertel, und die Welt verdient weniger', () => {
  const g = setup();
  act(g, 'buy');
  to(g.s, g.s.bubble!.crash - 1);
  const w = bubbleWorth(g.s), before = g.s.countries[g.p].treasury;
  updateStats(g.s);
  const inc = g.s.stats[g.p].income;
  to(g.s, g.s.day + 1);
  expect(g.s.bubble).toBeUndefined();
  expect(g.s.countries[g.p].treasury - before).toBeCloseTo(w * CRASH_LEFT, 0);
  expect(g.s.stats[g.p].income).toBeLessThan(inc);
  g.s.day += SLUMP_DAYS;
  bubbleStep(g.s);
  expect(g.s.slump).toBeUndefined();
});
it('Abgesicherte Banken ersparen die Flaute', () => {
  const g = setup(), v = guardCost(g.s);
  expect(act(g, 'guard')).toBe(true);
  expect(g.s.countries[g.p].treasury).toBeCloseTo(1e4 - v);
  expect(act(g, 'guard')).toBe(false);
  to(g.s, g.s.bubble!.crash);
  expect(slumpLoss(g.s, g.p)).toBe(0);
  expect(slumpLoss(g.s, g.p === 0 ? 1 : 0)).toBeGreaterThan(0);
});
it('Wer die Warnzeichen liest, gewinnt im Mittel; wer nie verkauft, verliert', () => {
  const gain = (limit: number) => {
    let sum = 0, n = 0;
    const base = setup();
    for (let k = 0; k < 120; k++) {
      const s = base.s;
      delete s.bubble; delete s.slump;
      s.rng = k * 7919; s.day = 1001 + k * 5; s.asked = 0; s.bubbleNext = 0;
      while (!s.bubble) { s.day++; bubbleStep(s); }
      let out = 0;
      for (let x = s.bubble as GameState['bubble']; x; x = s.bubble) { s.day++; if (bubbleSigns(s) >= limit) { out = x.price; break; } out = x.price * CRASH_LEFT; bubbleStep(s); }
      sum += out - 1; n++;
    }
    return sum / n;
  };
  const r = [1, 2, 3, 99].map(gain);
  console.log('Gewinn je Einsatz bei Verkauf ab 1, 2, 3 Zeichen, nie:', r.map((x) => x.toFixed(2)).join(' '));
  expect(Math.max(r[0], r[1])).toBeGreaterThan(0.1);
  expect(r[3]).toBeLessThan(0);
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = Object.keys(deFront).filter((k) => /^(bu|bi_|bu_|ev_bu_|sit_bu|sit_slump|a_broker|ad_broker)/.test(k));
  expect(keys.length).toBeGreaterThan(40);
  for (const k of keys) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
