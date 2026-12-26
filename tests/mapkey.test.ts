import { beforeAll, expect, test } from 'vitest';
import { initI18n, setLang, t } from '../src/ui/i18n';
import { MAP_SIGNS } from '../src/ui/mapkey';

beforeAll(() => initI18n());
test('Jedes Kartenzeichen ist in beiden Sprachen erklärt', () => {
  for (const l of ['de', 'en'] as const) { setLang(l); for (const id of MAP_SIGNS) for (const k of [`mk_${id}`, `mk_${id}_s`]) expect(t(k), k).not.toBe(k); }
  setLang('de');
});
