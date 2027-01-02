// Weltmarkt: Preise folgen Angebot und Bedarf, Verträge halten ihren Preis ein Jahr.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, dealPrice, loadGame, marketLevel, relation, renewCounsel, renewDeal, resPrice, saveGame, surplus, tick, type GameState, type Res } from '../src/sim';
import { DEAL_DAYS, DEAL_LEAVE, MARKET_DEAR, MARKET_EVERY, MARKET_HIGH, MARKET_LOW, marketGoal, marketStep, RES_PRICE } from '../src/sim/market';
import { watchOnly } from '../src/ui/watching';
import { addRelation } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.countries[p].treasury = 1e4;
  for (let i = 0; i < 3; i++) tick(s);
  return { s, p };
}
/** So viele Markttage ohne den Rest der Welt. */
const run = (s: GameState, steps: number) => { for (let i = 0; i < steps * MARKET_EVERY; i++) { s.day++; marketStep(s); } };

it('Knappes wird teurer, Reichliches billiger, beides in Grenzen', () => {
  const { s } = start();
  expect(marketGoal(s, 3)).toBeLessThan(1); // Seltene Erden will am Anfang niemand
  s.deposits = s.deposits!.filter(([r]) => r !== 0); // nirgends mehr Nahrung
  updateStats(s);
  run(s, 60);
  expect(marketLevel(s, 0)).toBeGreaterThan(1.6);
  expect(marketLevel(s, 0)).toBeLessThanOrEqual(MARKET_HIGH);
  expect(marketLevel(s, 3)).toBeLessThan(0.7);
  expect(marketLevel(s, 3)).toBeGreaterThanOrEqual(MARKET_LOW);
});
it('Je digitaler die Welt, desto kostbarer die Seltenen Erden', () => {
  const { s } = start(), before = marketGoal(s, 3);
  for (const c of s.countries.slice(0, 80)) (c.techs ??= []).push('digital');
  expect(marketGoal(s, 3)).toBeGreaterThan(1.8 * before);
});
it('Der Spieler erfährt einmal, wenn etwas teuer wird', () => {
  const { s } = start();
  s.deposits = s.deposits!.filter(([r]) => r !== 0);
  updateStats(s); s.events = [];
  run(s, 30);
  expect(s.events.filter((e) => e.type === 'market' && e.r === 0)).toEqual([{ type: 'market', r: 0, up: true }]);
  expect(marketLevel(s, 0)).toBeGreaterThan(MARKET_DEAR);
});
it('Ein Vertrag behält seinen Preis und wird nach einem Jahr zum Tagespreis verlängert', () => {
  const { s, p } = start(), r: Res = 3, from = s.countries.findIndex((c) => c.id !== p && surplus(s, c.id, r) > 0 && relation(s, p, c.id) >= 0);
  expect(applyCommand(s, p, { t: 'deal', target: from, r, sell: false })).toBe(true);
  const deal = s.trades!.find((t) => t.b === p && t.r === r)!, price = dealPrice(s, deal);
  s.market!.p[r] = 1.9;
  updateStats(s);
  expect(s.stats[p].tradeCost).toBeCloseTo(price);
  expect(resPrice(s, r)).toBeCloseTo(RES_PRICE * 1.9, 3);
  s.day = deal.since + DEAL_DAYS - 1; marketStep(s);
  expect(dealPrice(s, deal)).toBe(price);
  s.day++; marketStep(s);
  expect(dealPrice(s, deal)).toBeGreaterThan(price);
});
it('Aussteigen kostet Beziehung und trifft den teuersten von mehreren Verträgen', () => {
  const { s, p } = start(), o = s.countries.findIndex((c) => c.id !== p && surplus(s, c.id, 3) > 0);
  s.trades!.push({ a: o, b: p, r: 3, since: s.day, p: 0.1 }, { a: o, b: p, r: 3, since: s.day, p: 0.2 });
  const rel = relation(s, p, o);
  expect(applyCommand(s, p, { t: 'cancelTrade', target: o, r: 3 })).toBe(true);
  expect(s.trades!.filter((t) => t.a === o && t.b === p && t.r === 3).map((t) => t.p)).toEqual([0.1]);
  expect(relation(s, p, o)).toBe(rel + DEAL_LEAVE);
});
it('Neu verhandeln holt den Tagespreis für ein weiteres Jahr und kostet Beziehung', () => {
  const { s, p } = start(), o = s.countries.findIndex((c) => c.id !== p && c.alive && surplus(s, c.id, 3) > 0);
  addRelation(s, p, o, 40 - relation(s, p, o));
  s.market!.p[3] = 1;
  const now = resPrice(s, 3), t = { a: o, b: p, r: 3 as Res, since: s.day, p: now * 2 };
  s.trades = [t];
  const go = () => applyCommand(s, p, { t: 'renew', target: o, r: 3 });
  expect(renewDeal(s, p, o, 3).why).toBe('soon');
  expect(go()).toBe(false);
  s.day += 100;
  expect(renewCounsel(s)).toMatchObject({ c: o, r: 3 });
  const rel = relation(s, p, o);
  expect(go()).toBe(true);
  expect([t.p, t.since, relation(s, p, o)]).toEqual([now, s.day, rel + DEAL_LEAVE]);
  // Für den Käufer ist ein gestiegener Preis kein Grund, für den Verkäufer schon
  s.day += 100; s.market!.p[3] = 1.8;
  expect(renewDeal(s, p, o, 3).why).toBe('price');
  s.trades = [{ a: p, b: o, r: 3, since: s.day - 100, p: now }];
  expect(renewDeal(s, p, o, 3).gain).toBeCloseTo(resPrice(s, 3) - now);
  addRelation(s, p, o, -relation(s, p, o));
  expect(renewDeal(s, p, o, 3).why).toBe('relation');
});
it('Der Weltmarkt bleibt, wenn der Spieler nur noch zuschaut', () => {
  const { s } = start(); run(s, 5);
  watchOnly(s);
  expect(s.market).toBeDefined();
  expect(s.store).toBeUndefined();
});
it('Marktstand übersteht Speichern und Laden, alte Spielstände laufen weiter', () => {
  const { s } = start();
  run(s, 5);
  const back = loadGame(saveGame(s));
  expect(back.market).toEqual(s.market);
  const old = JSON.parse(saveGame(s)); delete old.market; for (const t of old.trades ?? []) delete t.p;
  const o = loadGame(JSON.stringify(old));
  expect(resPrice(o, 2)).toBe(RES_PRICE);
  for (let i = 0; i < 12; i++) tick(o);
  expect(o.market!.p.length).toBe(4);
});
