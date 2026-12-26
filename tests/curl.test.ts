// Eisstockschießen: Regeln, Eis zieht, Gast ist schlagbar, Lohn, kommt im Winter von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, CURL_DAYS, CURL_REL, CURL_STAB, curlBest, curlPull, curlRound, curlScore, curlStep, curlSum, curlThrow, curlTurn, loadGame, openCurl, relation, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (aim: number) => applyCommand(s, p, { t: 'curl', aim });
it('Regeln: gleiten, schieben, hinausfliegen, zählen', () => {
  let l = curlThrow([], 0, 12, [0, 0]); expect(l).toEqual([{ who: 0, x: 2, y: 2, on: true }]); expect(curlScore(l)).toMatchObject({ who: 0, n: 1 });
  l = curlThrow(l, 1, 7, [0, 0]); expect(l[1]).toMatchObject({ x: 2, y: 2 }); expect(l[0]).toMatchObject({ x: 2, y: 1, on: true }); expect(curlScore(l)).toMatchObject({ who: 1, n: 1 }); // bleibt am Hindernis liegen, der andere rutscht weiter
  l = curlThrow(l, 0, 12, [1, 0]); expect(l[2]).toMatchObject({ x: 3, y: 2 }); expect(curlThrow([], 0, 14, [1, 0])[0].on).toBe(false); expect(curlThrow([], 0, 2, [0, -1])[0].on).toBe(false); expect(curlThrow([], 0, 22, [0, 1])[0]).toMatchObject({ y: 4, on: true });
  expect(curlScore([{ who: 0, x: 1, y: 2, on: true }, { who: 1, x: 3, y: 2, on: true }]).n).toBe(0); expect(curlScore([]).n).toBe(0); expect(curlScore([{ who: 0, x: 1, y: 2, on: true }, { who: 0, x: 2, y: 2, on: true }, { who: 1, x: 0, y: 2, on: true }]).n).toBe(2);
});
it('Das Eis zieht in jeder Runde anders, und beide werfen gleich oft', () => {
  for (let seed = 0; seed < 60; seed++) { const l = [0, 1, 2].map((r) => curlPull(seed, r).join()); expect(new Set(l).size).toBe(3); expect(l).not.toContain('0,0'); }
  for (const r of [0, 1, 2]) expect([0, 1, 2, 3, 4, 5].filter((i) => curlTurn(r, i)).length).toBe(3); expect(curlTurn(0, 5)).toBe(0); expect(curlTurn(1, 5)).toBe(1);
});
it('Wer aus dem ersten Wurf lernt, gewinnt meistens; wer immer aufs Kreuz zielt, meistens nicht', () => {
  const play = (learn: boolean): number => { let won = 0; for (let seed = 0; seed < 80; seed++) { const all: number[][] = []; for (let r = 0; r < 3; r++) { const a: number[] = []; let mine = 0; for (let i = 0; i < 6; i++) a.push(curlTurn(r, i) ? curlBest(seed, r, a, 1) : learn && mine++ ? curlBest(seed, r, a, 0, 0) : 12); all.push(a); } const [me, he] = curlSum(seed, all); if (me > he) won++; } return won / 80; };
  const good = play(true), dull = play(false); expect(good).toBeGreaterThan(0.6); expect(good).toBeLessThan(0.97); expect(dull).toBeLessThan(0.4);
});
it('Lohn: Auch wer verliert, gewinnt einen Freund', () => {
  k.stab = 50; const rel = relation(s, p, foe); openCurl(s, foe, 3); expect(s.curl!.rounds[0]).toHaveLength(1); expect(go(25)).toBe(false); expect(go(12)).toBe(true); expect(loadGame(saveGame(s)).curl).toEqual(s.curl); expect(s.curl!.rounds[0]).toHaveLength(3); expect(curlRound(3, 0, s.curl!.rounds[0])).toHaveLength(4);
  let n = 1; while (s.curl) { expect(go(12)).toBe(true); n++; } expect(n).toBe(9);
  const e = s.events.at(-1)!; expect(e).toMatchObject({ type: 'curl', how: 'done', foe }); const r = e.type === 'curl' ? e.n! : 0; expect(k.stab).toBe(50 + CURL_STAB[r]); expect(relation(s, p, foe) - rel).toBeCloseTo(CURL_REL[r], 3);
  const l = s.events.length + 1; openCurl(s, foe, 9); go(-1); expect(s.curl).toBeUndefined(); expect(s.events).toHaveLength(l);
});
it('Kommt nur im Winter von allein und geht nach der Frist', () => {
  const at = (month: number): boolean => { s.day = 0; while (new Date(Date.parse(s.startDate) + s.day * 864e5).getUTCMonth() !== month || s.day < 60 || s.day % 5 !== 3) s.day++; delete s.curl; delete s.curlNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; curlStep(s); return !!s.curl; };
  expect(at(6)).toBe(false); expect(at(11)).toBe(true); s.day += CURL_DAYS + 1; curlStep(s); expect(s.curl).toBeUndefined();
});
