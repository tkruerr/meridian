import { expect, test } from 'vitest';
import { plants } from '../src/render/flora';

const W = 360, H = 180, all = (v: number) => new Uint8Array(W * H).fill(v);
const at = (lat: number, lon: number) => (90 - lat) * W + lon + 180;

test('Bewuchs passt zur Gegend, steht nur an Land und nicht in Städten', () => {
  const relief = all(0), terrain = all(1);
  for (let y = 80; y < 100; y++) for (let x = 0; x < W; x++) relief[y * W + x] = 3;
  for (let x = 0; x < W * 20; x++) terrain[x] = 0;
  const s = { W, H, terrain, relief, cities: [{ cell: at(0, 0) }] } as unknown as Parameters<typeof plants>[0], list = plants(s);
  expect(list).toEqual(plants(s)); // jedes Mal dieselben Standorte
  expect(list.length).toBeGreaterThan(500);
  expect(list.every((p) => p.y >= 20)).toBe(true);
  expect(list.filter((p) => p.y > 81 && p.y < 99).every((p) => p.kind === 'jungle')).toBe(true);
  expect(list.filter((p) => p.kind === 'fir').every((p) => 90 - p.y > 54 && 90 - p.y < 69)).toBe(true);
  expect(list.some((p) => Math.abs(p.x - 180) < 3 && Math.abs(p.y - 90) < 2)).toBe(false);
});

test('ohne Geländedaten bleibt die Karte kahl', () => {
  expect(plants({ W, H, terrain: all(1), cities: [] } as unknown as Parameters<typeof plants>[0])).toEqual([]);
});
