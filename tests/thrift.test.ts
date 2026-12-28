// Sparsam regieren: Kredit ablösen und Mobilmachung beenden, wenn es sich lohnt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, draftCounsel, repayCounsel } from '../src/sim';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('BRA')), k = s.countries[p];
  updateStats(s);
  return { s, p, k, id, inc: s.stats[p].income };
}
it('Kredit ablösen: nur mit genug Gold, im Frieden und bei spürbarer Ersparnis', () => {
  const { s, p, k, id, inc } = start(), a = id('ARG');
  k.resBudget = 2; // sonst wäre mehr Forschung der bessere Zweck
  expect(repayCounsel(s)).toBeNull();
  s.loans = [{ a, b: p, sum: 60 * inc, rate: 0.2, pay: (72 * inc) / 730, left: 730 }];
  k.treasury = 80 * inc;
  expect(repayCounsel(s)).toBeNull(); // es bliebe zu wenig in der Kasse
  k.treasury = 115 * inc;
  const x = repayCounsel(s)!;
  expect(x.to).toBe(a);
  expect(x.cost + x.saved).toBeCloseTo(72 * inc);
  expect(applyCommand(s, p, { t: 'repay', target: x.to })).toBe(true);
  expect(s.loans).toEqual([]);
  expect(k.treasury).toBeGreaterThanOrEqual(45 * inc);
});
it('Mobilmachung im Frieden mit vollen Kasernen kostet nur Gold', () => {
  const { s, p, k, id } = start();
  expect(draftCounsel(s)).toBeNull();
  k.draft = 1;
  updateStats(s);
  k.manpower = s.stats[p].manpowerCap * 0.5;
  expect(draftCounsel(s)).toBeNull();
  k.manpower = s.stats[p].manpowerCap;
  const x = draftCounsel(s)!, was = s.stats[p].income;
  expect(applyCommand(s, p, { t: 'draft', v: 0 })).toBe(true);
  expect(Math.abs(s.stats[p].income - was - x.gold)).toBeLessThan(x.gold * 0.25);
  k.draft = 1; delete k.nextPolicy;
  expect(applyCommand(s, p, { t: 'declareWar', target: id('ARG') })).toBe(true);
  expect(draftCounsel(s)).toBeNull();
});
