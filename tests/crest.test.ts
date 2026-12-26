// Bündnisflagge: Wünsche, drei Schritte, Lohn, bleibt gespeichert, Beginn mit dem Bündnis, Abstand.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CREST_DAYS, CREST_GAP, CREST_PARTS, CREST_REL, CREST_STAB, createGame, crestStep, crestWish, loadGame, openCrest, saveGame } from '../src/sim';
import { formAlliance, relation } from '../src/sim/diplomacy';
import { crestInk } from '../src/ui/crest';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), f = id('POL'), k = s.countries[p];
const go = (v: number) => applyCommand(s, p, { t: 'crest', v });
it('Jeder Wunsch kommt vor und ist wählbar', () => { for (let i = 0; i < 3; i++) expect(new Set(Array.from({ length: 300 }, (_, n) => crestWish(n * 53, i)))).toEqual(new Set(Array.from({ length: CREST_PARTS[i] }, (_, v) => v))); });
it('Drei Schritte, getroffene Wünsche zählen, die Flagge bleibt', () => {
  k.stab = 50; openCrest(s, f, 9); expect(go(6)).toBe(false); expect(go(0.5)).toBe(false); let r = relation(s, p, f);
  for (let i = 0; i < 3; i++) expect(go(crestWish(9, i))).toBe(true);
  expect(s.crest).toBeUndefined(); expect(k.stab).toBe(50 + CREST_STAB[3]); expect(relation(s, p, f) - r).toBe(CREST_REL[3]); expect(s.events.at(-1)).toMatchObject({ type: 'crest', how: 'done', n: 3 }); expect(loadGame(saveGame(s)).crests).toEqual({ [f]: [0, 1, 2].map((i) => crestWish(9, i)) });
  r = relation(s, p, f); openCrest(s, f, 9); for (let i = 0; i < 3; i++) go((crestWish(9, i) + 1) % CREST_PARTS[i]); expect(relation(s, p, f) - r).toBe(CREST_REL[0]);
  const n = s.events.length; openCrest(s, f); go(0); go(-1); expect(s.crest).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Kommt mit dem ersten Bündnis, je Land nur einmal', () => {
  delete s.crestNext; delete s.crests; s.alliances = []; s.events.length = 0; expect(formAlliance(s, p, f)).toBe(true); expect(s.crest?.foe).toBe(f); expect(s.events.map((e) => e.type)).toEqual(['allianceFormed', 'crest']);
  s.day += CREST_DAYS + 1; crestStep(s); expect(s.crest).toBeUndefined(); s.alliances = []; formAlliance(s, f, p); expect(s.crest).toBeUndefined();
  s.day += CREST_GAP; s.alliances = []; formAlliance(s, f, p); expect(s.crest?.foe).toBe(f); for (let i = 0; i < 3; i++) go(0); s.day += CREST_GAP; s.alliances = []; formAlliance(s, f, p); expect(s.crest).toBeUndefined();
});
it('Ähnliche Farben bleiben unterscheidbar', () => { expect(crestInk([200, 40, 40], [200, 40, 40])[1]).not.toBe('rgb(200,40,40)'); expect(crestInk([200, 40, 40], [20, 40, 200])[1]).toBe('rgb(20,40,200)'); });
