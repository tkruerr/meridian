// Polonaise: Wer einfach zum nächsten Gast tanzt und dabei ausweicht, füllt die Schlange meist ganz, und niemand sitzt je für immer fest.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CONGA_DAYS, CONGA_FIRST, CONGA_GOAL, CONGA_GOOD, CONGA_H, CONGA_STAB, CONGA_STEPS, CONGA_W, congaStep, congaDone, congaFree, congaHall, congaScore, congaMove, congaTo, createGame, type Hall, loadGame, openConga, saveGame, type Way } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (guests: number | null) => applyCommand(s, p, { t: 'conga', guests });
/** Nimmt immer den freien Weg, der dem nächsten Gast am nächsten kommt */
const greedy = (h: Hall): Way => { const far = (w: Way): number => { const a = congaTo(h.line[0], w); return congaFree(h, a) ? Math.min(...h.wait.map((g) => Math.abs(g.at[0] - a[0]) + Math.abs(g.at[1] - a[1]))) : 99; }; return ([h.way, (h.way + 1) % 4, (h.way + 3) % 4] as Way[]).sort((a, b) => far(a) - far(b))[0]; };
it('Der Saal ist zu schaffen', () => {
  let full = 0, sum = 0, lazy = 0; for (let seed = 0; seed < 200; seed++) {
    for (const smart of [true, false]) { let h = congaHall(seed); while (!congaDone(h)) { const was = h.who.length; h = congaMove(h, seed, smart ? greedy(h) : h.step % 5 ? undefined : ((h.step * 7 + seed) % 4) as Way); expect(h.line).toHaveLength(h.who.length + 1); expect(h.wait.length).toBeGreaterThan(h.who.length >= CONGA_GOAL ? 0 : 1); expect(new Set(h.line.map(String)).size, `${seed} ${h.step}`).toBe(h.line.length); for (const [x, y] of h.line) expect(x >= 0 && y >= 0 && x < CONGA_W && y < CONGA_H).toBe(true); expect(h.who.length - was).toBeLessThan(2); } if (smart) { full += h.who.length >= CONGA_GOAL ? 1 : 0; sum += h.step; } else lazy += h.who.length; }
  }
  if (process.env.SHOW) console.log(full / 200, sum / 200, lazy / 200); expect(full / 200).toBeGreaterThan(0.75); expect(lazy / 200).toBeLessThan(CONGA_GOOD);
});
it('Belohnung nach der Länge', () => {
  expect([0, 6, 7, 11, 12].map(congaScore)).toEqual([1, 1, 2, 2, 3]); k.stab = 50; openConga(s, 7); expect(loadGame(saveGame(s)).conga).toEqual(s.conga); expect(go(13)).toBe(false); expect(go(-1)).toBe(false);
  expect(go(12)).toBe(true); expect(s.conga).toBeUndefined(); expect(k.stab).toBe(50 + CONGA_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'conga', how: 'done', n: 3 }); openConga(s, 4); expect(go(null)).toBe(true); expect(s.conga).toBeUndefined(); expect(CONGA_STEPS).toBeLessThan(75);
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.congaNext; }, wait = () => { for (let i = 0; i < 40 && !s.conga; i++) { s.day += 5; s.events.length = 0; congaStep(s); } };
  s.wars.length = 0; s.day = CONGA_FIRST; clear(); wait(); expect(s.conga).toBeDefined(); s.day += CONGA_DAYS + 1; congaStep(s); expect(s.conga).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.conga).toBeUndefined();
});
