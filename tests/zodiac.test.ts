// Sternwarte: Jedes Bild liegt mit Abstand am Himmel, Fehler kosten Punkte, nach dreien geht es weiter, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openZodiac, saveGame, ZODIAC, ZODIAC_DAYS, ZODIAC_FAKES, ZODIAC_FIRST, ZODIAC_STAB, zodiacScore, zodiacSky, zodiacStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'zodiac', pick });
it('Alle Sterne sind da, haben Abstand und liegen im Bild', () => {
  ZODIAC.forEach((list, r) => { const seen = new Set<string>(); for (let seed = 0; seed < 300; seed++) { const { form, stars } = zodiacSky(seed, r); seen.add(form.id); expect(stars.length).toBe(form.at.length + ZODIAC_FAKES[r]);
    stars.forEach(([x, y], i) => { expect(x).toBeGreaterThanOrEqual(-0.8); expect(x).toBeLessThanOrEqual(10.8); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(7.8); for (let q = 0; q < i; q++) expect(Math.hypot((stars[q][0] - x) * 41, (stars[q][1] - y) * 34)).toBeGreaterThan(44); }); } expect(seen.size).toBe(list.length); });
});
const run = (slips: number) => { const x = s.zodiac!, r = x.round, n = zodiacSky(x.seed, r).form.at.length; for (let i = 0; i < slips; i++) expect(go(n)).toBe(true); if (slips < 3) for (let i = 1; i < n; i++) expect(go(i)).toBe(true); };
it('Zwei Punkte ohne Fehler, einer mit Fehlern, keiner nach dreien', () => {
  expect([0, 2, 3, 4, 5, 6].map(zodiacScore)).toEqual([1, 1, 2, 2, 3, 3]);
  k.stab = 50; openZodiac(s, 7); expect(go(0)).toBe(false); expect(go(99)).toBe(false); expect(go(1)).toBe(true); expect(go(-1)).toBe(false); expect(go(1)).toBe(false); expect(loadGame(saveGame(s)).zodiac).toEqual(s.zodiac); const x = s.zodiac!; for (let i = 2; x.round === 0; i++) expect(go(i)).toBe(true);
  run(0); run(0); expect(s.zodiac).toBeUndefined(); expect(k.stab).toBe(50 + ZODIAC_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'zodiac', how: 'done', n: 3 });
  openZodiac(s, 7); const y = s.zodiac!; run(3); expect(y).toMatchObject({ round: 1, pts: 0, pos: 1, slips: 0 }); run(2); expect(y).toMatchObject({ round: 2, pts: 1 }); run(0); expect(y).toMatchObject({ pts: 3, done: 2 });
  openZodiac(s, 4); expect(go(-1)).toBe(true); expect(s.zodiac).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(ZODIAC_FIRST / 5) * 5 + 60, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.zodiacNext; }; s.wars.length = 0; s.day = day; clear(); zodiacStep(s); expect(s.zodiac).toBeDefined(); s.day += ZODIAC_DAYS + 1; zodiacStep(s); expect(s.zodiac).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); zodiacStep(s); expect(s.zodiac).toBeUndefined();
});
