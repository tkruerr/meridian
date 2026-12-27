// Berater geben in Knobelspielen einen Rat, wenn man länger braucht als nötig. Wer jedem Rat folgt, kommt auf dem kürzesten Weg ans Ziel.
import { expect, it } from 'vitest';
import { FLEE_W, fleeCell, fleeLevel, fleeSeen, fleeTo, fleeWay } from '../src/sim/flee';
import { floeMap, floePath, floeTake, floeTip } from '../src/sim/floe';
import { loafAll, loafDrive, loafTip, loafTown, loafUndo } from '../src/sim/loaf';
import { pancakeBest, pancakeDeal, pancakeDone, pancakeFlip, pancakePar, pancakeTip } from '../src/sim/pancake';
import { RAFT_BEST, RAFT_START, raftEat, raftHome, raftMove, raftTip } from '../src/sim/raft';
import { SHRED_N, shredMix, shredPar } from '../src/sim/shred';
import { suitcaseFits, suitcaseSet, suitcaseTip } from '../src/sim/suitcase';
import { lampFix, lampRay, lampSea, lampTurn } from '../src/sim/lamp';
import { atlasDone, atlasMap, atlasStart, atlasTip } from '../src/sim/atlas';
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
it('Reißwolf: den ersten falschen Streifen an seinen Platz tauschen reicht immer', () => {
  for (const seed of SEEDS) { const l = shredMix(seed), par = shredPar(l); let n = 0; for (let i = l.findIndex((v, k) => v !== k); i >= 0 && n < SHRED_N; i = l.findIndex((v, k) => v !== k)) { const j = l.indexOf(i); [l[i], l[j]] = [l[j], l[i]]; n++; } expect(n).toBe(par); }
});
it('Flucht: Schritt für Schritt neu gefragt, kommt man ungesehen ans Ziel', () => {
  for (const seed of SEEDS) for (const stage of [0, 1]) { const l = fleeLevel(seed, stage), goal = fleeCell(FLEE_W - 1, l.goal); let at = fleeCell(0, l.start), n = 0; while (at !== goal && n < 30) { at = fleeTo(at, fleeWay(l, at, n)[0]); n++; expect(fleeSeen(l, at, n)).toBe(false); } expect(n).toBe(l.best); }
});
it('Brot für alle: der Rat führt an jedem Haus vorbei, und aus der Sackgasse heraus', () => {
  for (const seed of SEEDS) for (const r of [0, 1]) {
    const g = loafTown(seed, r); let p = [g.start]; while (!loafAll(g, p)) { const c = loafTip(g, p); expect(c).toBeGreaterThanOrEqual(0); p = loafDrive(g, p, c)!; }
    expect(loafUndo(g, p.slice(0, -1))).toBe(0);
    let q = [g.start]; for (;;) { const c = g.homes.find((h) => !q.includes(h) && loafDrive(g, q, h)?.length === q.length + 1); if (c === undefined) break; q = [...q, c]; }
    if (!loafAll(g, q)) { const n = loafUndo(g, q); expect(n).toBeGreaterThan(0); expect(loafTip(g, q.slice(0, q.length - n))).toBeGreaterThanOrEqual(0); }
  }
});
it('Koffer: der Rat räumt erst auf und packt dann alles ein', () => {
  for (const seed of SEEDS) for (const r of [0, 1]) {
    const m = suitcaseSet(seed, r), spots = m.home.map(() => -1); for (let i = 0; i < 2; i++) { const at = Array.from({ length: m.w * m.h }, (_, k) => k).reverse().find((k) => suitcaseFits(m, spots, i, k)); if (at !== undefined) spots[i] = at; }
    let n = 0; while (spots.includes(-1) && n < 30) { const held = spots.indexOf(-1), tip = suitcaseTip(m, spots, held)!; if ('put' in tip) { expect(suitcaseFits(m, spots, held, tip.put)).toBe(true); spots[held] = tip.put; } else spots[spots.indexOf(tip.out)] = -1; n++; }
    expect(spots).not.toContain(-1);
  }
});
it('Leuchtturm', () => {
  for (const seed of SEEDS) for (const r of [0, 1, 2]) { const x = lampSea(seed, r); let sea = [...x.sea], n = 0; while (!lampRay({ sea, row: x.row }).hit && n < 9) { sea = lampTurn(sea, [lampFix({ sea, row: x.row })![0]]); n++; } expect(n).toBe(x.best); }
});
it('Landkarte: der Rat bringt auch eine verpatzte Karte ans Ziel', () => {
  for (const seed of SEEDS) for (const r of [0, 1]) {
    const m = atlasMap(seed, r), ink = atlasStart(m).map((v, i) => v || (i % 2 ? 1 + (i % 3) : 0)); let n = 0;
    while (!atlasDone(m, ink) && n < 30) { const tip = atlasTip(m, ink)!; expect(m.given).not.toContain(tip.land); ink[tip.land] = tip.ink; n++; }
    expect(n).toBeLessThanOrEqual(m.n); expect(atlasTip(m, m.sol)).toBeNull();
  }
});
