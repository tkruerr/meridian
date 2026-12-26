// Zeile über dem Bild: Wird sie am Handy zu lang, fällt nur das Datum weg.
import { expect, it } from 'vitest';
import { chapShort } from '../src/ui/chap';

it('Das Datum fällt weg, Ort und Spielstand bleiben', () => {
  expect(chapShort('Limonadenstand, 23.06.2026, 3 Mal gegossen, kürzester Weg 7')).toBe('Limonadenstand, 3 Mal gegossen, kürzester Weg 7');
  expect(chapShort('Übung · Küche, 02.01.2026, Turm 1 von 3')).toBe('Übung · Küche, Turm 1 von 3'); expect(chapShort('Kitchen, Jan 2, 2026, tower 1 of 3')).toBe('Kitchen, tower 1 of 3');
  expect(chapShort('Dein Büro, 13.05.2026')).toBe('Dein Büro, 13.05.2026'); expect(chapShort('Your office, May 13, 2026')).toBe('Your office, May 13, 2026');
});
