// Kaserne: Unterhalt sparen, antreten lassen, Kriegsalarm, sofort bereit.
import fs from 'node:fs';
import { beforeEach, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, drowsy, resting, rouseCost, tick, WAKE_DAYS, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { power } from '../src/sim/ai-diplomacy';
import { aiRest, campAtStart, restStep } from '../src/sim/rest';
import { updateStats } from '../src/sim/state';
import { attackFactor, damageTaken } from '../src/sim/units';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
let s: GameState, p: number;
const own = () => s.armies.filter((a) => a.owner === p);
beforeEach(() => { s = createGame(scn, 4); p = s.player = s.countries.findIndex((c) => c.tag === 'POL'); s.countries[p].treasury = 500; });

it('Ruhende Armeen kosten viel weniger, wirken aber schwächer', () => {
  const up = s.stats[p].upkeep, pow = power(s, p), a = own()[0], atk = attackFactor(s, a), taken = damageTaken(s, a);
  expect(applyCommand(s, p, { t: 'rest', on: true })).toBe(true);
  expect(own().every(resting)).toBe(true);
  expect(s.stats[p].upkeep).toBeLessThan(up * 0.75);
  expect(power(s, p)).toBeLessThan(pow);
  expect(attackFactor(s, a)).toBeLessThan(atk);
  expect(damageTaken(s, a)).toBeGreaterThan(taken);
  expect(applyCommand(s, p, { t: 'rest', on: true })).toBe(false);
  expect(applyCommand(s, p === 0 ? 1 : 0, { t: 'rest', on: true })).toBe(false);
});
it('Marschbefehl weckt die Armee, sie zieht erst nach zwei Wochen los', () => {
  const a = own()[0], home = a.cell, to = s.landCells.find((i) => s.owner[i] === p && Math.abs((i % s.W) - (home % s.W)) > 3)!;
  applyCommand(s, p, { t: 'rest', on: true });
  expect(applyCommand(s, p, { t: 'move', ids: [a.id], cell: to })).toBe(true);
  for (let d = 0; d < WAKE_DAYS - 1; d++) { tick(s); s.wars = []; }
  expect(a.cell).toBe(home);
  expect(a.rest).toBeGreaterThan(0);
  for (let d = 0; d < 25; d++) tick(s);
  expect(a.rest).toBeUndefined();
  expect(a.cell).not.toBe(home);
});
it('Krieg ruft alle zusammen, Gold macht sie sofort bereit', () => {
  applyCommand(s, p, { t: 'rest', on: true });
  declareWar(s, p, s.countries.findIndex((c) => c.tag === 'CZE'));
  s.events = [];
  restStep(s);
  expect(s.events).toContainEqual({ type: 'rest', how: 'alarm', n: own().length });
  expect(own().some(resting)).toBe(false);
  expect(applyCommand(s, p, { t: 'rest', on: true })).toBe(false);
  const v = rouseCost(s), gold = s.countries[p].treasury;
  expect(v).toBeGreaterThan(0);
  expect(applyCommand(s, p, { t: 'rouse' })).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(gold - v);
  expect(drowsy(s)).toEqual([]);
  expect(applyCommand(s, p, { t: 'rouse' })).toBe(false);
});
it('Bots ohne Gefahr ruhen und treten an, sobald es unruhig wird', () => {
  const b = s.countries.findIndex((c) => c.tag === 'ESP'), men = () => s.armies.filter((a) => a.owner === b);
  aiRest(s, b, 0.4, false);
  expect(men().some((a) => a.rest)).toBe(false); // weder ruhig noch gefährlich: alles bleibt, wie es ist
  aiRest(s, b, 0, false); updateStats(s);
  expect(men().some(resting)).toBe(true);
  tick(s);
  expect(s.events.some((e) => e.type === 'rest')).toBe(false); // der Spieler bekommt darüber keine Meldung
  aiRest(s, b, 0.4, false);
  expect(men().some(resting)).toBe(true);
  aiRest(s, b, 0, true); // Aufmarsch an der Grenze oder eigener Kriegsplan
  expect(men().some(resting)).toBe(false);
  expect(men().some((a) => a.rest! > s.day)).toBe(true);
  s.day += WAKE_DAYS; restStep(s);
  expect(men().some((a) => a.rest)).toBe(false);
});
it('Zusammenlegen weckt niemanden vorzeitig', () => {
  const [a, b] = own().filter((x) => !x.kind);
  applyCommand(s, p, { t: 'rest', on: true, ids: [b.id] });
  expect(applyCommand(s, p, { t: 'merge', ids: [a.id, b.id] })).toBe(true);
  expect(a.rest).toBe(-1);
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = Object.keys(deFront).filter((k) => /^(rs$|rs_|ev_rs_|tip_f_rest)/.test(k));
  expect(keys.length).toBeGreaterThan(20);
  for (const k of keys) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
it('Zum Spielstart ruht genug vom Heer, damit Gold übrig bleibt, und eine Armee bleibt wach', () => {
  for (const tag of ['FR1', 'SAU', 'NL1', 'DEU', 'JPN']) {
    const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), before = s.stats[p].upkeep;
    campAtStart(s);
    const own = s.armies.filter((a) => a.owner === p);
    expect(s.stats[p].upkeep).toBeLessThan(before);
    expect(s.stats[p].upkeep).toBeLessThan(0.75 * s.stats[p].income);
    expect(own.filter((a) => a.kind !== 'fleet' && !a.rest).length).toBeGreaterThanOrEqual(1);
    expect(own.filter((a) => a.kind === 'fleet').every((a) => a.rest)).toBe(true);
  }
});
