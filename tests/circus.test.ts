// Der Tierturm: Traglast, jeder Turm geht auf, nach Größe sortieren reicht nicht, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CIRCUS_DAYS, CIRCUS_FALLS, CIRCUS_FIRST, CIRCUS_ROUNDS, CIRCUS_STAB, CIRCUS_TOWERS, CIRCUS_WEIGHT, circusCast, circusHolds, circusLeft, circusScore, circusStep, circusWays, createGame, loadGame, openCircus, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (beast: number) => applyCommand(s, p, { t: 'circus', beast });
it('Jedes Tier trägt alles, was über ihm steht', () => {
  const cast = [{ kind: 0, weight: 9, power: 1 }, { kind: 5, weight: 1, power: 10 }, { kind: 4, weight: 1, power: 0 }];
  expect(circusLeft(cast, [1, 0, 2])).toEqual([0, 0, 0]); expect(circusHolds(cast, [1, 0, 2])).toBe(true); expect(circusHolds(cast, [0, 1, 2])).toBe(false); expect(circusWays(cast)).toEqual([[1, 0, 2]]);
});
it('Jeder Turm geht auf, hat wenige Lösungen, und der Größte unten ist nie richtig', () => {
  const seen = new Set<string>(); let strong = 0;
  for (let seed = 0; seed < 150; seed++) for (let r = 0; r < CIRCUS_ROUNDS; r++) {
    const cast = circusCast(seed, r), ways = circusWays(cast), all = cast.map((_, i) => i); seen.add(JSON.stringify(cast)); expect(cast).toHaveLength(CIRCUS_TOWERS[r][0]); expect(ways.length).toBeGreaterThan(0); expect(ways.length).toBeLessThanOrEqual(CIRCUS_TOWERS[r][1]); expect(circusHolds(cast, all)).toBe(false);
    for (const b of cast) expect(b.weight).toBe(CIRCUS_WEIGHT[b.kind]); if (circusHolds(cast, all.sort((a, b) => cast[b].power - cast[a].power))) strong++;
  }
  expect(seen.size).toBeGreaterThan(280); expect(strong).toBeLessThan(150);
});
it('Ohne Sturz, mit einem Sturz und mit dreien', () => {
  expect([0, 1, 2, 3].map(circusScore)).toEqual([3, 2, 2, 1]);
  const play = (falls: number): void => { for (let i = 0; s.circus; i++) { const x = s.circus, cast = circusCast(x.seed, x.round), bad = x.falls < falls && x.order.length === 0; expect(loadGame(saveGame(s)).circus).toEqual(x); expect(i).toBeLessThan(40);
    if (bad) { const n = x.falls; for (const b of cast.map((_, q) => q)) { if (!s.circus || s.circus.falls > n) break; go(b); } } else expect(go(circusWays(cast, x.order)[0][x.order.length])).toBe(true); } };
  for (const f of [0, 1, CIRCUS_FALLS]) { k.stab = 50; openCircus(s, 7); expect(go(9)).toBe(false); expect(go(0.5)).toBe(false); play(f); expect(k.stab).toBe(50 + CIRCUS_STAB[circusScore(f)]); expect(s.events.at(-1)).toMatchObject({ type: 'circus', how: 'done', n: circusScore(f) }); }
  openCircus(s, 4); go(1); expect(go(1)).toBe(false); go(-1); expect(s.circus).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(CIRCUS_FIRST / 5) * 5 + 57, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.circusNext; }; s.wars.length = 0; s.day = day; clear(); circusStep(s); expect(s.circus).toBeDefined(); s.day += CIRCUS_DAYS + 1; circusStep(s); expect(s.circus).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); circusStep(s); expect(s.circus).toBeUndefined();
});
