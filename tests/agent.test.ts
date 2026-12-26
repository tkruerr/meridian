import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, caughtOpen, createGame, freeChance, missionOdds, ransomCost, SAFE_GAIN, SAFE_LOUD, safeCode, safeOpen, safeState, spyChance, tick, turnOpen, type GameState } from '../src/sim';
import { relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
function game(seed = 3) {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = id('DEU');
  s.countries[s.player].treasury = 5000;
  return { s, foe: id('JPN') };
}
const send = (s: GameState, target: number) => expect(applyCommand(s, s.player, { t: 'spy', target, op: 'unrest' })).toBe(true);
const until = (s: GameState, f: () => boolean, max = 60) => { for (let i = 0; i < max && !f(); i++) tick(s); return f(); };

describe('Geheimdienst mit Gesicht', () => {
  it('meldet sich auf halbem Weg; wer sofort nimmt, was da ist, hat am nächsten Tag das Ergebnis', () => {
    const { s, foe } = game();
    send(s, foe);
    expect(until(s, () => turnOpen(s))).toBe(true);
    expect(applyCommand(s, s.player, { t: 'spyTurn', turn: 'x' as never })).toBe(false);
    expect(applyCommand(s, s.player, { t: 'spyTurn', turn: 'safe' })).toBe(true);
    expect(turnOpen(s)).toBe(false);
    const evs = [1, 2].flatMap(() => { s.events.length = 0; tick(s); return [...s.events]; });
    expect(s.countries[s.player].spy).toBeUndefined();
    expect(evs.some((e) => e.type === 'spy' && e.by === s.player)).toBe(true);
  });
  it('Erfahrung hebt die Chance, ohne Antwort läuft der Plan weiter', () => {
    const { s, foe } = game();
    send(s, foe);
    const v = spyChance(s, s.player, foe);
    s.agent!.xp = 3;
    expect(spyChance(s, s.player, foe)).toBeCloseTo(Math.min(0.95, v + 0.12));
    expect(until(s, () => !s.countries[s.player].spy, 80)).toBe(true);
    expect(s.agent!.xp === 4 || caughtOpen(s)).toBe(true);
  });
  it('nach einer Festnahme: freikaufen, befreien oder abstreiten', () => {
    for (const act of ['ransom', 'free', 'deny'] as const) {
      const { s, foe } = game(), k = s.countries[s.player];
      s.agent = { name: 'Falk', xp: 2, n: 0, caught: { by: foe, until: s.day + 40 } };
      const rel = relation(s, s.player, foe), gold = k.treasury, cost = ransomCost(s);
      expect(freeChance(s)).toBeGreaterThan(0.1);
      expect(applyCommand(s, s.player, { t: 'caught', act })).toBe(true);
      expect(caughtOpen(s)).toBe(false);
      if (act === 'ransom') { expect(k.treasury).toBeCloseTo(gold - cost); expect(s.agent!.xp).toBe(2); expect(relation(s, s.player, foe)).toBeGreaterThan(rel); }
      if (act === 'free') { expect(relation(s, s.player, foe)).toBeLessThan(rel); expect([0, 2]).toContain(s.agent!.xp); }
      if (act === 'deny') { expect(s.agent!.xp).toBe(0); expect(s.agent!.n).toBe(1); }
    }
  });
  it('wer schweigt, streitet ab', () => {
    const { s, foe } = game();
    s.agent = { name: 'Falk', xp: 2, n: 0, caught: { by: foe, until: s.day + 3 } };
    for (let i = 0; i < 6; i++) tick(s);
    expect(caughtOpen(s)).toBe(false);
    expect(s.agent!.n).toBe(1);
  });
  it('Tresor: höher oder tiefer, wer klug halbiert, bekommt ihn immer auf, sonst Alarm', () => {
    for (const smart of [true, false]) {
      const { s, foe } = game(); send(s, foe); until(s, () => turnOpen(s));
      expect(applyCommand(s, s.player, { t: 'safe', n: 13 })).toBe(false);
      const code = safeCode(s);
      while (safeOpen(s)) { const { lo, hi } = safeState(s), n = smart ? (lo + hi) >> 1 : lo === code ? hi : lo; expect(code).toBeGreaterThanOrEqual(lo); expect(code).toBeLessThanOrEqual(hi); expect(applyCommand(s, s.player, { t: 'safe', n })).toBe(true); }
      const x = safeState(s); if (smart) expect(x.done).toBe('open');
      expect(missionOdds(s)).toBeCloseTo(x.done === 'open' ? SAFE_GAIN[x.tries.length - 1] : SAFE_LOUD);
      expect(applyCommand(s, s.player, { t: 'safe', n: code })).toBe(false);
      expect(applyCommand(s, s.player, { t: 'spyTurn', turn: 'deep' })).toBe(true);
      until(s, () => !s.countries[s.player].spy, 80); expect(s.agent!.safe).toBeUndefined();
    }
  });
});
