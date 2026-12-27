// Der eigene Drache: Ei, fünf Mahlzeiten, Art und Stärke, Aufträge, Zuneigung, Wirkung auf Bots; dazu Stadtplätze nahe der Heimat
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DGN_COST, DGN_KINDS, DGN_LOVE, dragonAdvice, dragonAwe, dragonBlock, dragonFx, dragonGrown, dragonLean, dragonPrey, dragonStep, foundSites, loadGame, saveGame, tick, type DragonAct, type GameState } from '../src/sim';
import { cellDistance } from '../src/sim/grid';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag = 'POL') { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); tick(s); s.countries[p].treasury = 500; return { s, p, go: (act: DragonAct) => applyCommand(s, p, { t: 'dragon', act }) }; }
const run = (s: GameState, n: number): void => { for (let i = 0; i < n; i++) { s.day++; dragonStep(s); if (s.dragon?.card) return; } };
function raise(s: GameState, go: (a: DragonAct) => boolean, eat: (s: GameState) => DragonAct): void {
  s.asked = undefined; s.day = 300; dragonStep(s); run(s, 400); expect(s.dragon!.card).toBe('egg'); expect(go('hatch')).toBe(true);
  for (let i = 0; i < 5; i++) { run(s, 60); expect(s.dragon!.card).toBe('feed'); expect(go('raid')).toBe(false); expect(go(eat(s))).toBe(true); }
  run(s, 60); expect(s.dragon!.card).toBe('grown'); expect(go('ok')).toBe(true); expect(dragonGrown(s)).toBe(true);
}
it('Das Futter bestimmt Art und Stärke, der Appetit das Herz', () => {
  const a = start(); raise(a.s, a.go, () => 'water'); expect(a.s.dragon).toMatchObject({ kind: 'water', pow: 5 }); expect(dragonFx(a.s)!.income).toBeCloseTo(0.04);
  const b = start(); raise(b.s, b.go, (s) => DGN_KINDS[s.dragon!.want!]); expect(b.s.dragon!.love).toBe(DGN_LOVE); expect(b.s.dragon!.pow!).toBeLessThan(5);
  const c = start(); raise(c.s, c.go, (s) => dragonAdvice(s)); expect(c.s.dragon!.pow!).toBeGreaterThanOrEqual(2);
  expect(dragonLean([2, 1, 2], 2)).toBe('stone'); expect(dragonLean([2, 1, 2], 1)).toBe('fire'); expect(dragonAwe(a.s, a.p)).toBeGreaterThan(1); expect(dragonAwe(a.s, a.p + 1)).toBe(1);
  expect(loadGame(saveGame(a.s)).dragon).toEqual(a.s.dragon);
});
it('Museum: Gold statt Drache, danach kommt kein zweites Ei', () => {
  const { s, go } = start(); s.day = 300; dragonStep(s); run(s, 400); const g = s.countries[s.player].treasury; expect(go('museum')).toBe(true); expect(s.countries[s.player].treasury).toBeGreaterThan(g); run(s, 900); expect(s.dragon!.card).toBeUndefined();
});
it('Aufträge: Fest im Frieden, Angriff nur im Krieg; danach ruht er, und Herzen gehen verloren', () => {
  const { s, p, go } = start(); raise(s, go, () => 'fire'); s.dragon!.love = 8;
  expect(dragonBlock(s, 'raid')).toBe('calm'); expect(go('show')).toBe(true); expect(s.dragon!.love).toBe(8 - DGN_COST.show); expect(go('guard')).toBe(false); const g = s.countries[p].treasury; run(s, 6); expect(s.countries[p].treasury).toBeGreaterThan(g); expect(dragonBlock(s, 'show')).toBe('rest');
  s.dragon!.rest = 0; s.dragon!.love = 3; const foe = s.stats[p].neighbors.find((n) => s.armies.some((a) => a.owner === n && a.kind !== 'fleet'))!; applyCommand(s, p, { t: 'declareWar', target: foe } as never);
  const own = s.armies.find((a) => a.owner === p && a.kind !== 'fleet')!, b = s.armies.find((a) => a.owner === foe && a.kind !== 'fleet')!; b.cell = own.cell; b.strength = 60000; b.morale = 0.9;
  expect(dragonPrey(s)).toBe(b); expect(dragonBlock(s, 'raid')).toBe('love'); expect(go('snack')).toBe(true); expect(go('snack')).toBe(false); expect(go('raid')).toBe(true); s.events = []; run(s, 6);
  expect(b.strength).toBeLessThan(60000 * 0.82); expect(b.morale).toBeLessThan(0.5); expect(s.events.some((e) => e.type === 'dragon' && e.how === 'hit' && (e.n ?? 0) > 5000)).toBe(true);
});
it('Neue Städte entstehen in der Nähe der Heimat, nicht auf der entlegensten Insel', () => {
  for (const tag of ['FR1', 'US1', 'POL', 'BRA']) { const { s, p } = start(tag), homes = [s.countries[p].capital, ...s.cities!.filter((c) => s.owner[c.cell] === p).map((c) => c.cell)]; for (const x of foundSites(s)) expect(Math.min(...homes.map((c) => cellDistance(c, x.cell, s.W))), `${tag} ${x.kind}`).toBeLessThan(25); }
});
