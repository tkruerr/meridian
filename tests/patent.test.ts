// Patente: Der Erste hält das Patent, Nachahmer zahlen, Feinde nicht, und verschenken macht beliebt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, licence, loadGame, patentOf, patentRace, PATENT_DAYS, PATENT_GIFT, PATENT_TOP, relation, saveGame, tick, unknownYet } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { patentClaim, patentStep } from '../src/sim/patent';
import { grantTech, researchRate } from '../src/sim/tech';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras')), X = 'moonbase';
function start() {
  const s = createGame(scn, 2), by = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = by('BRA')), q = by('ARG');
  tick(s); s.events = [];
  s.countries[p].treasury = s.countries[q].treasury = 100;
  return { s, p, q };
}
const learn = (s: ReturnType<typeof start>['s'], c: number) => { patentClaim(s, c, X); grantTech(s, c, X); };

it('Der Erste bekommt das Patent, der Zweite zahlt ihm einmal', () => {
  const { s, p, q } = start();
  expect(unknownYet(s, X)).toBe(true);
  learn(s, p);
  expect(patentOf(s, X)).toMatchObject({ by: p, got: 0, until: s.day + PATENT_DAYS });
  const fee = licence(s, q, X), a = s.countries[p].treasury, b = s.countries[q].treasury;
  expect(fee).toBeGreaterThan(0);
  learn(s, q);
  expect(s.countries[p].treasury - a).toBeCloseTo(fee, 9);
  expect(b - s.countries[q].treasury).toBeCloseTo(fee, 9);
  expect(patentOf(s, X)).toMatchObject({ got: fee, n: 1 });
  expect(loadGame(saveGame(s)).patents).toEqual(s.patents);
});
it('Feinde zahlen nichts, der Ertrag ist begrenzt, nach drei Jahren ist Schluss', () => {
  const { s, p, q } = start();
  learn(s, p);
  const x = patentOf(s, X)!;
  expect(x.top).toBeCloseTo(PATENT_TOP * s.stats[p].income, 9);
  x.got = x.top - 0.01;
  expect(licence(s, q, X)).toBeCloseTo(0.01, 9);
  declareWar(s, p, q);
  expect(licence(s, q, X)).toBe(0);
  s.day = x.until; s.events = []; patentStep(s);
  expect(s.patents).toBeUndefined();
  expect(s.events).toMatchObject([{ type: 'patent', how: 'end', tech: X }]);
});
it('Verschenken beendet das Patent und macht beliebter, fremde Patente nicht', () => {
  const { s, p, q } = start(), was = relation(s, p, q);
  learn(s, q);
  expect(applyCommand(s, p, { t: 'patent', id: X })).toBe(false);
  s.patents![0].by = p;
  expect(applyCommand(s, p, { t: 'patent', id: X })).toBe(true);
  expect(relation(s, p, q)).toBe(was + PATENT_GIFT);
  expect(s.patents).toBeUndefined();
});
it('Der Wettlauf nennt den Schnellsten zuerst', () => {
  const { s, p, q } = start();
  s.countries[p].research = { id: X, total: 100, left: 90 }; s.countries[q].research = { id: X, total: 100, left: 1 };
  expect(patentRace(s, X, (c) => researchRate(s, c)).map((x) => x.c)).toEqual([q, p]);
});
