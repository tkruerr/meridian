// Kunstschätze retten: lösbar und knifflig, Wertung, Lohn, Beginn einige Tage nach der Hauptstadt, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, MUSEUM_GAP, MUSEUM_N, MUSEUM_REL, MUSEUM_ROOM, MUSEUM_SIZE, MUSEUM_STAB, MUSEUM_WAIT, museumBest, museumHearts, museumOpen, museumRoom, museumStars, museumStep, museumWorth, noteMuseum, openMuseum, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { noteCapture } from '../src/sim/capture';
import { relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), f = id('POL'), k = s.countries[p];
const all = Array.from({ length: 1 << MUSEUM_N }, (_, i) => i), best = (h: number[]) => all.find((i) => museumRoom(i) <= MUSEUM_ROOM && museumWorth(h, i) === museumBest(h))!, go = (pack: number) => applyCommand(s, p, { t: 'museum', pack });
const city = s.cities!.findIndex((c) => c.cell === s.countries[f].capital), start = (seed: number) => { delete s.museumNext; delete s.museum; noteMuseum(s, city, f); s.museum!.seed = seed; openMuseum(s); };
it('Nie passt alles, und blindes Greifen reicht selten', () => {
  let sly = 0; for (let seed = 0; seed < 300; seed++) { const h = museumHearts(seed); expect(h.every((v) => v >= 1 && v <= 9)).toBe(true); expect(museumStars(h, best(h))).toBe(3); expect(museumStars(h, 1 << 5)).toBe(0); let pack = 0; for (const i of [...h.keys()].sort((a, b) => h[b] - h[a])) if (museumRoom(pack | 1 << i) <= MUSEUM_ROOM) pack |= 1 << i; if (museumStars(h, pack) < 3) sly++; }
  expect(sly).toBeGreaterThan(280); expect(MUSEUM_SIZE.reduce((a, b) => a + b, 0)).toBeGreaterThan(MUSEUM_ROOM * 1.5);
});
it('Beginnt einige Tage nach der Hauptstadt', () => {
  declareWar(s, p, f); s.owner[s.cities![city].cell] = p; delete s.asked; noteCapture(s, city, f, p); expect(s.capture?.capital).toBe(true); expect(s.museum?.foe).toBe(f); expect(museumOpen(s)).toBe(false); expect(go(1)).toBe(false); museumStep(s); expect(museumOpen(s)).toBe(false);
  s.day += MUSEUM_WAIT; s.events.length = 0; museumStep(s); expect(museumOpen(s)).toBe(true); expect(s.events.at(-1)).toMatchObject({ type: 'museum', how: 'start', foe: f }); expect(loadGame(saveGame(s)).museum).toEqual(s.museum);
  s.owner[s.cities![city].cell] = f; museumStep(s); expect(s.museum).toBeUndefined(); s.owner[s.cities![city].cell] = p; noteMuseum(s, city, f); expect(s.museum).toBeUndefined(); s.day += MUSEUM_GAP; noteMuseum(s, city, f); expect(s.museum).toBeDefined();
});
it('Wertung und Lohn', () => {
  start(4); expect(go(255)).toBe(false); expect(go(0)).toBe(false); expect(go(1.5)).toBe(false); k.stab = 50; k.threat = 30; const r = relation(s, p, f); expect(go(best(museumHearts(4)))).toBe(true);
  expect(s.museum).toBeUndefined(); expect(k.stab).toBe(50 + MUSEUM_STAB[3]); expect(k.threat).toBe(26); expect(relation(s, p, f) - r).toBe(MUSEUM_REL[3]); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 3 });
  const n = s.events.length; start(5); go(-1); expect(s.museum).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
