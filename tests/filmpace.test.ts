// Filmbühne: Auf langsamen Geräten wird gröber gezeichnet, auf schnellen nie, und einzelne lange Bilder ändern nichts.
import { afterEach, beforeEach, expect, it } from 'vitest';
import { setGfx } from '../src/render/quality';
import { FILM_FINE, FILM_K, FILM_SAMPLES, filmGap, filmLevel, resetFilmPace } from '../src/ui/filmpace';

const run = (ms: number, n = FILM_SAMPLES) => { for (let i = 0; i < n; i++) filmGap(ms); };
beforeEach(() => { setGfx('auto'); resetFilmPace(); });
afterEach(() => { setGfx('auto'); resetFilmPace(); });
it('Flüssig bleibt voll, einzelne Hänger zählen nicht', () => { for (let i = 0; i < 400; i++) filmGap(i % 5 ? 34 : 180); run(40, 200); run(900, 200); expect(filmLevel()).toBe(0); });
it('Langsam geht es Stufe für Stufe herunter, höchstens zwei', () => { run(80, 25); expect(filmLevel()).toBe(1); run(200, 10); expect(filmLevel()).toBe(2); run(80, 200); expect(filmLevel()).toBe(2); run(34, 200); expect(filmLevel()).toBe(2); });
it('Die Wahl in den Einstellungen gilt', () => { run(80, 200); setGfx('high'); expect(filmLevel()).toBe(0); resetFilmPace(); setGfx('low'); expect(filmLevel()).toBe(1); });
it('Jede Stufe zeichnet weniger', () => { expect(FILM_K[0]).toBeGreaterThan(FILM_K[1]); expect(FILM_K[1]).toBeGreaterThan(FILM_K[2]); expect(FILM_FINE[1]).toBeGreaterThan(FILM_FINE[0]); });
