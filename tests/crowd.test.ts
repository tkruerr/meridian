import { describe, expect, it } from 'vitest';
import { Crowd } from '../src/render/troops';

describe('Platz für Figuren neben den Armeen', () => {
  it('hält fremde Schilder frei, das eigene stört nicht', () => {
    const c = new Crowd();
    c.plate(0, 0, 10); c.plate(40, 0, 10);
    expect(c.take(-20, 9, 4, 0, 0)).toBe(true);
    expect(c.take(30, 9, 4, 0, 0)).toBe(false);
    expect(c.take(12, 9, 4, 0, 0)).toBe(true);
  });
  it('stellt keine zwei Figuren aufeinander', () => {
    const c = new Crowd();
    expect(c.take(0, 0, 4, 0, 0)).toBe(true);
    expect(c.take(2, 0, 4, 9, 9)).toBe(false);
    expect(c.take(8, 0, 4, 9, 9)).toBe(true);
    expect(c.take(2, 30, 4, 9, 9)).toBe(true);
  });
});
