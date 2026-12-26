// Nachbarschaftspokal: zählen, Pokal nach zwei Siegen, Einladung zur Revanche, Übungsspiele zählen nicht, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CUP_IDS, CUP_WAIT, cupGuests, cupWhy, BIKE_STAB, bikeBest, bikeLeg, bikeRoute, bikeRun, createGame, CUP_REL, CUP_STAB, cupOf, cupRivals, cupScore, kickFoe, loadGame, noteCup, openBike, relation, saveGame, type GameEvent } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p];
const note = (e: GameEvent): GameEvent[] => { s.events.length = 0; s.events.push(e); noteCup(s, 0); return [...s.events]; };
it('Sieg, Niederlage und Unentschieden je Spiel', () => {
  expect(cupOf({ type: 'kick', how: 'won', foe })).toBe('won'); expect(cupOf({ type: 'kick', how: 'start', foe })).toBeNull(); expect(([3, 2, 1] as const).map((n) => cupOf({ type: 'bike', how: 'done', foe, n }))).toEqual(['won', 'draw', 'lost']); expect(cupOf({ type: 'quiz', how: 'done', n: 4 } as GameEvent)).toBeNull();
});
it('Zwei Siege holen den Pokal, danach beginnt ein neuer', () => {
  k.stab = 50; const rel = relation(s, p, foe); expect(note({ type: 'kick', how: 'won', foe })).toHaveLength(1); note({ type: 'four', how: 'done', foe, n: 1 }); note({ type: 'curl', how: 'done', foe, n: 2 }); expect(cupScore(s, foe)).toEqual({ w: 1, l: 1 }); expect(cupRivals(s, [foe, 1])).toEqual([foe]); expect(loadGame(saveGame(s)).cups).toEqual(s.cups); expect(k.stab).toBe(50);
  expect(note({ type: 'snowball', how: 'done', foe, n: 3 })[0]).toEqual({ type: 'cup', how: 'won', foe }); expect(k.stab).toBe(50 + CUP_STAB); expect(relation(s, p, foe)).toBeCloseTo(Math.min(100, rel + CUP_REL)); expect(s.cupsWon).toBe(1); expect(s.cupLast).toMatchObject({ w: 2, l: 1, end: 'won' }); expect(cupScore(s, foe)).toEqual({ w: 0, l: 0 });
  note({ type: 'floe', how: 'done', foe, n: 1 }); expect(note({ type: 'kick', how: 'lost', foe })[0]).toMatchObject({ how: 'lost' }); expect(k.stab).toBe(50 + CUP_STAB); s.cupOff = true; note({ type: 'kick', how: 'won', foe }); expect(cupScore(s, foe).w).toBe(0); delete s.cupOff;
});
it('Ein echtes Radrennen zählt mit, und offene Rivalen laden öfter ein', () => {
  k.stab = 50; delete s.cupLast; openBike(s, foe, 7); const r = bikeRoute(7); for (let i = 0; i < r.length; i++) { const now = bikeRun(r, s.bike!.paces), v = [0, 1, 2].find((q) => { const n = bikeLeg(now, r[i], q); return n && n.way + bikeBest(r, i + 1, n.power) === now.way + bikeBest(r, i, now.power); })!; expect(applyCommand(s, p, { t: 'bike', pace: v })).toBe(true); }
  expect(s.cupLast).toMatchObject({ id: 'bike', how: 'won', w: 1 }); expect(k.stab).toBe(50 + BIKE_STAB[3]);
  const often = (): number => { let n = 0; for (let d = 0; d < 200; d++) { s.day = 100 + d * 5; if (kickFoe(s) === foe) n++; } return n; }, much = often(); s.cups = {}; expect(much).toBeGreaterThan(often() + 50);
});
it('Selbst herausfordern: Pause, kein zweites Spiel zugleich, nicht im Krieg', () => {
  for (const id of CUP_IDS) delete s[id]; delete s.cupNext; s.wars.length = 0; s.warMatrix.fill(0); s.cups = { [foe]: { w: 1, l: 0 } }; const list = cupGuests(s), ask = (c: number) => applyCommand(s, p, { t: 'cup', foe: c });
  expect(list[0]).toBe(foe); expect(list.length).toBeLessThanOrEqual(4); expect(ask(p)).toBe(false); expect(ask(foe)).toBe(true); const id = CUP_IDS.find((q) => s[q])!; expect(s[id]!.foe).toBe(foe); expect(cupWhy(s)).toBe('busy'); expect(ask(foe)).toBe(false);
  delete s[id]; expect(cupWhy(s)).toBe('wait'); s.day += CUP_WAIT; expect(cupWhy(s)).toBe(''); declareWar(s, p, foe); expect(cupWhy(s)).toBe('war'); expect(ask(foe)).toBe(false);
});
