// Der Blindgänger: jeder Zünder ist eindeutig lösbar, Wertung, nur im Frieden, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DUD_DAYS, DUD_FIRST, DUD_PLAN, DUD_STAB, dudFits, dudFuse, dudLeft, dudScore, dudStep, loadGame, openDud, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'dud', at });
it('Hinweise lesen: neben, links, außen', () => {
  const w = [2, 0, 4, 1]; expect(dudLeft(w, [{ k: 'near', c: 4 }])).toEqual([1, 3]); expect(dudLeft(w, [{ k: 'left', c: 4 }, { k: 'not', c: 2 }])).toEqual([1]); expect(dudLeft(w, [{ k: 'edge', c: 0 }])).toEqual([0, 3]); expect(dudFits(w, 0, { k: 'far', c: 0 })).toBe(false);
});
it('Jeder Zünder hat genau einen richtigen Draht, und jeder Hinweis wird gebraucht', () => {
  const at = new Set<string>(); for (let seed = 0; seed < 300; seed++) DUD_PLAN.forEach(([n, m], i) => { const f = dudFuse(seed, i); at.add(`${i}:${f.at}`); expect(new Set(f.wires).size).toBe(n); expect(f.clues).toHaveLength(m); expect(dudLeft(f.wires, f.clues)).toEqual([f.at]); for (const q of f.clues) expect(dudLeft(f.wires, f.clues.filter((x) => x !== q)).length).toBeGreaterThan(1); });
  expect(at.size).toBe(15);
});
it('Mehr richtige Schnitte bringen mehr, ein falscher macht nur Rauch', () => {
  for (const ok of [0, 1, 2, 3]) {
    k.stab = 50; openDud(s, 7); expect(loadGame(saveGame(s)).dud).toEqual(s.dud); expect(go(4)).toBe(false); expect(go(0.5)).toBe(false);
    for (let i = 0; s.dud; i++) { const f = dudFuse(7, i); expect(go(i < ok ? f.at : (f.at + 1) % f.wires.length)).toBe(true); }
    expect(k.stab).toBe(50 + DUD_STAB[dudScore(ok)]); expect(s.events.at(-1)).toMatchObject({ type: 'dud', how: 'done', n: dudScore(ok) });
  }
  openDud(s, 4); go(-1); expect(s.dud).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(DUD_FIRST / 5) * 5 + 33, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.dudNext; }; s.wars.length = 0; s.day = day; clear(); dudStep(s); expect(s.dud).toBeDefined(); s.day += DUD_DAYS + 1; dudStep(s); expect(s.dud).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); dudStep(s); expect(s.dud).toBeUndefined();
});
