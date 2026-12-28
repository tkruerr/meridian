// Großaufträge: Nur mit Lager, Lieferung bringt Gold oder Freundschaft, die Frist und Kriege beenden sie.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bulkBlock, bulkPay, BULK_GIFT, BULK_REL, createGame, loadGame, relation, saveGame, storeHas, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { bulkStep, BULK_DAYS, BULK_EVERY, BULK_FIRST } from '../src/sim/bulk';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA'));
  tick(s); s.countries[p].treasury = 1e4;
  bulkStep(s); expect(s.bulkNext).toBeUndefined();
  applyCommand(s, p, { t: 'store', act: 'build' });
  bulkStep(s); s.day += BULK_FIRST; s.events = []; bulkStep(s);
  return { s, p, x: s.bulk! };
}
it('Mit Lager kommt ein Auftrag, zu wenig Vorrat reicht nicht, die Lieferung bringt Gold', () => {
  const { s, p, x } = start();
  expect(s.events).toMatchObject([{ type: 'bulk', how: 'ask', c: x.c }]);
  expect(loadGame(saveGame(s)).bulk).toEqual(x);
  s.store!.v[x.r] = x.n - 1;
  expect(bulkBlock(s)).toBe('short');
  expect(applyCommand(s, p, { t: 'bulk', gift: false })).toBe(false);
  s.store!.v[x.r] = x.n + 5;
  const pay = bulkPay(s), gold = s.countries[p].treasury, was = relation(s, p, x.c);
  expect(applyCommand(s, p, { t: 'bulk', gift: false })).toBe(true);
  expect(s.countries[p].treasury - gold).toBeCloseTo(pay, 6);
  expect(relation(s, p, x.c)).toBe(was + BULK_REL);
  expect(storeHas(s, x.r)).toBe(5);
  expect(s.bulk).toBeUndefined();
  bulkStep(s); expect(s.bulk).toBeUndefined();
  s.day += BULK_EVERY; bulkStep(s); expect(s.bulk).toBeDefined();
});
it('Verschenken bringt kein Gold, aber mehr Freundschaft', () => {
  const { s, p, x } = start(), gold = s.countries[p].treasury, was = relation(s, p, x.c);
  s.store!.v[x.r] = x.n;
  expect(applyCommand(s, p, { t: 'bulk', gift: true })).toBe(true);
  expect(s.countries[p].treasury).toBe(gold);
  expect(relation(s, p, x.c)).toBe(was + BULK_GIFT);
});
it('Frist und Krieg beenden den Auftrag ohne Strafe', () => {
  const a = start(), was = relation(a.s, a.p, a.x.c);
  a.s.day += BULK_DAYS; bulkStep(a.s);
  expect(a.s.bulk).toBeUndefined();
  expect(relation(a.s, a.p, a.x.c)).toBe(was);
  const b = start();
  declareWar(b.s, b.p, b.x.c); bulkStep(b.s);
  expect(b.s.bulk).toBeUndefined();
});
it('Der Wirtschaftsminister baut das Lager und liefert, kleine Länder bekommen kleinere Aufträge', () => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL'));
  tick(s); applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  const how: string[] = [], n: number[] = [];
  for (let i = 0; i < 700; i++) { tick(s); for (const e of s.events) if (e.type === 'bulk') { how.push(e.how); n.push(e.n); } s.events = []; }
  expect(s.store?.lv).toBeGreaterThan(0);
  expect(how).toContain('sent');
  expect(Math.min(...n)).toBeLessThan(54);
}, 120000);
