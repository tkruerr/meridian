import { describe, expect, it } from 'vitest';
import type { Graphics } from 'pixi.js';
import { drawTraffic, onRoad } from '../src/render/traffic';

const g: Graphics = new Proxy({}, { get: () => () => g }) as Graphics;
const view = { x: 0, y: 0, width: 400, height: 300 };

describe('Verkehr auf den Straßen', () => {
  it('fährt von einem Ende zum anderen', () => {
    expect(onRoad([0, 0, 50, 0, 100, 0], 0).slice(0, 2)).toEqual([0, 0]);
    expect(onRoad([0, 0, 50, 0, 100, 0], 1)).toEqual([100, 0, 0]);
  });
  it('zeichnet nichts außerhalb des Bildes und im Krieg mehr Wagen', () => {
    const near: [number, number, number, number, number, number][] = [[20, 20, 90, 60, 180, 90]], sum = (roads: typeof near, war: boolean) => { let n = 0; for (let t = 0; t < 60; t++) n += drawTraffic(g, roads, 0.33, t, view, () => war); return n; };
    expect(sum([[900, 20, 950, 60, 980, 90]], false)).toBe(0);
    expect(sum(near, false)).toBeGreaterThan(0);
    expect(sum(near, true)).toBeGreaterThan(sum(near, false));
  });
});
