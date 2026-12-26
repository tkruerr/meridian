// Konstruktionsbüro: Entwurf, Probelauf, Nachbessern, Wirkung auf die Truppen.
import fs from 'node:fs';
import { beforeEach, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FIX_DAYS, FORGE_DAYS, forgeCost, forgeOdds, forgeOpen, forgePts, LAP_GAIN, LAP_LOSS, LAP_MAX, lapOpen, recruitCost, type GameState } from '../src/sim';
import { forgeStep } from '../src/sim/forge';
import { updateStats } from '../src/sim/state';
import { attackFactor, damageTaken, speedFactor } from '../src/sim/units';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
let s: GameState, p: number;
beforeEach(() => { s = createGame(scn, 4); p = s.player = s.countries.findIndex((c) => c.tag === 'POL'); s.countries[p].treasury = 1000; });
const go = (pts: number[], kind: 'inf' | 'tank' = 'inf') => applyCommand(s, p, { t: 'forge', kind, pts, name: 2 });
const wait = (d: number) => { for (let i = 0; i < d; i++) { s.day++; forgeStep(s); } };

it('Nur gültige Verteilungen, nur mit Forschung, nur ein Entwurf zugleich', () => {
  for (const bad of [[5, 0, 0, 0], [2, 1, 1, 0], [2, 2, 2, -1], [2.5, 2.5, 0, 0], [3, 2, 0]]) expect(go(bad)).toBe(false);
  expect(go([2, 1, 1, 1], 'tank')).toBe(false);
  const v = forgeCost(s);
  expect(go([2, 1, 1, 1])).toBe(true);
  expect(s.countries[p].treasury).toBeCloseTo(1000 - v);
  expect(go([2, 1, 1, 1])).toBe(false);
});
it('In Serie wirkt der Entwurf auf alle eigenen Truppen dieser Art, auf fremde nicht', () => {
  const a = s.armies.find((x) => x.owner === p && !x.kind)!, b = s.armies.find((x) => x.owner !== p && !x.kind)!;
  const old = [attackFactor(s, a), damageTaken(s, a), speedFactor(s, a, false), recruitCost(s, p), attackFactor(s, b)], up = s.stats[p].upkeep;
  s.designs = { inf: { name: 0, pts: [2, 1, 1, 1], since: 0 } };
  updateStats(s);
  expect(attackFactor(s, a) / old[0]).toBeCloseTo(1.06);
  expect(old[1] / damageTaken(s, a)).toBeCloseTo(1.03);
  expect(speedFactor(s, a, false) / old[2]).toBeCloseTo(1.05);
  expect(recruitCost(s, p) / old[3]).toBeCloseTo(0.95);
  expect(attackFactor(s, b)).toBe(old[4]);
  expect(s.stats[p].upkeep).toBeLessThan(up);
});
it('Probelauf: Mängel lassen sich beheben oder hinnehmen, so oft wie angekündigt', () => {
  let flaws = 0, gifts = 0;
  const pts = [3, 1, 1, 0];
  for (let k = 0; k < 200; k++) {
    delete s.designs; s.day = k * 97; s.countries[p].treasury = 1000;
    go(pts); wait(FORGE_DAYS);
    expect(forgeOpen(s)).toBe(true);
    const r = s.forge!.test!;
    if ('v' in r && r.v < 0) {
      flaws++;
      if (k % 2) { expect(applyCommand(s, p, { t: 'forgeTest', act: 'fix' })).toBe(true); wait(FIX_DAYS); expect(s.designs!.inf!.pts).toEqual(pts); }
      else { applyCommand(s, p, { t: 'forgeTest', act: 'take' }); expect(s.designs!.inf!.pts).toEqual([3, -0.5, 1, 0]); }
    } else {
      if ('v' in r) gifts++;
      expect(applyCommand(s, p, { t: 'forgeTest', act: 'fix' })).toBe(false);
      expect(applyCommand(s, p, { t: 'forgeTest', act: 'take' })).toBe(true);
    }
    expect(s.forge).toBeUndefined();
  }
  const o = forgeOdds(pts);
  expect(Math.abs(flaws / 200 - o.flaw)).toBeLessThan(0.12);
  expect(Math.abs(gifts / 200 - o.gift)).toBeLessThan(0.12);
  expect(forgeOdds([2, 1, 1, 1]).flaw).toBeLessThan(o.flaw);
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = Object.keys(deFront).filter((k) => /^(fg$|fg_|ev_fg_|mi_forge|a_engineer|ad_engineer|tip_f_forge)/.test(k));
  expect(keys.length).toBeGreaterThan(55);
  for (const k of keys) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});

it('Extrarunden: Jede hebt das stärkste Feld, eine Panne kostet alles, danach ist Schluss', () => {
  const ends = new Set<string>();
  for (let day = 0; day < 40; day++) {
    s.forge = { kind: 'inf', pts: [2, 1, 1, 1], name: day % 6, until: 100 + day, test: {} };
    let n = 0; while (lapOpen(s)) { expect(applyCommand(s, p, { t: 'forgeTest', act: 'lap' })).toBe(true); if (!s.forge.broke) expect(forgePts(s.forge)[0]).toBeCloseTo(2 + LAP_GAIN * ++n); }
    if (s.forge.broke) expect(forgePts(s.forge)).toEqual([2 + LAP_LOSS, 1, 1, 1]); else expect(n).toBe(LAP_MAX);
    ends.add(s.forge.broke ? 'broke' + n : 'all'); expect(applyCommand(s, p, { t: 'forgeTest', act: 'lap' })).toBe(false);
    const pts = forgePts(s.forge); expect(applyCommand(s, p, { t: 'forgeTest', act: 'take' })).toBe(true); expect(s.designs!.inf!.pts).toEqual(pts);
  }
  expect(ends.size).toBeGreaterThan(3);
});
