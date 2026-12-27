// Botkriege: Eine Bucht ist keine Grenze. San Marino hat keinen Strand, also zieht Slowenien nicht dagegen in den Krieg.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { canLand, touches } from '../src/sim/ai-war';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('unterscheidet Landgrenze und Bucht', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3); tick(s); tick(s);
  const T = (t: string) => s.countries.findIndex((c) => c.tag === t), [svn, smr, ita, pol, deu] = ['SVN', 'SMR', 'ITA', 'POL', 'DEU'].map(T);
  expect(s.stats[svn].neighbors).toContain(smr);
  expect(touches(s, svn, smr)).toBe(false); expect(touches(s, ita, smr)).toBe(true); expect(touches(s, pol, deu)).toBe(true); expect(touches(s, pol, ita)).toBe(false);
  for (const a of s.armies) if (a.owner === smr) a.strength = 100;
  expect(canLand(s, svn, smr, DEFAULT_PARAMS)).toBe(false);
});
