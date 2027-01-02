// „Die Kasse ist leer“: Emil fragt, bevor die Soldaten davonlaufen, und jeder Weg hilft wirklich.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, dryBlock, dryHome, dryLeft, dryNet, dryOpen, dryTax, loadGame, saveGame, tick } from '../src/sim';
import { updateStats } from '../src/sim/state';
import { grim } from '../src/sim/pace';
import { GRIM_KINDS } from '../src/sim/dilemma';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
function broke(extra = 14) {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'KOR')), k = s.countries[p];
  for (let i = 0; i < 61; i++) { tick(s); delete s.speech; }
  k.treasury = 5000; k.manpower = 1e6;
  for (let i = 0; i < extra; i++) applyCommand(s, p, { t: 'recruit' });
  tick(s); k.treasury = 3;
  for (let i = 0; i < 6 && !dryOpen(s); i++) tick(s);
  return { s, p, k };
}
it('Reicht das Gold nur noch wenige Tage, fragt Emil nach', () => {
  const { s } = broke();
  expect(dryLeft(s)).toBeLessThan(21);
  expect(dryOpen(s)).toBe(true);
});
it('Armeen nach Hause: danach nimmt das Land wieder mehr ein, als es ausgibt', () => {
  const { s, p } = broke(), n = dryHome(s).length, had = s.armies.filter((a) => a.owner === p).length;
  expect(n).toBeGreaterThan(0);
  expect(applyCommand(s, p, { t: 'dry', act: 'home' })).toBe(true);
  expect(s.armies.filter((a) => a.owner === p).length).toBe(had - n);
  expect(s.stats[p].upkeep).toBeLessThan(s.stats[p].income);
  expect(dryOpen(s)).toBe(false);
});
it('Kaserne, wenn das schon reicht', () => {
  for (let extra = 1; extra < 12; extra++) {
    const { s, p } = broke(extra);
    if (!dryOpen(s) || dryBlock(s, 'rest')) continue;
    expect(applyCommand(s, p, { t: 'dry', act: 'rest' })).toBe(true);
    expect(s.stats[p].upkeep).toBeLessThan(s.stats[p].income);
    return;
  }
  throw new Error('nie genügte die Kaserne');
});
it('Sonderabgabe und Kredit bringen Gold, das eine kostet Ruhe', () => {
  const a = broke(), gold = a.k.treasury, stab = a.k.stab ?? 60, v = dryTax(a.s);
  expect(applyCommand(a.s, a.p, { t: 'dry', act: 'tax' })).toBe(true);
  expect(a.k.treasury - gold).toBeCloseTo(v); expect(a.k.stab!).toBeLessThan(stab);
  const b = broke(), had = b.k.treasury;
  if (dryBlock(b.s, 'loan') === '') { expect(applyCommand(b.s, b.p, { t: 'dry', act: 'loan' })).toBe(true); expect(b.k.treasury).toBeGreaterThan(had); }
});
it('Mit gesunder Kasse oder ohne Antwort passiert nichts, und der Spielstand behält die Frage', () => {
  const s = createGame(scn, 3); s.player = s.countries.findIndex((c) => c.tag === 'DEU');
  for (let i = 0; i < 90; i++) tick(s);
  expect(dryOpen(s)).toBe(false);
  const b = broke(), t = loadGame(saveGame(b.s));
  expect(dryOpen(t)).toBe(true);
  expect(applyCommand(t, b.p, { t: 'dry', act: 'wait' })).toBe(true); expect(dryOpen(t)).toBe(false);
});
it('Steht der Feind im Land, kommen keine Friedensgeschichten', () => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'KOR')), foe = s.countries.findIndex((c) => c.tag === 'PRK');
  s.settings.aiSkill = 0;
  for (let i = 0; i < 100; i++) tick(s);
  s.wars.push({ a: foe, b: p, start: s.day } as (typeof s.wars)[number]);
  const home = Array.from(s.landCells).filter((i) => s.core[i] === p), kinds = new Set<string>();
  for (let d = 0; d < 260; d++) {
    for (const i of home.slice(0, Math.ceil(home.length * 0.25))) s.owner[i] = foe;
    delete s.need; delete s.dilemma; s.nextDilemma = 0; s.asked = -99; tick(s);
    if (grim(s)) for (const e of s.events) if (e.type === 'dilemma') kinds.add(e.kind);
  }
  for (const k of kinds) expect(GRIM_KINDS).toContain(k);
  expect(kinds.size).toBeGreaterThan(3);
});
it('Bleibt im Frieden wochenlang fast nichts übrig, hilft Emil auch ohne rote Zahlen', () => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'KOR')), k = s.countries[p];
  for (let i = 0; i < 61; i++) { tick(s); delete s.speech; }
  k.treasury = 5000; k.manpower = 1e6;
  for (let i = 0; i < 40 && dryNet(s) > 0.1 * s.stats[p].income; i++) { applyCommand(s, p, { t: 'recruit' }); updateStats(s); }
  delete s.dry; delete s.dryNext; k.treasury = 2; let day = 0;
  for (let i = 0; i < 25 && !day; i++) { k.treasury = 2; tick(s); delete s.speech; if (dryOpen(s)) day = i; }
  expect(day).toBeGreaterThan(5);
  expect(applyCommand(s, p, { t: 'dry', act: dryBlock(s, 'rest') === '' ? 'rest' : 'home' })).toBe(true);
  expect(dryNet(s)).toBeGreaterThan(0.12 * s.stats[p].income);
});
it('Drücken vor allem Schulden, bleibt mindestens die Hälfte des Heeres', () => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'KOR')), k = s.countries[p];
  for (let i = 0; i < 61; i++) { tick(s); delete s.speech; }
  k.treasury = 5000; k.manpower = 1e6;
  applyCommand(s, p, { t: 'recruit' });
  s.loans = [{ a: s.stats[p].neighbors[0] ?? 0, b: p, sum: 500, rate: 0.2, pay: s.stats[p].income * 0.9, left: 700 }] as never; updateStats(s);
  const had = s.armies.filter((a) => a.owner === p && a.kind !== 'fleet').length, n = dryHome(s).length;
  expect(n).toBeGreaterThan(0); expect(n).toBeLessThanOrEqual(had / 2);
});
it('Mit den Geldgebern reden: halbe Raten, dafür länger und teurer, und nur einmal je Kredit', () => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'KOR')), from = s.countries.findIndex((c) => c.tag === 'JPN');
  for (let i = 0; i < 61; i++) { tick(s); delete s.speech; }
  s.dry = s.day + 30; expect(dryBlock(s, 'stretch')).toBe('few');
  s.loans = [{ a: from, b: p, sum: 100, rate: 0.2, pay: s.stats[p].income * 0.5, left: 400 }]; updateStats(s);
  const net = dryNet(s), owed = s.loans[0].pay * 400;
  expect(applyCommand(s, p, { t: 'dry', act: 'stretch' })).toBe(true);
  expect(dryNet(s)).toBeCloseTo(net + s.stats[p].income * 0.25, 3);
  expect(s.loans![0].pay * s.loans![0].left).toBeCloseTo(owed * 1.15, 0);
  s.dry = s.day + 30; expect(dryBlock(s, 'stretch')).toBe('few');
});
