// Glückssterne: Bestnoten füllen die Reihe, dann gibt es eine Wahl
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, LUCK_DAYS, LUCK_FIRST, LUCK_IDS, luckNeed, luckNow, luckOpen, mods, noteLuck, saveGame, type GameState } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'KEN')); s.events = []; return { s, p }; }
const play = (s: GameState, n: number, type = 'fair') => { const from = s.events.length; s.events.push({ type, how: 'done', n } as never); noteLuck(s, from); };
it('Nur Bestnoten zählen, eine volle Reihe öffnet drei verschiedene Vorteile', () => {
  const { s, p } = start();
  play(s, 2); expect(s.luck).toBeUndefined();
  play(s, 3, 'quiz'); expect(s.luck).toBeUndefined(); // hier ist 4 die Bestnote
  play(s, 4, 'quiz'); play(s, 3); expect(luckOpen(s)).toBe(false);
  play(s, 3); expect(luckOpen(s)).toBe(true);
  expect(new Set(s.luck!.pick).size).toBe(3);
  const pick = [...s.luck!.pick!]; play(s, 3); expect(s.luck!.pick).toEqual(pick);
  expect(luckOpen(loadGame(saveGame(s)))).toBe(true);
  const not = LUCK_IDS.find((id) => !pick.includes(id))!;
  expect(applyCommand(s, p, { t: 'luck', id: not })).toBe(false);
  expect(applyCommand(s, p, { t: 'luck', id: pick[0] })).toBe(true);
  expect(luckOpen(s)).toBe(false); expect(luckNeed(s)).toBe(LUCK_FIRST + 1);
});
it('Jeder Vorteil wirkt, die auf Zeit enden wieder', () => {
  for (const id of LUCK_IDS) {
    const { s, p } = start(), k = s.countries[p], sum = () => { refreshMods(s); return JSON.stringify([k.treasury, k.manpower, s.trust, s.relations.reduce((a, b) => a + b, 0), mods(s, p)]); };
    const old = sum();
    s.luck = { n: 3, times: 0, pick: [id] };
    expect(applyCommand(s, p, { t: 'luck', id })).toBe(true);
    expect(sum()).not.toBe(old);
    if (luckNow(s).length) { s.day += LUCK_DAYS; expect(sum()).toBe(old); }
  }
});
