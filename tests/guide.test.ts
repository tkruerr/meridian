// Vorgaben für Minister: Rücklage und Bauschwerpunkt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, deputyKeep, DEPUTY_KEEP, loadGame, saveGame, tick } from '../src/sim';
import type { DeputyLean } from '../src/sim/types';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function play(keep: number, lean: DeputyLean, days = 400) {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA'));
  tick(s);
  expect(applyCommand(s, p, { t: 'guide', keep, lean })).toBe(false); // erst muss jemand im Amt sein
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  if (keep || lean !== 'even') expect(applyCommand(s, p, { t: 'guide', keep, lean })).toBe(true);
  s.countries[p].treasury = 40 * s.stats[p].income;
  for (let i = 0; i < days; i++) tick(s);
  const sum = (b: 'factory' | 'university') => s.cities!.reduce((n, x) => n + (s.owner[x.cell] === p ? (x.b[b] ?? 0) + (x.job?.b === b ? 1 : 0) : 0), 0);
  return { s, p, fab: sum('factory'), uni: sum('university') };
}
it('Der Schwerpunkt entscheidet zwischen Fabriken und Universitäten', () => {
  const gold = play(0, 'gold'), mind = play(0, 'mind');
  expect(mind.uni).toBeGreaterThan(gold.uni);
  expect(gold.fab).toBeGreaterThan(mind.fab);
  expect(loadGame(saveGame(mind.s)).deputy).toMatchObject({ lean: 'mind' });
}, 120000);
it('Wer sparen lässt, hat nach einem Jahr mehr in der Kasse', () => {
  const some = play(0, 'even', 200), save = play(3, 'even', 200);
  expect(deputyKeep(save.s)).toBeCloseTo(DEPUTY_KEEP[3] * save.s.stats[save.p].income, 6);
  expect(save.s.countries[save.p].treasury).toBeGreaterThan(some.s.countries[some.p].treasury);
  expect(save.fab + save.uni).toBeLessThan(some.fab + some.uni);
}, 120000);
