// Grummel, der laufende Berg: Weg, Trost, Lockduft, Heer und Freundschaft.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GRUM_GAP, GRUM_LURE_REL, GRUM_NEEDS, GRUM_REST, GRUM_RIGHT, GRUM_WRONG, grumCost, grumDaily, grumEta, grumHere, grumLand, grumLoot, grumLures, grumOpen, grumPal, grumSend, grumStep, loadGame, mods, relation, saveGame, tick } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'POL') { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); tick(s); grumStep(s); s.day = s.grum!.next; delete s.asked; s.events = []; grumStep(s); s.countries[p].treasury = 500; return { s, p, k: s.countries[p], g: s.grum! }; }
const day = (s: ReturnType<typeof start>['s'], n = 1) => { for (let i = 0; i < n; i++) { s.day++; delete s.asked; grumStep(s); } };

it('Er wacht in der Nähe auf und geht auf eine eigene Stadt zu', () => {
  const { s, p, g } = start(); expect(grumOpen(s)).toBe(true); expect(s.events[0]).toMatchObject({ type: 'grum', how: 'wake' }); expect(s.owner[s.cities![g.to!].cell]).toBe(p);
  const n = grumEta(s), to = s.cities![g.to!].cell; expect(n).toBeGreaterThan(8); day(s, n - 1); expect(g.cell).not.toBe(to); const stab = s.countries[p].stab!; day(s); expect(g.cell).toBe(to); expect(s.countries[p].stab!).toBeLessThan(stab); expect(grumLand(s)).toBe(p);
  refreshMods(s); const a = mods(s, p).income; day(s, GRUM_REST); expect(g.to).not.toBe(s.cities!.findIndex((x) => x.cell === to)); g.cell = -1 as never; delete g.cell; refreshMods(s); expect(a).toBeCloseTo(mods(s, p).income - 0.08); expect(loadGame(saveGame(s)).grum).toEqual(s.grum);
});
it('Wer errät, was ihm fehlt, macht ihn in drei Schritten zum Freund', () => {
  const { s, p, k, g } = start(), bad = GRUM_NEEDS.find((x) => x !== g.want)!; const gold = k.treasury, c = grumCost(s);
  expect(applyCommand(s, p, { t: 'grum', act: bad })).toBe(true); expect([k.treasury, g.mad, g.off]).toEqual([gold - c, 100, bad]); expect(applyCommand(s, p, { t: 'grum', act: g.want! })).toBe(false); expect(GRUM_WRONG).toBeGreaterThan(0);
  for (let i = 1; i <= 3; i++) { s.day = g.act!; const w = g.want!; expect(applyCommand(s, p, { t: 'grum', act: w })).toBe(true); if (i < 3) { expect(g.mad).toBe(100 - i * GRUM_RIGHT); expect(g.want).not.toBe(w); } }
  expect(grumHere(s)).toBe(false); expect(grumPal(s)).toBe(true); refreshMods(s); const d = mods(s, p).def; s.day = s.grum!.pal!; refreshMods(s); expect(d).toBeCloseTo(mods(s, p).def + 0.1); expect(s.events.some((e) => e.type === 'grum' && e.how === 'pal')).toBe(true);
});
it('Kuchenduft lockt ihn in ein anderes Land', () => {
  const { s, p, g } = start(), x = grumLures(s)[0], r = relation(s, p, x.c); expect(applyCommand(s, p, { t: 'grum', act: 'lure', to: p })).toBe(false); expect(applyCommand(s, p, { t: 'grum', act: 'lure', to: x.c })).toBe(true); expect(g.to).toBe(x.city); expect(relation(s, p, x.c)).toBe(r + GRUM_LURE_REL);
  day(s, grumEta(s)); expect(grumLand(s)).toBe(x.c); expect(g.act).toBeDefined(); expect(GRUM_GAP).toBeGreaterThan(5);
});
it('Das Heer schiebt ihn zurück ins Bett, kostet Soldaten und bringt Beute', () => {
  const { s, p, k, g } = start(); g.cell = s.countries[p].capital; expect(grumSend(s).length).toBeGreaterThan(0); expect(applyCommand(s, p, { t: 'grum', act: 'army' })).toBe(true); expect(grumOpen(s)).toBe(false);
  for (const a of s.armies) if (a.owner === p) a.cell = g.cell!; expect(g.army).toBe(true); const men = s.armies.filter((a) => a.owner === p).reduce((n, a) => n + a.strength, 0), hit = grumDaily(s); expect(hit).toBeGreaterThan(3); g.rest = s.day + 60; const gold = k.treasury, loot = grumLoot(s);
  day(s, Math.ceil(100 / hit) + 3); expect(grumHere(s)).toBe(false); expect(k.treasury).toBeCloseTo(gold + loot); expect(s.armies.filter((a) => a.owner === p).reduce((n, a) => n + a.strength, 0)).toBeLessThan(men); expect(grumPal(s)).toBe(false);
});
it('Ohne Hilfe schläft er irgendwann von selbst wieder ein, auch auf einer Insel', () => {
  for (const tag of ['POL', 'IS1', 'NZ1', 'ISL', 'MHL']) { const { s, g } = start(tag); if (g.cell === undefined) continue; for (let i = 0; i < 140; i++) { day(s); refreshMods(s); expect(grumLand(s)).toBeLessThan(s.countries.length); } expect(grumHere(s)).toBe(false); expect(s.grum!.next).toBeGreaterThan(s.day); }
});
