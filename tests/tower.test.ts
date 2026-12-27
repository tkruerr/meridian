// Fluglotse: Jeder Anflug ist ganz zu schaffen, der naheliegende Plan reicht nur im ersten, volle Belohnung nur für alle zwölf, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openTower, saveGame, TOWER_ALL, TOWER_DAYS, TOWER_FIRST, TOWER_N, TOWER_STAB, towerGreedy, towerPlanes, towerScore, towerSky, towerStep, type Plane } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'tower', pick });
const best = (l: readonly Plane[], order: number[] = []): number[] => { const { open } = towerSky(l, order); let top = order; for (const i of open) { const v = best(l, [...order, i]); if (v.length > top.length) top = v; if (top.length === l.length) break; } return top; };
it('Jeder Anflug geht auf, und ab dem zweiten muss man den Jumbo bedenken', () => {
  expect(TOWER_N.reduce((a, b) => a + b, 0)).toBe(TOWER_ALL);
  for (let seed = 0; seed < 200; seed++) TOWER_N.forEach((n, r) => { const l = towerPlanes(seed, r); expect(l.length).toBe(n); expect(l.filter((x) => x.big).length).toBe(r ? 1 : 0); expect(best(l).length).toBe(n); if (r) expect(towerGreedy(l)).toBeLessThan(n); for (const x of l) { expect(x.fuel).toBeGreaterThan(0); expect(x.fuel).toBeLessThan(10); } });
});
it('Landen kostet alle Zeit, wer leer ist, weicht aus', () => { const v = towerSky([{ fuel: 3, big: true }, { fuel: 3, big: false }, { fuel: 4, big: false }], [0]); expect(v.left).toEqual([0, 0, 1]); expect(v.away).toEqual([false, true, false]); expect(v.open).toEqual([2]); });
it('Alle zwölf gelandet gibt die volle Belohnung', () => {
  expect([3, 8, 9, 11, 12].map(towerScore)).toEqual([1, 1, 2, 2, 3]); k.stab = 50; openTower(s, 7); expect(go(3)).toBe(false);
  for (let r = 0; r < 3; r++) best(towerPlanes(7, r)).forEach((i, j) => { expect(go(i)).toBe(true); if (!r && !j) { expect(go(i)).toBe(false); expect(go(-1)).toBe(false); expect(loadGame(saveGame(s)).tower).toEqual(s.tower); } });
  expect(s.tower).toBeUndefined(); expect(k.stab).toBe(50 + TOWER_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'tower', how: 'done', n: 3 }); openTower(s, 4); expect(go(-1)).toBe(true); expect(s.tower).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(TOWER_FIRST / 5) * 5 + 60, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.towerNext; }; s.wars.length = 0; s.day = day; clear(); towerStep(s); expect(s.tower).toBeDefined(); s.day += TOWER_DAYS + 1; towerStep(s); expect(s.tower).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); towerStep(s); expect(s.tower).toBeUndefined();
});
