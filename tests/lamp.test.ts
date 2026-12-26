// Leuchtturm im Sturm: Jede Runde ist lösbar, das Licht läuft richtig, Wertung, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, LAMP_CELLS, LAMP_DAYS, LAMP_FIRST, LAMP_ROUNDS, LAMP_SPARE, LAMP_STAB, lampFix, lampRay, lampSea, lampStep, lampTurn, loadGame, openLamp, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'lamp', at });
it('Der Strahl biegt an Spiegeln ab', () => {
  const sea = Array<number>(LAMP_CELLS).fill(0); sea[9] = 1; sea[2] = 4; expect(lampRay({ sea, row: 1 })).toEqual({ path: [7, 8, 9, 2], hit: true, out: null });
  const down = lampTurn(sea, [9]); expect(lampRay({ sea: down, row: 1 })).toMatchObject({ path: [7, 8, 9, 16, 23], hit: false, out: [0, 1] }); expect(lampFix({ sea: down, row: 1 })).toEqual([9]);
});
it('Jede Runde ist lösbar und schnell gebaut', () => {
  let top = 0;
  for (let n = 0; n < 300; n++) for (let r = 0; r < LAMP_ROUNDS; r++) { const a = performance.now(), x = lampSea(n * 71, r); top = Math.max(top, performance.now() - a); expect(x.best).toBe(r + 1); expect(lampRay(x).hit).toBe(false); expect(lampRay({ row: x.row, sea: lampTurn(x.sea, lampFix(x)!) }).hit).toBe(true); }
  expect(top).toBeLessThan(200);
});
it('Lohn nach überzähligen Drehungen', () => {
  for (const [waste, n] of [[0, 3], [2, 2], [6, 1]]) {
    k.stab = 50; openLamp(s, 7 + n); const x = s.lamp!; expect(loadGame(saveGame(s)).lamp).toEqual(x); expect(go(x.sea.indexOf(0))).toBe(false); expect(go(99)).toBe(false);
    let guard = 0;
    for (let w = waste; s.lamp && guard++ < 60;) { const fix = lampFix(x)!, idle = x.sea.findIndex((v, i) => (v === 1 || v === 2) && !lampRay({ row: x.row, sea: lampTurn(x.sea, [i]) }).hit); if (w > 0 && fix.length > 1) { go(idle); go(idle); w -= 2; } else go(fix[0]); }
    expect(s.lamp).toBeUndefined(); expect(k.stab).toBe(50 + LAMP_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'lamp', how: 'done', n });
  }
  openLamp(s, 3); const x = s.lamp!; for (let i = 0; i < 1 + LAMP_SPARE && x.round === 0; i++) go(x.sea.findIndex((v, q) => (v === 1 || v === 2) && !lampRay({ row: x.row, sea: lampTurn(x.sea, [q]) }).hit)); expect(x.round).toBe(1); expect(x.over).toBe(LAMP_SPARE); expect(x.turns).toBe(0);
  const e = s.events.length; go(-1); expect(s.lamp).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(LAMP_FIRST / 5) * 5 + 3; delete s.lampNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; lampStep(s); expect(s.lamp).toBeDefined(); s.day += LAMP_DAYS + 1; lampStep(s); expect(s.lamp).toBeUndefined();
});
