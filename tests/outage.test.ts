// Stromausfall: Jedes Netz geht auf und ist nie schon gelöst, Lohn nach hellen Häusern, Grenze der Drehungen, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, gridLit, gridMake, loadGame, OUT_DAYS, OUT_FIRST, OUT_STAB, outageCost, outageMax, outageStep, openOutage, saveGame, turned } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const turn = (at: number) => applyCommand(s, p, { t: 'outage', at });
it('Jedes Netz geht mit par Drehungen auf und ist am Anfang dunkel', () => {
  for (let n = 0; n < 400; n++) {
    const { grid, sol, par } = gridMake(n); let used = 0; expect(gridLit(grid)).toBe(0); expect(gridLit(sol)).toBe(3); expect(par).toBeGreaterThanOrEqual(8); expect(par).toBeLessThanOrEqual(16);
    const g = grid.map((m, i) => { let x = m; if (sol[i]) while (x !== sol[i]) { x = turned(x); used++; } return x; }); expect(used).toBe(par); expect(gridLit(g)).toBe(3); expect(grid.every((m) => m > 0)).toBe(true);
  }
  expect(turned(9)).toBe(3); expect(turned(5, 2)).toBe(5);
});
it('Gelöst macht beliebt, verdreht murrt die Stadt', () => {
  s.day = 40; openOutage(s, 7); expect(loadGame(saveGame(s)).outage).toEqual(s.outage); k.stab = 50; const { sol } = gridMake(7);
  expect(turn(-1)).toBe(false); expect(turn(12)).toBe(false);
  for (let i = 0; i < 12 && s.outage; i++) while (s.outage && sol[i] && s.outage.grid[i] !== sol[i]) expect(turn(i)).toBe(true);
  expect(s.outage).toBeUndefined(); expect(k.stab).toBe(50 + OUT_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'outage', how: 'done', n: 3 }); expect(turn(0)).toBe(false);
  openOutage(s, 7); k.stab = 50; const max = outageMax(s.outage!); let n = 0; while (s.outage) { turn(4); n++; } expect(n).toBe(max); expect(k.stab).toBe(50 + OUT_STAB[0]);
});
it('Eine Firma kostet Gold, und nach der Frist ist es vorbei', () => {
  openOutage(s, 9); k.treasury = 0; expect(turn(-2)).toBe(false); k.treasury = 1e4; const v = outageCost(s); expect(turn(-2)).toBe(true); expect(k.treasury).toBeCloseTo(1e4 - v); expect(s.outage).toBeUndefined();
  s.day = OUT_FIRST + 3; delete s.outageNext; delete s.asked; delete s.adventure; delete s.tales; outageStep(s); expect(s.outage).toBeDefined(); s.day += OUT_DAYS + 1; outageStep(s); expect(s.outage).toBeUndefined();
});
