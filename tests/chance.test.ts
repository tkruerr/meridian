import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, chanceCost, chanceOpen, chanceStep, createGame, familyMen, saleFoe, saleGold, tick, type ChanceId, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { relation } from '../src/sim/diplomacy';
import { borderLand } from '../src/sim/treaty';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
function game(id: ChanceId) {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = tag('DEU')), on = tag('POL');
  s.countries[p].treasury = 5000;
  s.chance = { id, on, until: s.day + 30 };
  return { s, p, on, k: s.countries[p] };
}
const take = (s: GameState, opt: 0 | 1 | -1) => applyCommand(s, s.player, { t: 'chance', opt });

describe('Gelegenheiten', () => {
  it('Grenzland kaufen: Felder und Gold wechseln den Besitzer, ohne Bedrohung und ohne Unruhe', () => {
    const { s, p, on, k } = game('land'), land = borderLand(s, p, on), cost = chanceCost(s, 0), gold = s.countries[on].treasury;
    expect(land.length).toBeGreaterThan(2);
    expect(take(s, 0)).toBe(true);
    for (const i of land) expect(s.owner[i]).toBe(p);
    expect(k.treasury).toBeCloseTo(5000 - cost);
    expect(s.countries[on].treasury).toBeCloseTo(gold + cost);
    for (let i = 0; i < 15; i++) tick(s);
    expect(k.threat).toBeLessThan(1);
    expect(s.truces.some((t) => t.a === p && t.b === on)).toBe(true);
  });
  it('Ansprüche ersparen die Bedrohung beim Angriff, Hilfe bringt Freundschaft', () => {
    const { s, p, on, k } = game('weak');
    expect(take(s, 0)).toBe(true);
    expect(declareWar(s, p, on)).toBe(true);
    expect(k.threat).toBe(0);
    const h = game('weak'), rel = relation(h.s, h.p, h.on);
    expect(take(h.s, 1)).toBe(true);
    expect(relation(h.s, h.p, h.on)).toBeGreaterThan(rel);
  });
  it('Forscher und Truppen wirken sofort; ohne Gold geht es nicht', () => {
    const { s, p, k } = game('brain');
    k.research = { id: 'rail', left: 100, total: 100 };
    expect(take(s, 0)).toBe(true);
    expect(k.research!.left).toBeCloseTo(60);
    const a = game('arms'), n = a.s.armies.filter((x) => x.owner === a.p).length;
    a.k.treasury = 0;
    expect(take(a.s, 0)).toBe(false);
    a.k.treasury = 5000;
    expect(take(a.s, 0)).toBe(true);
    expect(a.s.armies.filter((x) => x.owner === a.p)).toHaveLength(n + 1);
    void p;
  });
  it('Ein Vasall bittet um Hilfe: Aufbau bindet ihn, Waffen geben ihm eine Armee', () => {
    const { s, p, on } = game('vassal');
    s.countries[on].overlord = p; s.countries[on].vassalSince = 0;
    expect(take(s, 0)).toBe(true);
    expect(s.countries[on].vassalSince).toBe(-180);
    s.chance = { id: 'vassal', on, until: s.day + 30 };
    const n = s.armies.filter((a) => a.owner === on).length;
    expect(take(s, 1)).toBe(true);
    expect(s.armies.filter((a) => a.owner === on)).toHaveLength(n + 1);
  });
  it('Eine Einladung führt ohne Kosten zum Gipfel und verbraucht den eigenen nicht', () => {
    const { s, on, k } = game('invite');
    expect(take(s, 0)).toBe(true);
    expect(k.treasury).toBe(5000);
    expect(s.summit?.with).toBe(on);
    expect(s.summitNext).toBeUndefined();
    const b = game('invite'), rel = relation(b.s, b.p, b.on);
    expect(take(b.s, 1)).toBe(true);
    expect(relation(b.s, b.p, b.on)).toBe(rel + 8);
  });
  it('kommt von selbst, läuft ab und lässt sich ablehnen', () => {
    const { s, p } = game('land');
    expect(take(s, -1)).toBe(true);
    let seen = 0;
    for (let i = 0; i < 700 && seen <= 5; i++) { tick(s); if (chanceOpen(s)) { seen++; if (seen === 1) expect(s.chance!.until - s.day).toBeGreaterThan(20); } if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 1 }); }
    expect(seen).toBeGreaterThan(5);
    delete s.chance; s.player = -1;
    chanceStep(s);
    expect(s.chance).toBeUndefined();
  });
  it('Etwa einmal im Jahr lädt ein Staatschef zum Gipfel, dazwischen gibt es andere Gelegenheiten', () => {
    const { s, p } = game('land'); delete s.chance; const got: [ChanceId, number][] = [];
    for (let i = 0; i < 1100 && s.countries[p].alive; i++) {
      s.day++; delete s.asked; chanceStep(s); const c = s.chance as GameState['chance'];
      if (c) { got.push([c.id, s.day]); if (c.id === 'invite') { expect(take(s, 0)).toBe(true); expect(s.summit).toBeDefined(); delete s.summit; } delete s.chance; }
    }
    const calls = got.filter(([id]) => id === 'invite').map(([, d]) => d); expect(got[0][0]).toBe('invite'); expect(calls[0]).toBeLessThan(90);
    expect(calls.length).toBeGreaterThanOrEqual(3); for (let i = 1; i < calls.length; i++) expect(calls[i] - calls[i - 1]).toBeGreaterThanOrEqual(330);
  });
  it('Asyl, Hochwasser, Waffen und Spiele: jeder Weg wirkt wie angekündigt', () => {
    const a = game('asylum'), m = (a.s.factions ??= { mood: { army: 50, trade: 50, people: 50, science: 50 }, next: 99 }).mood, r = relation(a.s, a.p, a.on);
    expect(take(a.s, 0)).toBe(true); expect(m.people).toBe(62); expect(relation(a.s, a.p, a.on)).toBe(r - 20);
    a.s.chance = { id: 'asylum', on: a.on, until: 99 }; expect(take(a.s, 1)).toBe(true); expect(m.people).toBe(54);
    const f = game('flood'), cost = chanceCost(f.s, 0), gold = f.k.treasury; f.k.manpower = 0;
    expect(take(f.s, 0)).toBe(true); expect(f.k.treasury).toBeCloseTo(gold - cost);
    f.s.chance = { id: 'flood', on: f.on, until: 99 }; const men = familyMen(f.s); expect(men).toBeGreaterThan(0);
    expect(take(f.s, 1)).toBe(true); expect(f.k.manpower).toBe(men);
    const w = game('sale'), foe = w.s.countries.findIndex((c) => c.tag === 'BLR');
    declareWar(w.s, w.on, foe); w.s.countries[w.on].treasury = 1000;
    expect(saleFoe(w.s, w.on)).toBeGreaterThanOrEqual(0);
    const e = saleFoe(w.s, w.on), re = relation(w.s, w.p, e), v = saleGold(w.s, w.on), g = w.k.treasury;
    expect(take(w.s, 0)).toBe(true); expect(w.k.treasury).toBeCloseTo(g + v); expect(relation(w.s, w.p, e)).toBe(Math.max(-100, re - 20));
    const x = game('games'), stab = (x.k.stab = 50);
    expect(take(x.s, 0)).toBe(true); expect(x.k.stab).toBe(stab + 6);
  });
});
