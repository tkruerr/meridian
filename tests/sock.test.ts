// Sockensalat: Jedes Muster zweimal, gutes Gedächtnis lohnt sich, Wertung, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSock, saveGame, SOCK_DAYS, SOCK_DOORS, SOCK_FIRST, SOCK_MAX, SOCK_PAIRS, SOCK_STAB, sockLay, sockStars, sockStep } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'sock', at });
/** Wer sich alles merkt und der Reihe nach öffnet */
function keen(lay: number[]): number {
  const known = new Map<number, number>(), won = new Set<number>(); let n = 0, i = 0;
  const pair = (): number | undefined => { const c = new Map<number, number>(); for (const v of known.values()) c.set(v, (c.get(v) ?? 0) + 1); return [...c].find(([v, q]) => q === 2 && !won.has(v))?.[0]; };
  while (won.size < SOCK_PAIRS) { n++; const a = pair(); if (a !== undefined) { won.add(a); continue; } const v = lay[i], had = [...known.values()].includes(v); known.set(i++, v); if (had) { won.add(v); continue; } const w = lay[i]; known.set(i++, w); if (w === v) won.add(v); }
  return n;
}
it('Gutes Gedächtnis lohnt sich', () => {
  const l = Array.from({ length: 400 }, (_, n) => sockLay(n)); for (const q of l) expect([...q].sort((a, b) => a - b)).toEqual(Array.from({ length: SOCK_DOORS }, (_, i) => i >> 1));
  const t = l.map(keen); expect(new Set(l.map(String)).size).toBeGreaterThan(390); expect(t.filter((n) => sockStars(n) === 3).length / t.length).toBeGreaterThan(0.45); expect(t.filter((n) => sockStars(n) > 1).length / t.length).toBeGreaterThan(0.98); expect(Math.max(...t)).toBeLessThan(SOCK_MAX);
});
it('Lohn nach Versuchen', () => {
  for (const [miss, n] of [[0, 3], [5, 2], [7, 1]]) {
    k.stab = 50; openSock(s, 7 + n); const x = s.sock!, a = x.lay.findIndex((v) => v !== x.lay[0]); expect(loadGame(saveGame(s)).sock).toEqual(x); expect(go(SOCK_DOORS)).toBe(false); expect(go(0.5)).toBe(false);
    for (let i = 0; i < miss; i++) { expect(go(0)).toBe(true); expect(go(0)).toBe(false); expect(go(a)).toBe(true); }
    for (let v = 0; v < SOCK_PAIRS; v++) { const i = x.lay.indexOf(v), j = x.lay.lastIndexOf(v); expect(go(i)).toBe(true); expect(go(j)).toBe(true); expect(go(i)).toBe(false); }
    expect(s.sock).toBeUndefined(); expect(k.stab).toBe(50 + SOCK_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'sock', how: 'done', n });
  }
  openSock(s, 3); const l = s.sock!.lay, a = l.findIndex((v) => v !== l[0]); for (let i = 0; i < SOCK_MAX; i++) { go(0); go(a); } expect(s.sock).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 });
  const e = s.events.length; openSock(s, 9); go(-1); expect(s.sock).toBeUndefined(); expect(s.events).toHaveLength(e + 1);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(SOCK_FIRST / 5) * 5 + 2; delete s.sockNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; sockStep(s); expect(s.sock).toBeDefined(); s.day += SOCK_DAYS + 1; sockStep(s); expect(s.sock).toBeUndefined();
});
