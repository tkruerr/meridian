import { expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim/state';
import { tick } from '../src/sim/tick';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
const plan = (seed: number) => {
  const s = createGame(scn, seed); s.player = s.countries.findIndex((c) => c.tag === 'POL');
  for (let d = 0; d < 7; d++) tick(s);
  return [s.nextDilemma!, s.cabinet!.next, s.chanceNext!, s.factions!.next, s.fini!.next];
};
it('jede Partie beginnt anders, und dieselbe Partie gleich', () => {
  const l = [1, 2, 3, 4, 5, 6].map(plan);
  for (let i = 0; i < 5; i++) expect(new Set(l.map((x) => x[i])).size).toBeGreaterThan(2);
  expect(new Set(l.map((x) => x.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map((y) => y[1]).join())).size).toBeGreaterThan(1); // auch die Reihenfolge
  expect(plan(3)).toEqual(l[2]);
  for (const x of l) for (const v of x) { expect(v).toBeGreaterThan(20); expect(v < 185 || (v === x[4] && v > 300)).toBe(true); } // Fini kommt in der Hälfte der Partien erst ab dem zweiten Jahr (debut)
});
