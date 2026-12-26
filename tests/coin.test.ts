// Falschgeld: Wägungen stimmen, jede Münze ist mit klugem Teilen sicher zu finden, Wertung, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, COIN_BAGS, COIN_DAYS, COIN_FIRST, COIN_STAB, COIN_WEIGHS, coinFake, coinLeft, coinStep, coinTilt, createGame, loadGame, openCoin, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const go = (a: { l?: number[]; r?: number[]; pick?: number }) => applyCommand(s, p, { t: 'coin', ...a }), third = (m: number[]) => { const n = Math.ceil(m.length / 3); return m.length === 2 ? { l: [m[0]], r: [m[1]] } : { l: m.slice(0, n), r: m.slice(n, 2 * n) }; };
it('Jede Münze ist in den erlaubten Wägungen sicher zu finden', () => {
  COIN_BAGS.forEach((n, round) => { for (let fake = 0; fake < n; fake++) { const log: { l: number[]; r: number[]; tilt: -1 | 0 | 1 }[] = []; for (let i = 0; i < COIN_WEIGHS[round]; i++) { const m = coinLeft({ round, log }); if (m.length > 1) { const w = third(m); log.push({ ...w, tilt: coinTilt(fake, w.l, w.r) }); } } expect(coinLeft({ round, log })).toEqual([fake]); } });
  for (let r = 0; r < 3; r++) expect(new Set(Array.from({ length: 200 }, (_, i) => coinFake(i, r))).size).toBe(COIN_BAGS[r]);
});
it('Lohn nach erkannten Fälschungen, ungültige Wägungen zählen nicht', () => {
  for (const good of [3, 1, 0]) {
    k.stab = 50; openCoin(s, 11 + good); const x = s.coin!; expect(loadGame(saveGame(s)).coin).toEqual(x);
    expect(go({ pick: 0 })).toBe(false); expect(go({ l: [0], r: [0] })).toBe(false); expect(go({ l: [0], r: [] })).toBe(false); expect(go({ l: [0], r: [9] })).toBe(false); expect(x.log).toHaveLength(0);
    for (let r = 0; r < 3; r++) { for (let i = 0; i < COIN_WEIGHS[r]; i++) { const m = coinLeft(x); expect(go(m.length > 1 ? third(m) : { l: [0], r: [1] })).toBe(true); } expect(go({ l: [0], r: [1] })).toBe(false); const f = coinLeft(x)[0]; expect(go({ pick: r < good ? f : (f + 1) % COIN_BAGS[r] })).toBe(true); }
    expect(s.coin).toBeUndefined(); expect(k.stab).toBe(50 + COIN_STAB[good]); expect(s.events.at(-1)).toMatchObject({ type: 'coin', how: 'done', n: Math.max(1, good) });
  }
  const e = s.events.length + 1; openCoin(s, 9); go({ pick: -1 }); expect(s.coin).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = COIN_FIRST; delete s.coinNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; coinStep(s); expect(s.coin).toBeDefined(); s.day += COIN_DAYS + 1; coinStep(s); expect(s.coin).toBeUndefined();
});
