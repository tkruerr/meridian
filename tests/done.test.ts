// Quittung in der „Lage“: sagt nach dem Klick, was passiert ist, auch bei einer einzelnen Armee und wenn es nicht ging.
import { expect, it } from 'vitest';
import { answerText, doneText } from '../src/ui/done';
import { initI18n, setLang, t } from '../src/ui/i18n';
import type { GameState } from '../src/sim';

const s = { player: 0, countries: [{ research: { id: 'industry' } }] } as unknown as GameState;
it('nennt das Ergebnis des Befehls', () => {
  initI18n(); setLang('de');
  expect(doneText(s, [{ t: 'recruit' }], 3)).toBe('3 Armeen aufgestellt.');
  expect(doneText(s, [{ t: 'recruit' }], 1)).toBe('1 Armee aufgestellt.');
  expect(doneText(s, [{ t: 'deal', target: 1, r: 0, sell: false }], 1)).toBe('Einkauf läuft: 1 Einheit am Tag.');
  expect(doneText(s, [{ t: 'deal', target: 1, r: 0, sell: true }], 1)).toBe('Verkauf läuft: 1 Einheit am Tag.');
  expect(doneText(s, [{ t: 'pact', target: 1 }], 1, () => 'Polen')).toBe('Abkommen mit Polen unterschrieben.');
  expect(doneText(s, [{ t: 'road', act: 'build' }], 1)).toBe('Der Abschnitt wird gebaut.');
  expect(doneText(s, [{ t: 'city', city: 1, b: 'port' }], 1)).toBe('Die Bauarbeiten beginnen.');
  expect(doneText(s, [{ t: 'move', ids: [4], cell: 9 }], 1)).toBe('1 Armee marschiert los.');
  expect(doneText(s, [{ t: 'research', id: 'industry' }], 1)).toContain('arbeiten jetzt an');
  expect(doneText(s, [{ t: 'research', id: 'health' }], 1)).toContain('nach der laufenden Forschung');
  expect(doneText(s, [{ t: 'recruit' }], 0)).toBe('Das ging gerade nicht.');
});

it('sagt, wie ein Land auf eine Anfrage antwortet', () => {
  initI18n(); setLang('de');
  const no = answerText('ally', false, 0, { ok: false, why: 'relation', rel: 10, need: 25 }, 'Polen');
  expect(no).toEqual({ text: 'Polen sagt nein. Die Beziehung muss erst auf 25 steigen.', good: false });
  expect(answerText('ally', true, 0, null, 'Polen').good).toBe(true);
  expect(answerText('tribute', true, 41.7, null, 'Polen').text).toBe('Polen zahlt dir 42 Gold.');
  expect(answerText('tribute', true, 0, null, 'Polen').good).toBe(false);
  expect(answerText('ally', false, 0, null, 'USA').text).toBe('Die USA sagen nein.');
  expect(t('ev_focusAll', { c: 'Polen', gold: 1 })).toBe('1 Armee rückt gegen Polen vor');
});
