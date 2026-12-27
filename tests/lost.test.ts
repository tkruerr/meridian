import { describe, expect, it, vi } from 'vitest';
import type { GameState } from '../src/sim/types';

vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { lostCities } from '../src/ui/windows';

describe('Verlorene Städte', () => {
  it('zeigt eigenes Kernland in fremder Hand, die größte Stadt zuerst', () => {
    const s = { countries: [{}, {}], core: [0, 0, 0, 1, 0], owner: [0, 1, 1, 1, 0xffff], cities: [{ cell: 0, pop: 9 }, { cell: 1, pop: 2 }, { cell: 2, pop: 5 }, { cell: 3, pop: 8 }, { cell: 4, pop: 7 }] } as unknown as GameState;
    expect(lostCities(s, 0)).toEqual([2, 1]);
    expect(lostCities(s, 1)).toEqual([]);
  });
});
