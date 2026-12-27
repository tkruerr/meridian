// Schatztauchen: je Stufe ein Fund, Luft für den Rückweg, Überladen kostet Funde, weder raffen noch umkehren gewinnt immer, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DIVE_AIR, DIVE_DAYS, DIVE_DEEP, DIVE_FINDS, DIVE_FIRST, DIVE_STAB, diveAir, diveBest, diveGoal, diveHome, diveKeep, diveMap, divePts, diveScore, diveStep, loadGame, openDive, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'dive', pick });
it('Jede Karte hat sechs Funde, tiefer liegt Wertvolleres, stures Spielen reicht nicht', () => {
  const maps = new Set<string>(); let grab = 0, deep = 0; const N = 200;
  for (let seed = 0; seed < N; seed++) {
    const m = diveMap(seed), goal = diveGoal(seed); maps.add(m.join()); expect(new Set(m).size).toBe(DIVE_DEEP); expect(m.map((i) => DIVE_FINDS[i].tier)).toEqual([0, 0, 1, 1, 2, 2]);
    // Alles einpacken, bis die Luft knapp wird, und dann hinauf
    let d = 1; while (d < DIVE_DEEP && diveHome(d + 1, m.slice(0, d + 1)) <= diveAir(d + 1)) d++; if (divePts(m.slice(0, d)) >= goal) grab++;
    if (divePts(diveKeep(DIVE_DEEP, m)) >= goal) deep++;
  }
  expect(maps.size).toBeGreaterThan(100); expect(grab / N).toBeLessThan(0.2); expect(deep / N).toBeLessThan(0.35);
});
it('Luft und Netz', () => {
  expect(diveHome(3, [0, 3])).toBe(7); expect(diveAir(4)).toBe(DIVE_AIR - 4); expect(diveKeep(6, [0, 3, 8, 9])).toEqual([0, 3, 9]); expect(diveKeep(2, [0, 3])).toEqual([0, 3]); expect([diveScore(20, 20), diveScore(12, 20), diveScore(11, 20)]).toEqual([3, 2, 1]);
});
it('Bester Tauchgang bringt drei Sterne', () => {
  const seed = 5, m = diveMap(seed); let plan: number[] = [], to = 1; for (let d = 1; d <= DIVE_DEEP; d++) for (let q = 0; q < 1 << d; q++) { const bag = m.slice(0, d).filter((_, i) => q & (1 << i)); if (diveHome(d, bag) <= diveAir(d) && divePts(bag) === diveBest(seed)) { plan = bag; to = d; } }
  k.stab = 50; openDive(s, seed); expect(go(0)).toBe(false); expect(go(2)).toBe(false);
  for (let d = 1; d <= to; d++) { expect(go(1)).toBe(true); expect(loadGame(saveGame(s)).dive).toEqual(s.dive); expect(go(plan.includes(m[d - 1]) ? 1 : 0)).toBe(true); }
  expect(go(-1)).toBe(false); expect(go(0)).toBe(true); expect(s.dive).toBeUndefined(); expect(k.stab).toBe(50 + DIVE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'dive', how: 'done', n: 3 });
  openDive(s, 4); const x = s.dive!; for (let i = 0; i < DIVE_DEEP * 2; i++) expect(go(1)).toBe(true); expect(go(1)).toBe(false); expect(go(0)).toBe(true); expect(x.lost!.length).toBeGreaterThan(0);
  openDive(s, 4); expect(go(-1)).toBe(true); expect(s.dive).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(DIVE_FIRST / 5) * 5 + 61, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.diveNext; }; s.wars.length = 0; s.day = day; clear(); diveStep(s); expect(s.dive).toBeDefined(); s.day += DIVE_DAYS + 1; diveStep(s); expect(s.dive).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); diveStep(s); expect(s.dive).toBeUndefined();
});
