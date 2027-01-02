// Briefe von der Front: beginnen mit dem Krieg, richten sich nach der Lage, enden mit dem Wiedersehen, überstehen das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openPenpal, PENPAL_AGAIN, PENPAL_DAYS, PENPAL_LONG, PENPAL_REST, PENPAL_STAB, PENPAL_TOUR, PENPAL_WAR, penpalCost, penpalNow, penpalOpen, penpalScore, penpalStep, saveGame } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'penpal', pick }), run = (d: number) => { s.day += d; delete s.asked; s.events.length = 0; penpalStep(s); };
it('Der erste Brief kommt im Krieg, die nächsten nach der Lage', () => {
  s.day = 130; run(0); expect(s.penpal).toBeUndefined(); declareWar(s, p, foe); run(PENPAL_WAR - 1); expect(s.penpal).toBeUndefined(); run(1); expect(s.penpal?.open).toBe('first'); expect(s.penpal!.name).toBeTruthy(); expect(loadGame(saveGame(s)).penpal).toEqual(s.penpal);
  k.treasury = 0; expect(go(0)).toBe(false); k.treasury = 1e4; k.stab = 50; const v = penpalCost(s); expect(go(0)).toBe(true); expect(k.treasury).toBe(1e4 - v); expect(k.stab).toBe(51); expect(penpalOpen(s)).toBe(false); expect(go(1)).toBe(false);
  s.events = [{ type: 'cityTaken', city: 0, from: p, by: foe }]; delete s.asked; penpalStep(s); expect(penpalNow(s)).toBe('lost'); run(30); expect(s.penpal?.open).toBe('lost'); expect(s.events).toContainEqual({ type: 'penpal', how: 'start', kind: 'lost' });
  run(PENPAL_DAYS + 1); expect(s.penpal?.open).toBeUndefined(); expect(s.penpal!.gave).toEqual([{ kind: 'first', pick: 0 }, { kind: 'lost', pick: 2 }]); s.penpal!.since = s.day - PENPAL_LONG; expect(penpalNow(s)).toBe('long');
  makePeace(s, p, foe); run(1); run(3); expect(s.penpal?.open).toBe('home'); expect(go(1)).toBe(false); k.stab = 50; expect(go(0)).toBe(true); expect(s.penpal).toBeUndefined(); expect(k.stab).toBe(50 + PENPAL_STAB[2]); expect(s.events.at(-1)).toEqual({ type: 'penpal', how: 'done', n: 2 }); expect(s.penpalNext).toBe(s.day + PENPAL_REST);
});
it('Im Abenteuerbuch folgt ein Brief auf den anderen', () => {
  k.treasury = 1e5; for (const [pick, n] of [[0, 3], [1, 3], [2, 1]]) { openPenpal(s, 5, true); for (const kind of PENPAL_TOUR) { expect(s.penpal?.open).toBe(kind); expect(go(kind === 'home' ? 0 : pick)).toBe(true); } expect(s.penpal).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ how: 'done', n }); }
  expect(penpalScore([{ pick: 1 }, { pick: 2 }])).toBe(2);
});
it('Im zweiten Krieg schreibt derselbe Mensch eine neue Geschichte, im dritten ein anderer die erste', () => {
  delete s.penpal; delete s.penpalPast; k.treasury = 1e5; const names: string[] = [], again: boolean[] = [];
  for (let i = 0; i < 3; i++) { openPenpal(s, 4 + i); names.push(s.penpal!.name); again.push(!!s.penpal!.again); s.penpal!.open = 'home'; expect(go(0)).toBe(true); if (i === 1) expect(s.penpalNext).toBe(s.day + PENPAL_AGAIN); }
  expect(again).toEqual([false, true, false]); expect(s.penpalNext).toBe(s.day + PENPAL_REST); expect(names[1]).toBe(names[0]); expect(s.penpalPast).toEqual({ name: names[2], n: 3 }); expect(loadGame(saveGame(s)).penpalPast).toEqual(s.penpalPast);
});
