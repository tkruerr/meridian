import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, foeRatio, loadGame, lostShare, saveGame, tick, TIDE_LOST, TIDE_REST, tideFx, tideOdds, tideOpen, type GameState } from '../src/sim';
import { updateStats } from '../src/sim/state';
import { tideStep } from '../src/sim/tide';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
/** Ein starker Nachbar greift an, und der Spieler tut nichts, bis die Karte kommt. */
function start(foe = 'EGY', me = 'SAU'): { s: GameState; p: number; e: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = id(me), e = id(foe);
  s.player = p; for (let d = 0; d < 20; d++) tick(s);
  s.player = e; applyCommand(s, e, { t: 'declareWar', target: p }); s.player = p;
  for (let d = 0; d < 90 && !tideOpen(s); d++) tick(s);
  return { s, p, e };
}
it('Die Karte kommt, solange noch das meiste Land da ist, und übersteht das Speichern', () => {
  const { s, e } = start(); expect(tideOpen(s)).toBe(true); expect(s.tide!.foe).toBe(e); expect(lostShare(s)).toBeGreaterThanOrEqual(TIDE_LOST - 0.03); expect(lostShare(s)).toBeLessThan(0.4); expect(foeRatio(s)).toBeGreaterThan(1);
  expect(loadGame(saveGame(s)).tide).toEqual(s.tide);
});
it('Frieden beendet genau diesen Krieg', () => { const { s, p, e } = start(); expect(applyCommand(s, p, { t: 'tide', act: 'peace' })).toBe(true); expect(enemiesOf(s, p)).not.toContain(e); expect(tideOpen(s)).toBe(false); expect(applyCommand(s, p, { t: 'tide', act: 'peace' })).toBe(false); });
it('Alles nach vorn: Otto führt die Armeen, nach der Frist ist der Schwung vorbei', () => {
  const { s, p, e } = start(); expect(applyCommand(s, p, { t: 'tide', act: 'push' })).toBe(true); expect(enemiesOf(s, p)).toContain(e); expect(tideFx(s)?.dmg).toBeGreaterThan(0);
  const l = s.armies.filter((a) => a.owner === p && a.kind !== 'fleet'); expect(l.length).toBeGreaterThan(0); expect(l.every((a) => a.auto && a.focus === e)).toBe(true); s.day = s.tide!.fx! + 1; expect(tideFx(s)).toBeUndefined();
});
it('Standhalten: Ruhe bis zur nächsten Frage', () => { const { s, p } = start(), d = s.day; expect(applyCommand(s, p, { t: 'tide', act: 'no' })).toBe(true); for (let i = 0; i < 6; i++) { s.day++; tideStep(s); } expect(tideOpen(s)).toBe(false); expect(s.tide!.next).toBeGreaterThanOrEqual(d + TIDE_REST - 20); });
it('Endet der Krieg anders, verschwindet die Karte; der Außenminister verhandelt selbst', () => {
  const { s, p } = start(); s.wars = s.wars.filter((w) => w.a !== p && w.b !== p); s.day += (4 - (s.day % 3)) % 3; tideStep(s); expect(tideOpen(s)).toBe(false);
  const b = start(); delete b.s.tide; applyCommand(b.s, b.p, { t: 'deputy', area: 'abroad', on: true }); b.s.day += (4 - (b.s.day % 3)) % 3; tideStep(b.s); expect(tideOpen(b.s)).toBe(false);
});
it('Otto schätzt die Chance nach dem Kräfteverhältnis ein', () => { const { s, p, e } = start(), n = s.stats[p].armyStrength; s.stats[e].armyStrength = n * 1.2; expect(tideOdds(s)).toBe('good'); s.stats[e].armyStrength = n * 50; expect(tideOdds(s)).toBe('bad'); });
it('Wer stärker ist, wird nicht gefragt', () => { const { s, p } = start(); delete s.tide; updateStats(s); s.stats[p].armyStrength *= 100; s.day += (4 - (s.day % 3)) % 3; tideStep(s); expect(tideOpen(s)).toBe(false); });
it('Heimat zurückgeholt: Das Blatt hat sich gewendet, aber nur einmal', () => {
  const { s, p, e } = start(); applyCommand(s, p, { t: 'tide', act: 'push' }); s.day += (4 - (s.day % 3)) % 3; s.events = []; tideStep(s); expect(s.events).toHaveLength(0);
  for (let i = 0; i < s.owner.length; i++) if (s.core[i] === p) s.owner[i] = p; s.ownerVersion++; updateStats(s); tideStep(s);
  expect(s.events.filter((x) => x.type === 'tide')).toEqual([{ type: 'tide', how: 'won', foe: e, n: 8 }]); s.day += 3; tideStep(s); expect(s.events).toHaveLength(1);
});
it('Ist der Krieg vorbei, wartet niemand mehr auf die Wende', () => { const { s, p } = start(); applyCommand(s, p, { t: 'tide', act: 'no' }); s.wars = []; s.day += (4 - (s.day % 3)) % 3; tideStep(s); expect(s.tide!.hope).toBeUndefined(); });
