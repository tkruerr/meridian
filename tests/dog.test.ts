// Spürhund Bello: Mit Köpfchen reichen vier Versuche, Wertung, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DOG_CELLS, DOG_DAYS, DOG_FIRST, DOG_MAX, DOG_STAB, dogFar, dogMaybe, dogSpot, dogStars, dogStep, loadGame, openDog, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'dog', at });
/** Wer immer das erste Feld nimmt, das zu allen Hinweisen passt, spielt ordentlich, aber nicht perfekt. */
const plain = (at: number): number => { const seen: number[] = [10]; while (seen.at(-1) !== at) seen.push(dogMaybe({ at, seen })[0]); return seen.length; };
it('Kombinieren lohnt sich', () => {
  const l = Array.from({ length: 400 }, (_, n) => dogSpot(n)), t = l.map(plain); expect(new Set(l).size).toBeGreaterThan(18); expect(Math.max(...t)).toBeLessThanOrEqual(7); expect(t.filter((n) => dogStars(n) === 3).length / t.length).toBeGreaterThan(0.6); expect(t.filter((n) => n === 1)).toHaveLength(0); expect(dogFar(0, 31)).toBe(10);
});
it('Lohn nach Versuchen', () => {
  for (const [tries, n] of [[2, 3], [5, 2], [8, 1]]) { k.stab = 50; openDog(s, 7 + n); const x = s.dog!, l = Array.from({ length: DOG_CELLS }, (_, i) => i).filter((i) => i !== x.at); expect(loadGame(saveGame(s)).dog).toEqual(x); expect(go(DOG_CELLS)).toBe(false); expect(go(0.5)).toBe(false); for (let i = 1; i < tries; i++) { expect(go(l[i])).toBe(true); expect(go(l[i])).toBe(false); } expect(go(x.at)).toBe(true); expect(s.dog).toBeUndefined(); expect(k.stab).toBe(50 + DOG_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'dog', how: 'done', n }); }
  openDog(s, 3); const at = s.dog!.at; for (let i = 0, d = 0; d < DOG_MAX; i++) if (i !== at) { expect(go(i)).toBe(true); d++; } expect(s.dog).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 });
  const e = s.events.length; openDog(s, 9); go(-1); expect(s.dog).toBeUndefined(); expect(s.events).toHaveLength(e + 1);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(DOG_FIRST / 5) * 5 + 1; delete s.dogNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; dogStep(s); expect(s.dog).toBeDefined(); s.day += DOG_DAYS + 1; dogStep(s); expect(s.dog).toBeUndefined();
});
