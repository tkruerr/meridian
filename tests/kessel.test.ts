// Der Kessel: hinausschleichen, durchhalten, versorgen, aufgeben, und was der Spieler mit einer fremden Armee im Kessel macht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { openWar } from '../src/sim/diplomacy';
import { applyCommand, createGame, kesselAct, kesselAdvice, kesselAirCost, kesselBlock, kesselFood, kesselLeft, kesselNight, kesselOpen, kesselSoup, kesselStep, KSL_FLAG_MEN, KSL_HERO_STAB, KSL_LOST, loadGame, POCKET_DAYS, POCKET_MORE, relation, saveGame, tick } from '../src/sim';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
/** Deutschland gegen Polen; eine Armee der einen Seite steht abgeschnitten im Land der anderen, 5 Felder hinter der Grenze. */
function start(own: boolean) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), e = id('POL'); tick(s); openWar(s, p, e); s.events = [];
  const me = own ? p : e, foe = own ? e : p, a = s.armies.find((x) => x.owner === me && x.kind !== 'fleet')!, b = s.armies.find((x) => x.owner === foe && x.kind !== 'fleet')!;
  const cap = s.countries[me].capital, y0 = Math.floor(cap / s.W), row = Array.from({ length: s.W }, (_, x) => y0 * s.W + x).filter((c) => s.owner[c] === foe && s.terrain[c] !== 0);
  a.cell = row.sort((q, w) => Math.abs((q % s.W) - (cap % s.W)) - Math.abs((w % s.W) - (cap % s.W)))[4]; a.next = -1; a.path = []; a.cut = 6; a.sup = 0.7; a.strength = 15000; b.cell = a.cell + 1; b.next = -1; b.path = []; b.strength = 12000;
  s.day = 40; kesselStep(s);
  return { s, p, e, a, b, k: s.countries[p] };
}
it('Eigene Armee: Karte, Ausbruch bei Nacht, Verluste', () => {
  const { s, p, a } = start(true); expect(kesselOpen(s)).toBe(true); expect(s.kessel!.card).toBe('in'); expect(s.kessel!.home).toBeGreaterThanOrEqual(0); expect(loadGame(saveGame(s)).kessel).toEqual(s.kessel);
  const v = kesselNight(s); expect(v).toBeGreaterThan(0.15); expect(v).toBeLessThan(0.93); expect(kesselBlock(s, 'soup')).toBe('none');
  const cell = a.cell, home = s.kessel!.home!; let out = 0, no = 0;
  for (let n = 0; n < 60; n++) { const x = loadGame(saveGame(s)), q = x.armies.find((y) => y.id === a.id)!; x.kessel!.n = n; expect(applyCommand(x, p, { t: 'kessel', act: 'night' })).toBe(true); if (q.cell === home) { out++; expect(q.cut).toBeUndefined(); expect(q.strength).toBeCloseTo(15000 * (1 - KSL_LOST)); } else { no++; expect(q.cell).toBe(cell); expect(q.cut).toBeGreaterThan(0); } }
  expect(out / 60).toBeGreaterThan(v - 0.22); expect(out / 60).toBeLessThan(v + 0.22); expect(out + no).toBe(60);
});
it('Halbe Portionen strecken das Essen, und wer befreit wird, ist ein Held', () => {
  const { s, p, a, k } = start(true), food = kesselFood(a), left = kesselLeft(a); expect(kesselAct(s, 'hold')).toBe(true); expect(kesselFood(a)).toBe(food * 2); expect(kesselLeft(a)).toBe(left + POCKET_MORE); expect(left).toBe(POCKET_DAYS - 6); expect(kesselOpen(s)).toBe(false);
  delete a.cut; k.stab = 50; kesselStep(s); expect(k.stab).toBe(50 + KSL_HERO_STAB); expect(a.ration).toBeUndefined(); expect(a.xp).toBeGreaterThan(0); expect(s.events.some((e) => e.type === 'kessel' && e.how === 'free' && e.c === p)).toBe(true);
});
it('Luftbrücke braucht Technik und Gold, die weiße Fahne bringt Leute heim', () => {
  const x = start(true); x.k.treasury = 1000; expect(kesselBlock(x.s, 'air')).toBe(x.k.techs?.includes('flight') ? '' : 'tech'); (x.k.techs ??= []).push('flight'); x.k.treasury = 0; expect(kesselBlock(x.s, 'air')).toBe('gold'); x.k.treasury = 1000; const v = kesselAirCost(x.s); expect(kesselAct(x.s, 'air')).toBe(true); expect(x.k.treasury).toBeCloseTo(1000 - v); expect(x.a.op?.id).toBe('airlift');
  const y = start(true), men = y.k.manpower, rel = relation(y.s, y.p, y.e); expect(kesselAct(y.s, 'flag')).toBe(true); expect(y.s.armies.includes(y.a)).toBe(false); expect(y.k.manpower).toBeCloseTo(men + 15000 * KSL_FLAG_MEN); expect(relation(y.s, y.p, y.e)).toBeGreaterThan(rel);
});
it('Fremde Armee im Kessel: Suppe, Musik und die Lücke', () => {
  const { s, p, e, a } = start(false); expect(s.kessel!.card).toBe('foe'); const full = kesselSoup(s); a.sup = 0; a.morale = 0.3; expect(kesselSoup(s)).toBeGreaterThan(full + 0.3); expect(kesselAdvice(s)).toBe('soup');
  let yes = 0; for (let n = 0; n < 40; n++) { const x = loadGame(saveGame(s)); x.kessel!.n = n; expect(applyCommand(x, p, { t: 'kessel', act: 'soup' })).toBe(true); if (!x.armies.some((q) => q.id === a.id)) yes++; } expect(yes).toBeGreaterThan(20);
  const x = loadGame(saveGame(s)), rel = relation(x, p, e); expect(kesselAct(x, 'gap')).toBe(true); expect(x.armies.find((q) => q.id === a.id)!.cell).toBe(x.countries[e].capital); expect(relation(x, p, e)).toBeGreaterThan(rel);
  a.morale = 0.9; s.countries[p].treasury = 100; expect(kesselAct(s, 'song')).toBe(true); expect(a.morale).toBeCloseTo(0.55); s.day += 40; kesselStep(s); expect(kesselOpen(s)).toBe(false);
});
it('Allein im fremden Land ist noch kein Kessel: Otto fragt erst, wenn das Essen knapp wird', () => {
  const { s, a, b } = start(true); delete s.kessel; s.events = []; b.cell = s.countries[b.owner].capital;
  for (const x of s.armies) if (x.owner === b.owner) x.cell = b.cell;
  a.sup = 0.9; kesselStep(s); expect(kesselOpen(s)).toBe(false);
  a.sup = 0.05; kesselStep(s); expect(kesselOpen(s)).toBe(true);
});
