// Schneeballschlacht: Verstecke, Wertung, im Winter Schnee, im Sommer Wasser, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSnowball, saveGame, SNOWBALL_CLUES, SNOWBALL_DAYS, SNOWBALL_STAB, snowballScore, snowballSpot, snowballStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('POL'), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'snowball', at });
it('Versteck, Start, Zwischenhalt und Hund liegen immer an verschiedenen Mauern', () => {
  const seen = new Set<number>(); for (let seed = 0; seed < 200; seed++) SNOWBALL_CLUES.forEach((_, i) => { const q = snowballSpot(seed, i); expect([q.at, q.from, q.via, q.dog].sort()).toEqual([0, 1, 2, 3]); seen.add(q.at); }); expect(seen.size).toBe(4);
});
it('Mehr Treffer bringen mehr, und auch Danebenwerfen macht Freunde', () => {
  s.cupOff = true;
  for (const hits of [0, 1, 2, 3, 4, 5]) {
    k.stab = 50; openSnowball(s, foe, 7); expect(loadGame(saveGame(s)).snowball).toEqual(s.snowball); expect(go(4)).toBe(false); expect(go(0.5)).toBe(false);
    for (let i = 0; s.snowball; i++) { const { at } = snowballSpot(7, i); expect(go(i < hits ? at : (at + 1) % 4)).toBe(true); }
    const n = snowballScore(hits); expect(k.stab).toBe(50 + SNOWBALL_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'snowball', how: 'done', foe, n });
  }
  expect([0, 2, 4].map(snowballScore)).toEqual([1, 2, 3]); openSnowball(s, foe, 4); go(-1); expect(s.snowball).toBeUndefined();
});
it('Im Winter Schnee, im Sommer Wasserbomben, nur im Frieden, und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.snowballNext; }, at = (day: number) => { s.day = day; clear(); delete s.snowball; snowballStep(s); return !!s.snowball; }, kit = (day: number) => (at(day) ? s.snowball!.kit ?? 0 : -1);
  s.wars.length = 0; const days = Array.from({ length: 146 }, (_, i) => i * 5 + 2).filter((d) => kit(d) === 0), hot = Array.from({ length: 146 }, (_, i) => i * 5 + 2).filter((d) => kit(d) === 1), month = (d: number) => new Date(Date.UTC(2026, 0, 1 + d)).getUTCMonth(); expect(hot.length).toBeGreaterThan(3); for (const d of hot) expect([5, 6, 7]).toContain(month(d)); expect(days.length).toBeGreaterThan(3); for (const d of days) expect([10, 11, 0, 1, 2]).toContain(new Date(Date.UTC(2026, 0, 1 + d)).getUTCMonth());
  expect(at(days[days.length - 1])).toBe(true); s.day += SNOWBALL_DAYS + 1; snowballStep(s); expect(s.snowball).toBeUndefined();
  declareWar(s, p, foe); expect(at(days[days.length - 1])).toBe(false);
});
