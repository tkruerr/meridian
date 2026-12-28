// Rat zu den Steuern: nur wenn das Volk danach noch zufrieden ist, und mit ehrlicher Rechnung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, TAX_CALM, taxCounsel, taxStab } from '../src/sim';
import { stabTarget } from '../src/sim/realm';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(trust = 18) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('BRA')), k = s.countries[p];
  k.course = 'welfare';
  k.stab = 90;
  s.trust = { v: trust, told: 0 };
  updateStats(s);
  return { s, p, k, id };
}

it('Zufriedenes Volk: Der Rat kommt, und die Vorhersage stimmt', () => {
  const { s, p, k } = start();
  k.stab = stabTarget(s, p).value;
  updateStats(s);
  const x = taxCounsel(s)!;
  expect(x.v).toBe(1);
  expect(x.stab).toBeGreaterThanOrEqual(TAX_CALM);
  const was = s.stats[p].income;
  expect(applyCommand(s, p, { t: 'tax', v: 1 })).toBe(true);
  expect(stabTarget(s, p).value).toBeCloseTo(x.stab, -0.5);
  k.stab = x.stab;
  updateStats(s);
  expect(Math.abs(s.stats[p].income - was - x.gold)).toBeLessThan(Math.max(0.01, x.gold * 0.25));
  expect(taxCounsel(s)).toBeNull();
});
it('Kein Rat bei mäßiger Laune, im Krieg, bei Wartezeit oder laufender Forderung', () => {
  const calm = start(0);
  calm.k.course = 'balance';
  updateStats(calm.s);
  expect(taxStab(calm.s, calm.p, 1)).toBeLessThan(TAX_CALM);
  expect(taxCounsel(calm.s)).toBeNull();
  const wait = start();
  wait.k.nextPolicy = wait.s.day + 5;
  expect(taxCounsel(wait.s)).toBeNull();
  const ask = start();
  ask.s.factions = { mood: { army: 50, trade: 50, people: 50, science: 50 }, next: 0, demand: { f: 'trade', id: 'lowtax', goal: 1, until: 200 } };
  expect(taxCounsel(ask.s)).toBeNull();
  delete ask.s.factions.demand;
  expect(taxCounsel(ask.s)).not.toBeNull();
  const war = start();
  expect(applyCommand(war.s, war.p, { t: 'declareWar', target: war.id('ARG') })).toBe(true);
  expect(taxCounsel(war.s)).toBeNull();
});
it('Der Rat rechnet nur und ändert nichts am Spiel', () => {
  const { s } = start(), was = JSON.stringify(s);
  taxCounsel(s);
  expect(JSON.stringify(s)).toBe(was);
});
