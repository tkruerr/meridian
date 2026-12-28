// Rat zum Staatskurs: Handel, Forschung, Ruhe oder Krieg, und nur solange noch keine Richtung gewählt ist.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, courseCounsel, courseCost, courseGold, createGame, stakes } from '../src/sim';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'KEN') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag));
  delete s.countries[p].course;
  s.countries[p].treasury = 5000;
  s.countries[p].stab = 65;
  updateStats(s);
  return { s, p, id };
}

it('Wer viel handelt, soll Handelsnation werden, und die Vorhersage stimmt', () => {
  const { s, p } = start('BRA');
  s.stats[p].tradeIncome = Math.max(s.stats[p].tradeIncome ?? 0, s.stats[p].income * 0.2);
  const x = courseCounsel(s)!;
  expect(x.id).toBe('trade');
  expect(x.gold).toBeCloseTo(courseGold(s, p, 'trade'));
  expect(stakes(s, p).some((q) => q.id === 'course')).toBe(true);
  updateStats(s);
  const was = s.stats[p].income, want = courseGold(s, p, 'trade');
  expect(applyCommand(s, p, { t: 'course', id: 'trade' })).toBe(true);
  expect(Math.abs(s.stats[p].income - was - want)).toBeLessThan(Math.max(0.01, want * 0.25));
  expect(courseCounsel(s)).toBeNull();
  expect(stakes(s, p).some((q) => q.id === 'course')).toBe(false);
});
it('Wer Universitäten baut, soll auf Wissenschaft setzen', () => {
  const { s, p } = start();
  for (const c of s.cities!) if (s.owner[c.cell] === p) c.b = { university: 2, factory: 1 };
  expect(courseCounsel(s)!.id).toBe('science');
  for (const c of s.cities!) if (s.owner[c.cell] === p) c.b = { university: 1, factory: 2 };
  expect(courseCounsel(s)!.id).toBe('trade');
});
it('Unruhe, Krieg und leere Kasse ändern den Rat', () => {
  const { s, p, id } = start();
  s.countries[p].stab = 40;
  expect(courseCounsel(s)!.id).toBe('welfare');
  s.countries[p].stab = 65;
  expect(applyCommand(s, p, { t: 'declareWar', target: id('TZA') })).toBe(true);
  expect(courseCounsel(s)!.id).toBe('military');
  s.countries[p].treasury = courseCost(s, p) * 1.5;
  expect(courseCounsel(s)).toBeNull();
});
