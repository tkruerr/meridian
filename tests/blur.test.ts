import { expect, it } from 'vitest';
import { blur } from '../src/render/terrain';

it('Weichzeichnen mit wandernder Summe ergibt dasselbe wie das Mittel über alle Nachbarn', () => {
  const W = 23, H = 17, src = Float32Array.from({ length: W * H }, (_, i) => ((i * 7919) % 13 < 5 ? 1 : 0));
  for (const r of [1, 2, 5, 7]) {
    const got = blur(src, W, H, r);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) v += src[Math.max(0, Math.min(H - 1, y + b)) * W + ((x + a + W) % W)];
      expect(got[y * W + x]).toBeCloseTo(v / (2 * r + 1) ** 2, 5);
    }
  }
});
