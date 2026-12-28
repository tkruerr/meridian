// Fronttaktik: Haltung, Eingraben, Kessel, Operationen.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { OPS, OP_IDS, STANCE_IDS, applyCommand, createGame, digCover, loadGame, saveGame, supplied, tick, type Army, type GameState } from '../src/sim';
import { frontStep, frontTaken } from '../src/sim/front';
import { attackFactor, damageTaken } from '../src/sim/units';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
function war(tag = 'DEU', foe = 'POL') {
  const s = createGame(scn, 5, { aiAggression: 0 });
  s.player = id(s, tag);
  const e = id(s, foe);
  s.truces = [];
  applyCommand(s, s.player, { t: 'declareWar', target: e });
  return { s, p: s.player, e };
}
const own = (s: GameState, c: number) => s.armies.filter((a) => a.owner === c);
/** Setzt eine Armee weit ins Feindesland, ohne Land zu besetzen. */
function trap(s: GameState, a: Army, e: number) { a.cell = s.countries[e].capital; a.next = -1; a.path = []; }

describe('Haltung', () => {
  it('Sturm greift stärker an und leidet mehr, Halten umgekehrt', () => {
    const { s, p } = war();
    const a = own(s, p)[0];
    const atk = attackFactor(s, a), taken = damageTaken(s, a);
    expect(applyCommand(s, p, { t: 'stance', ids: [a.id], stance: 'assault' })).toBe(true);
    expect(attackFactor(s, a)).toBeGreaterThan(atk);
    expect(damageTaken(s, a)).toBeGreaterThan(taken);
    applyCommand(s, p, { t: 'stance', ids: [a.id], stance: 'hold' });
    expect(attackFactor(s, a)).toBeLessThan(atk);
    expect(damageTaken(s, a)).toBeLessThan(taken);
    expect(applyCommand(s, p, { t: 'stance', ids: [a.id], stance: '' })).toBe(true);
    expect(a.stance).toBeUndefined();
    expect(applyCommand(s, p, { t: 'stance', ids: [own(s, id(s, 'POL'))[0].id], stance: 'hold' })).toBe(false);
  });
  it('wer steht, gräbt sich ein; wer marschiert, verliert die Stellung', () => {
    const { s, p } = war();
    const a = own(s, p)[0];
    applyCommand(s, p, { t: 'stance', ids: [a.id], stance: 'hold' });
    for (let d = 0; d < 12; d++) { s.day++; frontStep(s); }
    expect(digCover(a)).toBeCloseTo(0.35);
    expect(frontTaken(a)).toBeLessThan(0.65);
    a.next = a.cell + 1;
    frontStep(s);
    expect(digCover(a)).toBe(0);
  });
});

describe('Nachschub', () => {
  it('am Strand kommt Nachschub mit dem Schiff, bis zwei feindliche Flotten davorliegen', () => {
    const { s, p, e } = war('GB1', 'IRL'), sea = (c: number) => [1, -1, s.W, -s.W].some((k) => s.terrain[c + k] === 0);
    const a = own(s, p).find((x) => x.kind !== 'fleet')!;
    const spot = [...s.landCells].find((c) => s.owner[c] === e && sea(c) && c !== s.countries[e].capital)!;
    a.cell = spot; a.next = -1; a.path = [];
    expect(supplied(s, a)).toBe(true);
    const at = [1, -1, s.W, -s.W].map((k) => spot + k).find((c) => s.terrain[c] === 0)!, fleet = { ...a, kind: 'fleet' as const, owner: e, cell: at, strength: 20000, retreating: false };
    s.armies.push({ ...fleet, id: 90001 }, { ...fleet, id: 90002 });
    expect(supplied(s, a)).toBe(false);
  });
  it('daheim versorgt, tief im Feindesland eingekesselt und nach 40 Tagen gefangen', () => {
    const { s, p, e } = war('DEU', 'CZE');
    const a = own(s, p)[0];
    expect(supplied(s, a)).toBe(true);
    trap(s, a, e);
    expect(supplied(s, a)).toBe(false);
    const men = a.strength;
    for (let d = 0; d < 30; d++) { s.day++; frontStep(s); }
    expect(a.cut).toBeGreaterThan(25);
    expect(a.sup).toBe(0);
    expect(a.strength).toBeLessThan(men);
    s.events = [];
    for (let d = 0; d < 20; d++) { s.day++; frontStep(s); }
    expect(s.armies.includes(a)).toBe(false);
    expect(s.events.some((x) => x.type === 'pocket' && x.owner === p && x.by === e)).toBe(true);
  });
  it('eine Flotte vor dem Strand stört den Nachschub, erst zwei riegeln ihn ab, ein Rest gar nicht', () => {
    const sup = (fleets: number, men = 20000) => {
      const { s, p, e } = war('GB1', 'IRL'), a = own(s, p)[0], cell = s.countries[e].capital; s.armies = [a]; trap(s, a, e); s.owner[cell] = p;
      const sea = [-901, -900, -899, -1, 1, 899, 900, 901].map((d) => cell + d).find((c) => s.terrain[c] === 0)!; expect(sea).toBeDefined();
      for (let i = 0; i < fleets; i++) s.armies.push({ ...a, id: 9000 + i, owner: e, kind: 'fleet', cell: sea, strength: men });
      for (let d = 0; d < 30; d++) { s.day++; frontStep(s); }
      return a;
    };
    const one = sup(1), two = sup(2), rest = sup(1, 1000);
    expect(one.cut).toBeUndefined(); expect(one.sup).toBeCloseTo(0.5); expect(one.strength).toBe(20000);
    expect(two.cut).toBeGreaterThan(20); expect(two.sup).toBe(0); expect(two.strength).toBeLessThan(20000);
    expect(rest.sup ?? 1).toBe(1); expect(rest.thin).toBeUndefined();
  });
  it('eine Luftbrücke hält den Kessel am Leben', () => {
    const { s, p, e } = war('DEU', 'CZE');
    const a = own(s, p)[0];
    trap(s, a, e);
    for (let d = 0; d < 15; d++) { s.day++; frontStep(s); }
    const low = a.sup!;
    s.countries[p].techs = ['flight'];
    expect(applyCommand(s, p, { t: 'op', op: 'airlift', ids: [a.id] })).toBe(true);
    for (let d = 0; d < 10; d++) { s.day++; frontStep(s); }
    expect(a.sup ?? 1).toBeGreaterThan(low);
  });
});

describe('Operationen', () => {
  it('kosten Befehlspunkte und gehen ohne sie oder ohne Krieg nicht', () => {
    const { s, p } = war();
    const a = own(s, p)[0];
    s.countries[p].cp = 50;
    expect(applyCommand(s, p, { t: 'op', op: 'blitz', ids: [a.id] })).toBe(true);
    expect(s.countries[p].cp).toBe(50 - OPS.blitz.cost);
    expect(a.op?.id).toBe('blitz');
    expect(applyCommand(s, p, { t: 'op', op: 'laststand', ids: [own(s, p)[1].id] })).toBe(false);
    const peace = createGame(scn, 5);
    expect(applyCommand(peace, p, { t: 'op', op: 'blitz', ids: [own(peace, p)[0].id] })).toBe(false);
  });
  it('Partisanen treffen nur Feinde auf eigenem Heimatland', () => {
    const { s, p, e } = war();
    s.countries[p].cp = 100;
    expect(applyCommand(s, p, { t: 'op', op: 'partisans', target: e })).toBe(false);
    const b = own(s, e)[0], men = b.strength;
    b.cell = s.countries[p].capital;
    expect(applyCommand(s, p, { t: 'op', op: 'partisans', target: e })).toBe(true);
    expect(b.strength).toBeLessThan(men);
  });
  it('laufende Operationen und Kessel überstehen Speichern und Laden', () => {
    const { s, p } = war();
    applyCommand(s, p, { t: 'op', op: 'blitz', ids: own(s, p).map((a) => a.id) });
    for (let d = 0; d < 10; d++) tick(s);
    const back = loadGame(saveGame(s));
    for (let d = 0; d < 20; d++) { tick(s); tick(back); }
    expect(saveGame(back)).toEqual(saveGame(s));
  });
});

it('jede Haltung und Operation hat Texte in beiden Sprachen', () => {
  const need = [...['normal', ...STANCE_IDS].flatMap((x) => ['s_' + x, 'sd_' + x]), ...OP_IDS.flatMap((x) => ['o_' + x, 'od_' + x, 'on_' + x])];
  for (const tb of [deFront, enFront] as Record<string, string>[]) expect(need.filter((k) => !tb[k])).toEqual([]);
});
