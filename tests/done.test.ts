// Quittung in der „Lage“: sagt nach dem Klick, was passiert ist, auch bei einer einzelnen Armee und wenn es nicht ging.
import { expect, it } from 'vitest';
import { doneText } from '../src/ui/done';
import { initI18n, setLang } from '../src/ui/i18n';
import type { GameState } from '../src/sim';

const s = { player: 0, countries: [{ research: { id: 'industry' } }] } as unknown as GameState;
it('nennt das Ergebnis des Befehls', () => {
  initI18n(); setLang('de');
  expect(doneText(s, [{ t: 'recruit' }], 3)).toBe('3 Armeen aufgestellt.');
  expect(doneText(s, [{ t: 'recruit' }], 1)).toBe('1 Armee aufgestellt.');
  expect(doneText(s, [{ t: 'deal', target: 1, r: 0, sell: false }], 1)).toBe('Einkauf läuft: 1 Einheit am Tag.');
  expect(doneText(s, [{ t: 'move', ids: [4], cell: 9 }], 1)).toBe('1 Armee marschiert los.');
  expect(doneText(s, [{ t: 'research', id: 'industry' }], 1)).toContain('arbeiten jetzt an');
  expect(doneText(s, [{ t: 'research', id: 'health' }], 1)).toContain('nach der laufenden Forschung');
  expect(doneText(s, [{ t: 'recruit' }], 0)).toBe('Das ging gerade nicht.');
});
