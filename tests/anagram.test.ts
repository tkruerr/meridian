// Der Buchstabensturm: drei Wörter aus echten Städten, jeder Buchstabe findet zurück, und wer selten danebengreift, bekommt mehr.
import fs from 'node:fs';
import { afterAll, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { anagramStep, applyCommand, createGame, loadGame, openAnagram, saveGame, SIGN_DAYS, SIGN_FIRST, SIGN_LEN, SIGN_STAB, signDeal, signFits, signScore, signTowns, signWords } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { initI18n, lang, setLang, t } from '../src/ui/i18n';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), k = s.countries[p], go = (miss: number | null) => applyCommand(s, p, { t: 'anagram', miss });
initI18n(); const old = lang(); afterAll(() => setLang(old));
it('Jedes Land findet drei verschiedene lesbare Orte, der dritte liegt im Ausland', () => {
  for (const l of ['de', 'en'] as const) for (let c = 0; c < s.countries.length; c += 7) { if (!s.countries[c].alive) continue; s.player = c; for (let seed = 0; seed < 5; seed++) { const w = signWords(...signTowns(s, l), seed); expect(new Set(w.map((x) => x.word)).size).toBe(3); w.forEach((x) => expect(x.word).toMatch(/^[A-ZÄÖÜ]{4,9}$/)); expect(s.owner[s.cities![w[2].at].cell]).not.toBe(c); } }
  s.player = p; for (let seed = 0; seed < 20; seed++) { const w = signWords(...signTowns(s, 'de'), seed); expect(s.owner[s.cities![w[0].at].cell]).toBe(p); expect(s.owner[s.cities![w[1].at].cell]).toBe(p); }
});
it('Alle Zutaten passen auf die Karte, in beiden Sprachen', () => {
  for (const l of ['de', 'en'] as const) { setLang(l); const f = Array.from({ length: 17 }, (_, at) => ({ word: t('ana_w' + at), at })); for (const x of f) expect(x.word).toMatch(/^[A-ZÄÖÜ]{4,9}$/); expect(new Set(f.map((x) => x.word)).size).toBe(17); for (let seed = 0; seed < 30; seed++) signWords(f, f, seed).forEach((w, r) => { expect(w.word.length).toBeGreaterThanOrEqual(SIGN_LEN[r][0]); expect(w.word.length).toBeLessThanOrEqual(SIGN_LEN[r][1]); }); }
});
it('Aus den Kacheln lässt sich das Wort legen, und sie liegen nie schon richtig', () => {
  for (const word of ['BERN', 'ESSEN', 'ANANAS', 'KARTOFFEL', 'MÜNCHEN']) for (let seed = 0; seed < 60; seed++) for (const extra of [false, true]) {
    const tiles = signDeal(word, seed, extra), put: number[] = []; expect(tiles).toHaveLength(word.length + (extra ? 1 : 0)); expect(tiles.join('').startsWith(word)).toBe(false);
    while (put.length < word.length) { const i = tiles.findIndex((_, q) => signFits(word, tiles, put, q)); expect(i).toBeGreaterThanOrEqual(0); put.push(i); } expect(put.map((i) => tiles[i]).join('')).toBe(word); }
});
it('Belohnung nach Fehlgriffen', () => {
  expect([0, 1, 2, 4, 5, 40].map(signScore)).toEqual([3, 3, 2, 2, 1, 1]); k.stab = 50; openAnagram(s, 7); expect(loadGame(saveGame(s)).anagram).toEqual(s.anagram); expect(go(-1)).toBe(false); expect(go(1.5)).toBe(false);
  expect(go(1)).toBe(true); expect(s.anagram).toBeUndefined(); expect(k.stab).toBe(50 + SIGN_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'anagram', how: 'done', n: 3 }); openAnagram(s, 4); expect(s.anagram!.kit).toBe(1); expect(go(null)).toBe(true); expect(s.anagram).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.anagramNext; }, wait = () => { for (let i = 0; i < 40 && !s.anagram; i++) { s.day += 5; s.events.length = 0; anagramStep(s); } };
  s.wars.length = 0; s.day = SIGN_FIRST; clear(); wait(); expect(s.anagram).toBeDefined(); s.day += SIGN_DAYS + 1; anagramStep(s); expect(s.anagram).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.anagram).toBeUndefined();
});
