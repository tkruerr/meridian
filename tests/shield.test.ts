// Schutzmächte und Neutralität.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, canAlly, canDeclareWar, createGame, guarantees, isNeutral, loadGame, neutralBlock, saveGame, shieldAnswer, shieldsOf } from '../src/sim';
import { defensePower } from '../src/sim/ai-diplomacy';
import { addRelation, relation } from '../src/sim/diplomacy';
import { shieldStep } from '../src/sim/shield';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('LTU')), pol = id('POL'), lva = id('LVA');
  s.truces = []; s.alliances = []; s.guarantees = [];
  addRelation(s, p, pol, 20 - relation(s, p, pol));
  s.countries[p].treasury = 100;
  return { s, p, pol, lva, k: s.countries[p] };
}

it('eine Schutzmacht kostet täglich Gold, schreckt ab und greift beim Angriff ein', () => {
  const { s, p, pol, lva, k } = setup(), before = defensePower(s, p);
  expect(shieldAnswer(s, p, pol)).toBe('ok');
  expect(applyCommand(s, p, { t: 'protect', target: pol })).toBe(true);
  expect(defensePower(s, p)).toBeGreaterThan(2 * before);
  const gold = k.treasury, theirs = s.countries[pol].treasury;
  shieldStep(s);
  expect(k.treasury).toBeLessThan(gold);
  expect(s.countries[pol].treasury - theirs).toBeCloseTo(gold - k.treasury);
  expect(shieldsOf(loadGame(saveGame(s)), p)).toEqual([pol]);
  applyCommand(s, lva, { t: 'declareWar', target: p });
  expect(atWar(s, pol, lva)).toBe(true);
});
it('Schutz endet bei Schulden und Streit, schwache und zerstrittene Mächte lehnen ab', () => {
  const { s, p, pol, lva, k } = setup();
  expect(shieldAnswer(s, p, lva)).toBe('weak');
  k.treasury = 0;
  expect(shieldAnswer(s, p, pol)).toBe('poor');
  k.treasury = 100;
  applyCommand(s, p, { t: 'protect', target: pol });
  k.treasury = -100;
  shieldStep(s);
  expect(guarantees(s, pol, p)).toBe(false);
  k.treasury = 100;
  addRelation(s, p, pol, -40);
  expect(shieldAnswer(s, p, pol)).toBe('relation');
});
it('Neutrale erklären keinen Krieg, schließen keine Bündnisse und bleiben ein Jahr gebunden', () => {
  const { s, p, pol, lva } = setup();
  expect(applyCommand(s, p, { t: 'neutral', on: true })).toBe(true);
  expect(canDeclareWar(s, p, lva)).toBe(false);
  expect(canAlly(s, p, pol)).toBe(false);
  expect(applyCommand(s, p, { t: 'neutral', on: false })).toBe(false);
  const threat = s.countries[lva].threat;
  applyCommand(s, lva, { t: 'declareWar', target: p });
  expect(s.countries[lva].threat - threat).toBeGreaterThan(12);
  s.wars = []; s.day += 365;
  expect(applyCommand(s, p, { t: 'neutral', on: false })).toBe(true);
  expect(isNeutral(s, p)).toBe(false);
  expect(neutralBlock(s, p, true)).toBe('wait');
});
it('Gründe haben Texte in beiden Sprachen', () => {
  for (const l of [deFront, enFront] as Record<string, string>[]) for (const x of ['shw_relation', 'shw_busy', 'shw_poor', 'nb_war', 'nb_bound', 'ev_neutral', 'ev_neutralEnd']) expect(l[x], x).toBeTruthy();
});
