// „Woran es lag“: Die Gründe nach dem Untergang müssen zur Partie passen.
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
vi.mock('../src/ui/art', () => ({ artHtml: () => '', wideArt: () => '', headArt: () => '' }));
import type { GameState } from '../src/sim';
import { HELP } from '../src/ui/help';
import { initI18n, setLang, t } from '../src/ui/i18n';
import { lessonHtml, lessons } from '../src/ui/lesson';

beforeAll(() => { initI18n(); setLang('de'); });
const entry = (key: string, day: number, a: number, b: number) => ({ key, day, ids: { a, b }, cls: '' });
const game = (over: Record<string, unknown> = {}, land: Record<string, unknown> = {}): GameState => ({
  player: 0, day: 2000, settings: {}, history: [1980, 50, 200, 40],
  countries: [{ fellOn: 2000, treasury: 80, threat: 5, manpower: 9000, ...land }, {}],
  armies: [{ owner: 1, strength: 30000 }], chronicle: [entry('ev_allianceFormed', 100, 0, 2), entry('ev_war', 1700, 1, 0)], ...over,
}) as unknown as GameState;
const ids = (s: GameState, exile = false) => lessons(s, exile).map((x) => x.id);

describe('Woran es lag', () => {
  it('schweigt, wenn nichts auffällt', () => { expect(ids(game())).toEqual([]); expect(lessonHtml(game(), false, String, String)).toBe(''); });
  it('nennt Übermacht mit Gegner und Faktor', () => {
    const x = lessons(game({ armies: [{ owner: 1, strength: 120000 }, { owner: 2, strength: 900000 }] }))[0];
    expect(x).toEqual({ id: 'few', n: 3, foe: 1 });
  });
  it('erkennt leere Kasse, Angst der Nachbarn und fehlende Rekruten', () => expect(ids(game({}, { treasury: -3, threat: 60, manpower: 100 }))).toEqual(['broke', 'fear', 'men']));
  it('erkennt den eigenen Angriff, auch wenn er lange zurückliegt, aber nichts nach dem Untergang', () => {
    expect(ids(game({ chronicle: [entry('ev_allianceFormed', 1, 2, 0), entry('ev_war', 1700, 0, 1), entry('ev_war', 2100, 1, 0)] }))).toEqual(['began']);
  });
  it('zählt zerbrochene Bündnisse ab', () => expect(ids(game({ chronicle: [entry('ev_allianceFormed', 1, 2, 0), entry('ev_allianceBroken', 9, 0, 2)] }))).toEqual(['alone']));
  it('verweist nach kurzer Partie auf „Einsteiger“, außer man spielt schon so', () => {
    expect(ids(game({}, { fellOn: 300 }))).toEqual(['early']);
    expect(ids(game({ settings: { aiSkill: 0 } }, { fellOn: 300 }))).toEqual([]);
  });
  it('lässt nach dem Exil weg, was sich seitdem geändert hat', () => expect(ids(game({}, { treasury: -3, threat: 60, manpower: 0 }), true)).toEqual([]));
  it('nennt höchstens drei Gründe, jeder mit Text und Hilfethema', () => {
    const all = game({ chronicle: [entry('ev_war', 100, 0, 1)], armies: [{ owner: 1, strength: 900000 }] }, { treasury: -3, threat: 60, manpower: 0, fellOn: 300 });
    expect(ids(all)).toEqual(['few', 'broke', 'fear']);
    const html = lessonHtml(all, false, String, () => 'Polen');
    expect(html).toContain('Polen'); expect(html).not.toContain('les_');
    for (const m of html.matchAll(/data-v="(-?\d+)"/g)) expect(HELP[+m[1]]).toBeTruthy();
    for (const l of ['de', 'en'] as const) { setLang(l); for (const id of ['few', 'broke', 'fear', 'began', 'alone', 'men', 'early']) for (const k of [`les_${id}`, `les_${id}_s`]) expect(t(k), k).not.toBe(k); }
    setLang('de');
  });
});
