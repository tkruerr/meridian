import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { ledger } from '../src/ui/ledger';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Staatshaushalt: Die Posten ergeben zusammen Einkommen und Ausgaben', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4);
  s.player = s.countries.findIndex((c) => c.tag === 'DEU');
  s.countries[s.player].resBudget = 1;
  s.loans = [{ a: 58, b: s.player, pay: 0.4, left: 50 }] as unknown as typeof s.loans;
  for (let i = 0; i < 40; i++) tick(s);
  for (const c of s.countries.slice(0, 80)) {
    if (!c.alive) continue;
    const l = ledger(s, c.id), sum = (x: [string, number][]) => x.reduce((a, b) => a + b[1], 0);
    expect(Math.abs(sum(l.inc) - Math.max(0, s.stats[c.id].income))).toBeLessThan(0.05);
    expect(Math.abs(sum(l.out) - s.stats[c.id].upkeep)).toBeLessThan(0.05);
    expect([...l.inc, ...l.out].every((x) => x[1] > 0)).toBe(true);
    expect(l.days === Infinity).toBe(l.net >= -0.005);
  }
  const mine = ledger(s, s.player).out.map((x) => x[0]);
  expect(mine).toContain('research'); expect(mine).toContain('debt'); expect(mine).toContain('army');
});
