import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, askChance, DOOR_MIN, DOORS, doorId, doorOpen, FAIL_REL, ASKS, createGame, FRIEND_REL, SLIP_ACTS, SLIPS, slipOpen, GRIP_GAIN, gripAim, gripHit, saveGame, loadGame, TRIP_BAD, TRIP_GOOD, tripOpen, tripPlan, TRIPS, HELLOS, helloOpen, openSummit,  summitBlock, summitName, summitThird, summitTones, summitWish, tick, toneTaste, type Command } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { styleOf } from '../src/sim/ai-style';
import { allied, relation } from '../src/sim/diplomacy';
import { hasTruce } from '../src/sim/state';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
function game(guest = 'POL') {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = tag('DEU')), on = tag(guest);
  s.countries[p].treasury = 5000;
  return { s, p, on, k: s.countries[p], run: (c: Command) => applyCommand(s, p, c) };
}
describe('Gipfeltreffen', () => {
  it('Einladung kostet Gold und hat eine lange Pause', () => {
    const { s, on, k, run } = game();
    expect(run({ t: 'summit', act: 'invite', target: on })).toBe(true);
    expect(k.treasury).toBeLessThan(5000);
    expect(summitBlock(s, on)).toBe('open');
    expect(run({ t: 'summit', act: 'leave' })).toBe(true);
    expect(summitBlock(s, on)).toBe('wait');
    expect(run({ t: 'summit', act: 'say', id: 'honour' })).toBe(false);
  });
  it('Wer den richtigen Ton trifft, darf mehr verlangen; jeder Ton hat seinen Preis', () => {
    for (const guest of ['POL', 'ITA', 'ESP', 'SWE', 'TUR']) {
      const { s, p, on, k, run } = game(guest);
      expect(run({ t: 'summit', act: 'invite', target: on })).toBe(true);
      const before = askChance(s, 'fund'), third = summitThird(s, on);
      for (let i = 0; i < 3; i++) {
        const w = summitWish(s), was = [k.treasury, k.threat, k.stab ?? 60, third < 0 ? 0 : relation(s, p, third)];
        expect(summitTones(s)).toHaveLength(3);
        expect(summitTones(s)).toContain(w);
        expect(run({ t: 'summit', act: 'say', id: w })).toBe(true);
        const now = [k.treasury, k.threat, k.stab ?? 60, third < 0 ? 0 : relation(s, p, third)];
        if (w !== 'honour') expect(now).not.toEqual(was);
      }
      expect(run({ t: 'summit', act: 'say', id: 'honour' })).toBe(false);
      expect(askChance(s, 'fund')).toBeGreaterThan(before);
      expect(askChance(s, 'ally')).toBeLessThan(askChance(s, 'friend'));
    }
  });
  it('Der Charakter des Gastes entscheidet, was ankommt', () => {
    const { s, p } = game(), by = (st: string) => s.countries.filter((c) => c.alive && c.id !== p && styleOf(s, c.id) === st).map((c) => c.id);
    for (const c of by('trader')) expect(toneTaste(s, c, 'gift')).toBeGreaterThan(toneTaste(s, c, 'firm'));
    for (const c of by('fortress')) expect(toneTaste(s, c, 'yield')).toBeGreaterThan(toneTaste(s, c, 'firm'));
  });
  it('Zusagen gelten, Absagen kosten Beziehung', () => {
    for (const a of ASKS) for (const mood of [500, -500]) {
      const { s, p, on, run } = game();
      s.countries[on].treasury = 1000;
      run({ t: 'summit', act: 'invite', target: on });
      s.summit!.mood = mood;
      const rel = relation(s, p, on), gold = s.countries[p].treasury;
      expect(run({ t: 'summit', act: 'ask', id: a })).toBe(true);
      const got = relation(s, p, on) >= rel;
      if (!got) { expect(relation(s, p, on)).toBeLessThan(rel); continue; }
      if (a === 'friend') expect(relation(s, p, on)).toBe(Math.min(100, rel + FRIEND_REL));
      if (a === 'peace') { expect(hasTruce(s, p, on)).toBe(true); expect(declareWar(s, p, on)).toBe(false); }
      if (a === 'fund') expect(s.countries[p].treasury).toBeGreaterThan(gold);
      if (a === 'ally') expect(allied(s, p, on)).toBe(true);
    }
  });
  it('endet nach der Frist von selbst', () => {
    const { s, on, run } = game();
    run({ t: 'summit', act: 'invite', target: on });
    for (let i = 0; i < 35; i++) tick(s);
    expect(s.summit).toBeUndefined();
  });
  it('Nach der zweiten Runde passiert genau eine Panne, und das Wesen des Gastes entscheidet', () => {
    for (const x of SLIP_ACTS) {
      const { s, on, run } = game(); run({ t: 'summit', act: 'invite', target: on });
      expect(run({ t: 'summit', act: 'slip', id: x })).toBe(false);
      run({ t: 'summit', act: 'say', id: 'honour' }); expect(slipOpen(s)).toBe(false);
      run({ t: 'summit', act: 'say', id: 'honour' }); expect(slipOpen(s)).toBe(true);
      const mood = s.summit!.mood; expect(run({ t: 'summit', act: 'slip', id: x })).toBe(true); expect(s.summit!.mood).not.toBe(mood);
      expect(run({ t: 'summit', act: 'slip', id: x })).toBe(false);
      run({ t: 'summit', act: 'say', id: 'honour' }); expect(slipOpen(s)).toBe(false);
    }
  });
});

it('Händedruck: Der Gast entscheidet, wie fest es sein darf', () => {
  for (const guest of ['POL', 'ITA', 'ESP', 'SWE', 'TUR', 'RUS']) for (const v of [0, 0.17, 0.35, 0.5, 0.83, 1, -1]) {
    const { s, on, run } = game(guest); run({ t: 'summit', act: 'invite', target: on }); const was = s.summit!.mood, st = styleOf(s, on), hit = gripHit(st, v);
    expect(run({ t: 'summit', act: 'grip', v: NaN })).toBe(false); expect(run({ t: 'summit', act: 'grip', v: 1.2 })).toBe(false); expect(run({ t: 'summit', act: 'grip', v })).toBe(true); expect(s.summit!.mood - was).toBe(v < 0 ? 0 : GRIP_GAIN[hit]); expect(run({ t: 'summit', act: 'grip', v })).toBe(false); expect(gripHit(st, gripAim(st))).toBe(2);
  }
  expect([gripHit('conqueror', 0), gripHit('conqueror', 1), gripHit('fortress', 1), gripHit('trader', 0.75)]).toEqual([0, 2, 0, 1]);
});
it('Der Abend: drei Vorschläge, einer ist der Wunsch, und jeder Wunsch kommt einmal, bevor sich einer wiederholt', () => {
  const { s, on, run } = game(), wants: string[] = [];
  for (let i = 0; i < TRIPS.length + 2; i++) {
    s.summit = { with: on, until: s.day + 30 + i, mood: 20, said: ['honour', 'honour'], wishes: ['honour'], slip: 'cake', calm: 'polite' }; expect(tripOpen(s)).toBe(false); s.summit.said.push('honour'); expect(tripOpen(s)).toBe(true); expect(tripPlan(loadGame(saveGame(s)))).toEqual(tripPlan(s));
    const { want, ids } = tripPlan(s), id = i % 2 ? ids.find((q) => q !== want)! : want, not = TRIPS.find((q) => !ids.includes(q))!; expect(new Set(ids).size).toBe(3); expect(ids).toContain(want); wants.push(want);
    expect(run({ t: 'summit', act: 'trip', id: not })).toBe(false); expect(run({ t: 'summit', act: 'trip', id })).toBe(true); expect(s.summit!.mood).toBe(20 + (id === want ? TRIP_GOOD : TRIP_BAD)); expect(tripOpen(s)).toBe(false); expect(run({ t: 'summit', act: 'trip', id })).toBe(false);
  }
  expect(new Set(wants.slice(0, TRIPS.length)).size).toBe(TRIPS.length);
});
it('Staatsbesuch: Wer eingeladen wird, reist hin und wird jedes Mal anders empfangen', () => {
  const { s, on, run } = game(), seen: string[] = [];
  for (let i = 0; i < HELLOS.length + 2; i++) {
    s.day++; openSummit(s, on, 12, true); const m = s.summit!, was = m.mood, x = SLIP_ACTS[i % 3]; seen.push(m.hello!); expect(m.away).toBe(true); expect(helloOpen(loadGame(saveGame(s)))).toBe(true);
    expect(run({ t: 'summit', act: 'hello', id: x })).toBe(true); expect(s.summit!.mood).not.toBe(was); expect(run({ t: 'summit', act: 'hello', id: x })).toBe(false); run({ t: 'summit', act: 'leave' });
  }
  expect(new Set(seen.slice(0, HELLOS.length)).size).toBe(HELLOS.length); s.summitNext = 0; expect(run({ t: 'summit', act: 'invite', target: on })).toBe(true); expect(helloOpen(s)).toBe(false); expect(run({ t: 'summit', act: 'hello', id: 'laugh' })).toBe(false);
});
it('Jede Panne kommt einmal, bevor sich eine wiederholt', () => {
  const s = createGame(sc, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), on = s.stats[p].neighbors[0], seen: string[] = [];
  for (let i = 0; i < SLIPS.length + 3; i++) { s.summit = { with: on, until: s.day + 30 + i, mood: 20, said: ['honour'], wishes: ['honour', 'gift', 'firm'] }; expect(applyCommand(s, p, { t: 'summit', act: 'say', id: 'honour' })).toBe(true); seen.push(s.summit!.slip!); expect(seen.at(-1)).not.toBe(seen.at(-2)); }
  expect(new Set(seen.slice(0, SLIPS.length)).size).toBe(SLIPS.length); delete s.summit;
});
it('Nachbarn mit derselben Namensliste haben verschieden heißende Staatschefs', () => {
  const s = createGame(sc, 3), names = ['COL', 'VEN', 'ECU', 'PER', 'BOL', 'CHL', 'PRY', 'URY', 'ARG'].map((t) => summitName(s, s.countries.findIndex((c) => c.tag === t)));
  expect(new Set(names).size).toBe(9);
});

it('Nach einem knappen Nein hält etwas den Gast an der Tür auf, und die Geste entscheidet', () => {
  const seen = new Set<string>(); let yes = 0, no = 0;
  for (let i = 0; i < 40; i++) for (const x of SLIP_ACTS) {
    const { s, p, on, run } = game(['POL', 'ITA', 'ESP', 'SWE', 'TUR'][i % 5]); s.day += i * 7; s.doorNth = i; run({ t: 'summit', act: 'invite', target: on }); s.summit!.mood = 0; const chance = askChance(s, 'friend'), rel = relation(s, p, on);
    expect(chance).toBeGreaterThan(DOOR_MIN); expect(run({ t: 'summit', act: 'door', id: x })).toBe(false); expect(run({ t: 'summit', act: 'ask', id: 'friend' })).toBe(true); if (!doorOpen(s)) continue;
    seen.add(doorId(s)); expect(relation(s, p, on)).toBe(rel); expect(loadGame(saveGame(s)).summit).toEqual(s.summit); expect(run({ t: 'summit', act: 'ask', id: 'friend' })).toBe(false); expect(run({ t: 'summit', act: 'say', id: 'honour' })).toBe(false); expect(tripOpen(s) || slipOpen(s)).toBe(false);
    expect(run({ t: 'summit', act: 'door', id: x })).toBe(true); expect(s.summit).toBeUndefined(); const e = s.events.at(-1); if (e?.type === 'summit' && e.how === 'friend') { yes++; expect(relation(s, p, on)).toBeGreaterThan(rel); } else { no++; expect(relation(s, p, on)).toBe(Math.max(-100, rel - FAIL_REL)); }
  }
  expect(yes).toBeGreaterThan(5); expect(no).toBeGreaterThan(5); expect(seen.size).toBe(DOORS.length);
  const { s, p, on, run } = game(); for (let d = 0; d < 60 && !doorOpen(s); d++) { delete s.summit; s.day++; openSummit(s, on, 0); s.summit!.mood = 0; run({ t: 'summit', act: 'ask', id: 'friend' }); } expect(doorOpen(s)).toBe(true); const rel = relation(s, p, on); run({ t: 'summit', act: 'leave' }); expect(s.summit).toBeUndefined(); expect(relation(s, p, on)).toBe(rel - FAIL_REL);
});
