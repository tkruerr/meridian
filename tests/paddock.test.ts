// Der Zaunkönig: Zaunstücke, Felder und der Nachbar, der schließt, was er schließen kann.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FENCE_ALL, FENCE_DAYS, FENCE_FIRST, FENCE_STAB, fenceAt, fenceMove, fenceOpen, fenceRisk, fenceScore, fenceSides, fenceStart, fenceWins, loadGame, openPaddock, paddockStep, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (mine: number | null) => applyCommand(s, p, { t: 'paddock', mine });
/** Spielt eine Partie; careful: verschenkt nie freiwillig ein Feld, sonst wahllos */
function play(seed: number, careful: boolean): number {
  let r = seed * 77 + 5, me = 0, turn = 0, n = 0; const rnd = (m: number): number => { r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff; return (r >> 8) % m; }, set = new Set(fenceStart(seed));
  while (fenceOpen(set).length) { const free = fenceOpen(set), won = free.filter((e) => fenceWins(set, e).length), safe = free.filter((e) => !fenceRisk(set, e)), pool = careful && won.length ? won : careful && safe.length ? safe : free, e = turn ? fenceMove(set, seed) : pool[rnd(pool.length)], w = fenceWins(set, e).length; expect(set.has(e)).toBe(false); if (turn && won.length) expect(w).toBeGreaterThan(0); set.add(e); n += w; if (!turn) me += w; if (!w) turn = 1 - turn; }
  expect(n).toBe(FENCE_ALL); return me;
}
it('Jedes Feld hat vier Seiten, und am Anfang steht um jedes höchstens ein Stück', () => {
  for (let b = 0; b < FENCE_ALL; b++) { const l = fenceSides(b); expect(new Set(l).size).toBe(4); expect(l.filter((e) => fenceAt(e).down)).toHaveLength(2); }
  for (let i = 0; i < 60; i++) { const set = new Set(fenceStart(i)); expect(set.size).toBeGreaterThan(4); for (let b = 0; b < FENCE_ALL; b++) expect(fenceSides(b).filter((e) => set.has(e)).length).toBeLessThan(2); }
});
it('Wer aufpasst, gewinnt oft, wer wahllos tippt, fast nie', () => {
  const won = (careful: boolean) => Array.from({ length: 200 }, (_, i) => fenceScore(play(i, careful))).filter((n) => n > 1).length; expect(won(false)).toBeLessThan(10); const a = won(true); expect(a).toBeGreaterThan(60); expect(a).toBeLessThan(140);
});
it('Belohnung nach Feldern', () => {
  expect([0, 7, 8, 9, 10, 15].map(fenceScore)).toEqual([1, 1, 2, 2, 3, 3]); k.stab = 50; openPaddock(s, 7); expect(loadGame(saveGame(s)).paddock).toEqual(s.paddock); expect(go(-1)).toBe(false); expect(go(16)).toBe(false);
  expect(go(12)).toBe(true); expect(s.paddock).toBeUndefined(); expect(k.stab).toBe(50 + FENCE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'paddock', how: 'done', n: 3 }); openPaddock(s, 4); expect(go(null)).toBe(true); expect(s.paddock).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.paddockNext; }, wait = () => { for (let i = 0; i < 40 && !s.paddock; i++) { s.day += 5; s.events.length = 0; paddockStep(s); } };
  s.wars.length = 0; s.day = FENCE_FIRST; clear(); wait(); expect(s.paddock).toBeDefined(); s.day += FENCE_DAYS + 1; paddockStep(s); expect(s.paddock).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.paddock).toBeUndefined();
});
