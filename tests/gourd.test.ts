// Kürbisfest: Rangfolge, kluges Vergleichen schafft es immer, Lohn, kommt nur im Herbst, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GOURD_DAYS, GOURD_N, GOURD_STAB, GOURD_TRIES, gourdBig, gourdGrade, gourdHeavy, gourdStep, gourdTop, loadGame, openGourd, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (act: 'weigh' | 'prize' | 'no', a?: number, b?: number) => applyCommand(s, p, { t: 'gourd', act, a, b });
it('Jeder Kürbis wiegt anders, und der größte ist nicht immer der schwerste', () => {
  let same = 0; for (let seed = 0; seed < 300; seed++) { expect([...gourdHeavy(seed)].sort().join()).toBe('0,1,2,3,4,5'); expect(new Set(gourdBig(seed)).size).toBe(GOURD_N); if (gourdBig(seed).indexOf(5) === gourdTop(seed)[0]) same++; } expect(same / 300).toBeLessThan(0.3); expect(same).toBeGreaterThan(15);
});
it('Als Turnier gewogen reichen sieben Wägungen immer für Gold und Silber', () => {
  for (let seed = 0; seed < 300; seed++) {
    const h = gourdHeavy(seed), beat = new Map<number, number[]>(); let n = 0; const fight = (a: number, b: number): number => { n++; const [w, l] = h[a] > h[b] ? [a, b] : [b, a]; beat.set(w, [...(beat.get(w) ?? []), l]); return w; };
    const w = [fight(0, 1), fight(2, 3), fight(4, 5)], top = fight(fight(w[0], w[1]), w[2]), second = beat.get(top)!.reduce((a, b) => fight(a, b)); expect(n).toBeLessThanOrEqual(GOURD_TRIES); expect(gourdGrade(seed, top, second)).toBe(3);
  }
});
it('Lohn, Grenzen, Speichern und Absage', () => {
  const [a, b] = gourdTop(7), other = [0, 1, 2, 3, 4, 5].find((i) => i !== a && i !== b)!; k.stab = 50; openGourd(s, 7); expect(go('weigh', 1, 1)).toBe(false); expect(go('weigh', 0, 6)).toBe(false); for (let i = 0; i < GOURD_TRIES; i++) expect(go('weigh', 0, 1)).toBe(true); expect(go('weigh', 0, 1)).toBe(false);
  expect(loadGame(saveGame(s)).gourd).toEqual(s.gourd); expect(go('prize', a, b)).toBe(true); expect(s.gourd).toBeUndefined(); expect(k.stab).toBe(50 + GOURD_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'gourd', how: 'done', n: 3 });
  openGourd(s, 7); go('prize', a, other); expect(s.events.at(-1)).toMatchObject({ n: 2 }); openGourd(s, 7); go('prize', other, a); expect(s.events.at(-1)).toMatchObject({ n: 1 }); const n = s.events.length + 1; openGourd(s, 7); go('no'); expect(s.gourd).toBeUndefined(); expect(s.events).toHaveLength(n);
});
it('Kommt einmal im Herbst, nur im Frieden', () => {
  const at = (d: string): boolean => { s.day = Math.round((Date.parse(d) - Date.parse(s.startDate)) / 864e5); delete s.gourd; delete s.asked; s.events.length = 0; gourdStep(s); return !!s.gourd; };
  delete s.gourdNext; delete s.relSeed; expect(at('2026-07-05')).toBe(false); expect(at('2026-09-25')).toBe(true); s.day += GOURD_DAYS + 1; gourdStep(s); expect(s.gourd).toBeUndefined(); expect(at('2026-10-30')).toBe(false); expect(at('2027-10-01')).toBe(true);
  delete s.gourdNext; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); expect(at('2027-10-01')).toBe(false);
});
