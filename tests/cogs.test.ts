// Erfinderwerkstatt: Kette passt genau aufs Bild, Wertung nach Fehlgriffen, Lohn, Beginn mit einer fertigen Forschung, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, COG_DAYS, COG_FIRST, COG_N, COG_PAY, COG_R, COG_STAB, cogOrder, cogStep, createGame, loadGame, openCogs, saveGame } from '../src/sim';
import { cogPegs, cogSpot } from '../src/ui/cogs';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'cogs', at });
it('Räder berühren nur ihre Nachbarn, und alles bleibt im Bild', () => {
  const seen = new Set<string>();
  for (let n = 0; n < 720; n++) { const l = cogPegs(n); seen.add(cogOrder(n).join()); for (let i = 0; i < l.length; i++) { const [x, y, r] = l[i]; expect(x - r).toBeGreaterThan(205); expect(x + r).toBeLessThan(795); expect(y - r).toBeGreaterThan(44); expect(y + r).toBeLessThan(268); for (let j = 0; j < i; j++) { const d = Math.hypot(x - l[j][0], y - l[j][1]) - r - l[j][2]; if (j === i - 1) expect(d).toBeCloseTo(0); else expect(d).toBeGreaterThan(4); } } }
  expect(seen.size).toBeGreaterThan(300); const q = COG_R.map((_, i) => cogSpot(i)); q.forEach((a, i) => { expect(a[0]).toBeGreaterThanOrEqual(205); expect(a[0] + a[2]).toBeLessThanOrEqual(i < 5 ? q[i + 1][0] + 1 : 795); });
});
it('Lohn nach Fehlgriffen', () => {
  for (const [miss, n] of [[0, 3], [2, 2], [4, 1]]) { k.stab = 50; k.treasury = 100; openCogs(s, 'x', 8 + n); const x = s.cogs!, l = cogOrder(x.seed), pay = Math.max(0, s.stats[p].income) * COG_PAY[n]; expect(loadGame(saveGame(s)).cogs).toEqual(x); expect(go(6)).toBe(false); expect(go(0.5)).toBe(false); for (let i = 0; i < miss; i++) { expect(go(l[i + 1])).toBe(true); expect(go(l[i + 1])).toBe(false); } expect(x.step).toBe(0); for (let i = 0; i < COG_N; i++) { expect(go(l[i])).toBe(true); if (s.cogs) expect(go(l[i])).toBe(false); } expect(s.cogs).toBeUndefined(); expect(k.stab).toBe(50 + COG_STAB[n]); expect(k.treasury).toBeCloseTo(100 + pay); expect(s.events.at(-1)).toMatchObject({ type: 'cogs', how: 'done', n }); }
  const e = s.events.length; openCogs(s, 'x', 9); go(-1); expect(s.cogs).toBeUndefined(); expect(s.events).toHaveLength(e + 1);
});
it('Beginnt nur mit einer eigenen fertigen Forschung und geht nach der Frist', () => {
  s.day = COG_FIRST + 30; delete s.cogsNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; cogStep(s); expect(s.cogs).toBeUndefined(); s.events.push({ type: 'tech', country: p + 1, tech: 'x' }); cogStep(s); expect(s.cogs).toBeUndefined();
  s.events.push({ type: 'tech', country: p, tech: 'x' }); cogStep(s); expect(s.cogs?.tech).toBe('x'); s.day += COG_DAYS + 1; cogStep(s); expect(s.cogs).toBeUndefined();
});
