// Funki: Neuanfang nach einer schweren Niederlage, drei Wege, Ziel, Erbe.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, homeShare, loadGame, mods, PHOENIX_DAYS, PHOENIX_HEIR, PHOENIX_WON_STAB, phoenixBlock, phoenixDone, phoenixGift, phoenixOpen, saveGame, tick, type PhoenixPlan } from '../src/sim';
import { bump } from '../src/sim/counters';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { refreshMods } from '../src/sim/mods';
import { phoenixStep } from '../src/sim/phoenix';
import { updateStats } from '../src/sim/state';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(share = 0.5) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('PER')), e = id('BRA'); tick(s); expect(s.phoenix!.high).toBeGreaterThan(0.95);
  const home = s.landCells.filter((i) => s.core[i] === p), cap = s.countries[p].capital; let n = 0; for (const i of home) if (i !== cap && ++n > home.length * share) s.owner[i] = e;
  s.ownerVersion++; updateStats(s); s.countries[p].treasury = -20; s.events = [];
  for (s.day = 200; s.day < 230; s.day++) phoenixStep(s);
  return { s, p, e, k: s.countries[p] };
}
function go(plan: PhoenixPlan) { const x = start(); expect(applyCommand(x.s, x.p, { t: 'phoenix', plan })).toBe(true); return x; }
it('Das Küken kommt nur nach einer schweren Niederlage und nie mitten im Krieg', () => {
  expect(phoenixOpen(start(1).s)).toBe(false);
  const { s, p, e } = start(); expect(homeShare(s)).toBeLessThan(0.8); expect(s.phoenix!.high).toBeLessThan(0.8); expect(phoenixOpen(s)).toBe(true); expect(loadGame(saveGame(s)).phoenix).toEqual(s.phoenix);
  openWar(s, e, p); phoenixStep(s); expect(phoenixOpen(s)).toBe(false); for (let i = 0; i < 60; i++) { s.day++; phoenixStep(s); } expect(phoenixOpen(s)).toBe(false);
});
it('Schulden sind vergessen; Aufbauen: fünf Gebäude, dann bleibt der Vorteil', () => {
  const a = start(), g = phoenixGift(a.s); applyCommand(a.s, a.p, { t: 'phoenix', plan: 'sleeves' }); expect(a.k.treasury).toBeCloseTo(g); expect(applyCommand(a.s, a.p, { t: 'phoenix', plan: 'home' })).toBe(false);
  const { s, p, k } = a, stab = k.stab!; refreshMods(s); const inc = mods(s, p).income; for (let i = 0; i < 5; i++) bump(s, 'built'); expect(phoenixDone(s)).toBe(5); phoenixStep(s);
  expect(s.phoenix!.heirs).toEqual(['sleeves']); expect(s.phoenix!.plan).toBeUndefined(); expect(k.stab).toBe(Math.min(100, stab + PHOENIX_WON_STAB)); refreshMods(s); expect(mods(s, p).income).toBeLessThan(inc); expect(mods(s, p).income).toBeGreaterThanOrEqual(PHOENIX_HEIR.sleeves.income! - 0.2); expect(s.counters?.phoenix).toBe(1);
});
it('Freunde finden und Land zurückholen zählen vom Start an', () => {
  const { s, p } = go('friends'); expect(phoenixDone(s)).toBe(0); let n = 0; for (const c of s.countries) if (n < 3 && c.id !== p && c.alive) { const was = phoenixDone(s); addRelation(s, p, c.id, 200); n += phoenixDone(s) - was; } expect(phoenixDone(s)).toBe(3);
  const h = go('home'), goal = h.s.phoenix!.goal!; expect(goal).toBeGreaterThan(5); h.s.stats[h.p].cells += goal; phoenixStep(h.s); expect(h.s.phoenix!.heirs).toEqual(['home']);
});
it('Vasallen holen kein Land zurück, und nach zwei Jahren ist Schluss', () => {
  const a = start(); a.k.overlord = a.e; expect(phoenixBlock(a.s, 'home')).toBe('lord'); expect(phoenixBlock(a.s, 'friends')).toBe('');
  const { s } = go('sleeves'); s.day += PHOENIX_DAYS; phoenixStep(s); expect(s.phoenix!.plan).toBeUndefined(); expect(s.phoenix!.heirs).toBeUndefined();
});
it('Ohne neue Niederlage kommt das Küken nicht noch einmal', () => {
  const { s } = go('sleeves'); s.day += PHOENIX_DAYS; phoenixStep(s); for (let i = 0; i < 1500; i++) { s.day++; phoenixStep(s); } expect(phoenixOpen(s)).toBe(false);
});
