import { describe, expect, it, vi } from 'vitest';
import { BUZZ, buzz, cueFor, marchCue, setBuzz } from '../src/ui/cues';

describe('Klang zum Befehl', () => {
  it('Bauen, Forschen und Bezahlen klingen verschieden', () => {
    expect(cueFor({ t: 'city' }, true)).toBe('build');
    expect(cueFor({ t: 'research' }, false)).toBe('study');
    expect(cueFor({ t: 'improveRelations' }, true)).toBe('coins');
    expect(cueFor({ t: 'tax' }, false)).toBe('click');
  });
  it('die häufigste Gattung gibt beim Marsch den Ton an', () => {
    expect(marchCue([undefined, 'inf', 'tank'])).toBe('march');
    expect(marchCue(['tank', 'tank', 'art'])).toBe('engine');
    expect(marchCue(['fleet'])).toBe('horn');
    expect(marchCue(['tank', 'inf'])).toBe('march');
  });
  it('das Handy bebt nur bei Großem, nicht dauernd und nur, wenn es erlaubt ist', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('any-pointer') ? false : true }));
    expect(buzz('click', 0)).toBe(false);
    expect(buzz('war', 0)).toBe(true);
    expect(vibrate).toHaveBeenLastCalledWith(BUZZ.war);
    expect(buzz('alarm', 700)).toBe(false);
    expect(buzz('alarm', 2000)).toBe(true);
    setBuzz(false);
    expect(buzz('war', 9000)).toBe(false);
    vi.unstubAllGlobals();
  });
});
