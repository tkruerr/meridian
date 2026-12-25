// Verbündete um Kriegshilfe bitten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, pleaBlock, relation, type GameState } from '../src/sim';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { deBots, enBots } from '../src/ui/i18n-bots';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('LTU')), pol = id('POL'), lva = id('LVA');
  s.truces = []; s.alliances = [{ a: p, b: pol, since: 0 }]; s.guarantees = []; s.leagues = [];
  const rel = (a: number, b: number, v: number) => addRelation(s, a, b, v - relation(s, a, b));
  rel(p, pol, 60); rel(pol, lva, -10);
  openWar(s, p, lva);
  return { s, p, pol, lva, rel };
}
const ask = (s: GameState, p: number, target: number, foe: number) => applyCommand(s, p, { t: 'plea', target, foe });

it('ein guter Verbündeter tritt ein, das kostet Beziehung und geht nicht gleich wieder', () => {
  const { s, p, pol, lva } = setup();
  expect(pleaBlock(s, p, pol, lva)).toBe('');
  expect(ask(s, p, pol, lva)).toBe(true);
  expect(atWar(s, pol, lva)).toBe(true);
  expect(relation(s, p, pol)).toBe(50);
  s.wars = s.wars.filter((w) => w.a !== pol && w.b !== pol); s.warMatrix[pol * s.countries.length + lva] = s.warMatrix[lva * s.countries.length + pol] = 0;
  expect(pleaBlock(s, p, pol, lva)).toBe('wait');
});
it('nennt den Grund für ein Nein und lässt sich gegen den eigenen Erzrivalen leichter gewinnen', () => {
  const { s, p, pol, lva, rel } = setup(), por = s.countries.findIndex((c) => c.tag === 'PRT');
  rel(p, pol, 20);
  expect(pleaBlock(s, p, pol, lva)).toBe('relation');
  expect(ask(s, p, pol, lva)).toBe(false);
  s.countries[pol].rival = lva;
  expect(pleaBlock(s, p, pol, lva)).toBe('');
  s.countries[pol].weary = 0.8;
  expect(pleaBlock(s, p, pol, lva)).toBe('weary');
  s.countries[pol].weary = 0;
  openWar(s, pol, por);
  expect(pleaBlock(s, p, pol, lva)).toBe('busy');
  expect(pleaBlock(s, p, por, lva)).toBe('impossible'); // kein Verbündeter
});
it('jeder Grund hat einen Text in beiden Sprachen', () => {
  for (const l of [deBots, enBots] as Record<string, string>[]) for (const x of ['wait', 'neutral', 'truce', 'busy', 'weary', 'relation', 'far', 'weak']) expect(l['pleaNo_' + x], x).toBeTruthy();
});
