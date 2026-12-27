// Berater geben in Knobelspielen einen Rat, wenn man länger braucht als nötig. Wer jedem Rat folgt, kommt auf dem kürzesten Weg ans Ziel.
import { expect, it } from 'vitest';
import { floeMap, floePath, floeTake, floeTip } from '../src/sim/floe';
import { pancakeBest, pancakeDeal, pancakeDone, pancakeFlip, pancakePar, pancakeTip } from '../src/sim/pancake';
import { RAFT_BEST, RAFT_START, raftEat, raftHome, raftMove, raftTip } from '../src/sim/raft';
import { yardDone, yardMix, yardMove, yardPar, yardTip } from '../src/sim/train';

const SEEDS = [1, 42, 977, 5512];
it('Eisbrecher', () => {
  for (const seed of SEEDS) { const m = floeMap(seed); let at = m.start, got = 0, n = 0; while (got !== 7 && n < 30) { const p = floePath(m.ice, at, floeTip(m, at, got)); at = p[p.length - 1]; got = floeTake(m.tents, got, p); n++; } expect(n).toBe(m.best); expect(floeTip(m, at, 7)).toBe(-1); }
});
it('Fähre: niemand wird angeknabbert', () => {
  let x: readonly number[] = RAFT_START, n = 0; while (!raftHome(x) && n < 30) { x = raftMove(x, raftTip(x)); expect(raftEat(x)).toBe(-1); n++; }
  expect(n).toBe(RAFT_BEST); expect(raftTip(x)).toBe(-1);
});
it('Pfannkuchen', () => {
  expect(pancakePar(2)).toBe(12);
  for (const seed of SEEDS) for (const r of [0, 1, 2]) { let l = pancakeDeal(seed, r), n = 0; const best = pancakeBest(l); while (!pancakeDone(l) && n < 30) { l = pancakeFlip(l, pancakeTip(l)); n++; } expect(n).toBe(best); expect(pancakeTip(l)).toBe(-1); }
});
it('Rangierbahnhof', () => {
  for (const seed of SEEDS) { let y = yardMix(seed), n = 0; const par = yardPar(y); while (!yardDone(y) && n < 30) { y = yardMove(y, ...yardTip(y)!)!; n++; } expect(n).toBe(par); expect(yardTip(y)).toBeNull(); }
});
