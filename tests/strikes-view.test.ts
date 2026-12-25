import { describe, expect, it } from 'vitest';
import type { Graphics } from 'pixi.js';
import { RAISE_TIME, blastTime, drawRaise, drawStrike, type Blast } from '../src/render/strikes';

/** Zeichenfläche, die nur mitschreibt: Anzahl der Formen und ob jede Zahl gültig ist. */
function recorder() {
  const log = { calls: 0, bad: 0 };
  const check = (v: unknown): void => { if (typeof v === 'number') { if (!Number.isFinite(v)) log.bad++; } else if (Array.isArray(v)) v.forEach(check); else if (v && typeof v === 'object') Object.values(v).forEach(check); };
  const g: Graphics = new Proxy({}, { get: () => (...a: unknown[]) => { log.calls++; a.forEach(check); return g; } }) as Graphics;
  return { g, log };
}

describe('Fernschläge auf der Karte', () => {
  for (const kind of ['air', 'missile', 'nuke'] as const) for (const shot of [false, true]) for (const flight of [0, 1400]) it(`${kind}${shot ? ', abgefangen' : ''}${flight ? '' : ', ohne Flug'}`, () => {
    const m: Blast = { x: 100, y: 80, fx: flight ? 300 : 100, fy: flight ? 60 : 80, t: 0, kind, shot, flight }, end = blastTime(m);
    // Genau am Anfang und am Ende darf ein Bild leer sein, dazwischen nicht
    for (let ms = 30; ms < end; ms += 60) { const { g, log } = recorder(); drawStrike(g, m, ms, 0.7, 1.2); expect(log.bad).toBe(0); expect(log.calls).toBeGreaterThan(0); }
  });
});

describe('Fahne über einer eroberten Stadt', () => {
  it('zeichnet bis zum Ende gültige Formen', () => {
    for (let ms = 0; ms < RAISE_TIME; ms += 90) { const { g, log } = recorder(); drawRaise(g, { x: 10, y: 10, t: 0, flag: 0x336699, big: ms % 2 === 0 }, ms, 0.7, 1); expect(log.bad).toBe(0); expect(log.calls).toBeGreaterThan(10); }
  });
});
