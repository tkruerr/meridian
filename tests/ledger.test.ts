import fs from 'node:fs';
import { expect, it, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, dayNet, flows, tick } from '../src/sim';
import { ledger } from '../src/ui/ledger';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Staatshaushalt: Die Posten ergeben zusammen Einkommen und Ausgaben', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4);
  s.player = s.countries.findIndex((c) => c.tag === 'DEU');
  s.countries[s.player].resBudget = 1;
  s.loans = [{ a: 58, b: s.player, pay: 0.4, left: 50 }] as unknown as typeof s.loans;
  for (let i = 0; i < 40; i++) tick(s);
  const flow = (c: number, sign: number) => flows(s, c).reduce((n, [, v]) => n + Math.max(0, v * sign), 0);
  for (const c of s.countries.slice(0, 80)) {
    if (!c.alive) continue;
    const l = ledger(s, c.id), sum = (x: [string, number][]) => x.reduce((a, b) => a + b[1], 0);
    expect(Math.abs(sum(l.inc) - Math.max(0, s.stats[c.id].income) - flow(c.id, 1))).toBeLessThan(0.05);
    expect(Math.abs(sum(l.out) - s.stats[c.id].upkeep - flow(c.id, -1))).toBeLessThan(0.05);
    expect([...l.inc, ...l.out].every((x) => x[1] > 0)).toBe(true);
    expect(l.days === Infinity).toBe(l.net >= -0.005);
  }
  const mine = ledger(s, s.player).out.map((x) => x[0]);
  expect(mine).toContain('research'); expect(mine).toContain('debt'); expect(mine).toContain('army');
});
it('Der Haushalt kennt Tribut, Reparationen und Schutzgeld: Die Zahl oben stimmt mit der Kasse überein', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'PER')), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  tick(s);
  s.refill = 'none';
  for (const c of s.countries) c.treasury = Math.max(5, c.treasury);
  s.countries[p].overlord = id('BRA'); s.countries[id('BOL')].overlord = p;
  s.treaties = [{ kind: 'repar', by: id('CHL'), on: p, until: s.day + 900 }, { kind: 'repar', by: p, on: id('ECU'), until: s.day + 900 }];
  expect(flows(s, p).map((x) => x[0]).sort()).toEqual(['lord', 'reparIn', 'reparOut', 'vassals']);
  const net = dayNet(s, p), was = s.countries[p].treasury, st = s.stats[p];
  expect(Math.abs(net - (st.income - st.upkeep))).toBeGreaterThan(0.01);
  tick(s);
  expect(s.countries[p].treasury - was).toBeCloseTo(net, 2);
  const l = ledger(s, p); expect(l.out.some((x) => x[0] === 'lord')).toBe(true); expect(l.inc.some((x) => x[0] === 'vassals')).toBe(true);
});
