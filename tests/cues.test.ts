import { describe, expect, it } from 'vitest';
import { cueFor, marchCue } from '../src/ui/cues';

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
});
