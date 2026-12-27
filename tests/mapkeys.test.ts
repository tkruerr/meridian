import { expect, test } from 'vitest';
import { MapKeys, mapKey } from '../src/ui/mapkeys';

test('Pfeiltasten, Plus und Minus bewegen die Karte, andere Tasten nicht', () => {
  expect(['ArrowLeft', 'ArrowUp', '+', '-', 'a', 'Enter'].map((k) => mapKey(k))).toEqual(['left', 'up', 'in', 'out', null, null]);
});

test('Halten wird schneller, Loslassen hält an', () => {
  const m = new MapKeys(); expect(m.step(16)).toBeNull();
  m.press('right'); const a = m.step(16)!; for (let i = 0; i < 60; i++) m.step(16);
  const b = m.step(16)!; expect(a.dx).toBeGreaterThan(0); expect(b.dx).toBeGreaterThan(a.dx * 2); expect(b.dy).toBe(0);
  m.lift('right'); expect(m.step(16)).toBeNull();
});

test('Auch ein kurzer Druck zwischen zwei Bildern bewegt die Karte und hört von selbst auf', () => {
  const m = new MapKeys(); m.press('in'); m.lift('in');
  let z = 1, n = 0; for (let q = m.step(16); q && n < 50; q = m.step(16), n++) z *= q.zoom;
  expect(z).toBeGreaterThan(1.1); expect(z).toBeLessThan(1.2); expect(n).toBeLessThan(10);
});

test('Gegenläufige Tasten heben sich auf, schräg ist nicht schneller', () => {
  const m = new MapKeys(); m.press('left'); m.press('right'); expect(m.step(16)!.dx).toBeCloseTo(0);
  const g = new MapKeys(), s = new MapKeys(); g.press('up'); s.press('up'); s.press('left');
  const a = g.step(16)!, b = s.step(16)!; expect(Math.hypot(b.dx, b.dy)).toBeCloseTo(Math.abs(a.dy));
});
