// Kristallhöhle: verborgene Reihenfolge, Warnungen, Umkehren, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CAVE_ALL, CAVE_DAYS, CAVE_FIRST, CAVE_GOOD, CAVE_ROUNDS, CAVE_STAB, CAVE_TOP, caveScore, caveState, caveStep, caveWay, createGame, loadGame, openCave, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (act: number) => applyCommand(s, p, { t: 'cave', act });
it('Zwölf Gänge, die zweite gleiche Warnung beendet die Höhle, die erste nie', () => {
  const all = new Set<string>(); for (let seed = 0; seed < 300; seed++) for (let r = 0; r < CAVE_ROUNDS; r++) { const w = caveWay(seed * 997, r); all.add(w.join()); expect([...w].sort((a, b) => a - b)).toEqual([-3, -3, -2, -2, -1, -1, 1, 2, 3, 4, 5, 6]); expect(caveState(w, 1).bust).toBe(false); expect(caveState(w, 12).bust).toBe(true); } expect(all.size).toBeGreaterThan(890);
  expect(caveState([4, -1, 2, -3, -1], 4)).toEqual({ pot: 6, seen: [-1, -3], bust: false, left: 1, risk: 2 }); expect(caveState([4, -1, 2, -3, -1], 5).bust).toBe(true);
});
it('Umkehren sichert die Steine, zu viel Mut kostet sie', () => {
  k.stab = 50; openCave(s, 11); expect(loadGame(saveGame(s)).cave).toEqual(s.cave); expect(go(2)).toBe(false); let n = 1; while (n < 4 && !caveState(caveWay(11, 0), n + 1).bust) { expect(go(1)).toBe(true); n++; } const pot = caveState(caveWay(11, 0), n).pot; go(0); expect(s.cave).toMatchObject({ round: 1, deep: 1, got: [pot] });
  while (s.cave!.round === 1) go(1); expect([0, CAVE_ALL]).toContain(s.cave!.got[1]); const last = caveState(caveWay(11, 2), 1).pot, e = caveScore(pot + s.cave!.got[1] + last); go(0); expect(s.cave).toBeUndefined(); expect(k.stab).toBe(50 + CAVE_STAB[e]); expect(s.events.at(-1)).toMatchObject({ type: 'cave', how: 'done', n: e });
  expect([0, CAVE_GOOD, CAVE_TOP].map(caveScore)).toEqual([1, 2, 3]); openCave(s, 4); go(-1); expect(s.cave).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  s.day = Math.ceil(CAVE_FIRST / 5) * 5 + 30 + 3; delete s.caveNext; s.wars.length = 0; const clear = () => { delete s.asked; delete s.adventure; delete s.tales; }; clear(); caveStep(s); expect(s.cave).toBeDefined(); s.day += CAVE_DAYS + 1; caveStep(s); expect(s.cave).toBeUndefined();
  s.day = Math.ceil(CAVE_FIRST / 5) * 5 + 30 + 3; delete s.caveNext; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); caveStep(s); expect(s.cave).toBeUndefined();
});
