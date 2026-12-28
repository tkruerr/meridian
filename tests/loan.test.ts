// Kredite: Auszahlung, Raten, Ablösen, Ausfall, Krieg, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, debtsOf, loadGame, loanBlock, loanLeft, loanRate, loanSum, saveGame, tick } from '../src/sim';
import { makePeace } from '../src/sim/actions';
import { addRelation, relation } from '../src/sim/diplomacy';
import { botBorrow, CLAIM_SHAKY, claimBlock, claimCost, claims, defaultLoan, LOAN_BAN, loanStep, SEIZE_PART, SEIZE_PAY } from '../src/sim/loan';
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
  const x = a.s.countries.findIndex((k) => k.tag === 'CZE');
  addRelation(a.s, a.p, x, 100); a.s.countries[x].treasury = 1e5;
  expect(loanBlock(a.s, x, a.p, 0)).toBe('ban');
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
  // Die Pfändung ruht im Krieg und geht nach dem Frieden weiter
  const l = debtsOf(y.s, y.p)[0], left = l.left;
  expect(l.seized).toBe(true);
  loanStep(y.s); expect(l.left).toBe(left);
  makePeace(y.s, y.p, c); loanStep(y.s); expect(l.left).toBe(left - 1);
  expect(y.s.loanBan).toBeGreaterThan(y.s.day);
});
it('Texte in beiden Sprachen', () => {
  for (const k of Object.keys(deFront).filter((x) => /^(lo[A-Z]|ev_loan)/.test(x))) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
it('Computerländer leihen einander im Krieg, wer platzen lässt, bekommt nichts mehr', () => {
  const { s, p, f } = setup(), b = s.countries.find((c) => c.alive && c.id !== p && c.id !== f)!.id;
  for (const c of s.countries) if (c.id !== f) c.treasury = 0;
  s.stats[f].income = 1;
  addRelation(s, f, b, 40 - relation(s, f, b));
  const gold = s.countries[f].treasury, sum = loanSum(s, b, 0);
  expect(botBorrow(s, b, true)).toBe(true);
  expect(s.countries[b].treasury).toBeCloseTo(sum);
  expect(s.countries[f].treasury).toBeCloseTo(gold - sum);
  expect(botBorrow(s, b, true)).toBe(false); // einer reicht
  defaultLoan(s, b, f);
  addRelation(s, f, b, 90);
  s.countries[b].treasury = 0;
  expect(botBorrow(s, b, true)).toBe(false);
  s.day += LOAN_BAN + 1;
  expect(botBorrow(s, b, true)).toBe(true);
});
it('Einen Schuldschein kaufen lenkt die Raten um, wacklige sind billiger', () => {
  const { s, p, f } = setup(), b = s.countries.find((c) => c.alive && c.id !== p && c.id !== f)!.id;
  s.loans = [{ a: f, b, sum: 100, rate: 0.2, pay: 120 / 730, left: 730 }];
  s.countries[p].treasury = 0; s.countries[b].treasury = 1e4; s.wars = [];
  const full = claimCost(s, s.loans[0]);
  expect(claimBlock(s, f, b)).toBe('gold');
  s.countries[b].treasury = 0;
  expect(claimCost(s, s.loans[0])).toBeCloseTo(full * CLAIM_SHAKY);
  s.countries[p].treasury = 500;
  const lender = s.countries[f].treasury;
  expect(applyCommand(s, f, { t: 'claim', from: f, of: b })).toBe(false); // nur der Spieler
  expect(applyCommand(s, p, { t: 'claim', from: f, of: b })).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(500 - full * CLAIM_SHAKY);
  expect(s.countries[f].treasury).toBeCloseTo(lender + full * CLAIM_SHAKY);
  expect(debtsOf(s, b)[0].a).toBe(p);
  expect(claims(s)).toHaveLength(0);
});
it('Wer nicht mehr zahlt, wird gepfändet: kleinere Raten, aber der größte Teil muss zurück', () => {
  const { s, p, f } = setup();
  applyCommand(s, p, { t: 'borrow', target: f, size: 2 });
  const l = debtsOf(s, p)[0], owed = loanLeft(l), pay = l.pay, inc = s.stats[p].income, up = s.stats[p].upkeep;
  expect(applyCommand(s, p, { t: 'default', target: f })).toBe(true);
  expect(l.pay).toBeLessThan(pay);
  expect(l.pay).toBeLessThanOrEqual(SEIZE_PAY * inc + 1e-9);
  expect(up - s.stats[p].upkeep).toBeGreaterThan(0);
  expect(loanLeft(l) / owed).toBeCloseTo(SEIZE_PART, 2);
  expect(applyCommand(s, p, { t: 'default', target: f })).toBe(false); // nur einmal
  expect(debtsOf(loadGame(saveGame(s)), p)[0].seized).toBe(true);
  s.countries[p].treasury = 1e4;
  expect(applyCommand(s, p, { t: 'repay', target: f })).toBe(true); // vorzeitig auslösen geht
  expect(debtsOf(s, p)).toHaveLength(0);
});
