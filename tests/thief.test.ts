// Jagd auf Mimi Mitternacht: Hinweise, Reise, Fang, Flucht
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, clueFits, createGame, loadGame, mods, relation, saveGame, tick, thiefAdvice, thiefBlock, thiefFits, thiefOpen, thiefStep, TH_FIRST, TH_FX, TH_HOPS, TH_LEAD, TH_PICKS, type ThiefAct } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag = 'PRT', seed = 4) {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  tick(s); s.day = 60; delete s.asked; thiefStep(s); s.countries[p].treasury = 5000; s.events = [];
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: ThiefAct, at = 0) => applyCommand(x.s, x.p, { t: 'thief', act: a, at });
const run = (x: Game, days: number) => { for (let i = 0; i < days && !thiefOpen(x.s); i++) { x.s.day++; thiefStep(x.s); } };
const right = (x: Game) => x.s.thief!.opts!.indexOf(x.s.thief!.aim!);
it('Hinweise stimmen immer, schließen etwas aus und führen am Ende zur richtigen Stadt', () => {
  for (const tag of ['PRT', 'JPN', 'BRA', 'KEN', 'NZ1']) for (let n = 0; n < 12; n++) {
    const x = start(tag); x.s.thief!.n = n; run(x, TH_FIRST + 80); expect(act(x, 'hunt')).toBe(true);
    const v = x.s.thief!;
    expect(v.opts).toHaveLength(TH_PICKS);
    expect(thiefFits(x.s).length).toBeGreaterThan(0);
    expect(thiefFits(x.s).length).toBeLessThan(TH_PICKS);
    for (let i = 0; i < 5 && !thiefBlock(x.s, 'ask'); i++) { const before = thiefFits(x.s).length; v.left = TH_LEAD; act(x, 'ask'); expect(thiefFits(x.s).length).toBeLessThan(before); }
    for (const c of v.clues!) expect(clueFits(x.s, c, v.aim!)).toBe(true);
    expect(thiefFits(x.s)).toEqual([v.aim]);
  }
});
it('Vier richtige Städte: Mimi ist gefasst, und die bestohlenen Länder danken', () => {
  const x = start(); run(x, 700);
  const gold = x.s.countries[x.p].treasury;
  act(x, 'hunt');
  expect(x.s.countries[x.p].treasury).toBeLessThan(gold);
  const seen: number[] = [];
  for (let i = 0; i < TH_HOPS; i++) { seen.push(x.s.owner[x.s.cities![x.s.thief!.aim!].cell]); act(x, 'go', right(x)); expect(thiefOpen(x.s)).toBe(false); run(x, 9); }
  expect(x.s.thief!.card).toBe('end');
  expect(x.s.thief!.gone).toBeUndefined();
  expect(new Set(seen).size).toBe(TH_HOPS);
  const before = seen.map((o) => relation(x.s, x.p, o));
  expect(act(x, 'jail')).toBe(true);
  seen.forEach((o, i) => expect(relation(x.s, x.p, o)).toBeGreaterThan(before[i]));
  expect(x.s.thief).toEqual({ n: 1, next: expect.any(Number) });
});
it('Falsche Städte kosten die Spur, und die Stadt fällt weg', () => {
  const x = start(); run(x, 700); act(x, 'hunt');
  const wrong = () => x.s.thief!.opts!.findIndex((c) => c !== x.s.thief!.aim), first = x.s.thief!.opts![wrong()];
  act(x, 'go', wrong()); run(x, 9);
  expect(x.s.thief!.opts).not.toContain(first);
  expect(x.s.thief!.hop).toBe(0);
  for (let i = 0; i < 6 && x.s.thief!.card !== 'end'; i++) { act(x, 'go', wrong() < 0 ? 0 : wrong()); run(x, 9); }
  for (let i = 0; i < 9 && x.s.thief!.card !== 'end'; i++) { act(x, 'go', wrong() < 0 ? 0 : wrong()); run(x, 9); }
  expect(x.s.thief!.gone).toBe(true);
  expect(act(x, 'jail')).toBe(false);
  expect(act(x, 'bye')).toBe(true);
});
it('Angestellt hilft Mimi dem Geheimdienst, bis der Vertrag endet', () => {
  const x = start(); run(x, 700); act(x, 'hunt');
  for (let i = 0; i < TH_HOPS; i++) { act(x, 'go', right(x)); run(x, 9); }
  refreshMods(x.s); const spy = mods(x.s, x.p).spy;
  act(x, 'hire'); refreshMods(x.s);
  expect(mods(x.s, x.p).spy).toBeCloseTo(spy + TH_FX.spy!);
  x.s.day = x.s.thief!.hired!; refreshMods(x.s);
  expect(mods(x.s, x.p).spy).toBeCloseTo(spy);
});
it('Ohne Antwort wird die Spur kalt, Minister kommen ans Ende, und der Stand lässt sich speichern', () => {
  const x = start(); run(x, 700); act(x, 'hunt');
  expect(loadGame(saveGame(x.s)).thief).toEqual(x.s.thief);
  for (let i = 0; i < 30; i++) { x.s.day++; thiefStep(x.s); }
  expect(x.s.thief!.gone).toBe(true);
  for (const tag of ['DEU', 'IND', 'CAN']) { const y = start(tag); run(y, 700); for (let i = 0; i < 40 && y.s.thief!.n === 0; i++) { const [a, at] = thiefAdvice(y.s); expect(act(y, a, at)).toBe(true); if (y.s.thief!.n === 0) run(y, 9); } expect(y.s.thief!.n).toBe(1); }
});

it('Die Postkarten passen zu den Hinweisen', async () => {
  const { thiefView } = await import('../src/sim'); const x = start(); x.s.countries[x.p].treasury = 1e5; run(x, TH_FIRST + 80); let seen = 0;
  for (let hop = 0; hop < 3 && x.s.thief?.card; hop++) { if (x.s.thief.card === 'offer') act(x, 'hunt'); const v = x.s.thief!; if (v.card !== 'trail') break;
    for (const c of v.opts!) { const p = thiefView(x.s, c), ok = (k: 'warm' | 'cold' | 'sea' | 'north' | 'east') => clueFits(x.s, { k }, c); if (ok('warm') !== null) expect(p.climate === 'warm').toBe(ok('warm')); if (ok('cold') !== null) expect(p.climate === 'cold').toBe(ok('cold')); expect(p.sea).toBe(ok('sea')); if (ok('north') !== null) expect(Math.sin(p.dir) > 0).toBe(ok('north')); if (ok('east') !== null) expect(Math.cos(p.dir) > 0).toBe(ok('east')); seen++; }
    act(x, 'go', right(x)); run(x, 30); }
  expect(seen).toBeGreaterThan(3);
});
