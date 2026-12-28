// Gefangene Generäle: freikaufen, befreien, zum Helden machen, tauschen; fremde verkaufen, verhören, freilassen.
import fs from 'node:fs';
import type { FibId } from '../src/sim/types';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { FIB_CP, fibOf, FIBS, QUIZ_CP, applyCommand, captiveOpen, createGame, loadGame, payCost, relation, saveGame, raidOdds, sellGold, SNEAK_ACTS, SNEAK_IDS, SNEAK_STEPS, sneakNow, SNEAKS, type CaptiveAct, type GameState } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { captiveStep, noteCaptive } from '../src/sim/captive';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const gen = (name: string) => ({ name, trait: 'attack' as const, xp: 30 });
/** Krieg zwischen Deutschland und Polen; `sides` nennt, wessen General gefangen wird. */
function setup(...sides: ('own' | 'foe')[]): { s: GameState; p: number; f: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), f = id('POL');
  s.countries[p].treasury = s.countries[f].treasury = 500;
  declareWar(s, p, f);
  for (const side of sides) {
    const owner = side === 'own' ? p : f, a = s.armies.find((x) => x.owner === owner)!;
    a.gen = gen(side === 'own' ? 'Falk' : 'Kowal');
    s.armies = s.armies.filter((x) => x !== a);
    noteCaptive(s, a, side === 'own' ? f : p);
  }
  return { s: loadGame(saveGame(s)), p, f };
}
const led = (s: GameState, p: number, name: string) => s.armies.some((a) => a.owner === p && a.gen?.name === name);
const go = (side: 'own' | 'foe', act: CaptiveAct) => { const g = setup(side); expect(applyCommand(g.s, g.p, { t: 'captive', act })).toBe(true); return g; };

it('Freikaufen bringt den General an die Spitze einer Armee zurück', () => {
  const v = payCost(setup('own').s), { s, p, f } = go('own', 'pay');
  expect(s.countries[p].treasury).toBeCloseTo(500 - v);
  expect(s.countries[f].treasury).toBeCloseTo(500 + v);
  expect(led(s, p, 'Falk')).toBe(true);
  const poor = setup('own');
  poor.s.countries[p].treasury = 0;
  expect(applyCommand(poor.s, p, { t: 'captive', act: 'pay' })).toBe(false);
});
it('Die Befreiung gelingt oder kostet den General das Leben', () => {
  const seen = new Set<boolean>();
  for (let day = 0; day < 12; day++) {
    const { s, p } = setup('own');
    s.day = day;
    expect(applyCommand(s, p, { t: 'captive', act: 'raid' })).toBe(true);
    seen.add(led(s, p, 'Falk'));
    expect(s.captives?.own).toBeUndefined();
  }
  expect(seen.size).toBe(2);
});
it('Der Held hebt die Stabilität und kehrt nicht zurück', () => {
  const { s, p, f } = go('own', 'hero');
  expect(s.countries[p].stab ?? 0).toBeGreaterThan(setup('own').s.countries[p].stab ?? 0);
  makePeace(s, p, f); captiveStep(s);
  expect(led(s, p, 'Falk')).toBe(false);
});
it('Wer wartet, bekommt den General mit dem Frieden zurück und kann vorher neu entscheiden', () => {
  const { s, p, f } = go('own', 'wait');
  expect(captiveOpen(s)).toBe('');
  expect(applyCommand(s, p, { t: 'captive', act: 'pay' })).toBe(false);
  expect(applyCommand(s, p, { t: 'captive', act: 'ask' })).toBe(true);
  expect(captiveOpen(s)).toBe('own');
  makePeace(s, p, f); captiveStep(s);
  expect(led(s, p, 'Falk')).toBe(true);
  expect(s.captives?.own).toBeUndefined();
});
it('Ohne freie Armee wartet der befreite General', () => {
  const { s, p } = setup('own');
  for (const a of s.armies) if (a.owner === p) a.gen = gen('Novak');
  applyCommand(s, p, { t: 'captive', act: 'pay' });
  expect(s.captives!.home).toHaveLength(1);
  delete s.armies.find((a) => a.owner === p)!.gen;
  captiveStep(s);
  expect(led(s, p, 'Falk')).toBe(true);
});
it('Fremde Generäle bringen Gold, Wissen oder Freundschaft', () => {
  const v = sellGold(setup('foe').s), a = go('foe', 'sell');
  expect(v).toBeGreaterThan(0);
  expect(a.s.countries[a.p].treasury).toBeCloseTo(500 + v);
  const b = go('foe', 'quiz');
  expect(b.s.armies.filter((x) => x.owner === b.p).every((x) => (x.xp ?? 0) > 0)).toBe(true);
  const c = go('foe', 'free'), base = setup('foe');
  expect(relation(c.s, c.p, c.f)).toBeGreaterThan(relation(base.s, base.p, base.f));
  expect(applyCommand(setup('foe').s, a.p, { t: 'captive', act: 'pay' })).toBe(false);
});
it('Tausch: beide kommen frei', () => {
  const { s, p } = setup('own', 'foe');
  expect(applyCommand(s, p, { t: 'captive', act: 'swap' })).toBe(true);
  expect([s.captives!.own, s.captives!.foe]).toEqual([undefined, undefined]);
  expect(led(s, p, 'Falk')).toBe(true);
  expect(applyCommand(setup('own').s, p, { t: 'captive', act: 'swap' })).toBe(false);
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = Object.keys(deFront).filter((k) => /^(gf_|ev_gf_)/.test(k));
  expect(keys.length).toBeGreaterThan(30);
  for (const k of keys) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
it('Drei Hindernisse: Wer klug wählt, hebt die Aussicht, und unterwegs ist nichts anderes möglich', () => {
  for (const best of [true, false]) {
    const { s, p } = setup('own'), odds = raidOdds(s); expect(applyCommand(s, p, { t: 'sneak', act: 'soft' })).toBe(false); expect(applyCommand(s, p, { t: 'captive', act: 'sneak' })).toBe(true);
    for (const act of ['sneak', 'pay', 'hero', 'wait'] as const) expect(applyCommand(s, p, { t: 'captive', act })).toBe(false);
    const x = s.captives!.own!; expect(new Set(x.sneak!.ids).size).toBe(SNEAK_STEPS); expect(loadGame(saveGame(s)).captives).toEqual(s.captives); let now = odds;
    for (let i = 0; i < SNEAK_STEPS; i++) {
      const id = sneakNow(s)!, act = [...SNEAK_ACTS].sort((a, b) => (SNEAKS[id][b] - SNEAKS[id][a]) * (best ? 1 : -1))[0]; expect(s.captives!.own).toBeTruthy(); now += SNEAKS[id][act] / 100;
      expect(applyCommand(s, p, { t: 'sneak', act })).toBe(true); if (i < SNEAK_STEPS - 1) expect(raidOdds(s)).toBeCloseTo(Math.max(0.05, Math.min(0.97, now)));
    }
    expect(s.captives?.own).toBeUndefined(); expect(sneakNow(s)).toBeNull(); expect(s.events.at(-1)).toMatchObject({ type: 'captive', how: led(s, p, 'Falk') ? 'raid' : 'dead' });
  }
  for (const id of SNEAK_IDS) { const v = SNEAK_ACTS.map((a) => SNEAKS[id][a]); expect(v.filter((n) => n >= 12)).toHaveLength(1); expect(v.filter((n) => n < 0)).toHaveLength(1); }
});
it('Ohne weitere Befehle schlägt der Trupp zum Ablauf der Frist allein zu', () => {
  const { s, p } = setup('own'); applyCommand(s, p, { t: 'captive', act: 'sneak' }); s.day = s.captives!.own!.ask!; captiveStep(s); expect(s.captives?.own).toBeUndefined();
});

it('Verhör: Ein Ding aus den Taschen widerlegt den General, und wer es findet, erfährt mehr', () => {
  const seen = new Set<string>(), cp = (item?: FibId): number => { const { s, p } = setup('foe'); s.countries[p].cp = 0; expect(applyCommand(s, p, { t: 'captive', act: 'quiz', item })).toBe(true); return s.countries[p].cp!; };
  const { s } = setup('foe'), { id, ids } = fibOf(s); expect(cp()).toBe(QUIZ_CP); expect(cp(id)).toBe(FIB_CP); expect(cp(ids.find((x) => x !== id))).toBe(QUIZ_CP);
  for (let d = 0; d < 60; d++) { s.day = d; const q = fibOf(s); seen.add(q.id); expect(q.ids).toContain(q.id); expect(new Set(q.ids).size).toBe(4); } expect(seen.size).toBe(FIBS.length);
});
