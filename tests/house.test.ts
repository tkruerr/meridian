// Dein Palast: Pläne, Nachbarn, Umzüge, Traumhaus
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, houseAdvice, houseFx, houseHappy, houseOpen, houseStep, HSE_DREAM, HSE_DREAM_FX, HSE_SLOTS, loadGame, roomMood, ROOM_IDS, ROOMS, saveGame, tick, type RoomId } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 4) {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'PRT'));
  tick(s); s.relSeed = seed; s.day = 6; s.wars.length = 0; delete s.house; s.countries[p].treasury = 1e5; houseStep(s); s.day = s.house!.next; s.events = []; houseStep(s);
  return { s, p, h: s.house! };
}
const next = (x: ReturnType<typeof start>) => { x.s.day = x.h.next; houseStep(x.s); };
const board = (o: Record<number, RoomId>) => Array.from({ length: HSE_SLOTS }, (_, i) => o[i] ?? null);
it('Jeder Wunsch zeigt auf einen echten Raum und nie auf dasselbe wie die Abneigung', () => {
  for (const id of ROOM_IDS) { const { like, hate } = ROOMS[id]; expect(like).not.toBe(hate); for (const w of [like, hate]) expect(w === 'top' || w === 'low' || (ROOM_IDS.includes(w) && w !== id)).toBe(true); }
});
it('Laune: Wunsch erfüllt, egal, Abneigung schlägt Wunsch', () => {
  expect(roomMood(board({ 0: 'kitchen', 1: 'hall' }), 0)).toBe(1); expect(roomMood(board({ 0: 'kitchen', 2: 'hall' }), 0)).toBe(0);
  expect(roomMood(board({ 1: 'kitchen', 2: 'hall', 5: 'bed' }), 1)).toBe(-1); expect(roomMood(board({ 3: 'kitchen', 4: 'hall' }), 3)).toBe(0); // Ende und Anfang einer Etage sind keine Nachbarn
  expect(roomMood(board({ 2: 'stars' }), 2)).toBe(1); expect(roomMood(board({ 9: 'vault' }), 9)).toBe(1);
});
it('Bauen kostet Gold und nur ein gezeigter Plan auf einem freien Platz zählt', () => {
  const x = start(), { s, p, h } = x; expect(houseOpen(s)).toBe(true); expect(h.plans).toHaveLength(3);
  const other = ROOM_IDS.find((id) => !h.plans.includes(id))!, id = h.plans[0], gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'house', act: 'build', id: other, at: 0 })).toBe(false); expect(applyCommand(s, p, { t: 'house', act: 'build', id, at: 12 })).toBe(false);
  expect(applyCommand(s, p, { t: 'house', act: 'build', id, at: 0 })).toBe(true); expect(s.countries[p].treasury).toBeLessThan(gold); expect(h.plans).toHaveLength(0);
  next(x); expect(h.plans).not.toContain(id); expect(applyCommand(s, p, { t: 'house', act: 'build', id: h.plans[0], at: 0 })).toBe(false);
  const m = h.moves; expect(applyCommand(s, p, { t: 'house', act: 'move', at: 0, to: 7 })).toBe(true); expect(h.rooms[7]).toBe(id); expect(h.moves).toBe(m - 1); expect(applyCommand(s, p, { t: 'house', act: 'move', at: 3, to: 0 })).toBe(false);
  h.moves = 0; expect(applyCommand(s, p, { t: 'house', act: 'move', at: 7, to: 0 })).toBe(false); expect(loadGame(saveGame(s)).house).toEqual(h);
});
it('Zwölf Räume mit gutem Rat: fast alle zufrieden, zufrieden wirkt doppelt, das Traumhaus zählt einmal', () => {
  let sum = 0, dream = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const x = start(seed * 57); for (let i = 0; i < HSE_SLOTS; i++) { const a = houseAdvice(x.s)!; expect(applyCommand(x.s, x.p, { t: 'house', act: 'build', ...a })).toBe(true); next(x); }
    expect(x.h.rooms.every(Boolean)).toBe(true); expect(x.h.plans).toHaveLength(0); const n = houseHappy(x.h.rooms); sum += n;
    expect(!!x.h.dream).toBe(n >= HSE_DREAM); if (x.h.dream) { dream++; expect(houseFx(x.s)).toContain(HSE_DREAM_FX); }
  }
  expect(sum / 10).toBeGreaterThan(6); expect(dream).toBeLessThan(10);
  const { s, h } = start(); h.rooms = board({ 9: 'vault' }); expect(houseFx(s)).toEqual([{ income: ROOMS.vault.fx.income! * 2 }]); h.rooms = board({ 9: 'vault', 5: 'pool' }); expect(houseFx(s)).toEqual([ROOMS.pool.fx]);
});
