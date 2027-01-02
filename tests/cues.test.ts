import { describe, expect, it, vi } from 'vitest';
import { BUZZ, buzz, cueFor, filmCue, marchCue, setBuzz, topicCue } from '../src/ui/cues';

describe('Klang zum Befehl', () => {
  it('Bauen, Forschen und Bezahlen klingen verschieden', () => {
    expect(cueFor({ t: 'city' }, true)).toBe('build');
    expect(cueFor({ t: 'research' }, false)).toBe('study');
    expect(cueFor({ t: 'improveRelations' }, true)).toBe('coins');
    expect(cueFor({ t: 'tax' }, false)).toBe('click');
    expect(cueFor({ t: 'spy' }, true)).toBe('whisper');
    expect(cueFor({ t: 'pact' }, false)).toBe('seal');
    expect(cueFor({ t: 'promote' }, false)).toBe('sting');
  });
  it('die häufigste Gattung gibt beim Marsch den Ton an', () => {
    expect(marchCue([undefined, 'inf', 'tank'])).toBe('march');
    expect(marchCue(['tank', 'tank', 'art'])).toBe('engine');
    expect(marchCue(['fleet'])).toBe('horn');
    expect(marchCue(['tank', 'inf'])).toBe('march');
  });
  it('Nachrichten klingen nach ihrem Thema, Alarm bleibt Alarm', () => {
    const ev = (x: object) => x as Parameters<typeof topicCue>[0];
    expect(topicCue(ev({ type: 'agent', how: 'sent' }), 'notify', 0)).toBe('whisper');
    expect(topicCue(ev({ type: 'agent', how: 'caught' }), 'alarm', 0)).toBe('alarm');
    expect(topicCue(ev({ type: 'golden', how: 'ask' }), 'notify', 0)).toBe('notify');
    expect(topicCue(ev({ type: 'dilemma', kind: 'x', other: 1 }), null, 0)).toBe('paper');
    expect(topicCue(ev({ type: 'dilemma', kind: 'x', other: 1 }), null, -1)).toBe(null);
    expect(topicCue(ev({ type: 'allianceBroken', a: 0, b: 2, by: 2 }), null, 0)).toBe('loss');
    expect(topicCue(ev({ type: 'allianceBroken', a: 1, b: 2, by: 2 }), null, 0)).toBe(null);
  });
  it('Minispiele klingen nach dem, was man tut', () => {
    expect(filmCue('dive', 'move', false)).toBe('splash');
    expect(filmCue('cake', 'move', false)).toBe('sizzle');
    expect(filmCue('magic', 'move', false)).toBe('move');
    expect(filmCue('cake', 'cheer', true)).toBe('sting');
    expect(filmCue('cake', 'cheer', false)).toBe('cheer');
    expect(filmCue('cake', 'alarm', true)).toBe('alarm');
    expect(filmCue('safe', 'cheer', false)).toBe('aha'); // im Tresorraum klatscht niemand
    expect(filmCue('safe', 'boo', false)).toBe('womp');
    expect(filmCue('kick', 'boo', false)).toBe('boo');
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
