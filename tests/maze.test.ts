// Heckenlabyrinth: Jeder Garten hängt zusammen und ist mit etwas Luft zu schaffen, blind loslaufen reicht nicht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, MAZE_DAYS, MAZE_FIRST, MAZE_GUESTS, MAZE_H, MAZE_STAB, MAZE_W, mazeFar, mazeField, mazeRun, mazeScore, mazeStep, mazeTo, mazeWays, openMaze, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (home: number | null) => applyCommand(s, p, { t: 'maze', home });
/** Läuft wie im Film; pick wählt an jeder Kreuzung. Liefert die Gäste am Tisch und die Zahl der Entscheidungen. */
function walk(seed: number, pick: (at: number, stops: number[], got: number, step: number) => number): [number, number] {
  const f = mazeField(seed); let at = f.home, left = f.time, stops = [...f.guests], got = 0, home = 0, turns = 0;
  while (left > 0 && home < MAZE_GUESTS && turns < 200) { const path = mazeRun(f, at, pick(at, stops, got, turns++), stops).slice(0, left); if (!path.length) continue; left -= path.length; at = path[path.length - 1]; if (stops.includes(at)) { stops = stops.filter((g) => g !== at); got++; } if (at === f.home) { home += got; got = 0; } }
  return [home, turns];
}
it('Jeder Garten ist zu schaffen, blind loslaufen reicht nicht', () => {
  let full = 0, lazy = 0, turns = 0, time = 0; for (let seed = 0; seed < 200; seed++) {
    const f = mazeField(seed); time += f.time; expect(mazeFar(f.open, f.home).every((d) => d >= 0)).toBe(true); expect(new Set([f.home, ...f.guests]).size).toBe(MAZE_GUESTS + 1); expect(f.open).toHaveLength(MAZE_W * MAZE_H);
    f.open.forEach((_, at) => { for (const w of mazeWays(f, at)) expect(f.open[mazeTo(at, w)] & (1 << ((w + 2) % 4))).toBeTruthy(); });
    const near = walk(seed, (at, stops) => { const far = mazeFar(f.open, at), to = stops.length ? [...stops].sort((a, b) => far[a] - far[b])[0] : f.home, back = mazeFar(f.open, to); return mazeWays(f, at).sort((a, b) => back[mazeTo(at, a)] - back[mazeTo(at, b)])[0]; });
    full += near[0] === MAZE_GUESTS ? 1 : 0; turns += near[1]; let last = -1; lazy += walk(seed, (at, _s, _g, n) => { const w = mazeWays(f, at).filter((q) => q !== (last + 2) % 4), v = w.length ? w[(seed * 7 + n * 13) % w.length] : mazeWays(f, at)[0]; last = v; return v; })[0];
  }
  if (process.env.SHOW) console.log(full / 200, lazy / 200, turns / 200, time / 200); expect(full / 200).toBeGreaterThan(0.9); expect(lazy / 200).toBeLessThan(1.2);
});
it('Belohnung nach den Gästen am Tisch', () => {
  expect([0, 1, 2, 3].map(mazeScore)).toEqual([1, 1, 2, 3]); k.stab = 50; openMaze(s, 7); expect(loadGame(saveGame(s)).maze).toEqual(s.maze); expect(go(4)).toBe(false); expect(go(-1)).toBe(false);
  expect(go(3)).toBe(true); expect(s.maze).toBeUndefined(); expect(k.stab).toBe(50 + MAZE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'maze', how: 'done', n: 3 }); openMaze(s, 4); expect(go(null)).toBe(true); expect(s.maze).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.mazeNext; }, wait = () => { for (let i = 0; i < 40 && !s.maze; i++) { s.day += 5; s.events.length = 0; mazeStep(s); } };
  s.wars.length = 0; s.day = MAZE_FIRST; clear(); wait(); expect(s.maze).toBeDefined(); s.day += MAZE_DAYS + 1; mazeStep(s); expect(s.maze).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.maze).toBeUndefined();
});
