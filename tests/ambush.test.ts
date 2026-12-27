// Hinterhalt: Wer still steht und getarnt ist, trifft den ersten Gegner, der danebentritt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, hidden, opBlock, type GameState } from '../src/sim';
import { AMBUSH_LOSS, AMBUSH_MORALE, frontStep } from '../src/sim/front';
import { battleStep } from '../src/sim/war';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(art = false) {
  const s: GameState = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), e = id('POL'); s.truces = []; applyCommand(s, p, { t: 'declareWar', target: e });
  const a = s.armies.find((x) => x.owner === p && x.kind !== 'fleet')!, b = s.armies.find((x) => x.owner === e && x.kind !== 'fleet')!; s.armies = [a, b]; if (art) b.kind = 'art';
  a.cell = s.owner.findIndex((o, c) => o === p && s.terrain[c] === 1 && s.owner[c + 1] === p && s.owner[c + 4] === p && !s.cities!.some((x) => Math.abs(x.cell - c) < 5)); b.cell = a.cell + 4;
  for (const x of [a, b]) { x.next = -1; x.path = []; x.strength = 20000; x.morale = 1; delete x.rest; } s.countries[p].cp = s.countries[e].cp = 100; s.events = [];
  return { s, p, e, a, b };
}
it('Der Hinterhalt trifft einmal, dann ist die Tarnung weg', () => {
  const { s, p, a, b } = start(), plain = start(); expect(applyCommand(s, p, { t: 'op', op: 'ambush', ids: [a.id] })).toBe(true); expect(hidden(a)).toBe(true); battleStep(s); expect(hidden(a)).toBe(true); expect(b.strength).toBe(20000);
  b.cell = a.cell + 1; plain.b.cell = plain.a.cell + 1; battleStep(s); battleStep(plain.s);
  expect(hidden(a)).toBe(false); expect(plain.b.strength - b.strength).toBeGreaterThan(20000 * AMBUSH_LOSS * 0.9); expect(plain.b.morale - b.morale).toBeGreaterThan(AMBUSH_MORALE * 0.9); expect(s.events.filter((x) => x.type === 'ambush')).toHaveLength(1); battleStep(s); expect(s.events.filter((x) => x.type === 'ambush')).toHaveLength(1);
});
it('Wer losmarschiert, fliegt auf; in der Stadt und unterwegs geht es nicht', () => {
  const { s, p, a } = start(), cell = a.cell; a.next = cell + 1; expect(opBlock(s, p, 'ambush', [a.id])).toBe('none'); a.next = -1; a.cell = s.countries[p].capital; expect(opBlock(s, p, 'ambush', [a.id])).toBe('none'); a.cell = cell;
  applyCommand(s, p, { t: 'op', op: 'ambush', ids: [a.id] }); a.next = cell + 1; frontStep(s); expect(hidden(a)).toBe(false);
});
it('Artillerie schüttelt die Blätter ab', () => {
  const { s, p, e, a, b } = start(true); applyCommand(s, p, { t: 'op', op: 'ambush', ids: [a.id] }); s.countries[e].techs = [...(s.countries[e].techs ?? []), 'artillery']; b.cell = a.cell + 2; expect(applyCommand(s, e, { t: 'op', op: 'barrage', ids: [b.id] })).toBe(true); expect(hidden(a)).toBe(false);
});
