// Die Schulklasse: Jede Frage hat genau eine richtige Antwort, Umriss passt, Wertung, kommt von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openQuiz, QUIZ_ASKS, QUIZ_CELLS, QUIZ_CLEAR, QUIZ_DAYS, QUIZ_FIRST, QUIZ_PICKS, QUIZ_SIGHTS, QUIZ_STAB, quizAsks, quizNext, quizShape, quizStep, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'quiz', pick });
it('Jede Frage hat genau eine richtige Antwort', () => {
  const kinds = new Set<string>(), spots = new Set<number>();
  for (let seed = 0; seed < 150; seed++) { const l = quizAsks(s, seed); expect(l).toHaveLength(QUIZ_ASKS); expect(new Set(l.map((a) => a.kind)).size).toBe(QUIZ_ASKS); expect(new Set(l.map((a) => a.c)).size).toBe(QUIZ_ASKS);
    for (const a of l) { kinds.add(a.kind); spots.add(a.ok); expect(new Set(a.picks).size).toBe(QUIZ_PICKS); expect(a.picks).not.toContain(p); const right = a.picks[a.ok], wrong = a.picks.filter((x) => x !== right), v = (c: number) => (a.kind === 'size' ? s.stats[c].area : s.stats[c].income);
      if (a.kind === 'shape') expect(quizShape(s, a.c).at.length).toBeGreaterThanOrEqual(QUIZ_CELLS);
      if (a.kind === 'near') { expect(quizNext(s, a.c)).toContain(right); expect(quizNext(s, right)).toContain(a.c); expect(a.picks).not.toContain(a.c); for (const w of wrong) expect(s.stats[a.c].neighbors).not.toContain(w); } else expect(right).toBe(a.c);
      if (a.kind === 'sight') expect(QUIZ_SIGHTS[s.countries[right].tag]).toBe(a.sight);
      if (a.kind === 'north') for (const w of wrong) expect(Math.floor(s.countries[w].capital / s.W)).toBeGreaterThan(Math.floor(s.countries[right].capital / s.W));
      if (a.kind === 'size' || a.kind === 'rich') for (const w of wrong) expect(v(right)).toBeGreaterThanOrEqual(v(w) * QUIZ_CLEAR); } }
  expect(quizNext(s, s.countries.findIndex((c) => c.tag === 'NL1')).map((c) => s.countries[c].tag).sort()).toEqual(['BEL', 'DEU']);
  expect(kinds.size).toBe(8); expect(spots.size).toBe(QUIZ_PICKS);
});
it('Der Umriss zeigt nur eigenes Land in seinem Rahmen', () => {
  for (const tag of ['FR1', 'RUS', 'US1', 'BRA']) { const c = s.countries.findIndex((x) => x.tag === tag); expect(c, tag).toBeGreaterThanOrEqual(0); const m = quizShape(s, c); expect(m.at.length).toBeGreaterThan(20); expect(m.at.length).toBeLessThanOrEqual(s.stats[c].cells); expect(m.w).toBeLessThan(s.W * 0.75); for (const [x, y] of m.at) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(m.w); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThan(m.h); } }
  const br = quizShape(s, s.countries.findIndex((x) => x.tag === 'BRA')); expect(Math.abs(br.lat)).toBeLessThan(25);
});
it('Lohn nach richtigen Antworten', () => {
  for (let n = 0; n <= QUIZ_ASKS; n++) { k.stab = 50; expect(openQuiz(s, 20 + n)).toBe(true); expect(loadGame(saveGame(s)).quiz).toEqual(s.quiz); expect(go(3)).toBe(false); const l = s.quiz!.asks; l.forEach((a, i) => expect(go(i < n ? a.ok : (a.ok + 1) % QUIZ_PICKS)).toBe(true)); expect(s.quiz).toBeUndefined(); expect(k.stab).toBe(50 + QUIZ_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'quiz', how: 'done', n }); }
  const e = s.events.length + 1; openQuiz(s, 9); go(-1); expect(s.quiz).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(QUIZ_FIRST / 5) * 5 + 30 + 4; delete s.quizNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; quizStep(s); expect(s.quiz).toBeDefined(); s.day += QUIZ_DAYS + 1; quizStep(s); expect(s.quiz).toBeUndefined();
});
