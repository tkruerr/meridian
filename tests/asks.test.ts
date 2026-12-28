import { expect, test } from 'vitest';
import fs from 'node:fs';
import type { GameState } from '../src/sim';
import { answerable, GRACE, INVITE_MS, INVITES, keepOpen } from '../src/ui/asks';
import { Deck, REST_DAYS, type Card } from '../src/ui/deck';

const C = (id: string, more: Partial<Card> = {}): Card => ({ id, fits: true, html: () => '', ...more });

test('Eine Einladung schlägt sich nie von selbst auf, liegt aber hinter allem Wichtigen bereit', () => {
  const d = new Deck(), fun = C('snowball', { invite: true });
  expect(d.deal([fun], 0).open).toBeUndefined();
  const r = d.deal([fun, C('chance'), C('demand')], 100_000);
  expect([r.open?.id, r.waiting.map((c) => c.id)]).toEqual(['chance', ['demand', 'snowball']]);
  d.show('snowball', 100_001);
  expect(d.deal([fun, C('chance')], 100_001).open?.id).toBe('snowball');
});

test('Ausgeblendete Einladungen kommen erst beim nächsten Mal wieder', () => {
  const d = new Deck(), fun = C('snowball', { invite: true });
  d.deal([fun], 0); d.decline(['snowball']);
  expect(d.deal([fun], 1).waiting).toEqual([]);
  expect([d.due('snowball'), d.served('snowball', INVITE_MS)]).toEqual([false, true]);
  d.deal([], 2);
  expect(d.deal([fun], 3).waiting.map((c) => c.id)).toEqual(['snowball']);
});

test('Eine Frage gilt erst als gezeigt, wenn sie offen lag, eine Einladung nach einer halben Minute', () => {
  const d = new Deck(), fun = C('snowball', { invite: true });
  d.deal([C('chance', { fits: false })], 0);
  expect(d.served('chance', INVITE_MS)).toBe(false);
  d.deal([C('chance')], 10);
  expect(d.served('chance', INVITE_MS)).toBe(true);
  const e = new Deck();
  for (let at = 0; at <= INVITE_MS - 1000; at += 500) e.deal([fun], at);
  expect(e.served('snowball', INVITE_MS)).toBe(false);
  for (let at = INVITE_MS; at <= INVITE_MS + 2000; at += 500) e.deal([fun], at);
  expect(e.served('snowball', INVITE_MS)).toBe(true);
});

test('Mit gehaltener Frist wartet eine Frage die ganze Ruhe ab, auch bei hohem Tempo', () => {
  const after = (kept: boolean) => { const d = new Deck(); d.rest = 20_000; d.deal([C('a')], 0, 0); d.deal([], 100, 1); return d.deal([C('b', { kept })], 5000, 1 + REST_DAYS).open?.id; };
  expect([after(false), after(true)]).toEqual(['b', undefined]);
});

test('Die Frist einer ungesehenen Frage wandert mit, eine lange bleibt', () => {
  const s = { day: 100, player: 0, snowball: { until: 101 }, factions: { demand: { until: 100 } }, chance: { until: 140 }, storm: { until: 100 } } as unknown as GameState;
  expect([keepOpen(s, 'snowball'), keepOpen(s, 'demand'), keepOpen(s, 'chance'), keepOpen(s, 'storm'), keepOpen(s, 'gibtsnicht')]).toEqual([true, true, false, false, false]);
  expect((s as unknown as { snowball: { until: number } }).snowball.until).toBe(100 + GRACE);
  expect(s.factions!.demand!.until).toBe(100 + GRACE);
});

test('Nur Karten mit einer Antwort halten die Zeit an', () => {
  expect(answerable('<button data-cmd="{}">Ja</button>')).toBe(true);
  expect(answerable('<button class="go" data-a="film" data-v="3">Spielen</button>')).toBe(true);
  expect(answerable('<button data-cmd="{}" disabled>Ja</button><button data-a="help">?</button>')).toBe(false);
  expect(answerable('<p>Läuft</p>')).toBe(false);
});

test('Alle Einladungen sind echte Karten, und jedes spielbare Abenteuer ist eine', () => {
  const src = fs.readFileSync('src/main.ts', 'utf8'), ids = new Set([...src.matchAll(/ add\(.*?, '(\w+)',/g)].map((m) => m[1]));
  expect([...INVITES].filter((id) => !ids.has(id))).toEqual([]);
  const play = src.slice(src.indexOf('const PLAY:'), src.indexOf('const filmFor'));
  expect([...play.matchAll(/(\w+): [A-Z_]+_FILM/g)].map((m) => m[1]).filter((id) => !INVITES.has(id))).toEqual([]);
});
