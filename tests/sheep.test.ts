// Schafe auf der Landebahn: Laufen und Anhalten, jede Wiese ist lösbar, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSheep, saveGame, SHEEP_DAYS, SHEEP_FIELDS, SHEEP_FIRST, SHEEP_ROUNDS, SHEEP_SPARE, SHEEP_STAB, sheepAt, sheepField, sheepIn, sheepLeft, sheepRun, sheepScore, sheepSolve, sheepStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (dir: number) => applyCommand(s, p, { t: 'sheep', dir });
it('Schafe laufen bis zum Hindernis, halten hintereinander an und verschwinden im Anhänger', () => {
  const f = { rocks: [4], gate: 12 };
  expect(sheepRun(f, [0, 1], 1)).toEqual([2, 3]); expect(sheepRun(f, [2, 1], 0)).toEqual([1, 0]); expect(sheepRun(f, [0, 1], 3)).toEqual([-1, 19]); expect(sheepRun(f, [-1, 17], 0)).toEqual([-1, -1]);
  expect(sheepRun({ rocks: [], gate: 14 }, [17], 0)).toEqual([-1]);
});
it('Jede Wiese ist lösbar, planloses Bellen reicht selten', () => {
  let luck = 0; const seen = new Set<string>();
  for (let seed = 0; seed < 150; seed++) for (let r = 0; r < SHEEP_ROUNDS; r++) {
    const f = sheepField(seed, r), way = sheepSolve(f, f.sheep)!, [n, rocks, lo, hi] = SHEEP_FIELDS[r]; seen.add(JSON.stringify(f)); expect(way).toHaveLength(f.par); expect(f.par).toBeGreaterThanOrEqual(lo); expect(f.par).toBeLessThanOrEqual(hi); expect(sheepIn(sheepAt(f, way))).toBe(true); expect(f.sheep).toHaveLength(n); expect(new Set([...f.sheep, ...f.rocks, f.gate]).size).toBe(n + rocks + 1);
    let at = f.sheep; for (let i = 0; i < f.par + SHEEP_SPARE; i++) at = sheepRun(f, at, (Math.imul(seed * 7 + i * 13 + r, 0x9e3779b1) >>> 29) % 4); if (sheepIn(at)) luck++;
  }
  expect(seen.size).toBe(300); expect(luck).toBeLessThan(130);
});
it('Beide Wiesen ohne Umweg, mit Umweg und gar nicht', () => {
  expect([[2, 0], [2, 2], [2, 3], [1, 0], [0, 0]].map(([h, e]) => sheepScore(h, e))).toEqual([3, 3, 2, 1, 1]);
  const play = (): void => { while (s.sheep) { const x = s.sheep, f = sheepField(x.seed, x.round); expect(loadGame(saveGame(s)).sheep).toEqual(x); expect(go(sheepSolve(f, sheepAt(f, x.barks))![0])).toBe(true); } };
  k.stab = 50; openSheep(s, 7); expect(go(4)).toBe(false); expect(go(0.5)).toBe(false); play(); expect(k.stab).toBe(50 + SHEEP_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'sheep', how: 'done', n: 3 });
  openSheep(s, 7); let n = 0; while (s.sheep) { const x = s.sheep, f = sheepField(x.seed, x.round), at = sheepAt(f, x.barks); const d = [0, 1, 2, 3].find((v) => { const q = sheepRun(f, at, v); return !sheepIn(q) && q.join() !== at.join(); }) ?? [0, 1, 2, 3].find((v) => sheepRun(f, at, v).join() !== at.join())!; expect(sheepLeft(f, x.barks)).toBeGreaterThan(0); expect(go(d)).toBe(true); expect(++n).toBeLessThan(30); }
  expect(s.events.at(-1)).toMatchObject({ type: 'sheep', how: 'done' }); openSheep(s, 4); go(-1); expect(s.sheep).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(SHEEP_FIRST / 5) * 5 + 55, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.sheepNext; }; s.wars.length = 0; s.day = day; clear(); sheepStep(s); expect(s.sheep).toBeDefined(); s.day += SHEEP_DAYS + 1; sheepStep(s); expect(s.sheep).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); sheepStep(s); expect(s.sheep).toBeUndefined();
});
