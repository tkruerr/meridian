// Abrüstungsvertrag: Der Spieler hält Wort, kauft sich frei, rüstet heimlich auf oder zerreißt ihn; Angegriffene dürfen immer aufrüsten
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, disarmed, HEAT_DOUBT, LULL_HEAT, relation, tick, yokeActs, yokeBlock, yokeCost, yokeStep, yokeTerms, type YokeAct } from '../src/sim';
import { updateStats } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() {
  // friedliche Welt, damit der Vertragspartner nicht zufällig erobert wird und der Vertrag mit ihm verschwindet
  const s = createGame(scn, 4, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('ITA')), foe = id('AUT');
  tick(s);
  s.treaties = [{ kind: 'disarm', by: foe, on: p, until: s.day + 1825, cap: Math.round(s.stats[p].armyStrength * 0.6) }];
  s.countries[p].treasury = 5000; s.events = []; delete s.asked;
  return { s, p, foe, id };
}
/** Springt zur offenen Frage. */
function ask(x: ReturnType<typeof start>, card: 'ask' | 'doubt' | 'found' = 'ask') {
  yokeStep(x.s);
  Object.assign(x.s.yoke!, { card, until: x.s.day + 30 }, card === 'ask' ? {} : { hide: x.s.day - 30, heat: card === 'found' ? 100 : 60 });
  return x;
}
const act = (x: ReturnType<typeof start>, a: YokeAct) => applyCommand(x.s, x.p, { t: 'yoke', act: a });
it('Nach einigen Wochen Frieden kommt die Frage von selbst, einmal je Vertrag', () => {
  const x = start();
  let n = 0;
  for (let i = 0; i < 300; i++) { tick(x.s); n += x.s.events.filter((e) => e.type === 'yoke' && e.how === 'ask').length; }
  expect(n).toBe(1);
  expect(disarmed(x.s, x.p)).toBe(true); // ohne Antwort gilt er weiter
});
it('Wort halten, freikaufen und zerreißen', () => {
  const k = ask(start()), until = yokeTerms(k.s).until;
  expect(act(k, 'keep')).toBe(true);
  expect(act(k, 'keep')).toBe(false);
  expect(yokeTerms(k.s).until).toBe(until - 365);
  const b = ask(start()), gold = b.s.countries[b.foe].treasury, v = yokeCost(b.s, 'buy');
  expect(act(b, 'buy')).toBe(true);
  expect(b.s.countries[b.foe].treasury).toBeCloseTo(gold + v);
  expect(disarmed(b.s, b.p)).toBe(false);
  expect(b.s.claims ?? []).toEqual([]);
  const z = ask(start()), r = relation(z.s, z.p, z.foe);
  expect(act(z, 'tear')).toBe(true);
  expect(relation(z.s, z.p, z.foe)).toBeLessThan(r);
  expect(z.s.claims!.some((c) => c.a === z.foe && c.b === z.p)).toBe(true);
  expect(z.s.treaties).toEqual([]);
  const poor = ask(start()); poor.s.countries[poor.p].treasury = 0;
  expect(yokeBlock(poor.s, 'buy')).toBe('gold');
  expect(act(poor, 'buy')).toBe(false);
});
it('Heimlich aufrüsten hebt die Grenze auf, weckt aber Verdacht und fliegt irgendwann auf', () => {
  const x = ask(start());
  expect(disarmed(x.s, x.p)).toBe(true);
  expect(act(x, 'hide')).toBe(true);
  expect(disarmed(x.s, x.p)).toBe(false);
  const seen: string[] = [];
  for (let i = 0; i < 1500 && x.s.yoke?.hide !== undefined && !seen.includes('found'); i++) {
    x.s.day++; yokeStep(x.s);
    for (const e of x.s.events) if (e.type === 'yoke' && e.how !== 'hide') seen.push(e.how);
    x.s.events = [];
    if (x.s.yoke?.card === 'doubt') act(x, 'dare');
    x.s.events = [];
  }
  expect(seen).toEqual(['doubt', 'found']);
  expect(yokeActs(x.s)).toEqual(['pay', 'stand']);
  expect(act(x, 'pay')).toBe(true);
  expect(disarmed(x.s, x.p)).toBe(true);
});
it('Ablenken und Stillhalten senken den Verdacht, Stillhalten bremst das Heer', () => {
  const a = ask(start(), 'doubt');
  expect(act(a, 'lull')).toBe(true);
  expect(a.s.yoke!.heat).toBe(60 - LULL_HEAT);
  expect(a.s.yoke!.heat).toBeLessThan(HEAT_DOUBT);
  const b = ask(start(), 'doubt');
  expect(act(b, 'low')).toBe(true);
  expect(disarmed(b.s, b.p)).toBe(true);
  b.s.day = b.s.yoke!.low!;
  expect(disarmed(b.s, b.p)).toBe(false);
});
it('Wer ertappt schweigt, dessen Vertrag gilt als gebrochen', () => {
  const x = ask(start(), 'found');
  x.s.day = x.s.yoke!.until; yokeStep(x.s);
  expect(x.s.treaties).toEqual([]);
  expect(x.s.yoke).toBeUndefined();
  expect(x.s.claims!.some((c) => c.a === x.foe)).toBe(true);
});
it('Notwehr: Wer angegriffen wird, darf aufrüsten, wer angreift, nicht', () => {
  const x = start(), third = x.id('SVN');
  expect(applyCommand(x.s, third, { t: 'declareWar', target: x.p })).toBe(true);
  updateStats(x.s);
  expect(x.s.wars.some((w) => w.b === x.p)).toBe(true);
  expect(disarmed(x.s, x.p)).toBe(false);
  const y = start();
  expect(applyCommand(y.s, y.p, { t: 'declareWar', target: y.id('SVN') })).toBe(true);
  updateStats(y.s);
  expect(disarmed(y.s, y.p)).toBe(true);
});
