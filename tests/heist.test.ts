// Die gestohlene Krone: Spuren führen eindeutig zum Dieb, Kapitel mit Pause, Wertung, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, HEIST_CROWD, HEIST_DAYS, HEIST_FIRST, HEIST_LOOKS, HEIST_PAUSE, HEIST_PLACES, HEIST_SPOTS, HEIST_STAB, heistCrowd, heistFits, heistHeat, heistOpen, heistSpot, heistStep, heistThief, loadGame, openHeist, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'heist', at });
const miss = () => { const x = s.heist!, h = heistSpot(x.seed, x.step); for (let i = 0, n = 0; n < HEIST_LOOKS; i++) if (i !== h) { n++; expect(go(i)).toBe(true); } };
it('Alle drei Spuren zusammen passen nur zum Dieb', () => {
  const thieves = new Set<number>(), spots = new Set<number>();
  for (let seed = 0; seed < 300; seed++) { const all = heistCrowd(seed); expect(new Set(all.map(String)).size).toBe(HEIST_CROWD); expect(heistFits(seed, [true, true, true])).toEqual([heistThief(seed)]); expect(heistFits(seed, [false, true, true])).toHaveLength(3); expect(heistFits(seed, [])).toHaveLength(HEIST_CROWD); thieves.add(heistThief(seed)); for (let i = 0; i < HEIST_PLACES; i++) spots.add(heistSpot(seed, i)); }
  expect(thieves.size).toBe(HEIST_CROWD); expect(spots.size).toBe(HEIST_SPOTS); expect(heistHeat(0, 7)).toBe(4); expect(heistHeat(1, 5)).toBe(1);
});
it('Wer auf heiß und kalt achtet, findet jede Spur rechtzeitig', () => {
  for (let goal = 0; goal < HEIST_SPOTS; goal++) { let left = Array.from({ length: HEIST_SPOTS }, (_, i) => i), at = 1, n = 1; while (at !== goal) { const d = Math.min(3, heistHeat(at, goal)); left = left.filter((q) => q !== at && Math.min(3, heistHeat(at, q)) === d); at = left[0]; n++; } expect(n).toBeLessThanOrEqual(HEIST_LOOKS); }
});
it('Mit Spuren zum Ziel, die Kapitel kommen mit Pause', () => {
  s.day = 200; k.stab = 50; openHeist(s, 7); for (let i = 0; i < HEIST_PLACES; i++) { expect(heistOpen(s)).toBe(true); expect(go(8)).toBe(false); expect(go(heistSpot(7, i))).toBe(true); expect(heistOpen(s)).toBe(false); expect(go(0)).toBe(false); expect(loadGame(saveGame(s)).heist).toEqual(s.heist); s.day += HEIST_PAUSE - 1; heistStep(s); expect(heistOpen(s)).toBe(false); s.day += 7; s.events.length = 0; heistStep(s); expect(s.events).toEqual([{ type: 'heist', how: 'start', step: i + 1 }]); }
  expect(s.heist!.clue).toEqual([true, true, true]); expect(go(heistThief(7))).toBe(true); expect(s.heist).toBeUndefined(); expect(k.stab).toBe(50 + HEIST_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'heist', how: 'done', n: 3 });
});
it('Verpasste Spuren, falsche Verdächtige und Absage', () => {
  openHeist(s, 9, true); miss(); miss(); miss(); expect(s.heist!.clue).toEqual([false, false, false]); const t = heistThief(9), no = [0, 1, 2].filter((i) => i !== t);
  k.stab = 50; go(no[0]); expect(go(no[0])).toBe(false); go(t); expect(k.stab).toBe(50 + HEIST_STAB[2]); openHeist(s, 9, true); miss(); miss(); miss(); k.stab = 50; go(no[0]); go(no[1]); expect(s.heist).toBeUndefined(); expect(k.stab).toBe(50 + HEIST_STAB[1]); openHeist(s, 9); go(-1); expect(s.heist).toBeUndefined();
});
it('Beginnt nur im Frieden und verjährt', () => {
  const day = Math.ceil(HEIST_FIRST / 5) * 5 + 30, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.heistNext; }; s.wars.length = 0; s.day = day; clear(); heistStep(s); expect(heistOpen(s)).toBe(true); s.day += HEIST_DAYS + 1; heistStep(s); expect(s.heist).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 0 });
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); heistStep(s); expect(s.heist).toBeUndefined();
});
