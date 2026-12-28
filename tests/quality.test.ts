import { beforeEach, describe, expect, it } from 'vitest';
import { gfxBare, gfxFrame, gfxLevel, setGfx, startLevel } from '../src/render/quality';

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
    expect(gfxBare()).toBe(true);
  });
  it('lässt auf mäßig langsamen Geräten zuerst nur Bewegtes weg, dann auch Städte und Flüsse', () => {
    run(30, 360);
    expect([gfxLevel(), gfxBare()]).toEqual([0, false]);
    run(16, 900);
    expect(gfxBare()).toBe(false);
    run(30, 180);
    expect([gfxLevel(), gfxBare()]).toEqual([0, true]);
  });
  it('zeigt bei Hand gewählter einfacher Grafik nur das Nötigste', () => {
    setGfx('low');
    expect([gfxLevel(), gfxBare()]).toEqual([0, true]);
  });
  it('versucht es nach einer Woche eine Stufe höher', () => {
    const day = 86_400_000, at = 1000 * day;
    expect(startLevel(null, null, at)).toBe(2);
    expect(startLevel('0', String(at - day), at)).toBe(0);
    expect(startLevel('0', String(at - 8 * day), at)).toBe(1);
    expect(startLevel('-1', null, at)).toBe(0);
    expect(startLevel('2', null, at)).toBe(2);
    expect(startLevel('x', null, at)).toBe(2);
  });
  it('lässt sich von einzelnen Aussetzern und verdeckten Fenstern nicht täuschen', () => {
    for (let i = 0; i < 20; i++) { run(16, 60); run(900, 1); run(60_000, 1); }
    expect(gfxLevel()).toBe(2);
  });
});
