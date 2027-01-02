// Tipps: nur im Frieden, jeder einmal, Texte in beiden Sprachen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { deFront, enFront } from '../src/ui/i18n-front';
import { FEATURES, featureTip, tipStands } from '../src/ui/tips';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Ein Tipp nach dem anderen, im Krieg keiner', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 5, { aiAggression: 0 }), seen = new Set<string>();
  const p = (s.player = s.countries.findIndex((c) => c.tag === 'POL'));
  for (let d = 0; d < 260; d++) {
    tick(s);
    const f = d % 20 === 0 ? featureTip(s, seen) : null;
    if (f) { expect(seen.has('f_' + f.id)).toBe(false); seen.add('f_' + f.id); }
  }
  expect(seen.size).toBeGreaterThanOrEqual(5);
  openWar(s, p, s.countries.findIndex((c) => c.tag === 'CZE'));
  expect(featureTip(s, new Set())).toBe(null);
});
it('Ein Tipp zum Krieg gilt nur, solange Krieg ist', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 5, { aiAggression: 0 });
  const p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')), foe = s.countries.findIndex((c) => c.tag === 'CZE');
  tick(s);
  expect(['war', 'besieged', 'vassal'].some((x) => tipStands(s, p, x))).toBe(false);
  openWar(s, p, foe);
  expect(tipStands(s, p, 'war')).toBe(true);
  s.wars.length = 0;
  expect(tipStands(s, p, 'war')).toBe(false);
  expect(tipStands(s, p, 'gold')).toBe(true);
  expect(tipStands(s, p, 'f_era')).toBe(FEATURES.find((f) => f.id === 'era')!.when(s, p));
  delete s.era;
  expect(tipStands(s, p, 'f_era')).toBe(false); // die Frist ist vorbei
  expect(tipStands(s, p, 'f_loan')).toBe(true);
});
it('Texte', () => { for (const f of FEATURES) for (const x of [deFront, enFront] as Record<string, string>[]) expect(x['tip_f_' + f.id], f.id).toBeTruthy(); });
