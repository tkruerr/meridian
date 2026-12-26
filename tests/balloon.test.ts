// Ballonrennen: Der Gegner ist immer zu schlagen, Wind und Höhe, Lohn, Freundschaft, Krieg beendet das Rennen, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AIR_COLS, AIR_DAYS, AIR_FIRST, AIR_REL, AIR_STAB, airField, airMoves, airNeed, airOpen, airRival, airStep, applyCommand, createGame, loadGame, openBalloon, relation, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], foe = s.stats[p].neighbors[0];
const go = (row: number) => applyCommand(s, p, { t: 'balloon', row });
const best = () => { const x = s.balloon!, need = airNeed(x.wind, x.me); return airMoves(x.wind, x.me).find((m) => airNeed(x.wind, m) === need - 1)![1]; };
it('Der schnellste Weg schlägt den Gegner um zwei Runden', () => {
  for (let n = 0; n < 200; n++) { const q = airField(n * 31); expect(airNeed(q.wind, [0, 1])).toBe(q.par); expect(q.foe).toBe(q.par + 2); expect(q.wind.flat().every((v) => v >= 0 && v <= 3)).toBe(true); }
});
it('Bester Flug gibt den vollen Lohn und einen Freund', () => {
  s.day = 40; k.stab = 50; const was = relation(s, p, foe); openBalloon(s, foe, 4); expect(loadGame(saveGame(s)).balloon).toEqual(s.balloon); expect(go(3)).toBe(false); go(0); expect(go(2)).toBe(false);
  openBalloon(s, foe, 4); for (let i = 0; i < 20 && s.balloon; i++) expect(go(best())).toBe(true);
  expect(k.stab).toBe(50 + AIR_STAB[3]); expect(relation(s, p, foe)).toBe(Math.min(100, was + AIR_REL)); expect(s.events.at(-1)).toMatchObject({ type: 'balloon', how: 'done', foe, n: 3 });
});
it('Wer nur dem nächsten Wind folgt, kommt gleichauf an; wer trödelt, verliert ohne Schaden', () => {
  openBalloon(s, foe, 5); for (let i = 0; i < 25 && s.balloon; i++) go(airRival(s.balloon.wind, s.balloon.me)[1]); expect(s.events.at(-1)).toMatchObject({ n: 1 });
  k.stab = 50; openBalloon(s, foe, 6); for (let i = 0; i < 25 && s.balloon; i++) go(airMoves(s.balloon.wind, s.balloon.me).reduce((a, b) => (b[0] < a[0] ? b : a))[1]); expect(s.events.at(-1)).toMatchObject({ n: 0 }); expect(k.stab).toBe(50);
  const n = s.events.length; openBalloon(s, foe, 7); go(-1); expect(s.balloon).toBeUndefined(); expect(s.events).toHaveLength(n + 1); expect(airMoves([[1], [9], [1]].map((l) => Array(AIR_COLS).fill(l[0])), [8, 1])[1]).toEqual([AIR_COLS - 1, 1]);
});
it('Kommt von allein, geht nach der Frist und endet bei Krieg', () => {
  s.day = Math.ceil(AIR_FIRST / 5) * 5 + 3; delete s.balloonNext; delete s.asked; delete s.adventure; s.events.length = 0; airStep(s); expect(s.balloon).toBeDefined(); s.day += AIR_DAYS + 1; airStep(s); expect(s.balloon).toBeUndefined();
  openBalloon(s, foe); declareWar(s, p, foe); expect(airOpen(s)).toBe(false); airStep(s); expect(s.balloon).toBeUndefined();
});
