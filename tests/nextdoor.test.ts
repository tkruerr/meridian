// Krieg nebenan: Karte beim verlierenden Nachbarn, vier Wege, zwei Ausgänge beim Beschützen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, borderLand, createGame, doorBlock, enemiesOf, loadGame, NEXT_REST, nextChance, nextCost, nextLost, nextMen, nextOpen, relation, saveGame, tick } from '../src/sim';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { nextStep } from '../src/sim/nextdoor';
import { updateStats } from '../src/sim/state';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
/** Peru verliert gegen Brasilien, der Spieler (Chile) schaut zu. */
function start(share = 0.7, men = 1) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('CHL')), v = id('BOL'), foe = id('BRA');
  tick(s); s.alliances = []; s.guarantees = []; openWar(s, foe, v);
  const home = s.landCells.filter((i) => s.core[i] === v), cap = s.countries[v].capital, keep = new Set(borderLand(s, p, v)); let n = 0;
  for (const i of home) if (i !== cap && !keep.has(i) && ++n > home.length * share) s.owner[i] = foe;
  s.ownerVersion++; for (const a of s.armies) if (a.owner === p) a.strength *= men; s.countries[p].manpower *= men; updateStats(s); s.countries[p].treasury = 500; s.day = 202; s.events = []; nextStep(s);
  return { s, p, v, foe, k: s.countries[p] };
}
it('Die Karte kommt, wenn der Nachbar viel Land verloren hat, und verschwindet mit dem Krieg', () => {
  expect(nextOpen(start(1).s)).toBe(true);
  const { s, v, foe } = start(); expect(nextOpen(s)).toBe(true); expect(s.nextdoor).toMatchObject({ v, foe }); expect(nextLost(s, v)).toBeGreaterThan(0.15); expect(loadGame(saveGame(s)).nextdoor).toEqual(s.nextdoor);
  s.wars = []; nextStep(s); expect(nextOpen(s)).toBe(false); expect(s.nextdoor!.next).toBe(s.day + NEXT_REST);
});
it('Grenze nehmen: Land kommt dazu, der Nachbar ist sauer', () => {
  const { s, p, v } = start(), land = [...borderLand(s, p, v)], r = relation(s, p, v), t = s.countries[p].threat ?? 0; expect(applyCommand(s, p, { t: 'nextdoor', act: 'take' })).toBe(true);
  expect(land.length).toBeGreaterThan(0); expect(land.every((i) => s.owner[i] === p)).toBe(true); expect(relation(s, p, v)).toBeLessThan(r); expect(s.countries[p].threat).toBeGreaterThan(t); expect(atWar(s, p, v)).toBe(false); expect(applyCommand(s, p, { t: 'nextdoor', act: 'no' })).toBe(false);
});
it('Beschützen: Ein starkes Land verscheucht den Angreifer, ein schwaches steht im Krieg', () => {
  const a = start(0.7, 400), lost = nextLost(a.s, a.v); expect(nextChance(a.s)).toBe(1); addRelation(a.s, a.p, a.v, 50); expect(applyCommand(a.s, a.p, { t: 'nextdoor', act: 'wing' })).toBe(true); expect(a.s.countries[a.v].overlord).toBe(a.p); expect(enemiesOf(a.s, a.v)).toHaveLength(0); expect(atWar(a.s, a.p, a.foe)).toBe(false); expect(lost).toBeGreaterThan(0);
  const b = start(0.7, 0.01); addRelation(b.s, b.p, b.v, 50); expect(nextChance(b.s)).toBe(0); expect(applyCommand(b.s, b.p, { t: 'nextdoor', act: 'wing' })).toBe(true); expect(atWar(b.s, b.p, b.foe)).toBe(true); expect(b.s.countries[b.v].overlord).toBe(-1);
});
it('Familien aufnehmen kostet Gold und bringt Leute; ohne Gold oder gegen Freunde geht es nicht', () => {
  const { s, p, k } = start(), g = nextCost(s), m = nextMen(s), men = k.manpower; expect(applyCommand(s, p, { t: 'nextdoor', act: 'home' })).toBe(true); expect(k.treasury).toBeCloseTo(500 - g); expect(k.manpower).toBeCloseTo(men + m);
  const b = start(); b.k.treasury = 0; expect(doorBlock(b.s, 'home')).toBe('gold'); b.s.truces.push({ a: b.p, b: b.foe, until: 9999 }); expect(doorBlock(b.s, 'wing')).toBe('truce');
});
it('Ein zu großer Nachbar bedankt sich mit Gold und bleibt frei', () => {
  const { s, p, v, k } = start(0.7, 400); s.stats[v].pop = s.stats[p].pop * 2; s.countries[v].treasury = 50; addRelation(s, p, v, 50); const g = k.treasury;
  expect(applyCommand(s, p, { t: 'nextdoor', act: 'wing' })).toBe(true); expect(s.countries[v].overlord).toBe(-1); expect(enemiesOf(s, v)).toHaveLength(0); expect(k.treasury).toBeGreaterThan(g);
});
