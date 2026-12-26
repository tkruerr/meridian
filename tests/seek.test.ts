// Wo ist Oma?: kluge Fragen führen immer sicher ans Ziel, Wertung, nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSeek, saveGame, SEEK_DAYS, SEEK_PLAN, SEEK_STAB, SEEK_TRAITS, SEEK_WAR, seekCrowd, seekHas, seekLeft, seekScore, seekStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'seek', at });
const halves = (q: { people: number[] }) => Array.from({ length: SEEK_TRAITS }, (_, i) => i).filter((i) => q.people.filter((m) => seekHas(m, i)).length === q.people.length / 2);
it('Fragen, die halbieren, lassen genau eine Person übrig', () => {
  const at = new Set<string>(); for (let seed = 0; seed < 300; seed++) SEEK_PLAN.forEach(([n, m], r) => { const q = seekCrowd(seed, r), h = halves(q); expect(q.people).toHaveLength(n); expect(h).toHaveLength(m); expect(seekLeft(q, h)).toEqual([q.who]); expect(new Set(q.people).size).toBe(n); at.add(`${r}:${q.who}`); });
  expect(at.size).toBe(20);
});
it('Erst fragen, dann zeigen; je mehr Kinder, desto besser', () => {
  for (const ok of [0, 1, 2, 3]) {
    k.stab = 50; openSeek(s, 4);
    for (let r = 0; r < SEEK_PLAN.length; r++) {
      const q = seekCrowd(4, r), h = halves(q), rare = Array.from({ length: SEEK_TRAITS }, (_, i) => i).filter((i) => !h.includes(i)), ask = r < ok ? h : [...rare, ...h].slice(0, h.length);
      expect(go(SEEK_TRAITS)).toBe(false); expect(go(0.5)).toBe(false); ask.forEach((a, i) => { expect(go(a)).toBe(true); if (i < ask.length - 1) expect(go(a)).toBe(false); }); expect(loadGame(saveGame(s)).seek).toEqual(s.seek);
      const left = seekLeft(q, ask), out = q.people.findIndex((_, i) => !left.includes(i)); expect(go(out)).toBe(false); const wrong = left.find((i) => i !== q.who); expect(go(r < ok || wrong === undefined ? q.who : wrong)).toBe(true); if (r >= ok) expect(wrong).toBeDefined();
    }
    expect(s.seek).toBeUndefined(); expect(k.stab).toBe(50 + SEEK_STAB[seekScore(ok)]); expect(s.events.at(-1)).toMatchObject({ type: 'seek', how: 'done', n: seekScore(ok) });
  }
  openSeek(s, 4); go(-1); expect(s.seek).toBeUndefined();
});
it('Kommt nur im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.seekNext; }; s.wars.length = 0; s.day = 134; clear(); seekStep(s); expect(s.seek).toBeUndefined();
  declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); seekStep(s); expect(s.seek).toBeUndefined(); s.day += Math.ceil(SEEK_WAR / 5) * 5 + 30; clear(); seekStep(s); expect(s.seek).toBeDefined(); s.day += SEEK_DAYS + 1; seekStep(s); expect(s.seek).toBeUndefined();
});
