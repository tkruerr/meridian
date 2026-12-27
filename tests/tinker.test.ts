// Tüfteltisch: alle Rezepte erreichbar, Versuche kosten Ideen, Erfindungen bringen etwas
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, tinkerFx, tinkerHas, tinkerOpen, tinkerRiddles, tinkerStep, TNK_BASE, TNK_EVERY, TNK_FIRST, TNK_IDEAS, TNK_MAX, TNK_RECIPES, TNK_TIERS } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'PRT')); tick(s); s.day = 6; delete s.tinker; s.events = []; tinkerStep(s); s.day = TNK_FIRST; tinkerStep(s); s.events = []; return { s, p }; }
it('Jedes Paar gibt es nur einmal, und alles lässt sich aus den fünf Grunddingen bauen', () => {
  expect(new Set(TNK_RECIPES.map((r) => [r.a, r.b].sort().join())).size).toBe(TNK_RECIPES.length);
  const has = new Set<string>(TNK_BASE); for (let i = 0; i < 20; i++) for (const r of TNK_RECIPES) if (has.has(r.a) && has.has(r.b)) has.add(r.id);
  expect(has.size).toBe(TNK_BASE.length + TNK_RECIPES.length);
});
it('Ein Versuch kostet eine Idee, dasselbe Paar geht nicht zweimal, und ohne Idee geht nichts', () => {
  const { s, p } = start(); expect(tinkerOpen(s)).toBe(true); expect(s.tinker!.ideas).toBe(TNK_IDEAS);
  expect(applyCommand(s, p, { t: 'tinker', a: 'fire', b: 'fire' })).toBe(true); expect(s.tinker!.got).toEqual([]);
  expect(applyCommand(s, p, { t: 'tinker', a: 'fire', b: 'fire' })).toBe(false); expect(applyCommand(s, p, { t: 'tinker', a: 'steam', b: 'gear' })).toBe(false);
  expect(applyCommand(s, p, { t: 'tinker', a: 'water', b: 'fire' })).toBe(true); expect(tinkerHas(s)).toContain('steam');
  expect(applyCommand(s, p, { t: 'tinker', a: 'gear', b: 'gear' })).toBe(false);
  s.day += TNK_EVERY; tinkerStep(s); expect(s.tinker!.ideas).toBe(1); s.events = [{ type: 'tech', country: p, tech: 'x' }]; tinkerStep(s); expect(s.tinker!.ideas).toBe(2);
  for (let i = 0; i < 9; i++) { s.day += TNK_EVERY; tinkerStep(s); } expect(s.tinker!.ideas).toBe(TNK_MAX);
  expect(loadGame(saveGame(s)).tinker).toEqual(s.tinker);
});
it('Wer den Rätseln folgt, erfindet alles, und unterwegs kommen Vorteile für immer dazu', () => {
  const { s, p } = start(); let n = 0;
  while (tinkerRiddles(s).length) { const r = TNK_RECIPES.find((x) => x.id === tinkerRiddles(s)[0])!; s.tinker!.ideas = 1; expect(applyCommand(s, p, { t: 'tinker', a: r.a, b: r.b })).toBe(true); n++; expect(tinkerFx(s)).toHaveLength(TNK_TIERS.filter((t) => t.from <= n).length); }
  expect(n).toBe(TNK_RECIPES.length); expect(s.events.some((e) => e.type === 'tinker' && e.how === 'all')).toBe(true);
});
it('Jede Belohnung hilft: Bauen wird billiger, nicht teurer', () => {
  for (const t of TNK_TIERS) for (const [k, v] of Object.entries(t.fx)) expect(k === 'build' ? -v! : v!, k).toBeGreaterThan(0);
});
