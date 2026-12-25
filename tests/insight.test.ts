// Geistesblitze: Bedingungen, Wirkung auf die Forschung, Texte.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { INSIGHTS, INSIGHT_SHARE, TECHS, applyCommand, citiesOf, createGame, insightProgress, loadGame, saveGame, techCost } from '../src/sim';
import { insightStep } from '../src/sim/insight';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.day = 1; insightStep(s); s.events = []; s.day = 11;
  return { s, p, k: s.countries[p] };
}

it('jede Technologie hat genau eine Bedingung und Texte in beiden Sprachen', () => {
  expect(Object.keys(INSIGHTS).sort()).toEqual(TECHS.map((t) => t.id).sort());
  for (const t of TECHS) for (const l of [deFront, enFront] as Record<string, string>[]) expect(l['in_' + t.id], t.id).toBeTruthy();
});
it('ein Hafen verkürzt die laufende Forschung an der Marine und meldet sich einmal', () => {
  const { s, p, k } = setup();
  applyCommand(s, p, { t: 'research', id: 'navy' });
  const left = k.research!.left, total = k.research!.total;
  s.cities![citiesOf(s, p)[0]].b.port = 1;
  expect(insightProgress(s, p).navy).toEqual({ have: 1, goal: 1 });
  insightStep(s);
  expect(k.research!.left).toBeCloseTo(left - total * INSIGHT_SHARE);
  expect(s.events.filter((e) => e.type === 'insight')).toEqual([{ type: 'insight', tech: 'navy' }]);
  s.day += 10; s.events = [];
  insightStep(s);
  expect(s.events.filter((e) => e.type === 'insight')).toEqual([]);
  expect(loadGame(saveGame(s)).countries[p].insights).toContain('navy');
});
it('im Voraus erreicht zählt er beim Start der Forschung', () => {
  const { s, p, k } = setup();
  s.cities![citiesOf(s, p)[0]].b.port = 1;
  insightStep(s);
  applyCommand(s, p, { t: 'research', id: 'navy' });
  expect(k.research!.left).toBeCloseTo(techCost(s, 'navy') * (1 - INSIGHT_SHARE));
});
it('alte Spielstände: schon Erfülltes gilt still', () => {
  const { s, p, k } = setup();
  delete k.insights;
  s.cities![citiesOf(s, p)[0]].b.port = 1;
  insightStep(s);
  expect(k.insights).toContain('navy');
  expect(s.events.some((e) => e.type === 'insight')).toBe(false);
});
