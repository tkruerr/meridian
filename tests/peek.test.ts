// Zaungäste: Sie kommen nur beim Zuschauen, meist fehlt das Tier noch, und jeder Fund zählt.
import { beforeAll, expect, it } from 'vitest';
import { initI18n } from '../src/ui/i18n';
import { PEEK_IDS, PEEK_STAY, peekable, peekAt, peekCount, peekFound, peekOut, peekPick } from '../src/ui/peek';

beforeAll(() => { initI18n(); });
const text = 'x'.repeat(60);
it('Nur beim Zuschauen, mit genug Zeit und nie im traurigen Moment', () => {
  expect(peekable({ text })).toBe(true); expect(peekable({ text, ms: 5000 })).toBe(true);
  for (const b of [{ text, picks: [] }, { text, tap: true }, { text, hold: true }, { text, ms: 2000 }, { text: 'kurz' }, { text, sound: 'loss' }]) expect(peekable(b)).toBe(false);
});
it('Es schaut herein, bleibt und verschwindet wieder, am Handy wie am Rechner im Bild', () => {
  expect(peekOut(0)).toBe(0); expect(peekOut(2)).toBe(1); expect(peekOut(PEEK_STAY)).toBe(0); expect(peekOut(9, 0.2)).toBeGreaterThan(1); expect(peekOut(9, 1.4)).toBeCloseTo(0);
  for (const [w, h] of [[390, 506], [1280, 720], [844, 390]]) for (const left of [true, false]) { const a = peekAt(w, h, left); expect(a.x).toBeGreaterThan(0); expect(a.x).toBeLessThan(w); expect(a.k * 92).toBeGreaterThan(60); }
});
it('Jeder Fund zählt, und fehlende Tiere kommen öfter', () => {
  let q = 1; const rnd = (): number => (q = (q * 16807) % 2147483647) / 2147483647, have = Object.fromEntries(PEEK_IDS.slice(1).map((x) => [x, 1])); let miss = 0; for (let i = 0; i < 300; i++) if (peekPick(rnd, have) === PEEK_IDS[0]) miss++; expect(miss).toBeGreaterThan(200); expect(miss).toBeLessThan(300);
  PEEK_IDS.forEach((id, i) => { const x = peekFound(id); expect(x.fresh).toBe(true); expect(x.done).toBe(i === PEEK_IDS.length - 1); expect(x.text).not.toMatch(/zg_|\{\{/); expect(peekCount()).toBe(i + 1); }); expect(peekFound('owl')).toMatchObject({ fresh: false, done: false });
});
