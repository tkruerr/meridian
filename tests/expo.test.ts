// Weltausstellung: Ausschreibung, Vergabe, Eröffnung, Ende, Absage und Pavillon.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, citiesOf, createGame, EXPO_BID, EXPO_BUILD, EXPO_OPEN, EXPO_REL, expoBlock, expoChance, expoCity, expoCost, expoCounsel, expoStep, loadGame, PAVILION_REL, pavilionBlock, relation, saveGame, visitOf, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const grow = (s: GameState, c: number, n: number) => { const x = s.cities![citiesOf(s, c)[0]]; x.b = { factory: Math.min(3, n), university: Math.max(0, Math.min(3, n - 3)), barracks: Math.max(0, n - 6) }; };
function start(mine = 9, theirs = 4) {
  const s = createGame(scn, 2), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU'));
  s.countries[p].treasury = 1e4; updateStats(s);
  for (const t of ['FRA', 'FR1', 'CAN', 'BRA', 'AUS']) if (id(t) >= 0) grow(s, id(t), theirs);
  grow(s, p, mine);
  s.expoNext = 0; expoStep(s);
  return { s, p };
}
const run = (s: GameState, days: number) => { const how: string[] = []; for (let i = 0; i < days; i++) { s.day++; expoStep(s); for (const e of s.events) if (e.type === 'expo') how.push(e.how); s.events = []; } return how; };

it('Mit der besten Stadt gewinnt man, hat danach mehr Gäste und behält den Turm', () => {
  const { s, p } = start();
  expect(s.expo?.phase).toBe('bid');
  expect(expoChance(s, 2)).toBe(1);
  expect(expoCounsel(s)).not.toBeNull();
  const gold = s.countries[p].treasury, cost = expoCost(s, 2);
  expect(applyCommand(s, p, { t: 'expo', act: 'bid', tier: 2 })).toBe(true);
  expect(gold - s.countries[p].treasury).toBeCloseTo(cost, 6);
  expect(expoBlock(s)).toBe('bid');
  expect(run(s, EXPO_BID)).toContain('won');
  expect(s.expo).toMatchObject({ phase: 'build', host: p, city: expoCity(s, p) });
  const pal = s.countries.findIndex((c) => c.alive && c.id !== p), was = relation(s, p, pal), seen = visitOf(s, p).share;
  expect(run(s, EXPO_BUILD)).toContain('open');
  expect(relation(s, p, pal)).toBe(Math.min(100, was + EXPO_REL));
  expect(visitOf(s, p).share).toBeGreaterThan(seen + 0.04);
  expect(loadGame(saveGame(s)).expo).toEqual(s.expo);
  expect(run(s, EXPO_OPEN)).toContain('close');
  expect(s.expo).toBeUndefined();
  expect(visitOf(s, p).share).toBeGreaterThan(seen);
  s.expoNext = 0; expoStep(s);
  expect(expoBlock(s)).toBe('had');
});
it('Bei einer Absage kommt das Gold zurück, und ein Pavillon bringt Freunde', () => {
  const { s, p } = start(4, 9), gold = s.countries[p].treasury;
  expect(expoChance(s, 0)).toBeLessThan(0.5);
  applyCommand(s, p, { t: 'expo', act: 'bid', tier: 0 });
  expect(run(s, EXPO_BID)).toContain('lost');
  expect(s.countries[p].treasury).toBeCloseTo(gold, 6);
  const h = s.expo!.host!, was = relation(s, p, h);
  expect(pavilionBlock(s)).toBe('');
  expect(applyCommand(s, p, { t: 'expo', act: 'pavilion' })).toBe(true);
  expect(applyCommand(s, p, { t: 'expo', act: 'pavilion' })).toBe(false);
  run(s, EXPO_BUILD);
  expect(relation(s, p, h)).toBe(Math.min(100, was + EXPO_REL + PAVILION_REL));
});
it('Krieg beim Gastgeber sagt alles ab, und ohne ausgebaute Stadt geht nichts', () => {
  const { s, p } = start();
  applyCommand(s, p, { t: 'expo', act: 'bid', tier: 2 }); run(s, EXPO_BID);
  declareWar(s, p, s.stats[p].neighbors[0]); s.events = [];
  expect(run(s, 2)).toEqual(['off']);
  expect(s.expo).toBeUndefined();
  expect(expoBlock(start(2).s)).toBe('city');
});
it('Die Aussicht stimmt mit der Vergabe überein', () => {
  let sum = 0, won = 0;
  for (let d = 0; d < 60; d++) {
    const { s, p } = start(7, 7); s.expo!.until += d * 7;
    sum += expoChance(s, 1); applyCommand(s, p, { t: 'expo', act: 'bid', tier: 1 });
    s.day = s.expo!.until - 1; if (run(s, 1).includes('won')) won++;
  }
  expect(Math.abs(won - sum)).toBeLessThan(14);
}, 120000);
