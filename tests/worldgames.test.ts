// Weltspiele: Bewerbung, Training, drei Wettkämpfe, Schlussfeier
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, relation, saveGame, tick, WG_EVENTS, WG_FIRST, worldgamesActs, worldgamesCost, worldgamesForm, worldgamesOdds, worldgamesOpen, worldgamesPlace, worldgamesStep, worldgamesTable, worldgamesVotes, WG_BONUS, type WorldgamesAct } from '../src/sim';
import { declareWar } from '../src/sim/actions';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 4, tag = 'PRT') {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  tick(s);
  s.day = 60; delete s.asked; worldgamesStep(s);
  s.countries[p].treasury = 5000; s.events = [];
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: WorldgamesAct) => applyCommand(x.s, x.p, { t: 'worldgames', act: a });
const run = (x: Game, days: number) => { for (let i = 0; i < days && !worldgamesOpen(x.s); i++) { x.s.day++; worldgamesStep(x.s); } };

it('Die Spiele laufen von der Bewerbung bis zur Schlussfeier', () => {
  const x = start(); run(x, WG_FIRST + 60);
  expect(x.s.day).toBeGreaterThanOrEqual(WG_FIRST);
  expect(x.s.worldgames!.card).toBe('bid');
  const gold = x.s.countries[x.p].treasury, cost = worldgamesCost(x.s, 'lavish');
  expect(act(x, 'safe')).toBe(false);
  expect(act(x, 'lavish')).toBe(true);
  expect(x.s.countries[x.p].treasury).toBeCloseTo(gold - cost, 5);
  run(x, 200); expect(x.s.worldgames!.card).toBe('train');
  expect(act(x, 'coach')).toBe(true);
  run(x, 200);
  for (let i = 0; i < WG_EVENTS; i++) {
    expect(x.s.worldgames!.card).toBe('event');
    expect(act(x, i % 2 ? 'bold' : 'safe')).toBe(true);
    expect(worldgamesTable(x.s).reduce((n, r) => n + r.p, 0)).toBe(6 * (i + 1)); // Gold, Silber und Bronze gehen immer an jemanden
  }
  expect(x.s.worldgames!.card).toBe('end');
  expect(worldgamesPlace(x.s)).toBeGreaterThan(0);
  expect(act(x, 'done')).toBe(true);
  expect(worldgamesOpen(x.s)).toBe(false);
  expect(x.s.worldgames!.n).toBe(1);
});
it('Eine teure Bewerbung bringt mehr Stimmen, und jedes Land stimmt nur einmal', () => {
  const x = start(); run(x, 600);
  const mine = (b: number) => worldgamesVotes(x.s, b).find((v) => v.c === x.p)?.n ?? 0;
  expect(mine(WG_BONUS.lavish)).toBeGreaterThan(mine(WG_BONUS.bid));
  expect(mine(0)).toBe(0);
  expect(worldgamesVotes(x.s, WG_BONUS.bid).reduce((n, v) => n + v.n, 0)).toBeLessThanOrEqual(40);
  const c = x.s.worldgames!.cand![0], r = relation(x.s, x.p, c);
  expect(act(x, 'back')).toBe(true);
  expect(relation(x.s, x.p, c)).toBeGreaterThan(r);
});
it('Sicher lohnt sich bei schwacher Form, volles Risiko bei starker', () => {
  const x = start(); run(x, 600); act(x, 'skip'); run(x, 200); act(x, 'steady'); run(x, 200);
  const worth = (f: number) => { x.s.worldgames!.form += f - worldgamesForm(x.s); const a = worldgamesOdds(x.s, 'safe'), b = worldgamesOdds(x.s, 'bold'); return [a.silver * 2 + a.bronze, b.gold * 3]; };
  const [s1, b1] = worth(0.25), [s2, b2] = worth(0.75);
  expect(s1).toBeGreaterThan(b1);
  expect(b2).toBeGreaterThan(s2);
});
it('Ohne Antwort laufen die Spiele von allein, im Krieg fallen sie aus', () => {
  const x = start(); run(x, 600);
  for (let i = 0; i < 700 && x.s.worldgames!.n === 0; i++) { x.s.day++; worldgamesStep(x.s); }
  expect(x.s.worldgames!.n).toBe(1);
  const y = start(); run(y, 600); act(y, 'skip');
  declareWar(y.s, y.s.countries.findIndex((c) => c.tag === 'MAR'), y.p);
  run(y, 200);
  expect(worldgamesOpen(y.s)).toBe(false);
  expect(y.s.events.some((e) => e.type === 'worldgames' && e.how === 'off')).toBe(true);
});
it('Der Stand übersteht das Speichern', () => {
  const x = start(); run(x, 600);
  expect(worldgamesActs(x.s).length).toBe(4);
  expect(loadGame(saveGame(x.s)).worldgames).toEqual(x.s.worldgames);
});
