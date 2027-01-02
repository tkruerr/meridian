import { beforeAll, describe, expect, it } from 'vitest';
import type { GameState } from '../src/sim';
import { dropSquad, freeSquad, keepSquad, squadBar, squadIds, squadOn } from '../src/ui/squads';
import { initI18n, setLang } from '../src/ui/i18n';

const world = () => ({ player: 0, armies: [1, 2, 3, 4].map((id) => ({ id, owner: id === 4 ? 1 : 0, strength: id * 1000 })) }) as unknown as GameState;
const c = { esc: String, icon: () => '', fmt: String, touch: false };

describe('Gruppen von Armeen', () => {
  beforeAll(() => { initI18n(); setLang('de'); });
  it('merkt sich nur eigene Armeen, jede in höchstens einer Gruppe', () => {
    const s = world();
    expect(keepSquad(s, [1, 2, 4])).toBe(0);
    expect(squadIds(s, 0)).toEqual([1, 2]);
    expect(keepSquad(s, [2, 3])).toBe(1);
    expect([squadIds(s, 0), squadIds(s, 1)]).toEqual([[1], [2, 3]]);
    expect(keepSquad(s, [4])).toBe(-1);
  });
  it('vergisst gefallene Armeen und gibt leere Plätze frei', () => {
    const s = world();
    keepSquad(s, [1]); keepSquad(s, [2, 3]);
    s.armies = s.armies.filter((a) => a.id !== 1);
    expect(freeSquad(s)).toBe(0);
    expect(squadOn(s, new Set([3, 2]))).toBe(1);
    dropSquad(s, 1);
    expect(s.squads).toBeUndefined();
  });
  it('bietet das Merken erst bei mehreren Armeen an', () => {
    const s = world();
    expect(squadBar(s, new Set(), c)).toBe('');
    expect(squadBar(s, new Set([1]), c)).toContain('addArmy');
    expect(squadBar(s, new Set([1]), c)).not.toContain('squadKeep');
    expect(squadBar(s, new Set([1, 2, 3]), c)).not.toContain('addArmy');
    expect(squadBar(s, new Set([1, 2]), c)).toContain('squadKeep');
    keepSquad(s, [1, 2]);
    expect(squadBar(s, new Set([1, 2]), c)).toContain('squadDrop');
    expect(squadBar(s, new Set(), c)).toMatch(/data-a="squad" data-v="0"(?!.*alt)/);
  });
});
