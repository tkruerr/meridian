// Gänsealarm: Nie stecken zwei Köpfe hinter derselben Hecke, der Gärtner kommt selten, und wer fast alle Gänse verscheucht, bekommt die volle Belohnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GEESE_BEDS, GEESE_DAYS, GEESE_FIRST, GEESE_N, GEESE_STAB, geeseAt, geeseScore, geeseShow, geeseStep, loadGame, openGeese, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (got: number | null, oops = 0) => applyCommand(s, p, { t: 'geese', got, oops });
it('Jeder Kopf hat seine Hecke und genug Zeit', () => {
  for (let seed = 0; seed < 400; seed++) {
    const m = geeseShow(seed); expect(m.list).toHaveLength(GEESE_N); expect(m.end).toBeGreaterThan(20); expect(m.end).toBeLessThan(38); expect(GEESE_N - m.geese).toBeGreaterThan(2); expect(GEESE_N - m.geese).toBeLessThan(7); expect(m.list.slice(0, 4).some((q) => q.man)).toBe(false);
    m.list.forEach((q, i) => { expect(q.bed).toBeLessThan(GEESE_BEDS); expect(q.up).toBeGreaterThan(1.2); expect(geeseAt(m, q.bed, q.at + 0.1, [])).toBe(i); expect(geeseAt(m, q.bed, q.at + 0.1, [i])).toBe(-1); expect(m.list.filter((w) => w.at <= q.at && w.at + w.up > q.at).length).toBeLessThan(5); });
  }
});
it('Belohnung nach Gänsen und Gärtner', () => {
  expect([geeseScore(0, 0), geeseScore(1, 1), geeseScore(4, 0), geeseScore(3, 3), geeseScore(10, 0)]).toEqual([3, 3, 2, 2, 1]); k.stab = 50; openGeese(s, 7); const m = geeseShow(7); expect(loadGame(saveGame(s)).geese).toEqual(s.geese); expect(go(m.geese + 1)).toBe(false); expect(go(3, -1)).toBe(false);
  expect(go(m.geese)).toBe(true); expect(s.geese).toBeUndefined(); expect(k.stab).toBe(50 + GEESE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'geese', how: 'done', n: 3 }); openGeese(s, 4); expect(go(null)).toBe(true); expect(s.geese).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.geeseNext; }, wait = () => { for (let i = 0; i < 40 && !s.geese; i++) { s.day += 5; s.events.length = 0; geeseStep(s); } };
  s.wars.length = 0; s.day = GEESE_FIRST; clear(); wait(); expect(s.geese).toBeDefined(); s.day += GEESE_DAYS + 1; geeseStep(s); expect(s.geese).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.geese).toBeUndefined();
});
