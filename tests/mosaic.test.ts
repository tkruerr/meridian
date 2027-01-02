// Das alte Mosaik: Jedes Bild ist Reihe für Reihe allein mit Nachdenken zu lösen, raten muss man nie.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, MOSAIC_DAYS, MOSAIC_FIRST, MOSAIC_N, MOSAIC_STAB, mosaicCells, mosaicCol, mosaicPics, mosaicRow, MOSAICS, mosaicScore, mosaicStep, openMosaic, saveGame, type MosaicId } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (oops: number | null) => applyCommand(s, p, { t: 'mosaic', oops });
const N = MOSAIC_N, ALL = Array.from({ length: 2 ** N }, (_, m) => Array.from({ length: N }, (_, i) => !!(m & (1 << i))));
/** Löst wie ein Mensch: In einer Linie steht nur fest, was in allen passenden Belegungen gleich ist */
function open(rows: number[][], cols: number[][]): number {
  const g = Array<boolean | null>(N * N).fill(null), fits = (l: boolean[], c: number[]) => mosaicRow(l, 0).join() === c.join();
  for (let more = true; more; ) { more = false; for (let q = 0; q < 2 * N; q++) { const at = Array.from({ length: N }, (_, i) => (q < N ? q * N + i : i * N + q - N)), can = ALL.filter((l) => fits(l, q < N ? rows[q] : cols[q - N]) && l.every((v, i) => g[at[i]] === null || g[at[i]] === v)); at.forEach((c, i) => { if (g[c] === null && can.every((l) => l[i] === can[0][i])) { g[c] = can[0][i]; more = true; } }); } }
  return g.filter((v) => v === null).length;
}
it('Jedes Bild geht ohne Raten auf', () => {
  for (const q of Object.keys(MOSAICS) as MosaicId[]) { const c = mosaicCells(q), five = Array.from({ length: N }, (_, i) => i); expect(c, q).toHaveLength(N * N); expect(open(five.map((y) => mosaicRow(c, y)), five.map((x) => mosaicCol(c, x))), q).toBe(0); }
  const seen = new Set<MosaicId>(); for (let i = 0; i < 300; i++) { const [a, b] = mosaicPics(i); expect(a).not.toBe(b); seen.add(a).add(b); } expect(seen.size).toBe(Object.keys(MOSAICS).length);
  expect(mosaicRow(mosaicCells('heart'), 0)).toEqual([1, 1]); expect(mosaicCol(mosaicCells('heart'), 2)).toEqual([4]); expect(mosaicRow(mosaicCells('crown'), 4)).toEqual([0]);
});
it('Belohnung nach Fehlgriffen', () => {
  expect([0, 1, 2, 5, 6].map(mosaicScore)).toEqual([3, 3, 2, 2, 1]); k.stab = 50; openMosaic(s, 7); expect(loadGame(saveGame(s)).mosaic).toEqual(s.mosaic); expect(go(-1)).toBe(false); expect(go(51)).toBe(false);
  expect(go(0)).toBe(true); expect(s.mosaic).toBeUndefined(); expect(k.stab).toBe(50 + MOSAIC_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'mosaic', how: 'done', n: 3 }); openMosaic(s, 4); expect(go(null)).toBe(true); expect(s.mosaic).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.mosaicNext; }, wait = () => { for (let i = 0; i < 40 && !s.mosaic; i++) { s.day += 5; s.events.length = 0; mosaicStep(s); } };
  s.wars.length = 0; s.day = MOSAIC_FIRST; clear(); wait(); expect(s.mosaic).toBeDefined(); s.day += MOSAIC_DAYS + 1; mosaicStep(s); expect(s.mosaic).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.mosaic).toBeUndefined();
});
