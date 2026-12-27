// Minigolf: Jede Bahn geht mit einem Schlag, eine geübte Hand braucht wenige, eine blinde viele, und der Ball bleibt immer auf der Bahn.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GOLF_BOX, GOLF_DAYS, GOLF_FIRST, GOLF_HOLES, GOLF_MAX, GOLF_STAB, golfAim, golfForce, golfGreens, golfMid, golfRoll, golfScore, golfStep, type Green, loadGame, openGolf, saveGame, type Spot } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (hits: number | null) => applyCommand(s, p, { t: 'golf', hits });
/** Eine Hand sucht den besten Schlag, trifft den Zeitpunkt aber nur auf late Sekunden genau */
const play = (g: Green, late: number, rnd: () => number): number => {
  let at: Spot = g.tee; for (let hit = 1; hit <= GOLF_MAX; hit++) {
    const mid = golfMid(g, at), D = 0.08, grid: number[][] = []; for (let a = 0; a < 5.2; a += D) { const row: number[] = []; for (let f = 0; f < 2.6; f += D) { const r = golfRoll(g, at, golfAim(mid, a), golfForce(f)), e = r.pts.at(-1)!; row.push(r.how === 'in' ? 0 : r.how === 'wet' ? 900 : 60 + Math.hypot(e[0] - g.cup[0], e[1] - g.cup[1])); } grid.push(row); }
    let best = 1e9, ba = 0, bf = 0; grid.forEach((row, i) => row.forEach((v, j) => { let sum = 3 * v; for (const [y, x] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [0, -2]]) sum += grid[i + y]?.[j + x] ?? 300; if (sum < best) { best = sum; ba = i * D; bf = j * D; } }));
    const r = golfRoll(g, at, golfAim(mid, ba + (rnd() - 0.5) * 2 * late), golfForce(bf + (rnd() - 0.5) * 2 * late)); if (r.how === 'in') return hit; if (r.how === 'rest') at = r.pts.at(-1)!;
  } return GOLF_MAX + 1;
};
const dice = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
it('Alle Bahnen sind mit einem Schlag zu schaffen, und Übung lohnt sich', () => {
  const seen = new Map<string, Green>(); for (let q = 0; q < 60; q++) { const l = golfGreens(q); expect(new Set(l.map((g) => g.id)).size).toBe(GOLF_HOLES); for (const g of l) seen.set(`${g.id}${g.tee[1] > 224}`, g); } expect(seen.size).toBeGreaterThanOrEqual(9);
  const r = dice(77); let good = 0, n = 0; const by: Record<string, number> = {}; for (const [key, g] of seen) { expect(play(g, 0, r), g.id).toBe(1); for (let i = 0; i < 3; i++) { const h = play(g, 0.09, r); good += h; n++; by[key] = (by[key] ?? 0) + h / 3; } } if (process.env.SHOW) console.log(by, good / n); expect((good / n) * GOLF_HOLES).toBeLessThan(6.5);
}, 60000);
it('Der Ball bleibt auf der Bahn, der Teich verschluckt ihn', () => {
  let wet = 0; for (let q = 0; q < 8; q++) for (const g of golfGreens(q)) for (let a = 0; a < 6.2; a += 0.21) { const r = golfRoll(g, g.tee, a, 1); if (r.how === 'wet') { wet++; expect(g.id).toBe('pond'); } for (const [x, y] of r.pts) { expect(x >= GOLF_BOX[0] && x <= GOLF_BOX[2] && y >= GOLF_BOX[1] && y <= GOLF_BOX[3]).toBe(true); expect(g.walls.some(([wx, wy, w, h]) => x > wx + 1 && x < wx + w - 1 && y > wy + 1 && y < wy + h - 1)).toBe(false); } } expect(wet).toBeGreaterThan(0);
});
it('Belohnung nach Schlägen', () => {
  expect([3, 5, 6, 8, 9, 15].map(golfScore)).toEqual([3, 3, 2, 2, 1, 1]); k.stab = 50; openGolf(s, 7); expect(loadGame(saveGame(s)).golf).toEqual(s.golf); expect(go(2)).toBe(false); expect(go(16)).toBe(false);
  expect(go(4)).toBe(true); expect(s.golf).toBeUndefined(); expect(k.stab).toBe(50 + GOLF_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'golf', how: 'done', n: 3 }); openGolf(s, 4); expect(go(null)).toBe(true); expect(s.golf).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.golfNext; }, wait = () => { for (let i = 0; i < 40 && !s.golf; i++) { s.day += 5; s.events.length = 0; golfStep(s); } };
  s.wars.length = 0; s.day = GOLF_FIRST; clear(); wait(); expect(s.golf).toBeDefined(); s.day += GOLF_DAYS + 1; golfStep(s); expect(s.golf).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.golf).toBeUndefined();
});
