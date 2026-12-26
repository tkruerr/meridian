// Wahlen: Wahlkampf, Versprechen, Mandat und Niederlage.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CAMPAIGN_MOVES, campaignOn, createGame, loadGame, lostOpen, poll, saveGame, tick, type GameState } from '../src/sim';
import { mandateFx, voteStep } from '../src/sim/election';
import { factionStep } from '../src/sim/faction';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(mood = 50): { s: GameState; p: number } {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  factionStep(s); voteStep(s);
  s.factions!.mood = { army: mood, trade: mood, people: mood, science: mood };
  s.countries[p].treasury = 1e4;
  s.day = s.voteNext! - 75;
  voteStep(s);
  return { s, p };
}
it('Ein Wahlkampf bietet drei Züge, ein Versprechen wird nach dem Sieg fällig', () => {
  const { s, p } = start(60);
  expect(campaignOn(s)).toBe(true);
  const v = poll(s);
  expect(applyCommand(s, p, { t: 'campaign', act: 'promise', f: 'people' })).toBe(true);
  expect(applyCommand(s, p, { t: 'campaign', act: 'promise', f: 'army' })).toBe(false);
  expect(applyCommand(s, p, { t: 'campaign', act: 'gifts' })).toBe(true);
  expect(applyCommand(s, p, { t: 'campaign', act: 'tour' })).toBe(true);
  expect(s.vote!.used.length).toBe(CAMPAIGN_MOVES);
  expect(applyCommand(s, p, { t: 'campaign', act: 'flag' })).toBe(false);
  expect(poll(s)).toBeGreaterThan(v + 10);
  const id = s.vote!.promise!.id, back = loadGame(saveGame(s));
  expect(poll(back)).toBeCloseTo(poll(s));
  s.day = s.vote!.on; voteStep(s);
  expect(s.mandate!.kind).toBe('strong');
  expect(s.factions!.demand).toMatchObject({ f: 'people', id, yes: true });
  expect(s.voteNext).toBeGreaterThan(s.day + 1000);
  expect(campaignOn(s)).toBe(false);
});
it('Verlorene Wahl: Koalition, Neuanfang oder Trotz', () => {
  for (const act of ['coal', 'renew', 'defy'] as const) {
    const { s, p } = start(15), stab = s.countries[p].stab ?? 60, gold = s.countries[p].treasury;
    s.day = s.vote!.on; voteStep(s);
    expect(lostOpen(s)).toBe(true);
    expect(applyCommand(s, p, { t: 'lostVote', act })).toBe(true);
    expect(lostOpen(s)).toBe(false);
    expect(mandateFx(s).length).toBe(act === 'coal' ? 2 : 0);
    if (act === 'renew') expect(s.countries[p].treasury).toBeLessThan(gold);
    if (act === 'defy') expect(s.countries[p].stab).toBeLessThan(stab);
  }
});
it('Nur im Krieg und nur einmal lässt sich die Wahl verschieben', () => {
  const { s, p } = start();
  expect(applyCommand(s, p, { t: 'campaign', act: 'delay' })).toBe(false);
  applyCommand(s, p, { t: 'declareWar', target: s.countries.findIndex((c) => c.tag === 'POL') });
  const on = s.vote!.on;
  expect(applyCommand(s, p, { t: 'campaign', act: 'delay' })).toBe(true);
  expect(s.voteNext).toBe(on + 365);
  s.day = s.voteNext! - 75; voteStep(s);
  expect(applyCommand(s, p, { t: 'campaign', act: 'delay' })).toBe(false);
});
it('Steht der Feind im Land, wird die Wahl von selbst verschoben, bis es vorbei ist', () => {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL');
  factionStep(s); voteStep(s);
  for (let i = 0; i < 40; i++) tick(s);
  const mine = [...s.owner.keys()].filter((i) => s.owner[i] === p);
  s.wars.push({ a: foe, b: p, start: s.day } as (typeof s.wars)[number]);
  for (const i of mine.slice(0, Math.ceil(mine.length / 3))) s.owner[i] = foe;
  s.day = s.voteNext! - 75; s.events.length = 0;
  voteStep(s);
  expect(campaignOn(s)).toBe(false); expect(s.voteNext).toBeGreaterThan(s.day + 75);
  expect(s.events.some((e) => e.type === 'vote' && e.how === 'hold')).toBe(true);
  s.wars.length = 0; s.day = s.voteNext! - 75; voteStep(s);
  expect(campaignOn(s)).toBe(true);
});
