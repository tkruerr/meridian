// Vitrine: nur gute Ergebnisse zählen, jedes Stück einmal, Besuchertage lohnen sich, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, coonDesk, createGame, KEEP_IDS, KEEP_MARKS, KEEP_STAB, keepCount, keepNext, keepOf, loadGame, noteKeeps, openCoon, saveGame, type GameEvent } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const won = (id: string): GameEvent => ({ type: id, how: id === 'kick' ? 'won' : id === 'mole' ? 'caught' : id === 'cipher' ? 'cracked' : 'done', n: 3, foe: 1, by: 1, city: 0 }) as unknown as GameEvent;
it('Nur gute Ergebnisse bringen ein Stück', () => {
  for (const id of KEEP_IDS) { expect(keepOf(won(id))).toBe(id); expect(keepOf({ ...won(id), how: 'start' } as GameEvent)).toBeNull(); if (!['kick', 'mole', 'cipher'].includes(id)) expect(keepOf({ ...won(id), n: 1 } as GameEvent)).toBeNull(); }
  expect(keepOf({ type: 'mole', how: 'wrong', by: 1 })).toBeNull(); expect(keepOf({ type: 'kick', how: 'lost', foe: 1 })).toBeNull(); expect(keepOf({ type: 'tvduel', how: 'done', n: 2 })).toBeNull();
});
it('Jedes Stück einmal, an Marken kommt Besuch', () => {
  s.events.length = 0; k.stab = 20;
  KEEP_IDS.forEach((id, i) => { const n = i + 1, mark = (KEEP_MARKS as readonly number[]).includes(n), stab = k.stab!, gold = k.treasury; for (const again of [0, 1]) { const from = s.events.length; s.events.push(won(id)); noteKeeps(s, from); expect(s.events.length - from).toBe(again ? 1 : 2); } expect(keepCount(s)).toBe(n); expect(k.stab! - stab).toBe(mark ? KEEP_STAB : 0); expect(k.treasury > gold).toBe(mark); });
  expect(keepNext(s)).toBe(0); expect(loadGame(saveGame(s)).keeps).toEqual(s.keeps);
});
it('Über den Befehl des Spielers', () => {
  delete s.keeps; s.events.length = 0; openCoon(s, 8); for (const i of [0, 1, 2]) applyCommand(s, p, { t: 'coon', at: coonDesk(8, i).ok[0] });
  expect(s.keeps).toEqual({ coon: s.day }); expect(s.events.slice(-2)).toMatchObject([{ type: 'keep', id: 'coon', n: 1, mark: false }, { type: 'coon', how: 'done', n: 3 }]);
});
