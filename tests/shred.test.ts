// Bauplan im Reißwolf: gut gemischt und lösbar, Wertung, Forschungssprung, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openShred, saveGame, SHRED_DAYS, SHRED_FIRST, SHRED_JUMP, SHRED_N, SHRED_PLANS, shredMix, shredPar, shredPlan, shredStep } from '../src/sim';
import { setResearch } from '../src/sim/tech';
import { TECHS } from '../src/sim/techtree';
import { canResearch } from '../src/sim/tech';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (a: number, b: number) => applyCommand(s, p, { t: 'shred', a, b });
const study = () => { delete k.research; setResearch(s, p, TECHS.find((x) => canResearch(s, p, x.id))!.id); k.research!.left = k.research!.total; };
const solve = () => { const x = s.shred!; for (let i = 0; i < SHRED_N && s.shred; i++) if (x.order[i] !== i) expect(go(i, x.order.indexOf(i))).toBe(true); };
it('Gemischt ist jeder Plan, und das Mindestmaß stimmt', () => {
  const seen = new Set<string>(); for (let n = 0; n < 300; n++) { const l = shredMix(n); expect([...l].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]); l.forEach((v, i) => { expect(v).not.toBe(i); expect(l[i + 1]).not.toBe(v + 1); }); expect(shredPar(l)).toBeGreaterThan(5); seen.add(l.join('')); }
  expect(seen.size).toBeGreaterThan(290); expect(new Set(Array.from({ length: 60 }, (_, i) => shredPlan(i))).size).toBe(SHRED_PLANS); expect(shredPar([0, 1, 2])).toBe(0); expect(shredPar([1, 2, 0])).toBe(2);
});
it('Je weniger Tausche, desto größer der Sprung', () => {
  for (const [waste, n] of [[0, 3], [2, 2], [6, 1]] as const) { study(); const r = k.research!; openShred(s, 5); for (let i = 0; i < waste; i++) expect(go(0, 1)).toBe(true); solve(); expect(s.shred).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ type: 'shred', how: 'done', n }); expect(1 - r.left / r.total).toBeCloseTo(SHRED_JUMP[n]); }
  k.research!.left = k.research!.total * 0.1; openShred(s, 6); solve(); expect(k.research!.left).toBeGreaterThan(0);
});
it('Unsinnige Tausche zählen nicht, liegen lassen kostet nichts', () => {
  openShred(s, 7); expect(loadGame(saveGame(s)).shred).toEqual(s.shred); expect(go(2, 2)).toBe(false); expect(go(0, SHRED_N)).toBe(false); expect(go(0.5, 1)).toBe(false); expect(s.shred!.n).toBe(0); const n = s.events.length; expect(go(-1, -1)).toBe(true); expect(s.shred).toBeUndefined(); expect(s.events).toHaveLength(n);
});
it('Kommt von allein, solange sich der Sprung lohnt, und geht nach der Frist', () => {
  const free = () => { delete s.shredNext; delete s.asked; delete s.adventure; s.events.length = 0; }; s.day = Math.ceil(SHRED_FIRST / 5) * 5 + 4; study(); k.research!.left = k.research!.total * 0.2; free(); shredStep(s); expect(s.shred).toBeUndefined();
  study(); free(); shredStep(s); expect(s.shred).toBeDefined(); s.day += SHRED_DAYS + 1; shredStep(s); expect(s.shred).toBeUndefined();
});
