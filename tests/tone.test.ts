import { describe, expect, it } from 'vitest';
import { day, lettering, tone } from '../src/ui/tone';

const parts = (v: string): number[] => v.match(/[\d.]+/g)!.map(Number);
describe('gemeinsamer Bildstil', () => {
  it('dämpft Wiesengrün und Himmelblau', () => { const g = parts(tone('#6fcf4a')); expect(Math.max(...g)).toBeLessThan(150); const b = parts(tone('#5fb0e0')); expect(b[2] - b[0]).toBeLessThan(0xe0 - 0x5f); });
  it('färbt Schatten nachtblau und Lichter warm', () => { const d = parts(tone('#101010')); expect(d[2]).toBeGreaterThan(d[0]); const l = parts(tone('#ffffff')); expect(l[0]).toBeGreaterThan(l[2]); });
  it('behält Durchsichtigkeit und unbekannte Angaben', () => { expect(parts(tone('rgba(0,0,0,.25)'))[3]).toBe(0.25); expect(parts(tone('#ffe7b000'))[3]).toBe(0); expect(tone('none')).toBe('none'); });
  it('schreibt in den Schriften des Spiels', () => { expect(lettering('800 20px sans-serif')).toBe('600 21.6px "Barlow Semi Condensed", sans-serif'); expect(lettering('700 30px Georgia, serif')).toMatch(/^400 30px Marcellus/); expect(lettering('24.5px sans-serif')).toMatch(/^600 26.5px "Barlow/); expect(lettering('inherit')).toBe('inherit'); });
  it('erkennt den Himmel am Tag, aber nicht die Nacht', () => { expect(day('#6cc0f0')).toBe(true); expect(day('#141d38')).toBe(false); expect(day('#e9a26b')).toBe(false); });
});
