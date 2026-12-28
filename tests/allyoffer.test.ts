// Bots bieten dem Spieler Bündnisse an: nicht zu oft, nicht zweimal hintereinander dasselbe Land, und mit Grund.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, loadGame, saveGame, tick } from '../src/sim';
import { ALLY_ASK_FIRST, ALLY_ASK_GAP, seekAlliance } from '../src/sim/ai-diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Ein bedrohtes Land fragt den Spieler, danach ist lange Ruhe, und dasselbe Land fragt nicht gleich wieder', () => {
  let s = createGame(scn, 4);
  const id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), by = id('CZE'), foe = id('SVK');
  tick(s);
  s.countries[foe].threat = 60;
  for (const c of s.countries) if (c.id !== p && c.id !== by && c.id !== foe) c.neutral = 0; // nur der Spieler kommt als Partner in Frage
  const n = s.countries.length; s.relations[p * n + by] = s.relations[by * n + p] = 60;
  const asked = () => { s.events.length = 0; seekAlliance(s, by, foe); return s.events.filter((e) => e.type === 'allianceOffer').length; };
  s.day = ALLY_ASK_FIRST - 1; delete s.asked; expect(asked()).toBe(0);
  s.day = ALLY_ASK_FIRST; expect(asked()).toBe(1);
  expect(s.allyAsk).toEqual({ by, foe, at: s.day });
  s = loadGame(saveGame(s));
  s.day += ALLY_ASK_GAP - 1; expect(asked()).toBe(0);
  s.day += 5; expect(asked()).toBe(0); // schon einmal abgelehnt
  s.allyAsk!.by = id('DEU'); expect(asked()).toBe(1);
  s.allyAsk!.at = 0; s.allyAsk!.by = id('DEU'); s.asked = s.day - 1; expect(asked()).toBe(0); // eben erst etwas anderes gefragt
});
