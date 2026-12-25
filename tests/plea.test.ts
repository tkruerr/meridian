// Verbündete um Kriegshilfe bitten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, coverBlock, createGame, loadGame, pleaBlock, relation, saveGame, type GameState } from '../src/sim';
import { commandArmies } from '../src/sim/ai-war';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { cellDistance } from '../src/sim/grid';
import { rebuildAccessMatrix } from '../src/sim/state';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { askPlayer, pleaStep } from '../src/sim/plea';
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
it('Verbündete bitten den Spieler: Ja führt in den Krieg, Schweigen gilt als Nein', () => {
  const start = () => { const x = setup(); x.s.wars = []; x.s.warMatrix.fill(0); openWar(x.s, x.pol, x.lva); return x; };
  const { s, p, pol, lva } = start(), r = relation(s, p, pol);
  expect(askPlayer(s, pol, lva)).toBe(true);
  expect(askPlayer(s, pol, lva)).toBe(false);
  expect(loadGame(saveGame(s)).pleaAsk).toEqual(s.pleaAsk);
  expect(applyCommand(s, p, { t: 'answerPlea', help: true })).toBe(true);
  expect(atWar(s, p, lva)).toBe(true);
  expect(relation(s, p, pol)).toBeGreaterThan(r);
  const y = start(), q = relation(y.s, y.p, y.pol);
  askPlayer(y.s, y.pol, y.lva);
  y.s.day += 30;
  pleaStep(y.s);
  expect(y.s.pleaAsk).toBeUndefined();
  expect(atWar(y.s, y.p, y.lva)).toBe(false);
  expect(relation(y.s, y.p, y.pol)).toBe(q - 8);
});
it('jeder Grund hat einen Text in beiden Sprachen', () => {
  for (const l of [deBots, enBots] as Record<string, string>[]) for (const x of ['wait', 'neutral', 'truce', 'busy', 'weary', 'relation', 'far', 'weak']) expect(l['pleaNo_' + x], x).toBeTruthy();
});

it('ein Mitstreiter schützt auf Bitte zuerst unser Land', () => {
  const { s, p, pol, lva, rel } = setup();
  expect(coverBlock(s, p, pol)).toBe('impossible'); // noch kein gemeinsamer Krieg
  openWar(s, pol, lva);
  rel(p, pol, 10);
  expect(coverBlock(s, p, pol)).toBe('relation');
  rel(p, pol, 60);
  rebuildAccessMatrix(s);
  // Ein lettischer Verband steht in unserer Hauptstadt, alle anderen sind weg
  const foe = s.armies.find((a) => a.owner === lva)!, cap = s.countries[p].capital;
  s.armies = s.armies.filter((a) => a === foe || a.owner === pol); foe.cell = cap; foe.next = -1; foe.path = [];
  expect(applyCommand(s, p, { t: 'cover', target: pol })).toBe(true);
  expect(relation(s, p, pol)).toBe(55);
  expect(coverBlock(s, p, pol)).toBe('active');
  commandArmies(s, pol, [lva], DEFAULT_PARAMS);
  const near = (c: number) => cellDistance(c, cap, s.W) < 3;
  expect(s.armies.some((a) => a.owner === pol && (near(a.cell) || near(a.path[a.path.length - 1] ?? a.next)))).toBe(true);
  s.day += 200;
  expect(coverBlock(s, p, pol)).toBe('');
});
