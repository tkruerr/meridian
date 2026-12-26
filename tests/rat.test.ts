// Spürratte: jede Wiese ohne Raten lösbar, Zahlen, Fehler, Tipp, Lohn, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openRat, RAT_CELLS, RAT_DAYS, RAT_FIRST, RAT_HITS, RAT_MINES, RAT_STAB, ratField, ratNum, ratSolve, ratStep, ratSure, ratTip, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const go = (at: number) => applyCommand(s, p, { t: 'rat', at });
/** Spielt nur mit dem, was sich aus den Zahlen schließen lässt. */
const play = () => { const x = s.rat!; for (let i = 0; i < 40 && s.rat; i++) { const q = ratSure(x.mines, x.open, x.hit).safe[0]; expect(q).toBeDefined(); expect(x.mines).not.toContain(q); go(q); } };
it('Jede Wiese geht ohne Raten auf und braucht mehrere Schlüsse', () => {
  let sum = 0; const seen = new Set<string>();
  for (let n = 0; n < 250; n++) { const q = ratField(n * 31), r = ratSolve(q.mines, q.open); expect(new Set(q.mines).size).toBe(RAT_MINES); expect(q.open.some((i) => q.mines.includes(i))).toBe(false); expect(r).toBeGreaterThan(0); sum += r; seen.add(q.mines.join()); }
  expect(sum / 250).toBeGreaterThan(2.5); expect(seen.size).toBeGreaterThan(200);
});
it('Ohne Fehler gibt es den vollen Lohn', () => {
  s.day = 40; k.stab = 50; openRat(s, 4); const x = s.rat!; expect(loadGame(saveGame(s)).rat).toEqual(x); expect(go(x.open[0])).toBe(false); expect(go(RAT_CELLS)).toBe(false); expect(go(1.5)).toBe(false);
  play(); expect(s.rat).toBeUndefined(); expect(k.stab).toBe(50 + RAT_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'rat', how: 'done', n: 3 });
});
it('Fehler und Tipp kosten einen Stern, drei Fehler beenden die Suche', () => {
  k.stab = 50; openRat(s, 5); let x = s.rat!; go(x.mines[0]); go(x.mines[1]); play(); expect(s.events.at(-1)).toMatchObject({ n: 1 });
  openRat(s, 6); x = s.rat!; expect(go(-2)).toBe(true); expect(go(-2)).toBe(false); expect(x.mines).not.toContain(ratTip(x)); expect(x.open).not.toContain(ratTip(x)); play(); expect(s.events.at(-1)).toMatchObject({ n: 2 });
  k.stab = 50; openRat(s, 7); x = s.rat!; for (let i = 0; i < RAT_HITS; i++) go(x.mines[i]); expect(s.rat).toBeUndefined(); expect(k.stab).toBe(50); expect(s.events.at(-1)).toMatchObject({ n: 0 });
  const n = s.events.length; openRat(s, 7); go(-1); expect(s.rat).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Zahlen zählen auch über Eck', () => { expect(ratNum([0, 1, 14], 7)).toBe(3); expect(ratNum([5], 6)).toBe(0); });
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(RAT_FIRST / 5) * 5 + 2; delete s.ratNext; delete s.asked; delete s.adventure; s.events.length = 0; const t0 = performance.now(); ratStep(s); expect(performance.now() - t0).toBeLessThan(150); expect(s.rat).toBeDefined(); s.day += RAT_DAYS + 1; ratStep(s); expect(s.rat).toBeUndefined();
});
