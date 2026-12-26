// Licht aus!: Nachbarn schalten mit, jedes Dorf geht auf, Lösung ist die kürzeste, Wertung, nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DARK_DAYS, DARK_FAILS, DARK_ROUNDS, DARK_STAB, DARK_TOWNS, DARK_WAR, darkDone, darkLeft, darkLit, darkNear, darkScore, darkStep, darkTown, loadGame, openDark, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (house: number) => applyCommand(s, p, { t: 'dark', house });
it('Ein Klopfer schaltet das Haus und seine direkten Nachbarn', () => {
  const g = { w: 3, h: 3, lit: Array<boolean>(9).fill(false) }; expect(darkNear(g, 4).sort()).toEqual([1, 3, 4, 5, 7]); expect(darkNear(g, 0).sort()).toEqual([0, 1, 3]); expect(darkNear(g, 5).sort()).toEqual([2, 4, 5, 8]);
  expect(darkLit(g, [0]).filter(Boolean)).toHaveLength(3); expect(darkLit(g, [0, 0])).toEqual(g.lit);
});
it('Jedes Dorf geht auf, und kürzer geht es nicht', () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 80; seed++) for (let r = 0; r < DARK_ROUNDS; r++) {
    const g = darkTown(seed, r), w = DARK_TOWNS[r], n = w.w * w.h; seen.add(g.lit.join()); expect(g.way).toHaveLength(w.best); expect(darkDone(g, g.way)).toBe(true); expect(darkDone(g, [])).toBe(false); let ways = 0;
    if (seed < 20) { for (let m = 0; m < 1 << n; m++) if (darkDone(g, g.lit.flatMap((_, i) => ((m >> i) & 1 ? [i] : [])))) ways++; expect(ways).toBe(1); }
    expect(darkLeft(g, []).sort()).toEqual([...g.way].sort()); const odd = g.lit.findIndex((_, i) => !g.way.includes(i)); expect(darkLeft(g, [odd])).toHaveLength(w.best + 1);
  }
  expect(seen.size).toBeGreaterThan(80);
});
it('Ohne Alarm, mit einem und mit dreien', () => {
  expect([0, 1, 2, 3].map(darkScore)).toEqual([3, 2, 2, 1]);
  const play = (fails: number): void => { for (let i = 0; s.dark; i++) { const x = s.dark, g = darkTown(x.seed, x.round); expect(loadGame(saveGame(s)).dark).toEqual(x); expect(i).toBeLessThan(60); expect(go(x.fails < fails ? g.lit.findIndex((_, q) => !g.way.includes(q)) : darkLeft(g, x.taps)[0])).toBe(true); } };
  for (const f of [0, 1, DARK_FAILS]) { k.stab = 50; openDark(s, 7); expect(go(12)).toBe(false); expect(go(0.5)).toBe(false); play(f); expect(k.stab).toBe(50 + DARK_STAB[darkScore(f)]); expect(s.events.at(-1)).toMatchObject({ type: 'dark', how: 'done', n: darkScore(f) }); }
  openDark(s, 4); go(-1); expect(s.dark).toBeUndefined();
});
it('Kommt nur im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.darkNext; }; s.wars.length = 0; s.warMatrix.fill(0); s.day = 101; clear(); darkStep(s); expect(s.dark).toBeUndefined();
  declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); s.day += 5; expect(DARK_WAR).toBeGreaterThan(5); darkStep(s); expect(s.dark).toBeUndefined(); for (let i = 0; i < 400 && !s.dark; i++) { s.day++; delete s.need; delete s.clash; darkStep(s); }
  expect(s.dark).toBeDefined(); s.day += DARK_DAYS + 1; darkStep(s); expect(s.dark).toBeUndefined();
});
