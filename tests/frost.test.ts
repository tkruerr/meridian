// Winterkrieg: Kälte trifft Heere auf fremdem Boden, der Spieler bereitet sich vor.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, dateOf, loadGame, saveGame, tick, type Army, type FrostPick } from '../src/sim';
import { chill, FROST_DAYS, frostHit, frostOn, frostOpen, frostSpeed, frostStep, hardy } from '../src/sim/frost';
import { openWar } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Deutschland im Krieg mit einem Nachbarn, eine eigene Armee steht dort; Kalender kurz vor dem Winter. */
function start(foe = 'POL', day = 295) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), f = id(foe);
  s.countries[p].treasury = 900;
  openWar(s, p, f);
  const mine = s.armies.find((a) => a.owner === p && s.terrain[a.cell])!, his = s.armies.find((a) => a.owner === f && s.terrain[a.cell])!;
  mine.cell = s.countries[f].capital;
  mine.next = mine.cell;
  s.armies = [mine, his];
  s.day = day;
  return { s, p, f, mine, his };
}
const until = (s: ReturnType<typeof start>['s'], ok: () => boolean) => { for (let i = 0; i < 200 && !ok(); i++) { s.day++; s.events = []; frostStep(s); } };

it('Fragt im Herbst vor dem Winter, und im Sommer nicht', () => {
  const { s } = start('POL', 150);
  for (let i = 0; i < 40; i++) { s.day++; frostStep(s); }
  expect(s.frost).toBeUndefined();
  until(s, () => frostOpen(s));
  expect(+dateOf(s).slice(5, 7)).toBe(10);
  expect(loadGame(saveGame(s)).frost).toEqual(s.frost);
  const warm = start('MAR');
  until(warm.s, () => frostOpen(warm.s));
  expect(warm.s.frost).toBeUndefined();
});

it('Die Wahl entscheidet, wie hart der Winter trifft', () => {
  const run = (id: FrostPick) => {
    const x = start(), { s, p, mine } = x;
    until(s, () => frostOpen(s));
    expect(applyCommand(s, p, { t: 'frost', id })).toBe(true);
    const before = frostHit(s, mine);
    until(s, () => frostOn(s));
    const from = mine.strength, hit = frostHit(s, mine), speed = frostSpeed(s, mine);
    until(s, () => !s.frost);
    return { before, hit, speed, left: mine.strength / from };
  };
  const none = run('none'), gear = run('gear'), camp = run('camp'), rush = run('rush');
  expect(none.hit).toBeLessThan(1);
  expect(none.speed).toBeLessThan(1);
  expect(gear).toMatchObject({ before: 1, hit: 1, speed: 1, left: 1 });
  expect(camp.left).toBe(1);
  expect(camp.hit).toBeLessThan(none.hit);
  expect(rush.before).toBeGreaterThan(1);
  expect(rush.left).toBeLessThan(none.left);
  expect(none.left).toBeGreaterThan(0.7);
});

it('Auch Gegner frieren, Länder aus der Kälte nur halb', () => {
  const { s, p, f, his } = start('RUS'), a: Army = his;
  s.frost = { north: true, start: s.day - 1, own: 0, foe: 0, pick: 'gear' };
  expect(chill(s, a, s.countries[f].capital)).toBe(0);
  expect(hardy(s, f)).toBe(true);
  expect(chill(s, a, s.countries[p].capital)).toBe(0.5);
  a.cell = a.next = s.countries[p].capital;
  a.strength = 5e6;
  s.armies = [a];
  s.day = s.frost.start;
  until(s, () => !s.frost);
  expect(s.day).toBeGreaterThanOrEqual(FROST_DAYS);
  expect(s.counters?.frost).toBe(1);
  expect(s.events.some((e) => e.type === 'frost' && e.how === 'won')).toBe(true);
  tick(s);
});
