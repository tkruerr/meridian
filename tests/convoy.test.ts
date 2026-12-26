// Geleitzüge: eigene Fracht schützen, feindliche abfangen, Köder, Friede unterwegs.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, convoyOpen, convoyPay, convoyRisk, createGame, HUNT_SHOTS, huntHit, huntOpen, laneOdds, loadGame, saveGame, type ConvoyAct, type GameState } from '../src/sim';
import { convoyStep } from '../src/sim/convoy';
import { counter } from '../src/sim/counters';
import { makePeace } from '../src/sim/actions';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
interface G { s: GameState; p: number; f: number }
/** Großbritannien gegen Frankreich; own und foe sind die Zahl der Flotten. */
function setup(own: number, foe: number, side?: 'own'): G {
  const s = createGame(scn, 4), x = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = x('GB1')), f = x('FR1');
  applyCommand(s, p, { t: 'declareWar', target: f });
  s.wars = s.wars.filter((w) => (w.a === p && w.b === f) || (w.a === f && w.b === p));
  s.armies = s.armies.filter((a) => a.kind !== 'fleet');
  const base = s.armies.find((a) => a.owner === p)!;
  const put = (owner: number, n: number) => { for (let i = 0; i < n; i++) s.armies.push({ ...base, id: s.nextArmyId++, owner, kind: 'fleet', strength: 10000 }); };
  put(p, own); put(f, foe);
  s.day = 17;
  s.convoySide = side;
  s.countries[f].treasury = 1e4;
  convoyStep(s);
  return { s: loadGame(saveGame(s)), p, f };
}
const act = (g: G, a: ConvoyAct | 'none') => applyCommand(g.s, g.p, { t: 'convoy', act: a });
const sail = (g: G) => { const e: { how: string; gold?: number }[] = []; while (g.s.convoy) { g.s.day++; g.s.events = []; convoyStep(g.s); for (const x of g.s.events) if (x.type === 'convoy') e.push(x); } return e; };
const power = (g: G, c: number) => g.s.armies.filter((a) => a.owner === c && a.kind === 'fleet').reduce((n, a) => n + a.strength, 0);

it('Eigene Fracht: im Hafen sicher, unterwegs mit Gefahr, mit Geleit weniger', () => {
  const g = setup(1, 2);
  expect(g.s.convoy!.side).toBe('own');
  expect(convoyRisk(g.s, 'escort')).toBeLessThan(convoyRisk(g.s, 'detour'));
  expect(convoyRisk(g.s, 'detour')).toBeLessThan(convoyRisk(g.s, 'direct'));
  expect(act(g, 'decoy')).toBe(false);
  expect(act(g, 'lane0')).toBe(false);
  const v = convoyPay(g.s, 'home'), before = g.s.countries[g.p].treasury;
  expect(act(g, 'home')).toBe(true);
  expect(g.s.countries[g.p].treasury).toBeCloseTo(before + v);
  expect(g.s.convoy).toBeUndefined();
});
it('Direkte Fahrt: Untergang so oft wie angekündigt', () => {
  const g = setup(1, 1), c = { ...g.s.convoy! };
  let lost = 0;
  const risk = convoyRisk(g.s);
  for (let k = 0; k < 200; k++) {
    g.s.day = 1017 + 13 * k; g.s.convoy = { ...c, until: g.s.day + 20 };
    act(g, 'direct');
    if (sail(g)[0].how === 'lost') lost++;
  }
  expect(Math.abs(lost / 200 - risk)).toBeLessThan(0.12);
});
it('Köder: Beißt der Feind an, verliert seine stärkste Flotte viel', () => {
  const g = setup(2, 2), c = { ...g.s.convoy! }, seen = new Set<string>();
  for (let k = 0; k < 40; k++) {
    const h = g, won = counter(g.s, 'convoys');
    g.s.day = 117 + 13 * k; g.s.convoy = { ...c, until: g.s.day + 20 };
    for (const a of g.s.armies) if (a.kind === 'fleet') a.strength = 10000;
    expect(act(h, 'decoy')).toBe(true);
    const how = sail(h)[0].how;
    seen.add(how);
    expect(power(h, g.f)).toBeCloseTo(how === 'trap' ? 16000 : 20000);
    expect(counter(h.s, 'convoys') - won).toBe(how === 'trap' ? 1 : 0);
  }
  expect([...seen].sort()).toEqual(['calm', 'trap']);
});
it('Feindlicher Zug: Wer die Meldungen verrechnet, trifft meistens; der Sturm lügt nie', () => {
  let hit = 0, sure = 0;
  const g = setup(2, 0);
  for (let k = 0; k < 300; k++) {
    delete g.s.convoy; g.s.convoyNext = 0; g.s.asked = 0; g.s.day = 2002 + 5 * k;
    convoyStep(g.s);
    const x = g.s.convoy!, o = laneOdds(g.s), l = o.indexOf(Math.max(...o));
    expect(x.side).toBe('foe');
    expect(x.storm).not.toBe(x.lane);
    sure += o[l];
    if (l === x.lane) hit++;
  }
  console.log('Treffer', hit / 300, 'erwartet', sure / 300);
  expect(Math.abs(hit - sure) / 300).toBeLessThan(0.08);
});
it('Abfangen bringt Beute vom Gegner, aufteilen sicher einen Teil', () => {
  for (const right of [true, false]) {
    const g = setup(2, 0), x = g.s.convoy!, lane = right ? x.lane! : (x.lane! + 1) % 3, gold = x.gold, before = g.s.countries[g.f].treasury;
    expect(convoyOpen(g.s)).toBe(true);
    expect(act(g, `lane${lane}` as ConvoyAct)).toBe(true);
    expect(sail(g)[0].how).toBe(right ? 'caught' : 'missed');
    expect(before - g.s.countries[g.f].treasury).toBeCloseTo(right ? gold : 0);
  }
  const g = setup(2, 0), v = convoyPay(g.s, 'split');
  act(g, 'split');
  const e = sail(g)[0];
  expect(e.how).toBe('caught');
  expect(e.gold).toBeCloseTo(v);
  expect(power(g, g.p)).toBeCloseTo(19000);
});
it('Bei Frieden kommt die Fracht ungestört an', () => {
  const g = setup(1, 2);
  act(g, 'detour');
  const v = convoyPay(g.s, 'detour');
  makePeace(g.s, g.p, g.f);
  const before = g.s.countries[g.p].treasury;
  convoyStep(g.s);
  expect(g.s.countries[g.p].treasury).toBeCloseTo(before + v);
  expect(g.s.convoy).toBeUndefined();
});
it('Ohne Flotten auf beiden Seiten kommt keine Frage, sonst im Wechsel', () => {
  expect(setup(0, 0).s.convoy).toBeUndefined();
  expect(setup(1, 1).s.convoy!.side).toBe('own');
  expect(setup(1, 1, 'own').s.convoy!.side).toBe('foe');
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = Object.keys(deFront).filter((k) => /^(cv_|ev_cv_|sit_cv_|mi_convoy|a_seawolf|ad_seawolf)/.test(k));
  expect(keys.length).toBeGreaterThan(45);
  for (const k of keys) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
it('Seemächte beginnen mit Flotten, bei gleichen Chancen niemand', () => {
  const n = (mode: 'modern' | 'equal', tag: string) => { const s = createGame(scn, 1, { mode }); return s.armies.filter((a) => a.kind === 'fleet' && s.countries[a.owner].tag === tag).length; };
  expect(n('modern', 'US1')).toBe(4);
  expect(n('modern', 'AUT')).toBe(0);
  expect(n('equal', 'US1')).toBe(0);
});
it('Ohne feindliche Schiffe fährt die Fracht ungefragt und ohne Ruhm', () => {
  const g = setup(1, 1), before = g.s.countries[g.p].treasury, gold = g.s.convoy!.gold, won = counter(g.s, 'convoys');
  g.s.armies = g.s.armies.filter((a) => a.owner !== g.f || a.kind !== 'fleet');
  g.s.day++; convoyStep(g.s);
  expect(g.s.convoy).toBeUndefined();
  expect(g.s.countries[g.p].treasury).toBeCloseTo(before + gold);
  expect(counter(g.s, 'convoys')).toBe(won);
});

it('Selbst jagen: jeder Treffer bringt ein Drittel, Sturm und doppelte Schüsse zählen nicht', () => {
  for (const want of [0, 1, 3]) {
    const g = setup(1, 0), { s, p } = g, x = s.convoy!; expect(x.side).toBe('foe'); expect(huntOpen(s)).toBe(true);
    const all = Array.from({ length: 18 }, (_, i) => i), ship = all.filter((i) => huntHit(s, i)), water = all.filter((i) => !huntHit(s, i) && Math.floor(i / 6) !== x.storm), gold = s.countries[p].treasury;
    expect(ship).toHaveLength(3); expect(applyCommand(s, p, { t: 'hunt', at: x.storm! * 6 })).toBe(false); expect(applyCommand(s, p, { t: 'hunt', at: 18 })).toBe(false);
    const plan = [...ship.slice(0, want), ...(want === 3 ? [] : water.slice(0, HUNT_SHOTS - want))];
    plan.forEach((at, i) => { expect(applyCommand(s, p, { t: 'hunt', at })).toBe(true); if (i < plan.length - 1) { expect(applyCommand(s, p, { t: 'hunt', at })).toBe(false); expect(act(g, 'none')).toBe(false); } });
    expect(s.convoy).toBeUndefined(); expect(s.countries[p].treasury).toBeCloseTo(gold + (x.gold * want) / 3);
  }
});
