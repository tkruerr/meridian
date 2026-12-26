import { expect, it } from 'vitest';
import { addRidges } from '../src/render/terrain';

const W = 900, H = 450, at = (lon: number, lat: number) => Math.floor((90 - lat) * W / 360) * W + Math.floor((lon + 180) * W / 360);

it('hebt nur Land an und bleibt unter der Grenze der Gebirge', () => {
  const land = new Uint8Array(W * H).fill(1), mount = new Float32Array(W * H);
  land[at(137, 36)] = 0;
  addRidges(mount, land, W, H);
  expect(mount[at(139, 36.7)]).toBeGreaterThan(0.2); // Japanische Alpen
  expect(mount[at(137, 36)]).toBe(0); // Meer
  expect(mount[at(5.5, 52.5)]).toBe(0); // Niederlande
  expect(Math.max(...mount.subarray(at(-180, 60), at(-180, 30)))).toBeLessThan(0.5);
});

it('lässt echte Gebirge unverändert', () => {
  const mount = new Float32Array(W * H).fill(0.9);
  addRidges(mount, new Uint8Array(W * H).fill(1), W, H);
  expect(mount.every((v) => v === Math.fround(0.9))).toBe(true);
});
