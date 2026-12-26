// Große Landung: Strände, Täuschung, Überfahrt, Brückenkopf und Abbruch.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, type GameState } from '../src/sim';
import { BEACH_GAP, BEACH_SUPPLY, beachBlock, beachPay, beachStep, feintOdds, landed, STEER_DAYS, steerFree } from '../src/sim/beach';
import { openWar } from '../src/sim/diplomacy';
import { cellDistance } from '../src/sim/grid';
import { moveStep } from '../src/sim/war';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(war = true) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('GB1')), foe = id('FR1');
  s.countries[p].treasury = 5000;
  if (war) { openWar(s, p, foe); expect(applyCommand(s, p, { t: 'beach', act: 'plan', foe })).toBe(true); }
  return { s, p, foe };
}
const run = (s: GameState, days: number, until?: () => boolean) => { for (let i = 0; i < days && !until?.(); i++) { s.day++; s.events = []; moveStep(s); beachStep(s); } };

it('Im Frieden gibt es keine Landung, im Krieg drei verschiedene Strände', () => {
  const calm = start(false);
  expect(beachBlock(calm.s, calm.foe)).toBe('peace');
  const { s, p, foe } = start(), spots = s.beach!.spots;
  expect(spots.length).toBe(3);
  for (const a of spots) {
    expect(s.owner[a.cell]).toBe(foe);
    for (const b of spots) if (a !== b) expect(cellDistance(a.cell, b.cell, s.W)).toBeGreaterThanOrEqual(BEACH_GAP);
  }
  const cheap = beachPay(s, false);
  expect(applyCommand(s, p, { t: 'beach', act: 'feint', at: 0 })).toBe(false); // nicht am Ziel selbst
  expect(applyCommand(s, p, { t: 'beach', act: 'feint', at: 1 })).toBe(true);
  expect(feintOdds(s)).toBeGreaterThan(0.4);
  expect(beachPay(s, false)).toBeGreaterThan(cheap);
  expect(applyCommand(s, p, { t: 'beach', act: 'aim', at: 1 })).toBe(true);
  expect(s.beach!.feint).toBe(-1);
  expect(applyCommand(s, p, { t: 'beach', act: 'drop' })).toBe(true);
  expect(s.beach).toBeUndefined();
});

it('Die Flotte landet, nimmt den Strand und wird versorgt', () => {
  const { s, p, foe } = start(), cell = s.beach!.spots[0].cell;
  s.armies = s.armies.filter((a) => a.owner !== foe);
  const gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'beach', act: 'go', big: false })).toBe(true);
  expect(s.countries[p].treasury).toBeLessThan(gold);
  expect(applyCommand(s, p, { t: 'beach', act: 'go', big: false })).toBe(false);
  expect(loadGame(saveGame(s)).beach).toEqual(s.beach);
  run(s, 200, () => !!s.beach?.hit);
  expect(s.events.some((e) => e.type === 'beach' && e.how === 'hit')).toBe(true);
  expect(s.owner[cell]).toBe(p);
  const a = s.armies.find((x) => landed(s, x))!;
  expect(a.cell).toBe(cell);
  run(s, BEACH_SUPPLY + 1, () => !s.beach);
  expect(s.events.some((e) => e.type === 'beach' && e.how === 'held')).toBe(true);
});

it('Nach dem Frieden ist der Plan vorbei', () => {
  const { s } = start();
  s.wars = []; s.warMatrix.fill(0);
  run(s, 1);
  expect(s.beach).toBeUndefined();
});

it('Der Scheinangriff zieht Verteidiger an einen der Strände', () => {
  const { s, p, foe } = start();
  applyCommand(s, p, { t: 'beach', act: 'feint', at: 1 });
  expect(applyCommand(s, p, { t: 'beach', act: 'go', big: true })).toBe(true);
  const b = s.beach!, to = b.spots[b.fooled ? 1 : 0].cell;
  expect(typeof b.fooled).toBe('boolean');
  expect(s.armies.some((a) => a.owner === foe && (a.path.at(-1) ?? a.next) === to)).toBe(true);
});

it('Minenfeld: freie Fahrt verlängert den Nachschub, ein Treffer kostet Stärke', () => {
  const { s, p, foe } = start(); s.armies = s.armies.filter((a) => a.owner !== foe);
  expect(applyCommand(s, p, { t: 'steer', lane: 0 })).toBe(false); // noch im Hafen
  applyCommand(s, p, { t: 'beach', act: 'go', big: false });
  const sum = () => s.armies.filter((a) => s.beach!.ids!.includes(a.id)).reduce((n, a) => n + a.strength, 0), before = sum();
  expect(applyCommand(s, p, { t: 'steer', lane: 7 })).toBe(false);
  for (let i = 0; i < 2; i++) expect(applyCommand(s, p, { t: 'steer', lane: steerFree(s) })).toBe(true);
  expect(sum()).toBe(before);
  expect(applyCommand(s, p, { t: 'steer', lane: (steerFree(s) + 1) % 3 })).toBe(true);
  expect(sum()).toBeLessThan(before); expect(s.beach!.steer).toEqual([1, 1, 0]);
  expect(applyCommand(s, p, { t: 'steer', lane: 0 })).toBe(false);
  run(s, 200, () => !!s.beach?.hit);
  expect(s.beach!.hit).toBe(s.day + BEACH_SUPPLY + 2 * STEER_DAYS);
});
