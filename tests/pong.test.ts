// Tischtennis: Wer immer rechtzeitig am Ball ist, gewinnt; wer rät, verliert; Schmettern macht es kürzer.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openPong, PONG_DAYS, PONG_FIRST, PONG_LATE, PONG_STAB, PONG_WIN, pongBall, pongHit, pongReach, pongScore, pongStep, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (a: number | null, b = 0, slow?: boolean) => applyCommand(s, p, { t: 'pong', a, b, slow });
/** good: Anteil der Bälle, die man erwischt; nice: Anteil davon genau im Augenblick */
function match(seed: number, good: number, nice: number): [number, number, number] {
  let a = 0, b = 0, hits = 0, z = seed * 7 + 1; const roll = () => ((z = (z * 16807) % 2147483647) % 1000) / 1000;
  for (let r = 0; a < PONG_WIN && b < PONG_WIN; r++) for (let h = 0; ; h++) { hits++; const q = pongBall(seed, r, h), did = roll() > good ? 0 : pongHit(q, q.zone, roll() < nice ? q.fly : q.fly * 0.7); if (!did) { b++; break; } if (!pongReach(seed, r, h, did === 2)) { a++; break; } expect(h).toBeLessThan(40); }
  return [a, b, hits];
}
it('Jeder Ball ist zu schaffen, auch wenn er schneller wird', () => {
  const zones = [0, 0, 0]; let spins = 0; for (let seed = 0; seed < 100; seed++) for (let r = 0; r < 7; r++) for (let h = 0; h < 12; h++) { const b = pongBall(seed, r, h); zones[b.zone]++; spins += b.spin ? 1 : 0; expect(b.fly).toBeGreaterThanOrEqual(0.8); expect(b.fly).toBeLessThan(1.8); if (r < 2) expect(b.spin).toBe(0); expect(b.zone + b.spin).toBeGreaterThanOrEqual(0); expect(b.zone + b.spin).toBeLessThan(3); expect(pongBall(seed, r, h, true).fly).toBeGreaterThan(b.fly); }
  expect(Math.min(...zones)).toBeGreaterThan(2400); expect(spins).toBeGreaterThan(900);
  const b = pongBall(3, 0, 0); expect(pongHit(b, b.zone, b.fly)).toBe(2); expect(pongHit(b, b.zone, 0.2)).toBe(1); expect(pongHit(b, (b.zone + 1) % 3, b.fly)).toBe(0); expect(pongHit(b, b.zone, b.fly + PONG_LATE + 0.05)).toBe(0);
});
it('Können zahlt sich aus', () => {
  const run = (good: number, nice: number) => { let won = 0, hits = 0; for (let i = 0; i < 300; i++) { const m = match(i, good, nice); won += m[0] > m[1] ? 1 : 0; hits += m[2]; } return [won / 300, hits / 300]; };
  const ace = run(0.96, 0.6), fair = run(0.85, 0.25), luck = run(0.34, 0.1); if (process.env.SHOW) console.log(ace, fair, luck);
  expect(ace[0]).toBeGreaterThan(0.95); expect(fair[0]).toBeGreaterThan(0.5); expect(luck[0]).toBeLessThan(0.15); expect(ace[1]).toBeLessThan(26);
});
it('Belohnung nach dem Endstand', () => {
  expect([pongScore(4, 3), pongScore(2, 4), pongScore(1, 4)]).toEqual([3, 2, 1]); k.stab = 50; openPong(s, 7); expect(loadGame(saveGame(s)).pong).toEqual(s.pong); expect(go(5, 0)).toBe(false); expect(go(4, 4)).toBe(false); expect(go(3, 2)).toBe(false); expect(go(-1, 4)).toBe(false);
  expect(go(4, 2)).toBe(true); expect(s.pong).toBeUndefined(); expect(k.stab).toBe(50 + PONG_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'pong', how: 'done', n: 3 }); openPong(s, 4); expect(go(4, 0, true)).toBe(true); expect(s.events.at(-1)).toMatchObject({ n: 2, kit: 1 }); openPong(s, 4); expect(go(null)).toBe(true); expect(s.pong).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.pongNext; }, wait = () => { for (let i = 0; i < 40 && !s.pong; i++) { s.day += 5; s.events.length = 0; pongStep(s); } };
  s.wars.length = 0; s.day = PONG_FIRST; clear(); wait(); expect(s.pong).toBeDefined(); s.day += PONG_DAYS + 1; pongStep(s); expect(s.pong).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.pong).toBeUndefined();
});
