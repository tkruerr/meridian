// Klicks auf Warnungen unter „Lage“ müssen wirken: Jeder vorgeschlagene Befehl geht durch, und danach ist es besser.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, stabTarget, surplus, tick, type Res } from '../src/sim';
import { SPEND_DAYS, bestSpend, buyRemedy, calmRemedy, purseRemedy, sellRemedy } from '../src/sim';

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

it('Verkauf bringt Gold für alles, was übrig ist, lässt auf Wunsch eine Reserve und behält Seltene Erden', () => {
  let sold = 0;
  for (const tag of ['BRA', 'RUS', 'CAN', 'IRN', 'DEU', 'ARG', 'UKR']) {
    const { s, p } = start(tag);
    if (p < 0) continue;
    const had = ([0, 1, 2] as Res[]).map((r) => surplus(s, p, r)), rare = surplus(s, p, 3), x = sellRemedy(s, p), few = sellRemedy(s, p, 1);
    expect(few?.n ?? 0).toBeLessThanOrEqual(x?.n ?? 0);
    if (!x) continue;
    const before = s.stats[p].tradeIncome ?? 0;
    for (const c of x.cmds) expect(applyCommand(s, p, c)).toBe(true);
    ([0, 1, 2] as Res[]).forEach((r) => expect(surplus(s, p, r)).toBeGreaterThanOrEqual(Math.min(0, had[r])));
    expect(surplus(s, p, 3)).toBe(rare);
    expect(s.stats[p].tradeIncome! - before).toBeCloseTo(-x.cost, 1);
    sold += x.n;
  }
  expect(sold).toBeGreaterThan(0);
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

it('Übriges Gold: Jeder Vorschlag geht durch, und eine knappe Kasse bleibt in Ruhe', () => {
  const { s, p, k } = start('BRA'), seen = new Set<string>();
  k.treasury = s.stats[p].income * (SPEND_DAYS - 1);
  expect(bestSpend(s, p)).toBeNull();
  applyCommand(s, p, { t: 'research', id: 'trade' });
  k.treasury = 5000;
  for (let i = 0; i < 12; i++) {
    const x = bestSpend(s, p);
    if (!x) break;
    seen.add(x.id);
    for (const c of x.cmds) expect(applyCommand(s, p, c)).toBe(true);
    expect(k.treasury).toBeGreaterThanOrEqual(0);
    if (x.id === 'research') continue;
    k.treasury = 5000;
  }
  expect(seen.has('research')).toBe(true);
  expect(seen.has('project')).toBe(true);
  expect(seen.has('loan')).toBe(true);
});
