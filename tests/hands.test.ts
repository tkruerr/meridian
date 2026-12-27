// Alle packen mit an: Das zufriedene Volk hilft, wünscht sich etwas dafür, und Gewöhnung bremst Wohltaten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, HANDS_BROKEN, HANDS_FIRST, HANDS_KEPT, handsBlock, handsCost, handsFeast, handsGold, handsMen, handsOpen, handsWish, loadGame, mods, saveGame, stabTarget, tick, type HandsWish } from '../src/sim';
import { bump } from '../src/sim/counters';
import { handsStep } from '../src/sim/hands';
import { refreshMods } from '../src/sim/mods';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(stab = 85) { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'THA')); tick(s); s.day = HANDS_FIRST + 1; s.events = []; const k = s.countries[p]; k.stab = stab; return { s, p, k }; }
/** Bitte stellen, bis genau dieser Wunsch offen ist. */
function wish(w: HandsWish) { const x = start(); for (let i = 0; i < 3 && handsWish(x.s) !== w; i++) x.s.hands = { n: 0, next: 0, done: i + 1 }; expect(handsWish(x.s)).toBe(w); expect(applyCommand(x.s, x.p, { t: 'hands', act: 'gold' })).toBe(true); expect(x.s.hands!.wish).toBe(w); return x; }
it('Die Karte kommt nur bei guter Stimmung, und „später“ kostet nichts', () => {
  const low = start(60); handsStep(low.s); expect(handsOpen(low.s)).toBe(false); expect(handsBlock(low.s)).toBe('low');
  const { s, p, k } = start(); handsStep(s); expect(handsOpen(s)).toBe(true); expect(loadGame(saveGame(s)).hands).toEqual(s.hands);
  expect(applyCommand(s, p, { t: 'hands', act: 'later' })).toBe(true); expect(k.stab).toBe(85); handsStep(s); expect(handsOpen(s)).toBe(false); expect(handsBlock(s)).toBe('');
});
it('Gold, Leute und Baustellen', () => {
  const a = start(), g = a.k.treasury, v = handsGold(a.s), cost = handsCost(a.s); applyCommand(a.s, a.p, { t: 'hands', act: 'gold' }); expect(a.k.treasury).toBeCloseTo(g + v); expect(a.k.stab).toBe(85 - cost); expect(applyCommand(a.s, a.p, { t: 'hands', act: 'men' })).toBe(false);
  const b = start(), m = b.k.manpower, w = handsMen(b.s); applyCommand(b.s, b.p, { t: 'hands', act: 'men' }); expect(b.k.manpower).toBeCloseTo(m + w);
  const c = start(); for (const x of c.s.cities!) if (c.s.owner[x.cell] === c.p) delete x.job; expect(handsBlock(c.s, 'build')).toBe('jobs');
  const city = c.s.cities!.find((x) => c.s.owner[x.cell] === c.p)!; city.job = { b: 'factory', done: c.s.day + 100 }; expect(applyCommand(c.s, c.p, { t: 'hands', act: 'build' })).toBe(true); expect(city.job.done).toBe(c.s.day + 50);
});
it('Frieden halten: ein eigener Krieg bricht das Wort, die Frist hält es', () => {
  const a = wish('peace'), v = a.k.stab!; handsStep(a.s); expect(a.s.hands!.wish).toBe('peace'); bump(a.s, 'declared'); handsStep(a.s); expect(a.s.hands!.wish).toBeUndefined(); expect(a.k.stab).toBe(v + HANDS_BROKEN); expect(handsBlock(a.s)).toBe('wait');
  const b = wish('peace'), w = b.k.stab!, cost = handsCost(b.s); b.s.day = b.s.hands!.due!; handsStep(b.s); expect(b.k.stab).toBe(w + HANDS_KEPT); expect(handsCost(b.s)).toBeLessThan(cost);
});
it('Fest und Bau', () => {
  const a = wish('feast'), g = (a.k.treasury = 500), f = handsFeast(a.s); expect(applyCommand(a.s, a.p, { t: 'hands', act: 'feast' })).toBe(true); expect(a.k.treasury).toBeCloseTo(g - f); expect(a.s.hands!.wish).toBeUndefined();
  const b = wish('feast'), v = b.k.stab!; b.s.day = b.s.hands!.due!; handsStep(b.s); expect(b.k.stab).toBe(v + HANDS_BROKEN);
  const c = wish('build'); bump(c.s, 'built'); handsStep(c.s); expect(c.s.hands!.wish).toBeUndefined(); expect(c.s.counters?.promises).toBe(1);
});
it('Gewöhnung bremst nur, was über das Übliche hinausgeht', () => {
  const { s, p, k } = start(), part = () => stabTarget(s, p).parts.find((x) => x.key === 'habit')?.v ?? 0; expect(part()).toBe(0);
  k.techs = ['welfare', 'memorial']; k.wonders = ['memorial']; k.tax = -1; k.course = 'welfare'; refreshMods(s); expect(mods(s, p).stab).toBeGreaterThan(22); expect(part()).toBeLessThan(0); expect(part()).toBeGreaterThan(-mods(s, p).stab / 2);
});
