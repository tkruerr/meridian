// Selbst befehligen: Aufstellung, Schere-Stein-Papier, drei Runden, Wirkung auf die Heere
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, clashSides, createGame, laneResult, leadChief, leadOpen, LEAD_ROUNDS, LEAD_TEAMS, loadGame, saveGame, settleClash, tick, type LeadLane } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 1) {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')); tick(s); s.relSeed = seed;
  const foe = s.stats[p].neighbors.find((n) => s.armies.some((a) => a.owner === n && a.kind !== 'fleet'))!; applyCommand(s, p, { t: 'declareWar', target: foe } as never);
  const a = s.armies.find((x) => x.owner === p && x.kind !== 'fleet')!, b = s.armies.find((x) => x.owner === foe && x.kind !== 'fleet')!;
  a.strength = b.strength = 40000; a.kind = 'tank'; b.cell = a.cell; a.morale = b.morale = 0.7; a.battle = b.battle = true; a.retreating = b.retreating = false;
  s.clash = { cell: a.cell, foe, until: s.day + 8 }; s.events = [];
  return { s, p, a, b };
}
const sum = (l: readonly number[]) => l.reduce((x, y) => x + y, 0);
const splits = (n: number): number[][] => { const o: number[][] = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) o.push([i, j, n - i - j]); return o; };
function plans(m: LeadLane): LeadLane[][] { const o: LeadLane[][] = []; for (const x of splits(m[0])) for (const y of splits(m[1])) for (const z of splits(m[2])) o.push([0, 1, 2].map((i) => [x[i], y[i], z[i]] as LeadLane)); return o; }
it('Panzer schlagen Soldaten, Soldaten Geschütze, Geschütze Panzer; Gelände hilft', () => {
  expect(laneResult([0, 1, 0], [1, 0, 0], 'hill')).toBe(1); expect(laneResult([1, 0, 0], [0, 0, 1], 'plain')).toBe(1); expect(laneResult([0, 0, 1], [0, 1, 0], 'wood')).toBe(1);
  expect(laneResult([1, 0, 0], [1, 0, 0], 'wood')).toBe(0); expect(laneResult([0, 0, 0], [0, 0, 1], 'plain')).toBe(-1); expect(laneResult([0, 0, 1], [1, 0, 0], 'hill')).toBe(-1);
});
it('Nur vollständige Aufstellungen zählen; drei Runden, dann ist die Karte zu', () => {
  const { s, p } = start(); expect(leadOpen(s)).toBe(false); expect(applyCommand(s, p, { t: 'lead', act: 'start' })).toBe(true);
  const l = s.clash!.lead!; expect(sum(l.mine)).toBe(LEAD_TEAMS); expect(l.mine.every((n) => n > 0)).toBe(true); expect(settleClash(s, 'pull')).toBe(false);
  expect(applyCommand(s, p, { t: 'lead', act: 'fight', lanes: [[0, 0, 0], [0, 0, 0], [0, 0, 0]] })).toBe(false); expect(applyCommand(s, p, { t: 'lead', act: 'end' })).toBe(false);
  for (let i = 0; i < LEAD_ROUNDS; i++) { for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) expect(l.seen[k][q]).toBeLessThanOrEqual(l.plan[k][q]); expect(sum(l.plan.map(sum))).toBe(sum(l.foe)); expect(applyCommand(s, p, { t: 'lead', act: 'fight', lanes: [l.mine, [0, 0, 0], [0, 0, 0]] })).toBe(true); if (i < 2) expect(loadGame(saveGame(s)).clash).toEqual(s.clash); }
  expect(l.done).toBe(true); expect(l.log).toHaveLength(3); expect(applyCommand(s, p, { t: 'lead', act: 'end' })).toBe(true); expect(s.clash).toBeUndefined();
});
it('Wer klug aufstellt, bricht den Mut des Feindes; wer alles auf eine Karte setzt, verliert Leute', () => {
  let best = 0, bad = 0;
  for (let seed = 1; seed <= 8; seed++) for (const good of [true, false]) {
    const { s, p, a, b } = start(seed * 13); applyCommand(s, p, { t: 'lead', act: 'start' }); const l = s.clash!.lead!, x = clashSides(s, s.clash!.cell, s.clash!.foe); expect(x.mine).toContain(a);
    for (let i = 0; i < 3; i++) { const f = (v: LeadLane[]) => sum(v.map((q, k) => laneResult(q, l.plan[k], l.ground[k]))), all = plans(l.mine).sort((q, w) => f(w) - f(q)); applyCommand(s, p, { t: 'lead', act: 'fight', lanes: good ? all[0] : all.at(-1)! }); }
    if (good) { best += l.score; expect(b.morale).toBeLessThan(0.7); expect(b.strength).toBeLessThan(40000); expect(a.strength).toBe(40000); } else { bad += l.score; expect(a.morale).toBeLessThan(0.7); expect(b.morale).toBe(0.7); }
  }
  expect(best / 8).toBeGreaterThan(3); expect(bad / 8).toBeLessThan(-3);
});
it('Jeder General drüben hat seine Gewohnheit', () => {
  const kinds = new Set<string>();
  let bull = 0, badger = 0, n = 0, m = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { s, p } = start(seed * 7), foe = s.clash!.foe, chief = leadChief(s, foe); kinds.add(chief); expect(leadChief(s, foe)).toBe(chief);
    applyCommand(s, p, { t: 'lead', act: 'start' }); const l = s.clash!.lead!, all = sum(l.foe);
    if (chief === 'bull') { bull += Math.max(...l.plan.map(sum)) / all; n++; }
    if (chief === 'badger') { badger += [0, 1, 2].reduce((v, k) => v + l.plan[l.ground.indexOf((['wood', 'plain', 'hill'] as const)[k])][k], 0) / all; m++; }
    if (chief === 'hamster') expect(Math.max(...l.plan.map(sum))).toBeLessThan(all);
    if (chief === 'parrot') { applyCommand(s, p, { t: 'lead', act: 'fight', lanes: [l.mine, [0, 0, 0], [0, 0, 0]] }); expect(sum(l.plan[0])).toBeGreaterThan(0); }
  }
  expect(kinds.size).toBeGreaterThanOrEqual(4); if (n) expect(bull / n).toBeGreaterThan(0.65); if (m) expect(badger / m).toBeGreaterThan(0.65);
}, 60000);
