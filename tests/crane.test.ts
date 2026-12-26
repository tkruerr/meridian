// Schlussstein: Abbruch, genaue Treffer, Fehlversuche, Lohn, Start mit dem fertigen Weltwunder, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CRANE_DAYS, CRANE_ROWS, CRANE_STAB, CRANE_SWING, CRANE_WIDE, craneStep, createGame, loadGame, openCrane, saveGame, WONDERS } from '../src/sim';
import { wonderStep } from '../src/sim/wonders';
import { swing } from '../src/ui/crane';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], id = WONDERS[0].id;
const go = (at: number | null) => applyCommand(s, p, { t: 'crane', at });
it('Genau getroffen bleibt der Stein breit und bringt den vollen Lohn', () => {
  k.stab = 50; openCrane(s, id); expect(loadGame(saveGame(s)).crane).toEqual(s.crane); expect(go(CRANE_SWING + 1)).toBe(false); expect(go(0.5)).toBe(false);
  const x = s.crane!; for (let i = 0; i < CRANE_ROWS; i++) expect(go(i % 2 ? 8 : -8)).toBe(true);
  expect(x.rows.every((r) => r[0] === 0 && r[1] === CRANE_WIDE)).toBe(true); expect(s.crane).toBeUndefined(); expect(k.stab).toBe(50 + CRANE_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'crane', how: 'done', n: 3 });
});
it('Was übersteht, bricht ab, und daneben kostet einen Stern', () => {
  openCrane(s, id); let x = s.crane!; go(40); expect(x.rows).toEqual([[20, 160]]); go(-30); expect(x.rows[1]).toEqual([-5, 110]); go(170); expect(x.miss).toBe(1); expect(x.rows).toHaveLength(2); for (let i = 0; i < 3; i++) go(-5); expect(s.events.at(-1)).toMatchObject({ n: 1 });
  k.stab = 50; openCrane(s, id); x = s.crane!; go(100); for (let i = 0; i < 3; i++) go(-170); expect(s.crane).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ n: 0 }); expect(k.stab).toBe(50);
  const n = s.events.length; openCrane(s, id); go(null); expect(s.crane).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Der Kran schwingt über die ganze Breite und kommt an jeder Mitte vorbei', () => {
  for (let r = 0; r < CRANE_ROWS; r++) { const l = Array.from({ length: 500 }, (_, i) => swing(r, i / 100)); expect(Math.max(...l)).toBeGreaterThan(CRANE_SWING - 5); expect(Math.min(...l)).toBeLessThan(5 - CRANE_SWING); expect(Math.max(...l.map(Math.abs))).toBeLessThanOrEqual(CRANE_SWING); }
});
it('Beginnt mit dem fertigen Weltwunder und geht nach der Frist', () => {
  s.events.length = 0; k.wonder = { id, done: s.day, paid: 1 }; wonderStep(s); expect(s.events.map((e) => e.type)).toEqual(expect.arrayContaining(['wonder', 'crane'])); expect(s.crane?.id).toBe(id); expect(s.opening?.id).toBe(id);
  s.day += CRANE_DAYS + 1; craneStep(s); expect(s.crane).toBeUndefined();
});
