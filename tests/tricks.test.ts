// Ottos Trickkiste: Karten ziehen, ausspielen, Wirkung
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, mods, playTrick, saveGame, tick, trickBlock, trickFoes, tricksNews, tricksOpen, tricksStep, TRICK_FX, TRICK_HAND, TRICK_IDS, TRICK_REST, TRICK_START, type TrickId } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { refreshMods } from '../src/sim/mods';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('POL');
  tick(s); declareWar(s, foe, p); s.events = []; tricksStep(s);
  const own = s.armies.find((a) => a.owner === p)!; for (const a of s.armies) if (a.owner === foe) a.cell = own.cell;
  return { s, p, foe };
}
const play = (x: ReturnType<typeof start>, id: TrickId) => { x.s.tricks!.hand = [id]; x.s.tricks!.next = x.s.day; return applyCommand(x.s, x.p, { t: 'trick', id }); };
it('Mit dem Krieg kommt eine Hand voller verschiedener Karten, nach dem Frieden ist sie zu', () => {
  const x = start();
  expect(tricksOpen(x.s)).toBe(true);
  expect(new Set(x.s.tricks!.hand).size).toBe(TRICK_START);
  expect(loadGame(saveGame(x.s)).tricks).toEqual(x.s.tricks);
  for (const w of [...x.s.wars]) if (w.a === x.p || w.b === x.p) makePeace(x.s, w.a, w.b);
  tricksStep(x.s);
  expect(tricksOpen(x.s)).toBe(false);
  expect(playTrick(x.s, x.s.tricks!.hand[0])).toBe(false);
});
it('Nach jeder Karte packt Otto um, und eroberte Städte bringen neue', () => {
  const x = start(), id = x.s.tricks!.hand.find((h) => !trickBlock(x.s, h))!, n = x.s.tricks!.hand.length;
  expect(playTrick(x.s, id)).toBe(true);
  expect(x.s.tricks!.hand).toHaveLength(n - 1);
  expect(x.s.tricks!.next).toBe(x.s.day + TRICK_REST);
  expect(trickBlock(x.s, x.s.tricks!.hand[0])).toBe('rest');
  for (let i = 0; i < 6; i++) { x.s.events = [{ type: 'cityTaken', city: 0, from: x.foe, by: x.p }]; tricksNews(x.s); }
  expect(x.s.tricks!.hand).toHaveLength(TRICK_HAND);
  expect(new Set(x.s.tricks!.hand).size).toBe(TRICK_HAND);
});
it('Jede Karte tut, was darauf steht', () => {
  const x = start(), s = x.s, k = s.countries[x.p], foe = trickFoes(s)[0], men = foe.strength;
  for (const id of Object.keys(TRICK_FX) as TrickId[]) { refreshMods(s); const [key, v] = Object.entries(TRICK_FX[id]!.fx)[0] as ['speed' | 'def' | 'dmg', number], was = mods(s, x.p)[key]; expect(play(x, id)).toBe(true); refreshMods(s); expect(mods(s, x.p)[key]).toBeCloseTo(was + v); }
  for (const a of s.armies) a.morale = 0.5;
  play(x, 'soup'); expect(s.armies.find((a) => a.owner === x.p)!.morale).toBeGreaterThan(0.7);
  play(x, 'alarm'); expect(foe.morale).toBeLessThan(0.4);
  k.manpower = 0; play(x, 'cake'); expect(foe.strength).toBeLessThan(men); expect(k.manpower).toBeCloseTo(men - foe.strength);
  play(x, 'balloon'); expect(trickFoes(s)[0].wait).toBeGreaterThan(s.day);
  k.cp = 10; play(x, 'doves'); expect(k.cp).toBeGreaterThan(10);
  expect(play(x, 'moles')).toBe(false);
  s.armies.find((a) => a.owner === x.p)!.siege = 3; expect(play(x, 'moles')).toBe(true); expect(s.armies.find((a) => a.owner === x.p)!.siege).toBeGreaterThan(3);
  expect(TRICK_IDS).toHaveLength(13);
});
