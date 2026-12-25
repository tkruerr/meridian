// Vorschläge unter „Lage“ müssen sich auch wirklich ausführen lassen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
import { bestBuild, bestPact } from '../src/ui/advice';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Ausbau und Abkommen lassen sich so ausführen, wie sie vorgeschlagen werden', () => {
  const scn = buildScenario(read('modern'), read('modern-extras'));
  let builds = 0, pacts = 0;
  for (const tag of ['ITA', 'DEU', 'BRA', 'VNM', 'IS1']) {
    const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    for (let d = 0; d < 5; d++) tick(s);
    for (let b = bestBuild(s, p); b; b = bestBuild(s, p)) { expect(applyCommand(s, p, { t: 'city', city: b.city, b: b.b })).toBe(true); builds++; }
    const c = bestPact(s, p);
    if (c >= 0) { expect(applyCommand(s, p, { t: 'pact', target: c })).toBe(true); pacts++; }
  }
  expect(builds).toBeGreaterThan(3);
  expect(pacts).toBeGreaterThan(1);
});
