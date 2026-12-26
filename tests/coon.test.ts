// Wer war am Schreibtisch? Jede Nacht ändert sich genau das Angekündigte, Wertung, Lohn, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, COON_DAYS, COON_FIRST, COON_SPOTS, COON_STAB, coonDesk, coonPay, coonStep, createGame, loadGame, openCoon, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'coon', at });
it('Jede Nacht ändert sich genau das, was gefragt wird', () => {
  const seen = new Set<string>();
  for (let n = 0; n < 300; n++) for (const i of [0, 1, 2]) {
    const d = coonDesk(n, i), diff = d.was.flatMap((v, j) => (v !== d.now[j] ? [j] : [])); expect([...d.ok].sort()).toEqual(diff.sort()); expect(diff).toHaveLength(i === 2 ? 2 : 1); expect(d.was).toHaveLength(COON_SPOTS); seen.add(d.was.join());
    for (const l of [d.was, d.now]) { const t = l.filter((v) => v >= 0); expect(new Set(t).size).toBe(t.length); }
    if (i === 0) expect(d.now[d.ok[0]]).toBe(-1); if (i === 1) { expect(d.now[d.ok[0]]).toBeGreaterThanOrEqual(0); expect(d.was).not.toContain(d.now[d.ok[0]]); }
  }
  expect(seen.size).toBeGreaterThan(890);
});
it('Lohn je nach Treffern', () => {
  for (const n of [0, 1, 2, 3]) { k.stab = 50; k.treasury = 100; openCoon(s, 5 + n); const x = s.coon!; expect(loadGame(saveGame(s)).coon).toEqual(x); expect(go(COON_SPOTS)).toBe(false); expect(go(0.5)).toBe(false); for (let i = 0; i < 3; i++) { const ok = coonDesk(x.seed, i).ok; expect(go(i < n ? ok.at(-1)! : [0, 1, 2].find((v) => !ok.includes(v))!)).toBe(true); } expect(s.coon).toBeUndefined(); expect(k.stab).toBe(50 + COON_STAB[n]); expect(k.treasury).toBeCloseTo(100 + coonPay(s, n)); expect(s.events.at(-1)).toMatchObject({ type: 'coon', how: 'done', n }); }
  const e = s.events.length; openCoon(s, 9); go(-1); expect(s.coon).toBeUndefined(); expect(s.events).toHaveLength(e + 1);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(COON_FIRST / 5) * 5 + 30; delete s.coonNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; coonStep(s); expect(s.coon).toBeDefined(); s.day += COON_DAYS + 1; coonStep(s); expect(s.coon).toBeUndefined();
});
