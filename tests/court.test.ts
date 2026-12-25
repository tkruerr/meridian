// Abwerben von Verbündeten und Rivalität ferner Großmächte.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { allied, createGame, relation } from '../src/sim';
import { power } from '../src/sim/ai-diplomacy';
import { COURT_GAP, court, courtTarget } from '../src/sim/court';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { RIVAL_EVERY, rivalStep } from '../src/sim/rival';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), ally = id('AUT'), foe = id('BRA');
  s.truces = []; s.alliances = [{ a: p, b: ally, since: 0 }]; s.guarantees = []; s.leagues = []; s.day = 300;
  const rel = (a: number, b: number, v: number) => addRelation(s, a, b, v - relation(s, a, b));
  rel(p, ally, 50); rel(foe, ally, 0);
  s.countries[foe].rival = p; s.countries[foe].treasury = 1e5;
  return { s, p, ally, foe, rel, id };
}

it('der erste Versuch warnt, der zweite kostet den vernachlässigten Verbündeten', () => {
  const { s, p, ally, foe } = setup();
  expect(court(s, foe)).toBe(true);
  expect(relation(s, p, ally)).toBe(20);
  expect(s.events).toContainEqual({ type: 'court', by: foe, to: p, ally, left: false });
  expect(court(s, foe)).toBe(false); // Pause
  s.day += COURT_GAP;
  expect(court(s, foe)).toBe(true);
  expect(allied(s, p, ally)).toBe(false);
});
it('gepflegte Freunde bleiben, ebenso Partner im Krieg und Mitglieder eines Bundes', () => {
  const { s, p, ally, foe, rel, id } = setup();
  court(s, foe);
  rel(p, ally, 50); s.day += COURT_GAP;
  court(s, foe);
  expect(allied(s, p, ally)).toBe(true);
  openWar(s, p, id('POL')); s.day += COURT_GAP;
  court(s, foe);
  expect(allied(s, p, ally)).toBe(true);
  s.alliances = []; s.leagues = [{ members: [p, ally], since: {}, focus: 'trade', coh: 50 }];
  expect(courtTarget(s, foe, p)).toBe(-1);
});
it('Großmächte finden einen fernen Rivalen, gute Beziehungen beenden das', () => {
  const { s, rel } = setup(), top = [...s.countries].sort((a, b) => power(s, b.id) - power(s, a.id)).slice(0, 12).map((c) => c.id);
  let pair: number[] | undefined;
  for (const a of top) for (const b of top) if (a !== b && !pair && !s.stats[a].neighbors.includes(b) && power(s, a) / power(s, b) < 1.3 && power(s, b) / power(s, a) < 1.3) pair = [a, b];
  const [a, b] = pair!;
  s.alliances = [];
  for (const c of s.countries) if (c.id !== a) rel(a, c.id, c.id === b ? -40 : 60);
  delete s.countries[a].rival;
  for (let d = 0; d < RIVAL_EVERY; d++) { s.day++; rivalStep(s, a); }
  expect(s.countries[a].rival).toBe(b);
  rel(a, b, 40);
  rivalStep(s, a);
  expect(s.countries[a].rival).toBeUndefined();
});
