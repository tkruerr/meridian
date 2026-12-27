// Kettenfeuerwerk: Jeder Himmel ist lösbar, aber nicht mit jedem Anfang, die Kette läuft Schritt für Schritt, und drei Himmel geben die Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FIREWORKS_DAYS, FIREWORKS_FIRST, FIREWORKS_ROUNDS, FIREWORKS_SIZE, FIREWORKS_STAB, fireworksChain, fireworksLit, fireworksScore, fireworksSky, fireworksStep, loadGame, openFireworks, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (at: number | null) => applyCommand(s, p, { t: 'fireworks', at });
it('Jeder Himmel ist lösbar, aber nicht mit jedem Anfang', () => {
  const slow = { ms: 0 };
  for (let seed = 0; seed < 120; seed++) for (let r = 0; r < FIREWORKS_ROUNDS; r++) {
    const t0 = performance.now(), m = fireworksSky(seed, r); slow.ms = Math.max(slow.ms, performance.now() - t0); expect(m.all).toHaveLength(FIREWORKS_SIZE[r].n); expect(m.best).toHaveLength(m.m); expect(fireworksLit(m, m.best)).toBe(m.all.length);
    expect(m.all.filter((_, i) => fireworksLit(m, [i]) === m.all.length)).toHaveLength(m.m === 1 ? 1 : 0); const c = fireworksChain(m.hits, m.best); c.forEach((d, i) => { if (d > 0) expect(m.hits.some((h, j) => c[j] === d - 1 && h.includes(i))).toBe(true); });
  }
  console.log('langsamster Himmel', slow.ms); expect(slow.ms).toBeLessThan(400);
});
it('Drei Himmel geben die volle Belohnung', () => {
  expect([[6, 9, 12], [6, 9, 11], [6, 8, 9], [3, 5, 5]].map(fireworksScore)).toEqual([3, 3, 2, 1]); k.stab = 50; openFireworks(s, 7);
  for (let r = 0; r < FIREWORKS_ROUNDS; r++) { const m = fireworksSky(7, r); m.best.forEach((at, i) => { expect(go(99)).toBe(false); expect(go(at)).toBe(true); if (r || i) return; expect(go(null)).toBe(false); expect(loadGame(saveGame(s)).fireworks).toEqual(s.fireworks); }); }
  expect(s.fireworks).toBeUndefined(); expect(k.stab).toBe(50 + FIREWORKS_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'fireworks', how: 'done', n: 3 }); openFireworks(s, 4); expect(go(null)).toBe(true); expect(s.fireworks).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.fireworksNext; }, wait = () => { for (let i = 0; i < 40 && !s.fireworks; i++) { s.day += 5; s.events.length = 0; fireworksStep(s); } };
  s.wars.length = 0; s.day = FIREWORKS_FIRST; clear(); wait(); expect(s.fireworks).toBeDefined(); s.day += FIREWORKS_DAYS + 1; fireworksStep(s); expect(s.fireworks).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.fireworks).toBeUndefined();
});
