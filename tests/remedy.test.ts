// Klicks auf Warnungen unter „Lage“ müssen wirken: Jeder vorgeschlagene Befehl geht durch, und danach ist es besser.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, stabTarget, surplus, tick, type Res } from '../src/sim';
import { buyRemedy, calmRemedy, purseRemedy } from '../src/ui/remedy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string) => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  for (let d = 0; d < 12; d++) tick(s);
  return { s, p, k: s.countries[p] };
};
const lack = (s: ReturnType<typeof start>['s'], p: number) => ([0, 1, 2] as Res[]).reduce<number>((n, r) => n + Math.max(0, -surplus(s, p, r)), 0);

it('Einkauf deckt den Mangel', () => {
  let bought = 0;
  for (const tag of ['PAK', 'EGY', 'JPN', 'ITA']) {
    const { s, p } = start(tag), before = lack(s, p), x = buyRemedy(s, p);
    if (!before) { expect(x).toBeNull(); continue; }
    if (!x) continue;
    expect(x.n).toBeLessThanOrEqual(before);
    for (const c of x.cmds) expect(applyCommand(s, p, c)).toBe(true);
    expect(lack(s, p)).toBe(before - x.n);
    bought += x.n;
  }
  expect(bought).toBeGreaterThan(0);
});

it('Beruhigen hebt den Zielwert, die Kasse wird besser', () => {
  const { s, p, k } = start('ITA');
  expect(calmRemedy(s, p)).toBeNull(); // ruhiges Land: nichts zu tun
  k.weary = 1; k.tax = 1; tick(s);
  const low = stabTarget(s, p).value, x = calmRemedy(s, p)!;
  expect(x.id).toBe('tax');
  for (const c of x.cmds) expect(applyCommand(s, p, c)).toBe(true);
  tick(s);
  expect(stabTarget(s, p).value).toBeGreaterThan(low);
  const y = start('ITA'), up = y.s.stats[y.p].upkeep, z = purseRemedy(y.s, y.p)!;
  expect(z.id).toBe('rest');
  for (const c of z.cmds) expect(applyCommand(y.s, y.p, c)).toBe(true);
  expect(y.s.stats[y.p].upkeep).toBeLessThan(up);
  const inc = y.s.stats[y.p].income, w = purseRemedy(y.s, y.p)!;
  expect(w.id).toBe('raise');
  for (const c of w.cmds) expect(applyCommand(y.s, y.p, c)).toBe(true);
  tick(y.s);
  expect(y.s.stats[y.p].income).toBeGreaterThan(inc);
});
