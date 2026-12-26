// Flucht bei Nacht: Jede Etappe ist zu schaffen, Wertung und Rückhalt, Ertapptwerden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FLEE_AID, FLEE_CAUGHT, FLEE_DAYS, FLEE_MOVES, FLEE_STAGES, FLEE_W, fleeCell, fleeLevel, fleeLit, fleeMoves, fleeSeen, fleeStep, fleeTo, fleeWay, loadGame, openFlee, saveGame, type FleeAct } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), go = (act: FleeAct | -1) => applyCommand(s, p, { t: 'flee', act });
const begin = (seed: number) => { s.events.length = 0; s.exile = { from: s.day, base: 1, support: 20, arms: 0, next: s.day }; openFlee(s, seed); };
it('Jede Etappe hat einen ungesehenen Weg, der mehr verlangt als geradeaus', () => {
  for (let seed = 0; seed < 300; seed++) { let sum = 0; for (let g = 0; g < FLEE_STAGES; g++) {
    const l = fleeLevel(seed, g), way = fleeWay(l, fleeCell(0, l.start), 0); sum += l.best; expect(way).toHaveLength(l.best); expect(l.best).toBeGreaterThan(FLEE_W - 1 + Math.abs(l.start - l.goal)); expect(l.guards).toHaveLength(2 + g);
    let at = fleeCell(0, l.start); way.forEach((a, i) => { expect(fleeMoves(at)).toContain(a); at = fleeTo(at, a); expect(fleeSeen(l, at, i + 1)).toBe(false); }); expect(at).toBe(fleeCell(FLEE_W - 1, l.goal));
    for (let i = 0; i < 6; i++) for (const c of fleeLit(l, i)) expect([1, 2, 3, 4]).toContain(c % FLEE_W); // Start und Ziel bleiben dunkel
  } expect(sum).toBeLessThan(FLEE_MOVES); }
});
it('Rückhalt nach ungesehener Flucht', () => {
  begin(11); expect(loadGame(saveGame(s)).flee).toEqual(s.flee);
  while (s.flee) { const x = s.flee, l = fleeLevel(x.seed, x.stage); expect(go(fleeWay(l, x.at, x.step)[0])).toBe(true); }
  expect(s.events).toEqual([{ type: 'flee', n: 3 }]); expect(s.exile!.support).toBe(20 + FLEE_AID[3]);
});
it('Wer ins Licht läuft, beginnt die Etappe neu; nach dem dritten Mal hilft der Heuwagen', () => {
  begin(5); let n = 0;
  for (let i = 0; i < FLEE_MOVES && s.flee; i++) { const x = s.flee, l = fleeLevel(x.seed, x.stage), start = fleeCell(0, l.start), bad = fleeMoves(x.at).find((a) => fleeSeen(l, fleeTo(x.at, a), x.step + 1)); go(bad ?? (x.at % FLEE_W < 3 ? 'right' : 'stay')); if (bad && s.flee) { expect(s.flee.at).toBe(start); expect(s.flee.caught).toBe(++n); } }
  expect(s.flee).toBeUndefined(); expect(n).toBe(FLEE_CAUGHT - 1); expect(s.events.at(-1)).toEqual({ type: 'flee', n: 0 }); expect(s.exile!.support).toBe(20);
  begin(5); go(-1); expect(s.flee).toBeUndefined(); expect(s.events).toHaveLength(0);
  begin(5); s.day += FLEE_DAYS + 1; fleeStep(s); expect(s.flee).toBeUndefined();
});
