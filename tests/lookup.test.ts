// Suche auf der Karte: Reihenfolge der Treffer und Schreibweisen
import { expect, it } from 'vitest';
import { lookup } from '../src/ui/lookup';

const land = (id: number, de: string, en: string, alive = true) => ({ id, tag: 'X' + id, name: { de, en }, alive });
const s = {
  countries: [land(0, 'Österreich', 'Austria'), land(1, 'Vereinigte Staaten', 'United States'), land(2, 'Weg', 'Gone', false)],
  stats: [{ pop: 9 }, { pop: 300 }, { pop: 0 }],
  cities: [{ cell: 0, pop: 2, de: 'Wien', en: 'Vienna' }, { cell: 1, pop: 8, de: 'New York', en: 'New York' }, { cell: 2, pop: 1, de: 'Osterode', en: 'Osterode' }],
} as never;
it('Länder findet man in der gewählten Sprache, auch ohne Umlaut, untergegangene nicht', () => {
  expect(lookup(s, 'de', 'oster').map((h) => h.name)).toEqual(['Österreich', 'Osterode']);
  expect(lookup(s, 'en', 'united')[0].name).toBe('United States');
  expect(lookup(s, 'de', 'weg')).toEqual([]);
});
it('Städte findet man mit Wortanfang und ohne Großschreibung', () => {
  expect(lookup(s, 'de', ' yor').map((h) => h.name)).toEqual(['New York']);
  expect(lookup(s, 'en', 'vienna')).toEqual([{ land: false, i: 0, name: 'Vienna' }]);
});
it('Der Name in der anderen Sprache hilft weiter, steht aber hinten', () => {
  expect(lookup(s, 'de', 'austria').map((h) => h.name)).toEqual(['Österreich']);
  expect(lookup(s, 'de', 'vienna').map((h) => h.name)).toEqual(['Wien']);
  expect(lookup(s, 'de', 'aus')).toEqual([]);
});
it('Leere Suche und Sonderzeichen liefern nichts und stürzen nicht ab', () => {
  for (const q of ['', '  ', '(', '[a', '\\', '.*']) expect(lookup(s, 'de', q)).toEqual([]);
});
