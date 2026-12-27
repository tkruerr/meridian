// Film ab!: vier Szenen und das Finale, Geld reicht immer bis zum Schluss, Wiederholung langweilt, stures Drehen reicht nicht, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, MOVIE_CASH, MOVIE_CUTS, MOVIE_DAYS, MOVIE_FIRST, MOVIE_SCENES, MOVIE_STAB, movieBest, movieBook, movieCrowd, movieGoal, movieKind, movieScore, movieStep, movieSum, movieTake, openMovie, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'movie', pick });
it('Jedes Drehbuch hat vier Szenen und das Finale, und eine Art ist immer umsonst', () => {
  for (const q of MOVIE_SCENES) expect(q.takes.some(([, c]) => c === 0)).toBe(true);
  const crowds = new Set<number>(), books = new Set<string>(); let greedy = 0; const N = 200;
  for (let seed = 0; seed < N; seed++) {
    const b = movieBook(seed), goal = movieGoal(seed); books.add(b.join()); crowds.add(movieCrowd(seed)); expect(new Set(b).size).toBe(MOVIE_CUTS); expect(b.at(-1)).toBe(MOVIE_SCENES.length - 1);
    // Immer die lauteste Szene, die man bezahlen kann
    const cuts: number[] = []; for (let i = 0; i < MOVIE_CUTS; i++) { const cash = movieSum(seed, cuts).cash; cuts.push([0, 1, 2].filter((h) => movieTake(b[i], h, cuts[i - 1] ?? -1, movieCrowd(seed))[1] <= cash).sort((x, y) => movieTake(b[i], y, cuts[i - 1] ?? -1, movieCrowd(seed))[0] - movieTake(b[i], x, cuts[i - 1] ?? -1, movieCrowd(seed))[0])[0]); }
    if (movieSum(seed, cuts).claps >= goal) greedy++; expect(movieSum(seed, cuts).cash).toBeGreaterThanOrEqual(0);
  }
  expect(crowds.size).toBe(3); expect(books.size).toBeGreaterThan(150); expect(greedy / N).toBeLessThan(0.5);
});
it('Beifall, Langeweile, Wertung und Titel', () => {
  expect(movieTake(2, 1, -1, 1)).toEqual([7, 4]); expect(movieTake(2, 1, 1, 0)).toEqual([4, 4]); expect(movieTake(3, 2, 2, 0)).toEqual([0, 0]);
  expect([movieScore(10, 10), movieScore(7, 10), movieScore(6, 10)]).toEqual([3, 2, 1]); expect([movieKind([0, 0, 1, 2, 0]), movieKind([1, 1, 2, 2, 0]), movieKind([2, 1, 2, 1, 2])]).toEqual([0, 3, 2]);
});
it('Bester Film bringt drei Sterne, zu teure Szenen gehen nicht', () => {
  k.stab = 50; openMovie(s, 5); expect(go(3)).toBe(false);
  for (let i = 0; i < MOVIE_CUTS; i++) { const x = s.movie!; expect(loadGame(saveGame(s)).movie).toEqual(x); const top = movieBest(5, x.cuts); expect(go([0, 1, 2].find((h) => movieBest(5, [...x.cuts, h]) === top)!)).toBe(true); }
  expect(s.movie).toBeUndefined(); expect(k.stab).toBe(50 + MOVIE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'movie', how: 'done', n: 3 });
  openMovie(s, 5); while (go(1)); expect(movieSum(5, s.movie!.cuts).cash).toBeLessThan(MOVIE_CASH / 2); expect(go(-1)).toBe(true); expect(s.movie).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(MOVIE_FIRST / 5) * 5 + 58, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.movieNext; }; s.wars.length = 0; s.day = day; clear(); movieStep(s); expect(s.movie).toBeDefined(); s.day += MOVIE_DAYS + 1; movieStep(s); expect(s.movie).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); movieStep(s); expect(s.movie).toBeUndefined();
});
