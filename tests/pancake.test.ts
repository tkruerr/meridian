// Pfannkuchen-Frühstück: jeder Stapel in der geplanten Zahl Wendungen lösbar, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openPancake, PANCAKE_BEST, PANCAKE_DAYS, PANCAKE_FIRST, PANCAKE_MORE, PANCAKE_PLAN, PANCAKE_STAB, pancakeBest, pancakeDeal, pancakeDone, pancakeFlip, pancakeStep, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'pancake', at });
it('Der Wender dreht alles bis zum gewählten Pfannkuchen um', () => {
  expect(pancakeFlip([3, 1, 0, 2], 2)).toEqual([0, 1, 3, 2]); expect(pancakeDone([0, 1, 2])).toBe(true); expect(pancakeBest([0, 1, 2, 3])).toBe(0); expect(pancakeBest([3, 2, 1, 0])).toBe(1);
});
it('Jeder Stapel braucht genau die geplanten Wendungen', () => {
  expect(PANCAKE_PLAN.reduce((a, q) => a + q[1], 0)).toBe(PANCAKE_BEST); const all = new Set<string>();
  for (let seed = 0; seed < 200; seed++) PANCAKE_PLAN.forEach(([n, best], i) => { const l = pancakeDeal(seed, i); all.add(l.join('')); expect([...l].sort()).toEqual(Array.from({ length: n }, (_, q) => q)); expect(pancakeBest(l)).toBe(best); }); expect(all.size).toBeGreaterThan(100);
  [[2, 0, 3, 1], [3, 0, 2, 4, 1], [3, 5, 0, 2, 4, 1]].forEach((l, i) => expect(Math.abs(pancakeBest(l) - PANCAKE_PLAN[i][1])).toBeLessThan(2));
});
it('Wenige Wendungen bringen mehr, am Ende hilft der Koch', () => {
  const solve = () => { while (s.pancake) { const l = s.pancake.l, b = pancakeBest(l), at = l.findIndex((_, i) => i > 0 && pancakeBest(pancakeFlip(l, i)) < b); expect(go(at)).toBe(true); } };
  for (const [more, n] of [[0, 3], [4, 2], [10, 1]]) { k.stab = 50; openPancake(s, 11); expect(loadGame(saveGame(s)).pancake).toEqual(s.pancake); expect(go(0)).toBe(false); expect(go(4)).toBe(false); expect(go(1.5)).toBe(false); for (let i = 0; i < more; i++) go(1); solve(); expect(k.stab).toBe(50 + PANCAKE_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'pancake', how: 'done', n }); }
  k.stab = 50; openPancake(s, 11); for (let i = 0; i < PANCAKE_BEST + PANCAKE_MORE; i++) go(1); expect(s.pancake).toBeUndefined(); expect(k.stab).toBe(50 + PANCAKE_STAB[0]); openPancake(s, 4); go(-1); expect(s.pancake).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(PANCAKE_FIRST / 5) * 5 + 34, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.pancakeNext; }; s.wars.length = 0; s.day = day; clear(); pancakeStep(s); expect(s.pancake).toBeDefined(); s.day += PANCAKE_DAYS + 1; pancakeStep(s); expect(s.pancake).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); pancakeStep(s); expect(s.pancake).toBeUndefined();
});
