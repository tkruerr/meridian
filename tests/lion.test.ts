// Löwe Leo: jeder Park ist zu schaffen, Schritte auf kürzestem Weg, Lohn, Tipp, Entwischen, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, LION_CELLS, LION_DAYS, LION_FIRST, LION_HOME, LION_STAB, LION_TREES, lionBest, lionEdge, lionNear, lionPark, lionSolve, lionStep, lionWays, loadGame, openLion, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const go = (at: number) => applyCommand(s, p, { t: 'lion', at });
const play = () => { for (let i = 0; i < 40 && s.lion; i++) expect(go(lionBest(s.lion))).toBe(true); };
it('Jeder Park ist zu schaffen und jeder sieht anders aus', () => {
  const seen = new Set<string>();
  for (let n = 0; n < 150; n++) { const q = lionPark(n * 31); expect(new Set(q.trees).size).toBe(LION_TREES); expect(q.trees).not.toContain(LION_HOME); expect(lionSolve(q.trees)).toBe(q.par); expect(q.par).toBeGreaterThan(3); expect(q.par).toBeLessThan(16); seen.add(q.trees.join()); }
  expect(seen.size).toBeGreaterThan(140);
});
it('Nachbarn gelten in beide Richtungen, Leo geht immer Richtung Rand', () => {
  for (let i = 0; i < LION_CELLS; i++) for (const j of lionNear[i]) expect(lionNear[j]).toContain(i);
  openLion(s, 3); const x = s.lion!, far = x.trees.includes(0) ? 1 : 0, was = x.at; expect(go(far)).toBe(true); expect(lionNear[was]).toContain(x.at); expect(lionWays(x)[x.at]).toBe(lionWays(x)[was] - 1);
});
it('Schnell eingefangen gibt es den vollen Lohn, der Tipp kostet einen Stern', () => {
  s.day = 40; k.stab = 50; openLion(s, 4); expect(loadGame(saveGame(s)).lion).toEqual(s.lion); expect(go(s.lion!.at)).toBe(false); expect(go(s.lion!.trees[0])).toBe(false); expect(go(LION_CELLS)).toBe(false); expect(go(1.5)).toBe(false);
  play(); expect(k.stab).toBe(50 + LION_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'lion', how: 'done', n: 3 });
  openLion(s, 5); expect(go(-2)).toBe(true); expect(go(-2)).toBe(false); play(); expect(s.events.at(-1)).toMatchObject({ n: 2 });
});
it('Wer nicht aufpasst, lässt ihn entwischen, und das kostet nichts', () => {
  k.stab = 50; openLion(s, 6); const x = s.lion!; for (let i = 0; i < 30 && s.lion; i++) { const d = lionWays(x), l = Array.from({ length: LION_CELLS }, (_, j) => j).filter((j) => j !== x.at && !x.trees.includes(j) && !x.bars.includes(j) && d[j] >= d[x.at] && !lionNear[x.at].includes(j)); go(l[0] ?? 0); }
  expect(lionEdge(x.at)).toBe(true); expect(s.events.at(-1)).toMatchObject({ n: 0 }); expect(k.stab).toBe(50); const n = s.events.length; openLion(s, 7); go(-1); expect(s.lion).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(LION_FIRST / 5) * 5 + 1; delete s.lionNext; delete s.asked; delete s.adventure; s.events.length = 0; lionStep(s); expect(s.lion).toBeDefined(); s.day += LION_DAYS + 1; lionStep(s); expect(s.lion).toBeUndefined();
});
