// Rangliste: neue Bestmarken, Wetten mit einem Rivalen und Wettschulden
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BET_DAYS, createGame, ladderActs, ladderBlock, ladderNext, ladderOpen, ladderStep, loadGame, rankOf, ranking, relation, saveGame, tick, type LadderAct } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'PRT'));
  tick(s);
  s.day = 60; delete s.asked; ladderStep(s);
  s.countries[p].treasury = 500; s.events = [];
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: LadderAct) => applyCommand(x.s, x.p, { t: 'ladder', act: a });
const run = (x: Game, days: number) => { for (let i = 0; i < days && !ladderOpen(x.s); i++) { x.s.day++; ladderStep(x.s); } };
/** Hebt oder senkt das Land auf der Rangliste. */
const strong = (x: Game, k: number) => { const t = x.s.stats[x.p]; t.income *= k; t.armyStrength *= k; };
it('Eine neue Bestmarke bringt eine Belohnung, jede Stufe nur einmal', () => {
  const x = start(), best = x.s.ladder!.best;
  strong(x, 8); run(x, 11);
  expect(x.s.ladder!.card).toBe('top');
  expect(x.s.ladder!.best).toBeLessThan(best);
  expect(ladderNext(x.s)!).toBeLessThan(rankOf(x.s, x.p));
  const gold = x.s.countries[x.p].treasury;
  expect(act(x, 'fund')).toBe(true);
  expect(x.s.countries[x.p].treasury).toBeGreaterThan(gold);
  expect(act(x, 'fund')).toBe(false);
  x.s.ladder!.next = 1e9; run(x, 100);
  expect(ladderOpen(x.s)).toBe(false);
});
it('Wer den Rivalen überholt, gewinnt die Wette', () => {
  const x = start(); run(x, 400);
  expect(x.s.ladder!.card).toBe('ask');
  const foe = x.s.ladder!.near!;
  expect(rankOf(x.s, foe)).toBeLessThan(rankOf(x.s, x.p));
  expect(act(x, 'near')).toBe(true);
  strong(x, 1.5); x.s.ladder!.best = 1;
  const gold = x.s.countries[x.p].treasury, win = x.s.ladder!.bet!.win;
  run(x, BET_DAYS + 11);
  expect(x.s.countries[x.p].treasury).toBeCloseTo(gold + win);
  expect(x.s.ladder!.bet).toBeUndefined();
});
it('Wer verliert, zahlt, macht sich zum Affen oder drückt sich', () => {
  for (const a of ['pay', 'silly', 'dodge'] as const) {
    const x = start(); run(x, 400);
    const far = x.s.ladder!.far!;
    expect(act(x, 'far')).toBe(true);
    strong(x, 0.5); run(x, BET_DAYS + 11);
    expect(ladderActs(x.s)).toEqual(['pay', 'silly', 'dodge']);
    expect(ladderOpen(loadGame(saveGame(x.s)))).toBe(true);
    const gold = x.s.countries[x.p].treasury, r = relation(x.s, x.p, far);
    expect(act(x, a)).toBe(true);
    if (a === 'pay') expect(x.s.countries[x.p].treasury).toBeLessThan(gold);
    else expect(Math.sign(relation(x.s, x.p, far) - r)).toBe(a === 'silly' ? 1 : -1);
    expect(x.s.ladder!.bet).toBeUndefined();
  }
});
it('Krieg beendet die Wette, und auf dem ersten Platz fordert der Verfolger heraus', () => {
  const x = start(); run(x, 400); act(x, 'near');
  applyCommand(x.s, x.p, { t: 'declareWar', target: x.s.ladder!.bet!.foe });
  run(x, 11);
  expect(x.s.ladder!.bet).toBeUndefined();
  const y = start(), top = ranking(y.s)[0].id;
  y.s.player = top; delete y.s.ladder; run({ s: y.s, p: top }, 400);
  expect(y.s.ladder!.card).toBe('ask');
  expect(rankOf(y.s, y.s.ladder!.near!)).toBeGreaterThan(1);
  expect(y.s.ladder!.far).toBeUndefined();
});
it('Ohne Antwort und ohne Gold geht es trotzdem weiter', () => {
  const x = start(); run(x, 400); act(x, 'near'); strong(x, 0.5); run(x, BET_DAYS + 11);
  x.s.countries[x.p].treasury = 0;
  expect(ladderBlock(x.s, 'pay')).toBe('gold');
  for (let i = 0; i < 31; i++) { x.s.day++; ladderStep(x.s); }
  expect(ladderOpen(x.s)).toBe(false);
  expect(x.s.countries[x.p].treasury).toBe(0);
});
