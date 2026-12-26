// Vorschläge unter „Lage“ müssen sich auch wirklich ausführen lassen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, tick } from '../src/sim';
import { RISK_ODDS, bestBuild, bestGrowth, bestPact, investCost, neighborRisk } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Ausbau und Abkommen lassen sich so ausführen, wie sie vorgeschlagen werden', () => {
  const scn = buildScenario(read('modern'), read('modern-extras'));
  let builds = 0, pacts = 0;
  for (const tag of ['ITA', 'DEU', 'BRA', 'VNM', 'IS1']) {
    const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    for (let d = 0; d < 5; d++) tick(s);
    for (let b = bestBuild(s, p); b; b = bestBuild(s, p)) { expect(applyCommand(s, p, { t: 'city', city: b.city, b: b.b })).toBe(true); builds++; }
    const c = bestPact(s, p);
    if (c >= 0) { expect(applyCommand(s, p, { t: 'pact', target: c })).toBe(true); pacts++; }
  }
  expect(builds).toBeGreaterThan(3);
  expect(pacts).toBeGreaterThan(1);
});

it('Gefahr aus der Nachbarschaft: nur im Frieden, und der Rat lässt sich ausführen', () => {
  const scn = buildScenario(read('modern'), read('modern-extras'));
  let armies = 0, allies = 0;
  for (const tag of ['POL', 'VNM', 'SWE', 'PAK', 'IND']) {
    const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    for (let d = 0; d < 5; d++) tick(s);
    const r = neighborRisk(s, p);
    if (tag === 'IND') { expect(r).toBeNull(); continue; }
    expect(r!.odds).toBeGreaterThanOrEqual(RISK_ODDS);
    expect(s.stats[p].neighbors).toContain(r!.c);
    for (let i = 0; i < r!.armies; i++) { expect(applyCommand(s, p, { t: 'recruit' })).toBe(true); armies++; }
    for (const x of s.countries) if (x.id !== p) { s.relations[x.id * s.countries.length + p] = 100; s.relations[p * s.countries.length + x.id] = 100; }
    const f = neighborRisk(s, p);
    if (f && f.ally >= 0) { expect(applyCommand(s, p, { t: 'proposeAlliance', target: f.ally })).toBe(true); allies++; }
    applyCommand(s, p, { t: 'declareWar', target: s.stats[p].neighbors.find((n) => n !== f?.ally)! });
    if (enemiesOf(s, p).length) expect(neighborRisk(s, p)).toBeNull();
  }
  expect(armies).toBeGreaterThan(0);
  expect(allies).toBeGreaterThan(0);
});
it('Der Wirtschaftstipp nennt, was je Gold am meisten bringt, und sagt, wie lange man dafür spart', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')), k = s.countries[p];
  tick(s);
  k.treasury = 1e6;
  const a = bestGrowth(s, p)!;
  expect(a.id).toBe('invest');
  expect(a.days).toBe(0);
  expect(a.cmds.every((c) => applyCommand(s, p, c))).toBe(true);
  expect(bestGrowth(s, p)!.id).not.toBe('invest'); // der nächste Ausbau ist noch gesperrt
  delete k.nextInvest; k.invested = 0;
  k.treasury = investCost(s, p) * 0.9;
  const b = bestGrowth(s, p)!;
  expect(b.cost > k.treasury ? b.days > 0 : b.days === 0).toBe(true);
  expect(bestGrowth(s, p, 1e9)).toBe(null); // unerreichbar: kein Tipp
});
