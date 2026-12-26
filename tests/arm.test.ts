// Das Heer wächst mit dem Reich: Der Rat ist bezahlbar, lässt sich ausführen, und der General befolgt ihn.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, armCounsel, ARM_LEAD, ARM_STEP, createGame, tick } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string, gold: number) => { const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag)); for (let d = 0; d < 5; d++) tick(s); s.countries[p].treasury = gold; return { s, p, id }; };

it('Ein voller Schatz bringt neue Armeen, eine leere Kasse nicht', () => {
  for (const tag of ['DEU', 'TUR', 'EGY']) {
    const { s, p } = start(tag, 3000), a = armCounsel(s)!, n = s.armies.filter((x) => x.owner === p).length;
    expect(a.n).toBeGreaterThan(0);
    expect(a.n).toBeLessThanOrEqual(ARM_STEP);
    expect(a.cmds.every((c) => applyCommand(s, p, c))).toBe(true);
    expect(s.armies.filter((x) => x.owner === p).length).toBe(n + a.n);
    expect(3000 - s.countries[p].treasury).toBeCloseTo(a.cost, 0);
    s.countries[p].treasury = 0;
    expect(armCounsel(s)).toBeNull();
  }
});
it('Im Krieg darf das Heer mehr kosten, aber wer weit überlegen ist, braucht keines mehr', () => {
  const { s, p, id } = start('TUR', 150), foe = id('GRC');
  const calm = armCounsel(s)?.n ?? 0;
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  expect(armCounsel(s)!.n).toBeGreaterThan(calm);
  s.stats[p].armyStrength = 1e9 * ARM_LEAD;
  expect(armCounsel(s)).toBeNull();
});
it('Der General stellt das Heer von selbst auf', () => {
  const run = (on: boolean) => { const { s, p } = start('DEU', 2000); if (on) applyCommand(s, p, { t: 'deputy', area: 'army', on: true }); for (let d = 0; d < 60; d++) tick(s); return s.armies.filter((a) => a.owner === p).length; };
  expect(run(true)).toBeGreaterThan(run(false) + 2);
});
