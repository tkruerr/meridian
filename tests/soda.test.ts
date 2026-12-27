// Limonadenstand: Gießregeln, jede Mischung ist lösbar, Lohn, kommt nur im Sommer, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSoda, saveGame, SODA_DAYS, SODA_LOW, SODA_STAB, sodaBest, sodaDone, sodaFlow, sodaGrade, sodaNow, sodaPour, sodaStart, sodaTip, sodaStep, type SodaGlasses } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (a: number, b?: number) => applyCommand(s, p, { t: 'soda', a, b });
it('Gegossen wird nur auf dieselbe Sorte oder ins leere Glas, und nur so viel, wie hineinpasst', () => {
  const l: SodaGlasses = [[0, 1, 1], [1, 1], [2], [], [0, 0, 0]]; expect(sodaFlow(l, 0, 1)).toBe(1); expect(sodaFlow(l, 0, 2)).toBe(0); expect(sodaFlow(l, 0, 3)).toBe(2); expect(sodaFlow(l, 3, 0)).toBe(0); expect(sodaFlow(l, 1, 4)).toBe(0); expect(sodaFlow(l, 1, 1)).toBe(0);
  expect(sodaPour(l, 0, 1)).toEqual([[0, 1], [1, 1, 1], [2], [], [0, 0, 0]]); expect(sodaPour(l, 0, 3)).toEqual([[0], [1, 1], [2], [1, 1], [0, 0, 0]]); expect(sodaDone([[0, 0, 0], [], [1, 1, 1]])).toBe(true); expect(sodaDone([[0, 0], [0]])).toBe(false);
});
it('Jede Mischung ist vollständig, lösbar und nicht zu leicht', () => {
  for (let seed = 0; seed < 200; seed++) { const { start, best } = sodaStart(seed); expect(start.flat().sort().join('')).toBe('000111222333'); expect(best).toBeGreaterThanOrEqual(SODA_LOW); expect(best).toBeLessThan(14); }
  expect(sodaGrade(9, 8, false)).toBe(3); expect(sodaGrade(9, 8, true)).toBe(2); expect(sodaGrade(13, 8, false)).toBe(2); expect(sodaGrade(20, 8, true)).toBe(1);
});
/** Kürzester Weg: immer ein Zug, nach dem ein Schritt weniger fehlt */
const solve = (): void => { while (s.soda) { const l = sodaNow(s.soda.seed, s.soda.log), d = sodaBest(l); let ok = false; for (let a = 0; a < 6 && !ok; a++) for (let b = 0; b < 6 && !ok; b++) if (sodaFlow(l, a, b) && sodaBest(sodaPour(l, a, b)) === d - 1) ok = go(a, b); expect(ok).toBe(true); } };
it('Lohn, Neustart, Speichern und Absage', () => {
  k.stab = 50; openSoda(s, 7); expect(go(4, 0)).toBe(false); expect(go(-2)).toBe(false); expect(go(0, 4)).toBe(true); expect(loadGame(saveGame(s)).soda).toEqual(s.soda); expect(go(-2)).toBe(true); expect(s.soda!.log).toEqual([]); solve(); expect(s.events.at(-1)).toMatchObject({ type: 'soda', how: 'done', n: 2 });
  openSoda(s, 7); expect(go(-3)).toBe(false); go(0, 4); expect(go(-3)).toBe(true); expect(s.events.at(-1)).toMatchObject({ type: 'soda', how: 'done', n: 1 });
  k.stab = 50; openSoda(s, 8); solve(); expect(s.events.at(-1)).toMatchObject({ n: 3 }); expect(k.stab).toBe(50 + SODA_STAB[3]); const n = s.events.length + 1; openSoda(s, 7); go(-1); expect(s.soda).toBeUndefined(); expect(s.events).toHaveLength(n);
});
it('Kommt einmal im Sommer, nur im Frieden', () => {
  const at = (d: string): boolean => { s.day = Math.round((Date.parse(d) - Date.parse(s.startDate)) / 864e5); delete s.soda; delete s.asked; s.events.length = 0; sodaStep(s); return !!s.soda; };
  delete s.sodaNext; delete s.relSeed; expect(at('2026-04-05')).toBe(false); expect(at('2026-06-20')).toBe(true); s.day += SODA_DAYS + 1; sodaStep(s); expect(s.soda).toBeUndefined(); expect(at('2026-08-20')).toBe(false); expect(at('2027-07-01')).toBe(true);
  delete s.sodaNext; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); expect(at('2027-07-01')).toBe(false);
});

it('Emils Rat führt auf dem kürzesten Weg ans Ziel, und von einer Sackgasse aus gibt es keinen', () => {
  for (const seed of [1, 42, 977, 5512]) {
    const { start, best } = sodaStart(seed); let l = start, n = 0;
    while (!sodaDone(l) && n < 40) { const [a, b] = sodaTip(l)!; l = sodaPour(l, a, b); n++; }
    expect(n).toBe(best);
  }
  expect(sodaTip([[0, 1, 0], [1, 0, 1], [2, 3, 2], [3, 2, 3]])).toBeNull();
});
