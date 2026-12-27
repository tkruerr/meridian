// In 80 Tagen um die Welt: Angebot, Halte, Heimkehr
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, relation, saveGame, tick, voyageAdvice, voyageBags, voyageBlock, voyageDays, voyageOpen, voyageStep, VOY_FIRST, VOY_LIMIT, VOY_PRIZE, type VoyageAct } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag = 'PRT', seed = 4) {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  tick(s); s.day = 60; delete s.asked; voyageStep(s); s.countries[p].treasury = 5000; s.events = [];
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: VoyageAct, at = 0) => applyCommand(x.s, x.p, { t: 'voyage', act: a, at });
const run = (x: Game, days: number) => { for (let i = 0; i < days && !voyageOpen(x.s); i++) { x.s.day++; voyageStep(x.s); } };
it('Trude reist von Halt zu Halt, sammelt Stempel und kommt mit dem Koffer heim', () => {
  const x = start(); run(x, VOY_FIRST + 80);
  expect(x.s.voyage!.card).toBe('offer');
  const gold = x.s.countries[x.p].treasury;
  expect(act(x, 'pack')).toBe(true);
  expect(x.s.countries[x.p].treasury).toBeLessThan(gold);
  const first = x.s.voyage!.opts!;
  expect(first).toHaveLength(3);
  expect(new Set(first.map((o) => o.mode)).size).toBe(3);
  const host = x.s.owner[x.s.cities![first[0].city].cell], r = relation(x.s, x.p, host);
  expect(act(x, 'go', 0)).toBe(true);
  expect(voyageOpen(x.s)).toBe(false);
  run(x, 90);
  expect(x.s.voyage!.at).toBe(first[0].city);
  expect(relation(x.s, x.p, host)).toBeGreaterThan(r);
  expect(x.s.voyage!.left).toBeLessThan(VOY_LIMIT);
  expect(x.s.voyage!.lands).toHaveLength(2);
  act(x, 'home'); run(x, 90);
  expect(x.s.voyage!.card).toBe('end');
  expect(x.s.voyage!.late).toBeUndefined();
  expect(voyageBags(x.s).stab).toBeGreaterThanOrEqual(VOY_PRIZE[2][0]);
  expect(act(x, 'show')).toBe(true);
  expect(x.s.voyage).toEqual({ n: 1, next: expect.any(Number) });
});
it('Wer zu spät kommt, verliert den halben Koffer und die Wette', () => {
  const x = start(); run(x, 400); act(x, 'pack');
  x.s.voyage!.left = 1; x.s.voyage!.bags = { fest: 4, market: 2, brain: 0 }; act(x, 'go', 0); run(x, 90); act(x, 'home'); run(x, 90);
  expect(x.s.voyage!.late).toBe(true);
  x.s.voyage!.bags = { fest: 4, market: 2, brain: 0 };
  expect(voyageBags(x.s)).toEqual({ stab: 2, days: 4, brain: 0 });
});
it('Ministerinnen und Minister kommen pünktlich heim, auch von weit her', () => {
  for (const tag of ['PRT', 'BRA', 'JPN', 'NZ1', 'ZAF', 'CAN']) {
    const x = start(tag); run(x, 400);
    for (let i = 0; i < 40 && x.s.voyage!.n === 0; i++) { const [a, at] = voyageAdvice(x.s); expect(act(x, a, at)).toBe(true); if (x.s.voyage!.card !== 'stop' && x.s.voyage!.n === 0) run(x, 90); if (x.s.voyage!.card === 'end') expect(x.s.voyage!.late).toBeUndefined(); }
    expect(x.s.voyage!.n).toBe(1);
  }
});
it('Ohne Antwort geht es heim, und Ziele im Krieg fallen weg', () => {
  const x = start(); run(x, 400);
  for (let i = 0; i < 40; i++) { x.s.day++; voyageStep(x.s); }
  expect(x.s.voyage!.n).toBe(1);
  expect(voyageBlock(x.s, 'go', 0)).toBe('no');
});
it('Fern dauert länger als nah, das Flugzeug kommt pünktlich, und der Stand lässt sich speichern', () => {
  const x = start(); run(x, 400); act(x, 'pack');
  const at = (t: string) => x.s.cities!.findIndex((c) => c.cell === x.s.countries.find((k) => k.tag === t)!.capital), home = x.s.voyage!.home!;
  expect(voyageDays(x.s, home, at('AU1'), 'train')[0]).toBeGreaterThan(voyageDays(x.s, home, at('ESP'), 'train')[0]);
  const [a, b] = voyageDays(x.s, home, at('AU1'), 'plane');
  expect(a).toBe(b);
  expect(loadGame(saveGame(x.s)).voyage).toEqual(x.s.voyage);
});
