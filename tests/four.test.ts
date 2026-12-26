// Spieleabend: Spielregeln, kluge Antworten des Gastes, Lohn, kommt von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FOUR_DAYS, FOUR_FIRST, FOUR_LINES, FOUR_REL, FOUR_STAB, fourBoard, fourFree, fourOver, fourReply, fourStep, loadGame, openFour, relation, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (x: number) => applyCommand(s, p, { t: 'four', x });
it('Regeln: vier in einer Reihe, volle Spalten', () => {
  expect(FOUR_LINES).toHaveLength(69); expect(fourOver([0, 1, 0, 1, 0, 1])).toBe(''); expect(fourOver([0, 1, 0, 1, 0, 1, 0])).toBe('won'); expect(fourOver([0, 1, 0, 1, 0, 1, 5, 1])).toBe('lost'); expect(fourOver([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3])).toBe('won');
  expect(fourFree(fourBoard([2, 2, 2, 2, 2, 2]))).toEqual([0, 1, 3, 4, 5, 6]);
});
it('Der Gast gewinnt, wenn er kann, und verhindert vier in einer Reihe', () => {
  for (let seed = 0; seed < 20; seed++) { expect(fourReply([0, 1, 0, 1, 0], seed)).toBe(0); expect(fourReply([0, 1, 0, 1, 5, 1, 5], seed)).toBe(1); expect(fourReply([2, 2, 3, 3, 4], seed) === 1 || fourReply([2, 2, 3, 3, 4], seed) === 5).toBe(true); }
});
it('Er ist zu schlagen: Wer weiter vorausdenkt, gewinnt meistens', () => {
  const play = (mine: number, his: number): number => { let won = 0; for (let seed = 0; seed < 12; seed++) { let m: number[] = []; while (!fourOver(m)) m = [...m, fourReply(m, seed + 50, m.length % 2 ? his : mine)]; if (fourOver(m) === 'won') won++; } return won; };
  expect(play(3, 2)).toBeGreaterThan(5);
}, 60_000);
it('Lohn: Auch wer verliert, gewinnt einen Freund', () => {
  k.stab = 50; const rel = relation(s, p, foe); openFour(s, foe, 3); expect(go(3)).toBe(true); expect(s.four!.deep).toBeUndefined(); expect(loadGame(saveGame(s)).four).toEqual(s.four); expect(s.four!.moves).toHaveLength(2); expect(go(7)).toBe(false);
  while (s.four) go(fourFree(fourBoard(s.four.moves))[0]);
  expect(!!s.fourWon).toBe(false);
  const e = s.events.at(-1)!; expect(e).toMatchObject({ type: 'four', how: 'done', foe }); const n = e.type === 'four' ? e.n! : 0; expect(k.stab).toBe(50 + FOUR_STAB[n]); expect(relation(s, p, foe) - rel).toBeCloseTo(FOUR_REL[n], 3);
  const l = s.events.length + 1; openFour(s, foe, 9); go(-1); expect(s.four).toBeUndefined(); expect(s.events).toHaveLength(l);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(FOUR_FIRST / 5) * 5 + 30 + 2; delete s.fourNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; fourStep(s); expect(s.four).toBeDefined(); s.day += FOUR_DAYS + 1; fourStep(s); expect(s.four).toBeUndefined();
});
