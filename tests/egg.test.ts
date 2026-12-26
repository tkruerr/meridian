// Ostereier suchen: Osterdatum, Verstecke, Hinweise, lösbar mit Nachdenken, Lohn, kommt nur zu Ostern, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, EGG_DAYS, EGG_H, EGG_MISS, EGG_N, EGG_STAB, EGG_W, easter, eggGrade, eggLeft, eggMiss, eggNear, eggSpots, eggStep, eggSteps, loadGame, openEgg, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (cell: number) => applyCommand(s, p, { t: 'egg', cell }), ALL = EGG_W * EGG_H;
it('Ostern fällt auf den richtigen Tag', () => { for (const d of ['2026-04-05', '2027-03-28', '2024-03-31', '1914-04-12', '1943-04-25']) expect(new Date(easter(+d.slice(0, 4))).toISOString().slice(0, 10)).toBe(d); });
it('Vier Eier, nie nebeneinander, und die Hinweise stimmen auch nach einem Fund', () => {
  for (let seed = 0; seed < 200; seed++) { const l = eggSpots(seed); expect(new Set(l).size).toBe(EGG_N); for (const a of l) for (const b of l) if (a !== b) expect(eggSteps(a, b)).toBeGreaterThan(1); expect(eggNear(seed, [l[0]], l[0])).toBe(Math.min(...l.slice(1).map((e) => eggSteps(e, l[0])))); }
});
it('Mit Nachdenken gibt es meistens zwei oder drei Sterne, mit Raten selten', () => {
  const play = (think: boolean): number => { let sum = 0; for (let seed = 0; seed < 150; seed++) {
    const tried: number[] = []; let turn = 0;
    while (eggLeft(seed, tried).length && eggMiss(seed, tried) < EGG_MISS) {
      const free = Array.from({ length: ALL }, (_, i) => i).filter((i) => !tried.includes(i)), hints = tried.filter((c) => !eggSpots(seed).includes(c)).map((c) => [c, eggNear(seed, tried, c)]);
      const can = think ? free.filter((c) => hints.every(([h, n]) => eggSteps(h, c) >= n)) : free, rank = (c: number): number => (think ? hints.filter(([h, n]) => eggSteps(h, c) === n).length * 10 : 0) + ((Math.imul(c * 31 + seed * 17 + turn, 0x9e3779b1) >>> 28) % 10) / 10;
      tried.push(can.sort((a, b) => rank(b) - rank(a))[0]); turn++;
    }
    sum += eggGrade(eggMiss(seed, tried)); } return sum / 150; };
  const smart = play(true), blind = play(false); expect(smart).toBeGreaterThan(2.2); expect(blind).toBeLessThan(1.4);
});
it('Lohn, Speichern und Absage', () => {
  k.stab = 50; openEgg(s, 7); const l = eggSpots(7), wrong = Array.from({ length: ALL }, (_, i) => i).find((i) => !l.includes(i))!; expect(go(wrong)).toBe(true); expect(go(wrong)).toBe(false); expect(go(30)).toBe(false); expect(loadGame(saveGame(s)).egg).toEqual(s.egg);
  for (const c of l) expect(go(c)).toBe(true); expect(s.egg).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ type: 'egg', how: 'done', n: 3 }); expect(k.stab).toBe(50 + EGG_STAB[3]);
  openEgg(s, 7); for (let i = 0; s.egg; i++) if (!l.includes(i)) go(i); expect(s.events.at(-1)).toMatchObject({ type: 'egg', n: 1 }); const n = s.events.length + 1; openEgg(s, 7); go(-1); expect(s.egg).toBeUndefined(); expect(s.events).toHaveLength(n);
});
it('Kommt einmal im Jahr zu Ostern, nur im Frieden', () => {
  const day = (d: string) => Math.round((Date.parse(d) - Date.parse(s.startDate)) / 864e5), at = (d: string): boolean => { s.day = day(d); delete s.egg; delete s.asked; s.events.length = 0; eggStep(s); return !!s.egg; };
  delete s.eggNext; delete s.relSeed; expect(at('2026-07-05')).toBe(false); expect(at('2026-04-01')).toBe(true); s.day += EGG_DAYS + 1; eggStep(s); expect(s.egg).toBeUndefined(); expect(at('2026-04-16')).toBe(false); expect(at('2027-03-25')).toBe(true);
  delete s.eggNext; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); expect(at('2027-03-25')).toBe(false);
});
