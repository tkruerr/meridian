// Zeitmaschine: Zahnräder sammeln, springen, und das Notizbuch behält meistens recht
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, clockJump, clockOpen, clockReady, clockStep, createGame, loadGame, saveGame, tick, CLK_GAP, CLK_NEED, CLK_NOTES } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'PRT')); tick(s); s.day = 6; s.events = []; clockStep(s); return { s, p }; }
it('Tilda stellt sich vor, und jeder Erfolg bringt ein Zahnrad, aber nicht alle auf einmal', () => {
  const { s, p } = start(); s.day = 260; clockStep(s);
  expect(clockOpen(s)).toBe(true);
  s.countries[p].treasury = 0; expect(applyCommand(s, p, { t: 'clock', act: 'yes' })).toBe(false);
  s.countries[p].treasury = 500; expect(applyCommand(s, p, { t: 'clock', act: 'yes' })).toBe(true); expect(s.countries[p].treasury).toBeLessThan(500);
  s.events = [{ type: 'tech', country: p, tech: 'x' }]; clockStep(s); expect(s.clock!.gears).toBe(0);
  for (let i = 0; i < CLK_NEED + 2; i++) { s.day += CLK_GAP; s.events = [{ type: 'tech', country: p, tech: 'x' }]; clockStep(s); }
  expect(s.clock!.gears).toBe(CLK_NEED); expect(clockReady(s)).toBe(true);
  expect(loadGame(saveGame(s)).clock).toEqual(s.clock);
});
it('Wer Nein sagt, wird ein Jahr lang nicht gefragt', () => {
  const { s, p } = start(); s.day = 260; clockStep(s); applyCommand(s, p, { t: 'clock', act: 'no' });
  s.day += 300; clockStep(s); expect(clockOpen(s)).toBe(false); s.day += 150; clockStep(s); expect(clockOpen(s)).toBe(true);
});
it('Nach dem Sprung ist alles wie früher, nur das Notizbuch weiß mehr, und die Welt läuft wieder so', () => {
  const { s } = start(); s.clock = { next: 0, gears: CLK_NEED, built: true, last: 0 };
  for (let i = 0; i < 300; i++) tick(s);
  const snap = saveGame(s), day = s.day;
  for (let i = 0; i < 80; i++) tick(s);
  const n = loadGame(snap); clockJump(n, s);
  expect(n.day).toBe(day); expect(n.clock).toMatchObject({ gears: 0, card: 'back', from: s.day, jumps: 1 });
  const memo = n.clock!.memo!; expect(memo.length).toBeGreaterThan(2); expect(memo.length).toBeLessThanOrEqual(CLK_NOTES); expect(memo.every((m) => m.day > day)).toBe(true);
  let hits = 0; for (let i = 0; i < 84; i++) { tick(n); hits += n.events.filter((e) => e.type === 'clock' && e.how === 'true').length; }
  expect(hits).toBeGreaterThan(memo.length * 0.6);
}, 60000);
