// Protokoll der Minister: Jede Zeile nennt nur, was deputyText einsetzt (what und c), sonst stünde {{x}} im Fenster.
import { expect, it } from 'vitest';
import * as front from '../src/ui/i18n-front';
import * as world from '../src/ui/i18n-world';
import * as saga from '../src/ui/i18n-saga';
import * as turns from '../src/ui/i18n-turns';
import * as guest from '../src/ui/i18n-guest';
import * as bots from '../src/ui/i18n-bots';
import * as film from '../src/ui/i18n-film';

it('Ministertexte verwenden nur bekannte Platzhalter', () => {
  const texts = [front, world, saga, turns, guest, bots, film].flatMap((m) => Object.values(m)).flatMap((l) => Object.entries(l as Record<string, string>)).filter(([k]) => /^dp_[^_]+_.+/.test(k) && k !== 'dp_keep_s');
  expect(texts.length).toBeGreaterThan(200);
  expect(texts.filter(([, v]) => [...v.matchAll(/{{(\w+)}}/g)].some((x) => !['what', 'c'].includes(x[1])))).toEqual([]);
});
