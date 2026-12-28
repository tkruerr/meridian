// Heimische Firmen: Gründung, Wachstum, Vorsprung, Filialen, Verkauf und Pleite.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, branchGold, createGame, FIRM_TOP, firmBlock, firmOpen, firmPlan, firmRisk, loadGame, markets, saveGame, type Firm, type GameState } from '../src/sim';
import { addRelation } from '../src/sim/diplomacy';
import { firmFx, firmStep } from '../src/sim/firm';
import { citiesOf } from '../src/sim/cities';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
function start(): { s: GameState; p: number; f: Firm } {
  const s = createGame(scn, 4), p = (s.player = id(s, 'DEU'));
  s.countries[p].treasury = 1e4;
  s.day = 300;
  firmStep(s);
  expect(s.firmAsk?.how).toBe('found');
  expect(new Set(s.firmAsk!.opts!.map((o) => o.kind)).size).toBe(3);
  expect(applyCommand(s, p, { t: 'firm', act: 'home' })).toBe(false);
  expect(applyCommand(s, p, { t: 'firm', act: 'found', v: 1 })).toBe(true);
  return { s, p, f: s.firms![0] };
}
const ask = (s: GameState, how: 'grow' | 'bid' | 'slump', by?: number) => { s.firmAsk = { how, i: 0, until: s.day + 40, ...(by === undefined ? {} : { by }) }; };

it('Eine Firma wächst bis zum Weltkonzern, Wachsen kostet Vorsprung', () => {
  const { s, p, f } = start(), risk = firmRisk(f);
  expect(firmOpen(s)).toBe(false);
  for (let i = 1; i < FIRM_TOP; i++) { ask(s, 'grow'); expect(applyCommand(s, p, { t: 'firm', act: 'home' })).toBe(true); }
  expect(f.level).toBe(FIRM_TOP);
  expect(firmFx(s)[0].income).toBeCloseTo(0.11);
  expect(firmRisk(f)).toBeGreaterThan(risk);
  ask(s, 'grow');
  expect(firmBlock(s, 'home')).toBe('top');
  const high = firmRisk(f);
  expect(applyCommand(s, p, { t: 'firm', act: 'lab' })).toBe(true);
  expect(firmRisk(f)).toBeLessThan(high);
  expect(loadGame(saveGame(s)).firms).toEqual(s.firms);
});
it('Eine Filiale bringt Gold und geht im Krieg verloren', () => {
  const { s, p, f } = start(), foe = id(s, 'POL');
  addRelation(s, p, id(s, 'FR1'), 100);
  const o = markets(s, f)[0];
  ask(s, 'grow');
  const before = s.stats[p].tradeIncome!;
  expect(applyCommand(s, p, { t: 'firm', act: 'branch', v: o })).toBe(true);
  expect(branchGold(s, o, f)).toBeGreaterThan(0);
  expect(s.stats[p].tradeIncome!).toBeGreaterThan(before);
  f.out = [foe];
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  firmStep(s);
  expect(f.out).toEqual([]);
});
it('Verkaufen, teilen, retten und schließen', () => {
  for (const act of ['sell', 'half', 'no'] as const) {
    const { s, p, f } = start(), o = id(s, 'FR1'), gold = s.countries[p].treasury;
    ask(s, 'bid', o);
    expect(applyCommand(s, p, { t: 'firm', act })).toBe(true);
    expect(s.firms!.length).toBe(act === 'sell' ? 0 : 1);
    expect(f.half).toBe(act === 'half' ? o : undefined);
    expect(s.countries[p].treasury > gold).toBe(act !== 'no');
  }
  const { s, p, f } = start();
  f.level = 2;
  ask(s, 'slump');
  expect(applyCommand(s, p, { t: 'firm', act: 'merge' })).toBe(false);
  s.day = s.firmAsk!.until; firmStep(s); // ohne Antwort schließen Werke
  expect(f.level).toBe(1);
  ask(s, 'slump');
  expect(applyCommand(s, p, { t: 'firm', act: 'cut' })).toBe(true);
  expect(s.firms).toEqual([]);
});
it('Fällt der Sitz an den Feind, zieht die Firma um oder ist verloren', () => {
  const { s, p, f } = start(), cell = s.cities![f.city].cell;
  f.level = 2;
  s.owner[cell] = id(s, 'FR1');
  firmStep(s);
  expect(f.level).toBe(1);
  expect(citiesOf(s, p)).toContain(f.city);
  s.owner[s.cities![f.city].cell] = id(s, 'FR1');
  firmStep(s);
  expect(s.firms).toEqual([]);
});
it('Der Plan nennt Tag und Firma der nächsten Entscheidung', () => {
  const { s, p, f } = start(), x = firmPlan(s)!;
  expect(x).toMatchObject({ i: 0, war: false });
  s.day = x.day - 1;
  firmStep(s);
  expect(s.firmAsk).toBeUndefined();
  s.asked = undefined;
  // danach kommt die Frage, sobald es ruhig ist, und zwar bei der genannten Firma
  for (let n = 0; n < 60 && !s.firmAsk; n++) { s.day++; firmStep(s); }
  expect(s.firmAsk!.i).toBe(0);
  expect(firmPlan(s)).toBeNull();
  delete s.firmAsk;
  s.firms!.push({ ...f, name: 'B', seen: f.seen - 50 });
  expect(firmPlan(s)!.i).toBe(1);
  expect(applyCommand(s, p, { t: 'declareWar', target: id(s, 'POL') })).toBe(true);
  expect(firmPlan(s)!.war).toBe(true);
});
