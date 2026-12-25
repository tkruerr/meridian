import { describe, expect, it } from 'vitest';
import { frontEdges } from '../src/render/trenches';
import type { GameState } from '../src/sim';

describe('Frontlinie auf der Karte', () => {
  const state = (war: boolean) => ({ W: 6, H: 4, owner: Int16Array.from([0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 2, 2, 1, 1, 0, 0, 2, 2, 1, 1]), countries: [{}, {}, {}], warMatrix: Uint8Array.from(war ? [0, 1, 0, 1, 0, 0, 0, 0, 0] : Array(9).fill(0)) }) as unknown as GameState;
  it('liegt nur zwischen Kriegsgegnern', () => {
    expect(frontEdges(state(true), 0, 0, 5, 3)).toEqual([[3, 0.5, 1, 0], [3, 1.5, 1, 0]]);
    expect(frontEdges(state(false), 0, 0, 5, 3)).toEqual([]);
  });
  it('bleibt im Ausschnitt', () => { expect(frontEdges(state(true), 0, 1, 5, 3)).toEqual([[3, 1.5, 1, 0]]); });
});
