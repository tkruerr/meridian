// Karte „Zu wenige Soldaten“: kommt im Krieg gegen einen viel Stärkeren, stellt Armeen auf oder lässt es.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, callCount, callOpen, createGame, hireCount, mercCost, recruitCost, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
function war() {
  const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('MEX'));
  s.countries[p].treasury = 800; s.countries[p].manpower = 200000;
  expect(applyCommand(s, p, { t: 'declareWar', target: id('US1') })).toBe(true);
  for (let i = 0; i < 12 && !callOpen(s); i++) { delete s.speech; delete s.clash; tick(s); }
  return { s, p };
}
it('Im Krieg gegen einen viel Stärkeren fragt der General nach', () => {
  const { s, p } = war();
  expect(callOpen(s)).toBe(true);
  const n = callCount(s), gold = s.countries[p].treasury, own = s.armies.filter((a) => a.owner === p).length, price = recruitCost(s, p);
  expect(applyCommand(s, p, { t: 'call', act: 'now' })).toBe(true);
  expect(s.armies.filter((a) => a.owner === p).length).toBe(own + n);
  expect(gold - s.countries[p].treasury).toBeGreaterThan(price * n * 0.9);
  expect(callOpen(s)).toBe(false);
  expect(applyCommand(s, p, { t: 'call', act: 'now' })).toBe(false);
});
it('Laufender Nachschub bleibt an, und Verzicht beruhigt das Land', () => {
  const a = war();
  expect(applyCommand(a.s, a.p, { t: 'call', act: 'flow' })).toBe(true);
  expect(a.s.muster).toBe(true);
  const b = war(), stab = b.s.countries[b.p].stab ?? 60, n = b.s.armies.filter((x) => x.owner === b.p).length;
  expect(applyCommand(b.s, b.p, { t: 'call', act: 'stay' })).toBe(true);
  expect(b.s.countries[b.p].stab ?? 60).toBeGreaterThan(stab);
  expect(b.s.armies.filter((x) => x.owner === b.p).length).toBe(n);
  for (let i = 0; i < 40; i++) tick(b.s);
  expect(callOpen(b.s)).toBe(false); // fragt nicht gleich wieder
});
it('Im Frieden oder mit Armeeminister bleibt die Karte weg', () => {
  const s = createGame(scn, 3); s.player = s.countries.findIndex((c) => c.tag === 'MEX');
  for (let i = 0; i < 30; i++) tick(s);
  expect(callOpen(s)).toBe(false);
});
it('Ohne Rekruten, aber mit vollen Kassen lassen sich Söldner anheuern', () => {
  const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('MEX')), k = s.countries[p];
  k.treasury = 5000; k.manpower = 0;
  applyCommand(s, p, { t: 'declareWar', target: id('US1') });
  for (let i = 0; i < 12 && !callOpen(s); i++) { delete s.speech; delete s.clash; k.manpower = 0; tick(s); }
  k.manpower = 0;
  expect(callOpen(s)).toBe(true);
  const n = hireCount(s), gold = k.treasury, own = s.armies.filter((a) => a.owner === p).length, price = mercCost(s, p) * n;
  expect(n).toBeGreaterThan(0);
  expect(applyCommand(s, p, { t: 'call', act: 'hire' })).toBe(true);
  expect(s.armies.filter((a) => a.owner === p).length).toBe(own + n);
  expect(gold - k.treasury).toBeCloseTo(price, 0);
});
it('Wer selbst angreift, wird einmal nach Nachschub gefragt', () => {
  const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU'));
  s.countries[p].treasury = 800; s.countries[p].manpower = 200000;
  expect(applyCommand(s, p, { t: 'declareWar', target: id('DN1') })).toBe(true);
  for (let i = 0; i < 40 && !callOpen(s); i++) { delete s.speech; delete s.clash; delete s.asked; tick(s); }
  expect(callOpen(s)).toBe(true); expect(s.callPush).toBe(true);
  const n = s.armies.filter((a) => a.owner === p).length;
  expect(applyCommand(s, p, { t: 'call', act: 'flow' })).toBe(true);
  expect(s.armies.filter((a) => a.owner === p).length).toBe(n); // stark genug: noch kein Mann mehr
  expect(s.muster).toBe(true); expect(s.callPush).toBeUndefined(); expect(callOpen(s)).toBe(false);
});
