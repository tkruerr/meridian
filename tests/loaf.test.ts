// Brot für alle: jede Route geht auf, Fahren und Umkehren, Wertung, nur im Krieg, endet immer, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, LOAF_BACKS, LOAF_DAYS, LOAF_ROUNDS, LOAF_STAB, LOAF_TOWNS, LOAF_WAR, loadGame, loafAll, loafDrive, loafNext, loafScore, loafStep, loafStuck, loafTown, openLoaf, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { WAR_TALES } from '../src/sim/pace';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (cell: number) => applyCommand(s, p, { t: 'loaf', cell });
it('Der Wagen fährt geradeaus bis zum Schutt, nie zweimal am selben Haus vorbei, und kann umkehren', () => {
  const g = { w: 4, h: 2, start: 0, homes: [1, 2, 5, 6, 7], way: [0, 1, 5, 6, 7] };
  expect(loafNext(g, [0])).toEqual([1, 2]); expect(loafDrive(g, [0], 2)).toEqual([0, 1, 2]); expect(loafDrive(g, [0, 1, 2], 6)).toEqual([0, 1, 2, 6]); expect(loafNext(g, [0, 1, 2, 6])).toEqual([5, 7]);
  expect(loafDrive(g, [0, 1, 2, 6], 1)).toEqual([0, 1]); expect(loafDrive(g, [0, 1], 1)).toBeNull(); expect(loafDrive(g, [0], 3)).toBeNull(); expect(loafDrive(g, [0], 5)).toBeNull(); expect(loafStuck(g, [0, 1, 2, 6, 7], LOAF_BACKS)).toBe(true); expect(loafStuck(g, [0, 1, 2, 6, 7], 0)).toBe(false);
});
it('Jede Route geht auf, einfach drauflos reicht selten', () => {
  const seen = new Set<string>(); let luck = 0;
  for (let seed = 0; seed < 150; seed++) for (let r = 0; r < LOAF_ROUNDS; r++) {
    const g = loafTown(seed, r), [w, h, n] = LOAF_TOWNS[r]; seen.add(`${g.start}|${g.homes}`); expect(g.homes).toHaveLength(n - 1); expect(g.homes.every((c) => c >= 0 && c < w * h && c !== g.start)).toBe(true);
    let q: number[] | null = [g.start]; for (const c of g.way.slice(1)) q = q && loafDrive(g, q, c); expect(q && loafAll(g, q)).toBe(true);
    if (r) { let a = [g.start]; for (let i = 0; ; i++) { const l = loafNext(g, a); if (!l.length) break; a = loafDrive(g, a, l[(Math.imul(seed * 9 + i, 0x9e3779b1) >>> 20) % l.length])!; } if (loafAll(g, a)) luck++; }
  }
  expect(seen.size).toBeGreaterThan(200); expect(luck).toBeLessThan(40);
});
it('Beide Dörfer, mit Umkehren und festgefahren', () => {
  expect([[2, 0], [2, 1], [2, 2], [1, 0], [0, 6]].map(([a, b]) => loafScore(a, b))).toEqual([3, 3, 2, 1, 1]);
  const play = (backs: number): void => { while (s.loaf) { const x = s.loaf, g = loafTown(x.seed, x.round); expect(loadGame(saveGame(s)).loaf).toEqual(x); if (x.backs < backs && x.path.length > 1) expect(go(g.start)).toBe(true); else expect(go(g.way[x.path.length])).toBe(true); } };
  for (const [b, n] of [[0, 3], [3, 2]]) { k.stab = 50; openLoaf(s, 7); expect(go(0.5)).toBe(false); expect(go(99)).toBe(false); play(b); expect(k.stab).toBe(50 + LOAF_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'loaf', how: 'done', n }); }
  openLoaf(s, 7); for (let i = 0; s.loaf; i++) { expect(i).toBeLessThan(200); const x = s.loaf, g = loafTown(x.seed, x.round), l = loafNext(g, x.path); expect(go(x.path.length > 1 && x.backs < LOAF_BACKS ? x.path[0] : l[l.length - 1])).toBe(true); }
  expect(s.events.at(-1)).toMatchObject({ type: 'loaf', how: 'done' }); openLoaf(s, 4); go(-1); expect(s.loaf).toBeUndefined();
});
it('Kommt nur im Krieg, zählt zu den Kriegsabenteuern und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.loafNext; }; s.wars.length = 0; s.day = 135; clear(); loafStep(s); expect(s.loaf).toBeUndefined(); expect(WAR_TALES).toContain('loaf');
  declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); loafStep(s); expect(s.loaf).toBeUndefined(); s.day += Math.ceil(LOAF_WAR / 5) * 5 + 30; clear(); loafStep(s); expect(s.loaf).toBeDefined(); s.day += LOAF_DAYS + 1; loafStep(s); expect(s.loaf).toBeUndefined();
});
