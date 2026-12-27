import { expect, it } from 'vitest';
import { outlines } from '../src/render/homeland';

it('umrandet zusammenhängende Flächen einmal und lässt Löcher als eigenen Umriss', () => {
  const W = 10, block = (x: number, y: number, w: number, h: number) => Array.from({ length: w * h }, (_, k) => (y + Math.floor(k / w)) * W + x + (k % w));
  expect(outlines(block(2, 2, 3, 2), W)).toHaveLength(1);
  expect(outlines(block(2, 2, 3, 2), W)[0]).toHaveLength(10);
  expect(outlines(block(1, 1, 4, 4).filter((c) => c !== 2 * W + 2), W, 4)).toHaveLength(2);
  expect(outlines([...block(0, 0, 2, 2), ...block(8, 0, 2, 2)], W)).toHaveLength(2); // am Kartenrand nicht über die Welt hinweg verbunden
  expect(outlines([55], W)).toHaveLength(0); // einzelne Zelle: zu klein
});
