// Die Obstwand: Gruppen verschwinden, der Rest rutscht nach, und wer aufpasst, räumt fast alles ab.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FRUIT_ALL, FRUIT_DAYS, FRUIT_FIRST, FRUIT_STAB, FRUIT_W, fruitGroup, fruitLeft, fruitMoves, fruitScore, fruitStart, fruitTake, fruitTip, loadGame, openOrchard, orchardStep, saveGame, type FruitWall } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (left: number | null) => applyCommand(s, p, { t: 'orchard', left });
function play(seed: number, wise: boolean): number {
  let r = seed * 77 + 5, w: FruitWall = fruitStart(seed); const rnd = (m: number): number => { r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff; return (r >> 8) % m; };
  for (let l = fruitMoves(w); l.length; l = fruitMoves(w)) { const at = wise ? fruitTip(w) : l[rnd(l.length)], n = fruitGroup(w, at).length, was = fruitLeft(w); expect(n).toBeGreaterThan(1); w = fruitTake(w, at); expect(fruitLeft(w)).toBe(was - n); }
  return fruitLeft(w);
}
it('Nach jedem Zug liegt alles unten, und links bleibt keine Lücke', () => {
  let w: FruitWall = fruitStart(12); expect(new Set(w.map((f) => f!.id)).size).toBe(FRUIT_ALL); expect(fruitTake([{ id: 0, kind: 0 }, { id: 1, kind: 1 }, ...Array(FRUIT_ALL - 2).fill(null)], 0).filter(Boolean)).toHaveLength(2);
  for (let l = fruitMoves(w); l.length; l = fruitMoves(w)) { w = fruitTake(w, l[0]); for (let i = 0; i < FRUIT_ALL; i++) if (w[i]) { if (i >= FRUIT_W) expect(w[i - FRUIT_W]).toBeTruthy(); else if (i) expect(w[i - 1]).toBeTruthy(); } }
});
it('Mit Verstand bleibt weniger übrig als mit wahllosem Tippen', () => {
  const best = (wise: boolean) => Array.from({ length: 150 }, (_, i) => fruitScore(play(i, wise))).filter((n) => n === 3).length; const a = best(true), b = best(false); expect(a).toBeGreaterThan(35); expect(b).toBeLessThan(a * 0.65);
});
it('Belohnung nach dem Rest', () => {
  expect([0, 3, 4, 8, 9, 40].map(fruitScore)).toEqual([3, 3, 2, 2, 1, 1]); k.stab = 50; openOrchard(s, 7); expect(loadGame(saveGame(s)).orchard).toEqual(s.orchard); expect(go(-1)).toBe(false); expect(go(41)).toBe(false);
  expect(go(2)).toBe(true); expect(s.orchard).toBeUndefined(); expect(k.stab).toBe(50 + FRUIT_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'orchard', how: 'done', n: 3 }); openOrchard(s, 4); expect(go(null)).toBe(true); expect(s.orchard).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.orchardNext; }, wait = () => { for (let i = 0; i < 40 && !s.orchard; i++) { s.day += 5; s.events.length = 0; orchardStep(s); } };
  s.wars.length = 0; s.day = FRUIT_FIRST; clear(); wait(); expect(s.orchard).toBeDefined(); s.day += FRUIT_DAYS + 1; orchardStep(s); expect(s.orchard).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.orchard).toBeUndefined();
});
