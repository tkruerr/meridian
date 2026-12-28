// Plätze: deutsch mit Punkt, englisch mit Endung.
import { expect, it } from 'vitest';
import { initI18n, nth, setLang } from '../src/ui/i18n';

it('Plätze in beiden Sprachen', () => {
  initI18n();
  setLang('de'); expect([1, 2, 24].map(nth)).toEqual(['1.', '2.', '24.']);
  setLang('en'); expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 24, 111].map(nth)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '24th', '111th']);
});
