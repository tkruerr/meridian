// Stadtplanung: Wertung gegen den besten Plan, von vorn, Lohn, bleibt gespeichert, Beginn mit der Gründung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FOUND_DAYS, foundCity, foundSites, loadGame, openTown, saveGame, TOWN_DAYS, TOWN_GROW, TOWN_PARTS, TOWN_POND, TOWN_STAB, townBest, townLeft, townPond, townQueue, townScore, townStars, townStep } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'CAN')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'town', at });
/** Bester Plan zu einem Teichfeld durch Ausprobieren */
function ideal(pond: number): number[] { const c = Array<number>(9).fill(-1); c[pond] = TOWN_POND; const left: number[] = [...TOWN_PARTS]; const go = (i: number): boolean => { if (i === 9) return townScore(c) === townBest(pond); if (i === pond) return go(i + 1); for (const v of new Set(left)) { left.splice(left.indexOf(v), 1); c[i] = v; if (go(i + 1)) return true; left.push(v); c[i] = -1; } return false; }; expect(go(0)).toBe(true); return c; }
const build = (plan: number[]) => { const x = s.town!; while (s.town) { const v = townLeft(x)[0]; expect(go(plan.findIndex((q, i) => q === v && x.cells[i] === -1))).toBe(true); } };
it('Jede Reihenfolge enthält alle Bauten, der Teich liegt überall einmal', () => {
  expect(new Set(Array.from({ length: 200 }, (_, i) => townPond(i))).size).toBe(9); for (let i = 0; i < 50; i++) expect([...townQueue(i)].sort()).toEqual([...TOWN_PARTS]);
  for (let i = 0; i < 9; i++) { expect(townBest(i)).toBeGreaterThanOrEqual(6); expect(townStars(ideal(i))).toBe(3); }
});
it('Mit der Gründung kommt der Plan, ein guter lässt die Stadt schneller wachsen', () => {
  k.treasury = 1e6; k.stab = 50; s.events.length = 0; expect(foundCity(s, foundSites(s)[0].kind)).toBe(true); const i = s.cities!.length - 1, c = s.cities![i];
  expect(s.town?.city).toBe(i); expect(s.events.map((e) => e.type)).toEqual(['found', 'town']); expect(loadGame(saveGame(s)).town).toEqual(s.town); expect(go(townPond(s.town!.seed))).toBe(false); expect(go(9)).toBe(false); expect(go(1.5)).toBe(false);
  const free = s.town!.cells.indexOf(-1); go(free); expect(go(free)).toBe(false); go(-2); expect(s.town!.cells.filter((v) => v === -1)).toHaveLength(8);
  const plan = ideal(townPond(s.town!.seed)); build(plan); expect(c.plan).toEqual(plan); expect(c.grow).toBe(TOWN_GROW[3]); expect(k.stab).toBe(50 + TOWN_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'town', how: 'done', n: 3 }); expect(loadGame(saveGame(s)).cities![i].plan).toEqual(plan);
  expect(TOWN_GROW[3] + TOWN_DAYS + 30).toBeLessThan(FOUND_DAYS[0]); // sonst würde eine Wachstumsstufe übersprungen
  openTown(s, i); go(-1); expect(s.town).toBeUndefined(); openTown(s, i); s.day += TOWN_DAYS + 1; townStep(s); expect(s.town).toBeUndefined();
});
