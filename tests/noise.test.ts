import { describe, expect, it } from 'vitest';
import { ridgeNoise, TURNED } from '../src/render/terrain';

describe('Kammrauschen des Reliefs', () => {
  it('hat nur teilerfremde Gitterschritte, sonst wäre die Kachel nicht nahtlos', () => {
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    for (const [a, b] of TURNED) expect(gcd(a, b)).toBe(1);
  });
  it('schließt am Kachelrand nahtlos an', () => {
    const N = 512, d = ridgeNoise(N, 11);
    let edge = 0, inner = 0;
    for (let y = 0; y < N; y++) { edge += Math.abs(d[y * N] - d[y * N + N - 1]) + Math.abs(d[y] - d[(N - 1) * N + y]); inner += Math.abs(d[y * N + 200] - d[y * N + 199]) + Math.abs(d[200 * N + y] - d[199 * N + y]); }
    expect(edge / inner).toBeGreaterThan(0.6);
    expect(edge / inner).toBeLessThan(1.6);
    expect(d.reduce((m, v) => Math.min(m, v), 9)).toBeGreaterThanOrEqual(0);
    expect(d.reduce((m, v) => Math.max(m, v), 0)).toBeLessThanOrEqual(1.00001);
  });
});
