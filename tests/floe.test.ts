// Durchs Packeis: Gleiten bis zum Eisberg, lösbare Karten ohne Sackgassen, Wertung, kommt von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FLOE_DAYS, FLOE_FIRST, FLOE_REL, FLOE_SLACK, FLOE_STAB, floeMap, floePath, floeStep, floeTake, loadGame, openFloe, relation, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (dir: number) => applyCommand(s, p, { t: 'floe', dir });
/** Kürzester Weg als Richtungen */
const way = (seed: number): number[] => { const m = floeMap(seed); let now: [number, number, number[]][] = [[m.start, 0, []]]; const seen = new Set<string>(); for (;;) { const next: typeof now = []; for (const [at, got, w] of now) for (let d = 0; d < 4; d++) { const q = floePath(m.ice, at, d); if (!q.length) continue; const g = floeTake(m.tents, got, q), e = q[q.length - 1]; if (g === 7) return [...w, d]; if (!seen.has(`${e},${g}`)) { seen.add(`${e},${g}`); next.push([e, g, [...w, d]]); } } now = next; } };
it('Das Schiff gleitet bis zum Eisberg oder zum Rand', () => { expect(floePath([12], 9, 0)).toEqual([10, 11]); expect(floePath([], 9, 1)).toEqual([18, 27, 36, 45]); expect(floePath([10], 9, 0)).toEqual([]); expect(floePath([], 9, 2)).toEqual([]); expect(floeTake([11, 20, 30], 4, [10, 11, 12])).toBe(5); });
it('Jede Karte ist lösbar, abwechslungsreich und schnell gebaut', () => {
  const all = new Set<string>(), t0 = performance.now(); for (let seed = 0; seed < 150; seed++) { const m = floeMap(seed * 97 + 5); all.add(JSON.stringify(m)); expect(m.best).toBeGreaterThanOrEqual(5); expect(m.best).toBeLessThanOrEqual(7); }
  expect(all.size).toBeGreaterThan(140); expect((performance.now() - t0) / 150).toBeLessThan(60); expect(way(5)).toHaveLength(floeMap(5).best);
});
it('Lohn nach Fahrten, am Ende hilft der Hubschrauber', () => {
  const run = (n: number, play: () => void) => { k.stab = 50; const rel = relation(s, p, foe); openFloe(s, foe, 5); play(); expect(s.floe).toBeUndefined(); expect(k.stab).toBe(50 + FLOE_STAB[n]); expect(relation(s, p, foe) - rel).toBeCloseTo(FLOE_REL[n], 3); expect(s.events.at(-1)).toMatchObject({ type: 'floe', how: 'done', n: Math.max(1, n) }); };
  run(3, () => { expect(loadGame(saveGame(s)).floe).toEqual(s.floe); expect(go(4)).toBe(false); for (const d of way(5)) expect(go(d)).toBe(true); });
  // Hin und her, ohne je alle zu holen
  run(0, () => { for (let i = 0; i < floeMap(5).best + FLOE_SLACK; i++) { const m = floeMap(5), x = s.floe!; go([0, 1, 2, 3].find((d) => { const q = floePath(m.ice, x.at, d); return q.length && floeTake(m.tents, x.got, q) !== 7; })!); } });
  const l = s.events.length + 1; openFloe(s, foe, 9); go(-1); expect(s.floe).toBeUndefined(); expect(s.events).toHaveLength(l);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = FLOE_FIRST + 1; delete s.floeNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; floeStep(s); expect(s.floe).toBeDefined(); s.day += FLOE_DAYS + 1; floeStep(s); expect(s.floe).toBeUndefined();
});
