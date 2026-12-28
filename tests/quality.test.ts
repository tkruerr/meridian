import { beforeEach, describe, expect, it } from 'vitest';
import { gfxFrame, gfxLevel, setGfx } from '../src/render/quality';

let now = 1e6;
const run = (dt: number, n: number) => { for (let i = 0; i < n; i++) gfxFrame((now += dt)); };

describe('Grafikstufe automatisch', () => {
  beforeEach(() => { setGfx('auto'); run(10_000, 1); });

  it('bleibt auf einem schnellen Gerät voll', () => {
    run(16, 2000);
    expect(gfxLevel()).toBe(2);
  });
  it('geht bei 30 ms je Bild eine Stufe zurück', () => {
    run(30, 180);
    expect(gfxLevel()).toBe(1);
  });
  it('hilft gerade den langsamsten Geräten, und zwar schnell', () => {
    run(700, 12);
    expect(gfxLevel()).toBe(0);
  });
  it('lässt sich von einzelnen Aussetzern und verdeckten Fenstern nicht täuschen', () => {
    for (let i = 0; i < 20; i++) { run(16, 60); run(900, 1); run(60_000, 1); }
    expect(gfxLevel()).toBe(2);
  });
});
