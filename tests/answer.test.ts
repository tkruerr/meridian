// Antworten auf Weltereignisse: Kosten, Folgen, Wirkung nur während des Ereignisses, Texte.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ANSWERS, answerOpen, applyCommand, createGame, loadGame, mods, relation, saveGame, type GameState } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import type { WorldEventKind } from '../src/sim/types';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function world(kind: WorldEventKind, continent?: 'EU' | 'AF'): { s: GameState; p: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.day = 565; s.countries[p].treasury = 1000;
  s.worldEvent = { kind, until: 930, from: 565, continent };
  return { s, p };
}
describe('Weltereignisse beantworten', () => {
  it('Wirkung hält, solange das Ereignis läuft', () => {
    const { s, p } = world('plague');
    refreshMods(s);
    const before = mods(s, p).regen;
    expect(applyCommand(s, p, { t: 'answer', id: 'close' })).toBe(true);
    expect(applyCommand(s, p, { t: 'answer', id: 'open' })).toBe(false);
    const x = loadGame(saveGame(s));
    refreshMods(x);
    expect(mods(x, p).regen).toBeCloseTo(before + 0.8);
    delete x.worldEvent;
    refreshMods(x);
    expect(mods(x, p).regen).toBeCloseTo(before);
  });
  it('Kosten und Folgen treten sofort ein', () => {
    const { s, p } = world('drought'), n = [...s.stats[p].neighbors][0], r = relation(s, p, n);
    s.countries[p].treasury = 0;
    expect(applyCommand(s, p, { t: 'answer', id: 'share' })).toBe(false);
    s.countries[p].treasury = 1000;
    expect(applyCommand(s, p, { t: 'answer', id: 'share' })).toBe(true);
    expect(s.countries[p].treasury).toBeLessThan(1000);
    expect(relation(s, p, n)).toBe(Math.min(100, r + 12));
    const y = world('pirates');
    applyCommand(y.s, y.p, { t: 'answer', id: 'raid' });
    expect(y.s.countries[y.p].treasury).toBeGreaterThan(1000);
  });
  it('Fragt nur, wen es betrifft, und nur in den ersten 60 Tagen', () => {
    expect(answerOpen(world('boom', 'AF').s)).toBe(false);
    expect(answerOpen(world('boom', 'EU').s)).toBe(true);
    const { s, p } = world('crisis');
    expect(applyCommand(s, p, { t: 'answer', id: 'none' })).toBe(true);
    expect(answerOpen(s)).toBe(false);
    const y = world('crisis').s;
    y.day += 61;
    expect(answerOpen(y)).toBe(false);
  });
  it('Texte in beiden Sprachen', () => {
    const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
    for (const [k, list] of Object.entries(ANSWERS)) for (const x of ['awt_' + k, ...list.map((a) => `aw_${k}_${a.id}`)]) { expect(de[x], x).toBeTruthy(); expect(en[x], x).toBeTruthy(); }
  });
});
