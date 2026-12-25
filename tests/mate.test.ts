// Mitstreiter im Kriegsplan: greift mit an, wird bezahlt oder fordert nach dem Sieg seinen Anteil.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, loadGame, MATE_DUE, MATE_LIE_REL, mateBlock, mateCost, mateDue, mateList, relation, saveGame, type MateDeal } from '../src/sim';
import { makePeace } from '../src/sim/actions';
import { mateStep } from '../src/sim/mate';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(deal: MateDeal) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('POL');
  s.countries[p].treasury = 5000; s.alliances = []; s.leagues = []; s.truces = [];
  expect(mateList(s)).toEqual([]);
  expect(applyCommand(s, p, { t: 'scheme', foe })).toBe(true);
  const c = mateList(s)[0], gold = s.countries[p].treasury, cost = mateCost(s, c, deal);
  expect(c).toBeGreaterThanOrEqual(0);
  expect(applyCommand(s, p, { t: 'mate', act: 'ask', target: c, deal })).toBe(true);
  expect(mateBlock(s, c)).toBe('have');
  expect(gold - s.countries[p].treasury).toBeCloseTo(deal === 'gold' ? cost : 0);
  expect(s.scheme!.sus).toBeGreaterThan(0);
  expect(loadGame(saveGame(s)).mate).toEqual(s.mate);
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  s.day++; mateStep(s);
  expect(atWar(s, c, foe)).toBe(true);
  return { s, p, foe, c };
}
const win = (s: ReturnType<typeof start>['s'], p: number, foe: number) => { s.stats[foe].cells = Math.round(s.stats[foe].cells * 0.8); s.day += 50; makePeace(s, p, foe); s.day++; mateStep(s); };

it('Wer im Voraus bezahlt, schuldet nach dem Sieg nichts', () => {
  const { s, p, foe } = start('gold');
  win(s, p, foe);
  expect(s.mate).toBeUndefined();
});
it('Ein Versprechen wird nach dem Sieg fällig: zahlen oder das Wort brechen', () => {
  for (const act of ['pay', 'lie'] as const) {
    const { s, p, foe, c } = start('promise');
    win(s, p, foe);
    expect(mateDue(s)).toBe(true);
    const gold = s.countries[p].treasury, rel = relation(s, p, c), due = s.mate!.due!.gold;
    expect(applyCommand(s, p, { t: 'mate', act })).toBe(true);
    expect(gold - s.countries[p].treasury).toBeCloseTo(act === 'pay' ? due : 0);
    if (act === 'pay') expect(relation(s, p, c)).toBeGreaterThan(rel);
    else { expect(relation(s, p, c)).toBe(Math.max(-100, rel + MATE_LIE_REL)); expect(s.mateLied).toBe(s.day); }
    expect(s.mate).toBeUndefined();
  }
});
it('Ohne Sieg gibt es keinen Anteil, und wer die Frist verstreichen lässt, bricht sein Wort', () => {
  const a = start('promise');
  a.s.day += 50; makePeace(a.s, a.p, a.foe); a.s.day++; mateStep(a.s);
  expect(a.s.mate).toBeUndefined();
  expect(a.s.mateLied).toBeUndefined();
  const b = start('promise');
  win(b.s, b.p, b.foe);
  b.s.day += MATE_DUE + 1; mateStep(b.s);
  expect(b.s.mateLied).toBe(b.s.day);
});
it('Wer den Plan aufgibt, verliert den Mitstreiter', () => {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL');
  s.countries[p].treasury = 5000; s.alliances = []; s.leagues = []; s.truces = [];
  applyCommand(s, p, { t: 'scheme', foe });
  expect(applyCommand(s, p, { t: 'mate', act: 'ask', target: mateList(s)[0], deal: 'promise' })).toBe(true);
  applyCommand(s, p, { t: 'prep', id: 'drop' });
  mateStep(s);
  expect(s.mate).toBeUndefined();
});
