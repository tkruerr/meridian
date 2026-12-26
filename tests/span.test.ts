// Zeitspannen in verständlichen Einheiten.
import { expect, it } from 'vitest';
import { initI18n, longDays, setLang, span, t } from '../src/ui/i18n';

it('nennt Tage, Monate oder Jahre, je nach Länge', () => {
  initI18n(); setLang('de');
  expect([1, 45, 174, 1507, 1460].map((n) => span(n).replace(/\u00a0/g, ' '))).toEqual(['1 Tag', '45 Tage', '6 Monate', '4,1 Jahre', '4 Jahre']);
  expect([1, 45, 174, 1507].map((n) => span(n, true).replace(/\u00a0/g, ' '))).toEqual(['1 Tag', '45 Tagen', '6 Monaten', '4,1 Jahren']);
  setLang('en');
  expect([1, 174, 1507].map((n) => span(n, true).replace(/\u00a0/g, ' '))).toEqual(['1 day', '6 months', '4.1 years']);
});

it('wandelt lange Tageszahlen in fertigen Texten um', () => {
  initI18n(); setLang('de');
  const say = (x: string) => longDays(x).replace(/\u00a0/g, ' ');
  expect(say('365 Tage lang +35 % Verteidigung')).toBe('12 Monate lang +35 % Verteidigung');
  expect(say('In etwa 268 Tagen fertig, noch 45 Tage')).toBe('In etwa 9 Monaten fertig, noch 45 Tage');
  expect(say('1.460 Tage hast du regiert')).toBe('4 Jahre hast du regiert');
  expect(say('50 von 365 Tagen')).toBe('50 von 365 Tagen'); // beide Zahlen in derselben Einheit
  expect(say('365 Tageseinnahmen')).toBe('365 Tageseinnahmen');
  expect(t('afText', { c: 'Polen', n: 400 }).replace(/\u00a0/g, ' ')).toContain('nach 13 Monaten vorbei');
  setLang('en');
  expect(say('+10% for 365 days')).toBe('+10% for 12 months');
});
