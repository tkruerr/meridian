// Drahtseilakt: Ohne Gegensteuern fällt jeder, mit ruhiger Hand und normaler Reaktionszeit kommt man hinüber, und Rechnen in Stücken ergibt dasselbe wie am Stück.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, type Lean, loadGame, openRope, ROPE_DAYS, ROPE_FIRST, ROPE_GUST, ROPE_GUSTS, ROPE_KICK, ROPE_NETS, ROPE_STAB, ropeAt, ropeFall, ropeScore, ropeStep, ropeWind, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (falls: number | null) => applyCommand(s, p, { t: 'rope', falls });
/** Eine Hand, die alle wait Sekunden hinschaut, sieht, was vor delay Sekunden war, und dann tippt */
const walk = (seed: number, wait: number, delay: number, tap = true): number => { let l: Lean = { a: 0, v: 0 }, falls = 0, next = 0; const seen: Lean[] = []; for (let i = 0; i < (ROPE_GUSTS * ROPE_GUST) / 0.05; i++) { const t = i * 0.05; l = ropeAt(l, ropeWind(seed, Math.floor(t / ROPE_GUST)), 0.05); seen.push(l); const old = seen[seen.length - 1 - Math.round(delay / 0.05)]; if (tap && old && t >= next && Math.abs(old.a + 0.55 * old.v) > 0.16) { l = { a: l.a, v: l.v - Math.sign(old.a + 0.55 * old.v) * ROPE_KICK }; next = t + wait; } if (Math.abs(l.a) >= 1) { falls++; l = { a: 0, v: 0 }; seen.length = 0; } } return falls; };
it('Schaffbar mit ruhiger Hand, aber nicht ohne', () => {
  let sum = 0; for (let seed = 0; seed < 200; seed++) { expect(walk(seed, 0.45, 0.25)).toBe(0); sum += walk(seed, 0.6, 0.4); expect(walk(seed, 9, 9, false)).toBeGreaterThan(2); } expect(sum / 200).toBeLessThan(1);
  const l = { a: 0.2, v: -0.1 }, one = ropeAt(l, 0.2, 1.2), two = ropeAt(ropeAt(l, 0.2, 0.5), 0.2, 0.7); expect(two.a).toBeCloseTo(one.a, 9); expect(two.v).toBeCloseTo(one.v, 9); expect(ropeFall({ a: 0.5, v: 0 }, 0, 9)).toBeGreaterThan(0.9); expect(ropeFall({ a: 0, v: 0 }, 0, 2)).toBe(2);
});
it('Belohnung nach Stürzen', () => {
  expect([0, 1, 2, 3].map(ropeScore)).toEqual([3, 2, 2, 1]); k.stab = 50; openRope(s, 7); expect(loadGame(saveGame(s)).rope).toEqual(s.rope); expect(go(ROPE_NETS + 1)).toBe(false); expect(go(-1)).toBe(false);
  expect(go(0)).toBe(true); expect(s.rope).toBeUndefined(); expect(k.stab).toBe(50 + ROPE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'rope', how: 'done', n: 3 }); openRope(s, 4); expect(go(null)).toBe(true); expect(s.rope).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.ropeNext; }, wait = () => { for (let i = 0; i < 40 && !s.rope; i++) { s.day += 5; s.events.length = 0; ropeStep(s); } };
  s.wars.length = 0; s.day = ROPE_FIRST; clear(); wait(); expect(s.rope).toBeDefined(); s.day += ROPE_DAYS + 1; ropeStep(s); expect(s.rope).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.rope).toBeUndefined();
});
