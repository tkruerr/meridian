// Kredite: Auszahlung, Raten, Ablösen, Ausfall, Krieg, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, debtsOf, loadGame, loanBlock, loanLeft, loanRate, loanSum, saveGame, tick } from '../src/sim';
import { addRelation, relation } from '../src/sim/diplomacy';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('POL')), f = id('SWE');
  s.countries[f].treasury = 1e5;
  addRelation(s, p, f, 40 - relation(s, p, f));
  return { s, p, f };
}
it('Ein Kredit bringt Gold, kostet Raten und ist nach zwei Jahren getilgt', () => {
  const { s, p, f } = setup(), sum = loanSum(s, p, 1), rate = loanRate(s, f, p, 1), before = s.countries[p].treasury, up = s.stats[p].upkeep;
  expect(applyCommand(s, p, { t: 'borrow', target: f, size: 1 })).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(before + sum);
  expect(s.stats[p].upkeep - up).toBeCloseTo((sum * (1 + rate)) / 730);
  expect(applyCommand(s, p, { t: 'borrow', target: f, size: 0 })).toBe(false); // ein Kredit je Land
  const x = loadGame(saveGame(s));
  expect(loanLeft(debtsOf(x, p)[0])).toBeCloseTo(sum * (1 + rate));
  debtsOf(x, p)[0].left = 1;
  tick(x);
  expect(debtsOf(x, p)).toHaveLength(0);
});
it('Ablösen spart Zinsen, Ausfall kostet Ansehen und sperrt neue Kredite', () => {
  const a = setup();
  applyCommand(a.s, a.p, { t: 'borrow', target: a.f, size: 0 });
  const rest = loanLeft(debtsOf(a.s, a.p)[0]);
  a.s.countries[a.p].treasury = rest;
  expect(applyCommand(a.s, a.p, { t: 'repay', target: a.f })).toBe(true);
  expect(a.s.countries[a.p].treasury).toBeGreaterThan(0);
  applyCommand(a.s, a.p, { t: 'borrow', target: a.f, size: 0 });
  const r = relation(a.s, a.p, a.f);
  expect(applyCommand(a.s, a.p, { t: 'default', target: a.f })).toBe(true);
  expect(relation(a.s, a.p, a.f)).toBeLessThan(r - 30);
  addRelation(a.s, a.p, a.f, 100);
  expect(loanBlock(a.s, a.f, a.p, 0)).toBe('ban');
});
it('Wer verleiht, bekommt Raten, und ein Angriff auf den Geldgeber gilt als Ausfall', () => {
  const { s, p, f } = setup();
  s.countries[p].treasury = 1e5; s.countries[f].treasury = 0;
  const inc = s.stats[p].income;
  expect(applyCommand(s, p, { t: 'lend', target: f, size: 2 })).toBe(true);
  expect(s.stats[p].income).toBeGreaterThan(inc);
  expect(applyCommand(s, p, { t: 'forgive', target: f })).toBe(true);
  expect(s.loans).toHaveLength(0);
  const y = setup(), c = y.s.countries.findIndex((k) => k.tag === 'CZE');
  y.s.countries[c].treasury = 1e5; addRelation(y.s, y.p, c, 40 - relation(y.s, y.p, c));
  expect(applyCommand(y.s, y.p, { t: 'borrow', target: c, size: 0 })).toBe(true);
  expect(applyCommand(y.s, y.p, { t: 'declareWar', target: c })).toBe(true);
  expect(debtsOf(y.s, y.p)).toHaveLength(0);
  expect(y.s.loanBan).toBeGreaterThan(y.s.day);
});
it('Texte in beiden Sprachen', () => {
  for (const k of Object.keys(deFront).filter((x) => /^(lo[A-Z]|ev_loan)/.test(x))) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
