// Der letzte Zug: Beschützer, Kampf aus den Bergen, teurer Frieden. Und kleine Karten warten, solange es ernst ist.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, homeShare, LAST_BACK, LAST_HILL_LOSS, LAST_SHARE, lastBlock, lastFx, lastOpen, lastShield, loadGame, relation, saveGame, tick } from '../src/sim';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { lastStep } from '../src/sim/last';
import { dire } from '../src/sim/pace';
import { updateStats } from '../src/sim/state';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(share = 0.3) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('VEN')), e = id('BRA'); tick(s); openWar(s, p, e); expect(dire(s)).toBe(false);
  const home = s.landCells.filter((i) => s.core[i] === p), cap = s.countries[p].capital; let n = 0; for (const i of home) if (i !== cap && ++n > home.length * share) s.owner[i] = e;
  s.ownerVersion++; updateStats(s); s.day = 203; s.events = []; lastStep(s);
  return { s, p, e, k: s.countries[p] };
}
it('Die Karte kommt erst, wenn fast alles verloren ist, und nur einmal', () => {
  expect(lastOpen(start(0.7).s)).toBe(false); const { s, p } = start(); expect(homeShare(s)).toBeLessThan(LAST_SHARE); expect(lastOpen(s)).toBe(true); expect(dire(s)).toBe(true); expect(loadGame(saveGame(s)).last).toEqual(s.last);
  s.day += 30; s.day += (8 - (s.day % 5)) % 5; lastStep(s); expect(lastOpen(s)).toBe(false); lastStep(s); expect(lastOpen(s)).toBe(false); expect(applyCommand(s, p, { t: 'last', act: 'deal' })).toBe(false);
});
it('Unter starken Fittichen: Frieden und Vasall', () => {
  const { s, p, e, k } = start(), us = s.countries.findIndex((c) => c.tag === 'US1'); addRelation(s, p, us, 60); const c = lastShield(s); expect(c).toBeGreaterThanOrEqual(0); const rel = relation(s, c, e);
  expect(applyCommand(s, p, { t: 'last', act: 'shield' })).toBe(true); expect(k.overlord).toBe(c); expect(enemiesOf(s, p)).toHaveLength(0); expect(relation(s, c, e)).toBeLessThan(rel); expect(lastOpen(s)).toBe(false);
});
it('Ohne jemand Starken geht das nicht', () => { const { s, p } = start(); for (const c of s.countries) if (c.id !== p && relation(s, p, c.id) > -90) addRelation(s, p, c.id, -90 - relation(s, p, c.id)); expect(lastBlock(s, 'shield')).toBe('nobody'); expect(applyCommand(s, p, { t: 'last', act: 'shield' })).toBe(false); });
it('Aus den Bergen: Der Feind im Land blutet, die eigenen tarnen sich', () => {
  const { s, p, e } = start(), b = s.armies.find((a) => a.owner === e && a.kind !== 'fleet')!; b.cell = s.landCells.find((i) => s.core[i] === p && s.owner[i] === e)!; b.strength = 10000;
  expect(applyCommand(s, p, { t: 'last', act: 'hills' })).toBe(true); expect(b.strength).toBeCloseTo(10000 * (1 - LAST_HILL_LOSS)); expect(lastFx(s)?.def).toBeGreaterThan(0); expect(enemiesOf(s, p)).toEqual([e]); expect(s.armies.some((a) => a.owner === p && a.op?.id === 'ambush')).toBe(true);
});
it('Teurer Frieden: frei, ein Stück Heimat zurück, Reparationen', () => {
  const { s, p, e, k } = start(), was = homeShare(s); k.treasury = 100; expect(applyCommand(s, p, { t: 'last', act: 'deal' })).toBe(true); expect(k.overlord).toBeLessThan(0); expect(k.treasury).toBe(50); expect(s.treaties!.some((t) => t.kind === 'repar' && t.on === p && t.by === e)).toBe(true); s.ownerVersion++;
  expect(homeShare(s)).toBeCloseTo(was + (1 - was) * LAST_BACK, 1); expect(enemiesOf(s, p)).toHaveLength(0);
});
