// Jahrmarkt: drei Buden, Punkte nach Abstand, jede Bude hat einen genauen Augenblick, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FAIR_BOOTHS, FAIR_DAYS, FAIR_FIRST, FAIR_ROUNDS, FAIR_STAB, fairBooths, fairPoints, fairScore, fairStep, loadGame, openFair, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { fairClock } from '../src/ui/fair';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (off: number | null) => applyCommand(s, p, { t: 'fair', off });
it('Je näher am Augenblick, desto mehr Punkte', () => {
  expect([0, -12, 13, -30, 31, 55, 56, -100].map(fairPoints)).toEqual([3, 3, 2, 2, 1, 1, 0, 0]); expect([0, 3, 4, 6, 7, 9].map(fairScore)).toEqual([1, 1, 2, 2, 3, 3]);
  for (const [l, n] of [[[0, 5, -9], 3], [[20, -40, 40], 2], [[90, -90, 80], 1]] as const) { k.stab = 50; openFair(s); expect(go(101)).toBe(false); expect(go(0.5)).toBe(false); for (const off of l) { expect(loadGame(saveGame(s)).fair).toEqual(s.fair); expect(go(off)).toBe(true); } expect(s.fair).toBeUndefined(); expect(k.stab).toBe(50 + FAIR_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'fair', how: 'done', n }); }
  openFair(s); go(null); expect(s.fair).toBeUndefined();
});
it('An jeder Bude kommt der genaue Augenblick alle paar Sekunden, lang genug zum Reagieren', () => {
  for (let booth = 0; booth < FAIR_BOOTHS; booth++) { let last = 0, wait = 0, run = 0, long = 0; for (let b = 0; b < 30; b += 0.02) { const v = fairClock(booth, b); expect(Number.isInteger(v) && Math.abs(v) <= 100).toBe(true); if (fairPoints(v) === 3) { last = b; run += 0.02; long = Math.max(long, run); } else run = 0; wait = Math.max(wait, b - last); } expect(wait).toBeLessThan(4); expect(long).toBeGreaterThan(0.08); }
});
it('Jeder Jahrmarkt hat drei verschiedene Buden, und alle kommen vor', () => {
  const seen = new Set<number>(), rows = new Set<string>(); for (let seed = 0; seed < 200; seed++) { const l = fairBooths(seed); expect(new Set(l).size).toBe(FAIR_ROUNDS); l.forEach((i) => seen.add(i)); rows.add(l.join()); }
  expect(seen.size).toBe(FAIR_BOOTHS); expect(rows.size).toBeGreaterThan(60); expect(fairBooths()).toEqual([0, 1, 2]);
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  s.day = Math.ceil(FAIR_FIRST / 5) * 5 + 30 + 1; delete s.fairNext; s.wars.length = 0; const clear = () => { delete s.asked; delete s.adventure; delete s.tales; }; clear(); fairStep(s); expect(s.fair).toBeDefined(); s.day += FAIR_DAYS + 1; fairStep(s); expect(s.fair).toBeUndefined();
  s.day = Math.ceil(FAIR_FIRST / 5) * 5 + 30 + 1; delete s.fairNext; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); fairStep(s); expect(s.fair).toBeUndefined();
});
