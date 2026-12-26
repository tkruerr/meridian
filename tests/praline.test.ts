// Das letzte Praliné: jede Runde ist zu gewinnen, der Gast wird klüger, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openPraline, PRALINE_DAYS, PRALINE_FIRST, PRALINE_PLAN, PRALINE_REL, PRALINE_STAB, pralineReply, pralineStep, pralineTurn, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('POL'), k = s.countries[p], go = (take: number) => applyCommand(s, p, { t: 'praline', take });
const best = (left: number) => (left - 1) % 4 || 1;
it('Wer richtig rechnet, gewinnt jede Runde', () => {
  PRALINE_PLAN.forEach((n, round) => { for (let seed = 0; seed < 100; seed++) { let left: number = n, end = ''; while (!end) { const q = pralineTurn(left, best(left), seed, round); left = q.left; end = q.end; } expect(end).toBe('won'); } });
});
it('Der Gast nimmt nie zu viel und wird von Runde zu Runde klüger', () => {
  const wins = [0, 0, 0];
  for (let seed = 0; seed < 300; seed++) PRALINE_PLAN.forEach((n, round) => { let left: number = n, end = '', i = 0; while (!end) { const take = Math.min(left, 1 + ((seed * 7 + i++ * 5) % 3)), q = pralineTurn(left, take, seed, round); expect(q.left).toBeGreaterThanOrEqual(0); left = q.left; end = q.end; } if (end === 'won') wins[round]++; });
  expect(wins[0]).toBeGreaterThan(wins[2]); expect(pralineReply(4, 5, 0)).toBe(3); expect(pralineReply(8, 5, 2)).toBe(3); expect(pralineReply(1, 9, 2)).toBe(1);
});
it('Der Lohn folgt den gewonnenen Runden, auch Verlieren macht Freunde', () => {
  for (const won of [0, 1, 2, 3]) {
    k.stab = 50; openPraline(s, foe, 7); expect(loadGame(saveGame(s)).praline).toEqual(s.praline); expect(go(0)).toBe(false); expect(go(4)).toBe(false); expect(go(1.5)).toBe(false);
    for (let i = 0; i < 60 && s.praline; i++) { const x = s.praline, l = x.left; expect(go(x.round < won ? best(l) : l < 4 ? l : [1, 2, 3].find((q) => (l - q) % 4 !== 1)!)).toBe(true); }
    expect(s.praline).toBeUndefined(); expect(k.stab).toBe(50 + PRALINE_STAB[won]); expect(s.events.at(-1)).toMatchObject({ type: 'praline', how: 'done', foe, n: Math.max(1, won) });
  }
  expect(Math.min(...PRALINE_REL)).toBeGreaterThan(0); openPraline(s, foe, 4); go(-1); expect(s.praline).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(PRALINE_FIRST / 5) * 5 + 61, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.pralineNext; }; s.wars.length = 0; s.day = day; clear(); pralineStep(s); expect(s.praline).toBeDefined(); s.day += PRALINE_DAYS + 1; pralineStep(s); expect(s.praline).toBeUndefined();
  s.day = day; declareWar(s, p, foe); clear(); pralineStep(s); expect(s.praline).toBeUndefined();
});
