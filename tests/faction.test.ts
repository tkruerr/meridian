// Kräfte im Land: Stimmung folgt der Politik, Forderungen halten, brechen, ablehnen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DEMANDS, FACTIONS, factionTarget, KEEP, loadGame, mods, saveGame, tick, type GameState } from '../src/sim';
import { DEMAND_FIRST, factionStep } from '../src/sim/faction';
import { ASK_GAPS } from '../src/sim/pace';
import { refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  factionStep(s);
  return { s, p };
}
const demand = (s: GameState, id: string) => { const d = DEMANDS.find((x) => x.id === id)!; s.factions!.demand = { f: d.f, id, goal: d.goal(s, s.player), until: s.day + 45 }; };

it('Politik verschiebt die Zielwerte gegeneinander', () => {
  const { s, p } = setup(), before = FACTIONS.map((f) => factionTarget(s, f).value);
  s.countries[p].tax = 1; s.countries[p].course = 'military';
  const now = FACTIONS.map((f) => factionTarget(s, f).value);
  expect(now[0]).toBeGreaterThan(before[0]);
  for (const k of [1, 2, 3]) expect(now[k]).toBeLessThan(before[k]);
});
it('Zufriedene Kräfte helfen, verärgerte schaden, auch nach dem Laden', () => {
  const { s, p } = setup();
  refreshMods(s);
  const base = mods(s, p).income;
  s.factions!.mood.trade = 80; refreshMods(s);
  expect(mods(s, p).income).toBeCloseTo(base + 0.05);
  const x = loadGame(saveGame(s)); refreshMods(x);
  expect(mods(x, p).income).toBeCloseTo(base + 0.05);
  s.factions!.mood.trade = 20; refreshMods(s);
  expect(mods(s, p).income).toBeCloseTo(base - 0.05);
});
it('Zusage halten bringt Stimmung und Gold, brechen kostet, ablehnen kostet wenig', () => {
  const { s, p } = setup();
  demand(s, 'budget');
  expect(applyCommand(s, p + 1, { t: 'demand', yes: true })).toBe(false);
  expect(applyCommand(s, p, { t: 'demand', yes: true })).toBe(true);
  expect(s.factions!.mood.army).toBeLessThan(50);
  s.countries[p].resBudget = 2;
  const gold = s.countries[p].treasury;
  factionStep(s);
  expect(s.factions!.demand).toBeDefined(); // zählt erst am Ende
  s.day = s.factions!.demand!.until; factionStep(s);
  expect(s.factions!.mood.science).toBeGreaterThanOrEqual(50 + KEEP);
  expect(s.countries[p].treasury).toBeGreaterThan(gold);
  demand(s, 'tech'); applyCommand(s, p, { t: 'demand', yes: true });
  s.day = s.factions!.demand!.until + 1;
  const m = s.factions!.mood.science;
  factionStep(s);
  expect(s.factions!.mood.science).toBeLessThan(m - 20);
  demand(s, 'pact'); applyCommand(s, p, { t: 'demand', yes: false });
  expect(s.factions!.demand).toBeUndefined();
});
it('Forderungen kommen von selbst, alle Texte vorhanden', () => {
  const { s } = setup();
  // Kurz vorher kann ein Staatschef einladen; dann wartet die Forderung den üblichen Abstand zwischen zwei Fragen ab
  for (let d = 0; d <= DEMAND_FIRST + ASK_GAPS[1] && !s.factions!.demand; d++) tick(s);
  expect(s.factions!.demand).toBeDefined();
  expect(Object.keys(enFront).sort()).toEqual(Object.keys(deFront).sort());
  for (const d of DEMANDS) expect(deFront).toHaveProperty('fd_' + d.id);
  const src = fs.readFileSync('src/sim/faction.ts', 'utf8');
  for (const m of src.matchAll(/add\('(\w+)'/g)) expect(deFront).toHaveProperty('fp_' + m[1]);
});
