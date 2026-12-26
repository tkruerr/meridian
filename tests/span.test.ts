// Zeitspannen in verständlichen Einheiten.
import { expect, it } from 'vitest';
import { initI18n, setLang, span } from '../src/ui/i18n';

it('nennt Tage, Monate oder Jahre, je nach Länge', () => {
  initI18n(); setLang('de');
  expect([1, 45, 174, 1507, 1460].map((n) => span(n).replace(/\u00a0/g, ' '))).toEqual(['1 Tag', '45 Tage', '6 Monate', '4,1 Jahre', '4 Jahre']);
  expect([1, 45, 174, 1507].map((n) => span(n, true).replace(/\u00a0/g, ' '))).toEqual(['1 Tag', '45 Tagen', '6 Monaten', '4,1 Jahren']);
  setLang('en');
  expect([1, 174, 1507].map((n) => span(n, true).replace(/\u00a0/g, ' '))).toEqual(['1 day', '6 months', '4.1 years']);
});
