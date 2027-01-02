// Partnerstädte: Freundschaft bringt Wachstum, Gäste und bessere Beziehungen, Krieg beendet sie.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bloomRate, cityOwner, createGame, loadGame, relation, saveGame, sisterBlock, sisterCost, sisterCounsel, sisterPicks, SISTER_EVERY, SISTER_MAX, tick, visitOf } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { sisterStep } from '../src/sim/sister';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA')), n = s.countries.length;
  tick(s);
  s.countries[p].treasury = 1e6;
  for (let c = 0; c < n; c++) if (c !== p) s.relations[p * n + c] = s.relations[c * n + p] = 20;
  s.events = [];
  return { s, p };
}
it('Beide Städte wachsen schneller, beide Länder bekommen Gäste, die Beziehung steigt', () => {
  const { s, p } = start(), x = sisterCounsel(s)!, c = cityOwner(s, x.theirs), was = [x.mine, x.theirs].map((i) => bloomRate(s, i)), seen = visitOf(s, c).share, cost = sisterCost(s), gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'sister', mine: x.mine, theirs: x.theirs })).toBe(true);
  expect(gold - s.countries[p].treasury).toBeCloseTo(cost, 6);
  expect([x.mine, x.theirs].map((i, k) => bloomRate(s, i) - was[k]).every((v) => Math.abs(v - 0.005) < 1e-9)).toBe(true);
  expect(visitOf(s, c).share).toBeGreaterThan(seen);
  expect(relation(s, p, c)).toBe(24);
  s.day += SISTER_EVERY; sisterStep(s);
  expect(relation(s, p, c)).toBe(27);
  expect(loadGame(saveGame(s)).sisters).toEqual(s.sisters);
  expect(sisterBlock(s, x.mine, x.theirs)).toBe('have');
});
it('Höchstens drei Paare, je Land eines, und ein Austritt verstimmt', () => {
  const { s, p } = start();
  for (let k = 0; k < SISTER_MAX; k++) { const x = sisterPicks(s, 1)[0]; expect(applyCommand(s, p, { t: 'sister', mine: x.mine, theirs: x.theirs })).toBe(true); }
  expect(new Set(s.sisters!.map((x) => cityOwner(s, x.theirs))).size).toBe(SISTER_MAX);
  expect(sisterPicks(s)).toEqual([]);
  expect(sisterCounsel(s)).toBeNull();
  const x = s.sisters![0], c = cityOwner(s, x.theirs);
  expect(applyCommand(s, p, { t: 'sister', mine: x.mine, theirs: -1 })).toBe(true);
  expect(relation(s, p, c)).toBe(16);
  expect(s.sisters).toHaveLength(SISTER_MAX - 1);
});
it('Krieg beendet die Partnerschaft, Fremde lehnen ab', () => {
  const { s, p } = start(), x = sisterPicks(s, 1)[0], c = cityOwner(s, x.theirs), n = s.countries.length;
  s.relations[p * n + c] = 0;
  expect(sisterBlock(s, x.mine, x.theirs)).toBe('relation');
  s.relations[p * n + c] = 20;
  applyCommand(s, p, { t: 'sister', mine: x.mine, theirs: x.theirs });
  declareWar(s, p, c);
  s.events = []; sisterStep(s);
  expect(s.sisters).toEqual([]);
  expect(s.events).toContainEqual({ type: 'sister', how: 'lost', mine: x.mine, theirs: x.theirs });
});
