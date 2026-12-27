// Drachenduell: Herausforderung, Schere-Stein-Papier, Lieblingszug, Sieg und Niederlage, Minister
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, dragonAwe, dragonBlock, JOUST_BEATS, JOUST_HP, JOUST_MOVES, joustAdvice, joustOpen, joustStep, loadGame, saveGame, tick, type JoustAct, type JoustMove } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 1) {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')); tick(s); s.relSeed = seed; s.day = 900; s.asked = undefined; s.events = [];
  s.dragon = { next: 1, egg: true, n: 5, food: [4, 1, 0], last: 0, love: 6, kind: 'fire', pow: 4, duel: 800 }; joustStep(s); return { s, p, go: (act: JoustAct) => applyCommand(s, p, { t: 'joust', act }) };
}
const beat = (m: JoustMove): JoustMove => JOUST_MOVES.find((x) => JOUST_BEATS[x] === m)!;
it('Wer immer richtig kontert, gewinnt; der Lieblingszug trifft doppelt', () => {
  const { s, p, go } = start(); expect(joustOpen(s)).toBe(true); expect(s.events).toContainEqual(expect.objectContaining({ type: 'dragon', how: 'duel' })); expect(dragonBlock(s, 'show')).toBe('busy'); expect(go('spit')).toBe(false); expect(go('yes')).toBe(true);
  const g = s.countries[p].treasury, awe = dragonAwe(s, p); let left = JOUST_HP;
  while (!s.dragon!.joust!.end) { const m = beat(s.dragon!.joust!.his!); go(m); left = Math.max(0, left - (m === 'spit' ? 2 : 1)); expect(s.dragon!.joust!.hp).toEqual([JOUST_HP, left]); expect(loadGame(saveGame(s)).dragon).toEqual(s.dragon); }
  expect(s.dragon!.joust!.end).toBe('won'); expect(s.countries[p].treasury).toBeGreaterThan(g); expect(dragonAwe(s, p)).toBeGreaterThan(awe); expect(go('spit')).toBe(false); expect(go('ok')).toBe(true); expect(joustOpen(s)).toBe(false);
});
it('Falsch gekontert verliert, tut aber nicht weh; absagen geht immer', () => {
  const { s, go } = start(5); go('yes'); while (!s.dragon!.joust!.end) go(JOUST_BEATS[s.dragon!.joust!.his!]); expect(s.dragon!.joust!.end).toBe('lost'); expect(s.dragon!.wins).toBeUndefined(); expect(s.dragon!.fights).toBe(1);
  const b = start(6); expect(b.go('no')).toBe(true); expect(joustOpen(b.s)).toBe(false); joustStep(b.s); expect(joustOpen(b.s)).toBe(false);
});
it('Wer dem Hinweis glaubt, gewinnt meistens; Raten etwa jedes zweite Mal', () => {
  let hint = 0, blind = 0; const n = 200;
  for (let i = 0; i < n; i++) for (const smart of [true, false]) { const { s, go } = start(i * 31 + 3); go('yes'); for (let k = 0; k < 80 && !s.dragon!.joust!.end; k++) go(smart ? joustAdvice(s) : JOUST_MOVES[(i * 7 + k * k + k) % 3]); if (s.dragon!.joust!.end === 'won') { if (smart) hint++; else blind++; } }
  expect(hint / n).toBeGreaterThan(0.75); expect(hint / n).toBeLessThan(0.97); expect(blind / n).toBeLessThan(0.65);
}, 120000);
