// Bund der Nachbarn: Wer allein zu stark ist, bekommt es mit allen zu tun, und jeder Zug wirkt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, GIANT_MIN, giantCost, giantOpen, giantRatio, giantSoft, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { giantStep, startGiant } from '../src/sim/giant';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'CH1'));
  for (let i = 0; i < 40; i++) tick(s);
  s.countries[p].overlord = -1; delete s.asked; delete s.bigAsk; s.events = []; s.countries[p].treasury = 5000;
  expect(startGiant(s)).toBe(true);
  return { s, p, g: s.giant! };
}
const men = (s: GameState, c: number) => s.armies.filter((a) => a.owner === c).length;
it('Die Nachbarn tun sich zusammen, rüsten und stehen im Spielstand', () => {
  const { s, g } = start();
  expect(g.foes.length).toBeGreaterThanOrEqual(GIANT_MIN); expect(giantOpen(s)).toBe(true); expect(g.men.length).toBeGreaterThan(0);
  const v = giantRatio(s); s.day = g.next; giantStep(s);
  expect(giantRatio(s)).toBeGreaterThan(v); expect(g.round).toBe(2);
  expect(loadGame(saveGame(s)).giant).toEqual(g);
});
it('Ein Land herüberholen: Es geht, bekommt das Gold und schickt seine neuen Soldaten heim', () => {
  const { s, p, g } = start(), c = giantSoft(s), had = men(s, c), cost = giantCost(s, 'woo'), gold = s.countries[p].treasury, mine = s.armies.filter((a) => a.owner === c && g.men.includes(a.id)).length;
  expect(applyCommand(s, p, { t: 'giant', act: 'woo' })).toBe(true);
  expect(g.foes).not.toContain(c); expect(gold - s.countries[p].treasury).toBeCloseTo(cost); expect(men(s, c)).toBe(had - mine);
  expect(applyCommand(s, p, { t: 'giant', act: 'woo' })).toBe(false); // ein Zug je Runde
});
it('Manöver machen den Bund kleiner, und ohne genug Mut zerfällt er', () => {
  const { s, p } = start(), v = giantRatio(s);
  expect(applyCommand(s, p, { t: 'giant', act: 'awe' })).toBe(true); expect(giantRatio(s)).toBeLessThan(v);
  s.giant!.round = 3; s.giant!.awe = 50; s.day = s.giant!.next; giantStep(s);
  expect(s.giant).toBeUndefined(); expect(s.events.some((e) => e.type === 'giant' && e.how === 'broke')).toBe(true);
});
it('Ultimatum: Zahlen bringt Waffenruhe, Ablehnen Krieg gegen alle', () => {
  for (const act of ['yield', 'stand'] as const) {
    const { s, p, g } = start(), foes = [...g.foes];
    g.last = true; g.ask = true;
    expect(applyCommand(s, p, { t: 'giant', act: 'woo' })).toBe(false);
    expect(applyCommand(s, p, { t: 'giant', act })).toBe(true);
    if (act === 'yield') { expect(s.giant).toBeUndefined(); expect(enemiesOf(s, p)).toEqual([]); for (const c of foes) expect(s.truces.some((x) => x.a === p && x.b === c)).toBe(true); }
    else { expect(enemiesOf(s, p)).toEqual(expect.arrayContaining(foes)); s.day = g.next; giantStep(s); expect(enemiesOf(s, p).filter((c) => foes.includes(c))).toEqual([]); expect(s.giant).toBeUndefined(); expect(s.events.some((e) => e.type === 'giant' && e.how === 'won')).toBe(true); }
  }
});
it('Vasallen der Mitglieder zählen mit, denn sie ziehen mit in den Krieg', () => {
  const { s, p, g } = start(), v = giantRatio(s), x = s.countries.find((c) => c.alive && c.id !== p && !g.foes.includes(c.id) && c.overlord < 0 && s.stats[c.id].armies > 0)!;
  x.overlord = g.foes[0]; s.warVersion++;
  expect(giantRatio(s)).toBeGreaterThan(v);
});
