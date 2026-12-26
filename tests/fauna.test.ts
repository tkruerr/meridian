import { expect, test } from 'vitest';
import { initI18n, setLang, t } from '../src/ui/i18n';
import { FAUNA, HERDS, herds } from '../src/render/fauna';

const W = 720, H = 360, all = (v: number) => new Uint8Array(W * H).fill(v);

test('Jede Tierart hat eine Heimat, Herden meiden Wasser und Städte', () => {
  const s = { W, H, terrain: all(1), cities: [] as { cell: number }[] } as unknown as Parameters<typeof herds>[0], free = herds(s);
  expect(new Set(free.map((h) => h.kind)).size).toBe(FAUNA.length);
  expect(free.length).toBe(Object.values(HERDS).flat().length);
  const h = free[0], town = Math.floor(h.y) * W + Math.floor(h.x);
  const moved = herds({ ...s, cities: [{ cell: town }] } as unknown as typeof s)[0];
  expect(Math.abs(moved.x - h.x) > 4 || Math.abs(moved.y - h.y) > 2).toBe(true);
  expect(herds({ ...s, terrain: all(0) })).toEqual([]);
});

test('Jede Tierart stellt sich in beiden Sprachen vor', () => {
  initI18n();
  for (const l of ['de', 'en'] as const) { setLang(l); for (const k of FAUNA) for (const x of [`zoo_${k}`, `zoo_${k}_s`]) expect(t(x), x).not.toBe(x); }
  setLang('de');
});
