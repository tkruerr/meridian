// Mondlandung: jedes Gelände sanft zu schaffen, Schwung und Treibstoff, Sterne, Start aus dem Wettlauf ins All, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, LAND_DAYS, LAND_SPARE, LAND_STAB, LAND_W, landField, landFloor, landMoves, landNeed, landStep, loadGame, openLander, saveGame, type GameState } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const go = (at: number) => applyCommand(s, p, { t: 'lander', at });
/** Fliegt den sparsamsten Weg zur sanften Landung. */
const best = (x: NonNullable<GameState['lander']>) => { const need = landNeed(x); return landMoves(x).find((m) => m.cost + (m.down === 3 ? 0 : m.down ? 99 : landNeed({ ...x, x: m.x, y: m.y, vx: m.vx, vy: m.vy })) === need)!; };
it('Jedes Gelände ist sanft zu schaffen, aber nicht geschenkt', () => {
  for (let n = 0; n < 250; n++) { const q = landField(n * 13), need = landNeed(q); expect(need).toBeGreaterThanOrEqual(5); expect(q.fuel).toBe(need + LAND_SPARE); expect(q.rock).toHaveLength(LAND_W); expect(q.y).toBeLessThan(landFloor(q, q.x)); }
});
it('Schwung bleibt, Düsen kosten, ohne Treibstoff geht es nur nach unten', () => {
  const q = { rock: Array(9).fill(0) as number[], pad: 4, x: 1, y: 0, vx: 1, vy: 0, fuel: 9 }, l = landMoves(q);
  expect(l.find((m) => m.at === 7)).toMatchObject({ x: 2, y: 1, vy: 1, cost: 0, down: 0 }); expect(l.find((m) => m.at === 5)).toMatchObject({ x: 3, y: 0, cost: 2 });
  expect(landMoves({ ...q, fuel: 0 }).map((m) => m.at)).toEqual([7]); expect(landMoves({ ...q, x: 3, y: 4, vx: 1, vy: 0 }).find((m) => m.x === 4 && m.y === 5)!.down).toBe(2);
  expect(landMoves({ ...q, x: 4, y: 4, vx: 0, vy: 0 }).find((m) => m.at === 7)!.down).toBe(3); expect(landMoves({ ...q, x: 4, y: 3, vx: 0, vy: 2, fuel: 0 })[0].down).toBe(1);
});
it('Sanft am Ziel bringt den vollen Bonus, der Bordcomputer keinen', () => {
  s.day = 40; k.stab = 50; openLander(s, 4); expect(loadGame(saveGame(s)).lander).toEqual(s.lander); expect(go(9)).toBe(false);
  for (let i = 0; i < 20 && s.lander; i++) expect(go(best(s.lander).at)).toBe(true);
  expect(s.lander).toBeUndefined(); expect(k.stab).toBe(50 + LAND_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'lander', how: 'done', n: 3 });
  const n = s.events.length; openLander(s, 5); expect(go(-1)).toBe(true); expect(s.lander).toBeUndefined(); expect(s.events).toHaveLength(n + 1); expect(k.stab).toBe(50 + LAND_STAB[3]);
});
it('Fallen lassen endet immer auf dem Boden, nach der Frist landet der Computer', () => {
  for (let n = 0; n < 40; n++) { openLander(s, n); for (let i = 0; i < 12 && s.lander; i++) { const l = landMoves(s.lander); go(l[l.length - 1].at); } expect(s.lander).toBeUndefined(); }
  openLander(s, 1); s.day += LAND_DAYS + 1; landStep(s); expect(s.lander).toBeUndefined();
});
it('Der geglückte Start zum Mond öffnet die Landung', () => {
  for (let d = 0; d < 60 && !s.lander; d++) { s.day = 2000 + d; s.space = { at: 3, phase: 'pad', until: 0, foe: -1, foeAt: 0, foeNext: 0, won: [1, 1, 1], fails: 3, gain: 0.5, tests: 0 }; expect(applyCommand(s, p, { t: 'space', act: 'launch' })).toBe(true); }
  expect(s.space!.phase).toBe('done'); expect(s.lander).toBeDefined();
});
