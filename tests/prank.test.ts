// Wer ist da?: ein Streich verrät sich bei zwei Fragen immer, echte Anrufe stimmen, Wertung, Beziehung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openPrank, PRANK_CALLS, PRANK_DAYS, PRANK_FACTS, PRANK_FIRST, PRANK_REL, PRANK_SNUB, PRANK_STAB, prankBook, prankCalls, prankScore, prankStep, quizNext, relation, saveGame, seatOf } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (act: 'ask' | 'book' | 'real' | 'fake' | 'no', i?: number) => applyCommand(s, p, { t: 'prank', act, i });
it('Echte sagen die Wahrheit, ein Streich verrät sich bei jedem Fragenpaar', () => {
  const made = new Set<number>();
  for (let seed = 0; seed < 120; seed++) {
    const l = prankCalls(s, seed); expect(l).toHaveLength(PRANK_CALLS); expect(new Set(l.map((q) => q.c)).size).toBe(PRANK_CALLS); expect(l.some((q) => q.real)).toBe(true); expect(l.some((q) => !q.real)).toBe(true); expect(prankCalls(s, seed)).toEqual(l);
    for (const q of l) {
      made.add(q.c); const next = quizNext(s, q.c), cont = (c: number) => s.countries[c].continent, right = [q.says[0] === q.c, next.includes(q.says[1]), cont(q.says[2]) === cont(q.c)];
      expect(right.filter((v) => !v)).toHaveLength(q.real ? 0 : PRANK_FACTS - 1); expect(right).toEqual(q.says.map((v, i) => v === q.truth[i])); expect(q.says[1]).not.toBe(q.c); expect(seatOf(s, q.says[0])).toBeGreaterThanOrEqual(0); expect(q.c).not.toBe(p);
    }
  }
  expect(made.size).toBeGreaterThan(20);
});
it('Erst fragen, dann entscheiden, einmal ins Lexikon', () => {
  expect([0, 1, 2, 3].map(prankScore)).toEqual([1, 1, 2, 3]);
  for (const right of [true, false]) {
    k.stab = 50; expect(openPrank(s, 7)).toBe(true); const calls = structuredClone(s.prank!.calls);
    for (const [n, q] of calls.entries()) {
      expect(go('real')).toBe(false); expect(go('ask', 9)).toBe(false); expect(prankBook(s)).toBe(-1); expect(go('ask', 1)).toBe(true); expect(go('ask', 1)).toBe(false); expect(go('book')).toBe(n === 0); expect(go('book')).toBe(false); if (!n) expect(s.prank!.calls[0].checked).toBe(1);
      expect(go('ask', 2)).toBe(true); expect(go('ask', 0)).toBe(false); expect(loadGame(saveGame(s)).prank).toEqual(s.prank);
      const was = relation(s, p, q.c); expect(go(q.real === right ? 'real' : 'fake')).toBe(true); const d = relation(s, p, q.c) - was; if (!q.real) expect(d).toBe(0); else if (right) { expect(d).toBeGreaterThan(0); expect(d).toBeLessThanOrEqual(PRANK_REL); } else { expect(d).toBeLessThan(0); expect(d).toBeGreaterThanOrEqual(PRANK_SNUB); }
    }
    const n = right ? 3 : 1; expect(s.prank).toBeUndefined(); expect(k.stab).toBe(50 + PRANK_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'prank', how: 'done', n });
  }
  openPrank(s, 4); expect(go('no')).toBe(true); expect(s.prank).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(PRANK_FIRST / 5) * 5 + 59, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.prankNext; }; s.wars.length = 0; s.day = day; clear(); prankStep(s); expect(s.prank).toBeDefined(); s.day += PRANK_DAYS + 1; prankStep(s); expect(s.prank).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); prankStep(s); expect(s.prank).toBeUndefined();
});
