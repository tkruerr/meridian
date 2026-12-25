import { describe, expect, it } from 'vitest';
import { PAGE_WIN, isPage, pickPage } from '../src/ui/pages';
import { FEATURES } from '../src/ui/tips';
import { initI18n, setLang, t } from '../src/ui/i18n';

describe('Seiten in langen Fenstern', () => {
  it('schlägt die gewünschte Seite auf, sonst die erste', () => {
    expect(pickPage(['forces', 'plans'], 'plans')).toBe('plans');
    expect(pickPage(['forces', 'plans'], 'works')).toBe('forces');
    expect(pickPage(['forces', 'plans'])).toBe('forces');
    expect(isPage('plans')).toBe(true);
    expect(isPage('toString')).toBe(false);
  });
  it('kennt jede Seite in beiden Sprachen', () => {
    initI18n();
    for (const l of ['en', 'de'] as const) { setLang(l); for (const id of Object.keys(PAGE_WIN)) expect(t('pg_' + id), id).not.toBe('pg_' + id); }
  });
  it('führt jeden Tipp auf eine Seite seines Fensters', () => {
    for (const f of FEATURES) if (f.pg) expect(PAGE_WIN[f.pg], f.id).toBe(f.w);
  });
});
