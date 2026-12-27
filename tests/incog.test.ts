// Inkognito: fünf Begegnungen von jeder Art, das Ziel ist immer erreichbar, Verkleidung hilft, Entdeckung beendet den Tag, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, INCOG_DAYS, INCOG_FIRST, INCOG_FULL, INCOG_MEETS, INCOG_STAB, INCOG_STOPS, incogBest, incogDay, incogGain, incogGoal, incogScore, incogStep, loadGame, openIncog, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'incog', pick });
it('Jeder Tag hat fünf Begegnungen aus allen drei Arten', () => {
  const seen = new Set<string>(), won = [0, 0, 0];
  for (let seed = 0; seed < 200; seed++) {
    const d = incogDay(seed); seen.add(d.join()); expect(new Set(d).size).toBe(INCOG_STOPS); expect(new Set(d.map((i) => INCOG_MEETS[i].kind)).size).toBe(3);
    const best = [0, 1, 2].map((l) => incogBest(d, l)), goal = incogGoal(d); expect(goal).toBeGreaterThanOrEqual(4); best.forEach((v, l) => { if (v >= goal) won[l]++; });
    // Immer dieselbe Antwort reicht nicht: nur mutig fliegt auf, nur vorsichtig bringt nichts
    for (const l of [0, 1, 2]) { expect(d.reduce((n, i) => n + incogGain(i, 1, l)[1], 0)).toBeGreaterThanOrEqual(INCOG_FULL); expect(d.reduce((n, i) => n + incogGain(i, 2, l)[0], 0)).toBe(0); }
  }
  expect(seen.size).toBeGreaterThan(150); for (const n of won) expect(n).toBeGreaterThan(80); // keine Verkleidung ist die falsche
});
it('Verkleidung, Antworten und Wertung', () => {
  expect(incogGain(0, 1, 0)).toEqual([3, 2]); expect(incogGain(0, 1, 1)).toEqual([3, 3]); expect(incogGain(0, 2, 0)).toEqual([0, -1]); expect([incogScore(6, 6, false), incogScore(3, 6, false), incogScore(2, 6, false), incogScore(9, 6, true)]).toEqual([3, 2, 1, 1]);
  const day = incogDay(7), look = [0, 1, 2].sort((a, b) => incogBest(day, b) - incogBest(day, a))[0]; k.stab = 50; openIncog(s, 7); expect(go(3)).toBe(false); expect(go(look)).toBe(true); expect(s.incog!.at).toBe(0);
  for (let i = 0; i < INCOG_STOPS; i++) { const x = s.incog!; expect(loadGame(saveGame(s)).incog).toEqual(x); const act = [0, 1, 2].find((a) => { const [h, v] = incogGain(day[i], a, look), n = Math.max(0, x.sus + v); return n < INCOG_FULL && h + incogBest(day, look, i + 1, n) === incogBest(day, look, i, x.sus); })!; expect(go(act)).toBe(true); }
  expect(s.incog).toBeUndefined(); expect(k.stab).toBe(50 + INCOG_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'incog', how: 'done', n: 3 });
  k.stab = 50; openIncog(s, 7); go(0); for (let i = 0; s.incog; i++) { expect(i).toBeLessThan(INCOG_STOPS); go(1); } expect(k.stab).toBe(50 + INCOG_STAB[1]);
  openIncog(s, 4); expect(go(-1)).toBe(true); expect(s.incog).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(INCOG_FIRST / 5) * 5 + 57, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.incogNext; }; s.wars.length = 0; s.day = day; clear(); incogStep(s); expect(s.incog).toBeDefined(); s.day += INCOG_DAYS + 1; incogStep(s); expect(s.incog).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); incogStep(s); expect(s.incog).toBeUndefined();
});
