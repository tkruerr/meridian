// Falsches Bild im Museum: verteilte Fälschungen, finden, irren, Hilfe, Lohn, Texte, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FAKE_CELLS, FAKE_DAYS, FAKE_FIRST, FAKE_MISS, FAKE_N, FAKE_STAB, FAKE_W, fakeCells, fakeStep, loadGame, openCipher, openFake, saveGame } from '../src/sim';
import { adventure } from '../src/sim/pace';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const look = (at: number) => applyCommand(s, p, { t: 'fake', at }), wrong = () => Array.from({ length: FAKE_CELLS }, (_, i) => i).filter((i) => !s.fake!.cells.includes(i));
it('Fünf verschiedene Felder, in jeder Reihe mindestens eins, und nicht immer dieselben', () => {
  const seen = new Set<number>();
  for (let n = 0; n < 300; n++) { const l = fakeCells(s, n); expect(new Set(l).size).toBe(FAKE_N); expect(new Set(l.map((i) => Math.floor(i / FAKE_W))).size).toBe(4); expect(l.every((i) => i >= 0 && i < FAKE_CELLS)).toBe(true); l.forEach((i) => seen.add(i)); }
  expect(seen.size).toBe(FAKE_CELLS);
});
it('Alle fünf gefunden bringt den vollen Lohn', () => {
  s.day = 40; k.stab = 50; openFake(s, 4); const x = s.fake!; expect(loadGame(saveGame(s)).fake).toEqual(x); expect(look(12)).toBe(false); expect(look(0.5)).toBe(false);
  for (const i of x.cells) { expect(s.fake).toBeDefined(); expect(look(i)).toBe(true); if (s.fake) expect(look(i)).toBe(false); }
  expect(s.fake).toBeUndefined(); expect(k.stab).toBe(50 + FAKE_STAB[FAKE_N]); expect(s.events.at(-1)).toMatchObject({ type: 'fake', how: 'done', n: FAKE_N });
});
it('Drei Irrtümer beenden die Suche ohne Schaden', () => {
  k.stab = 50; openFake(s, 5); const x = s.fake!, w = wrong(); look(x.cells[0]); for (let i = 0; i < FAKE_MISS; i++) { expect(s.fake).toBeDefined(); expect(look(w[i])).toBe(true); if (s.fake) expect(look(w[i])).toBe(false); }
  expect(s.fake).toBeUndefined(); expect(k.stab).toBe(50); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 });
});
it('Hilfe zeigt eine Stelle, kostet ein Herz und geht nie beim letzten', () => {
  openFake(s, 6); const x = s.fake!; expect(look(-2)).toBe(true); expect(x.found).toHaveLength(1); expect(x.miss).toBe(1); expect(look(-2)).toBe(true); expect(look(-2)).toBe(false); expect(x.found).toHaveLength(2); look(-1); expect(s.fake).toBeUndefined();
  const n = s.events.length; openFake(s, 6); look(-1); expect(s.fake).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Jedes gefälschte Motiv hat seinen Satz auf Deutsch und Englisch', () => {
  const txt = fs.readFileSync('src/ui/i18n-film.ts', 'utf8'); for (let a = 0; a < 3; a++) for (let i = 0; i < FAKE_CELLS; i++) expect(txt.split(`fak_p${a}_${i}:`)).toHaveLength(3);
});
it('Kommt von allein, geht nach der Frist und nie am selben Tag wie ein Funkspruch oder Gast', () => {
  s.day = Math.ceil(FAKE_FIRST / 5) * 5; delete s.fakeNext; delete s.asked; delete s.adventure; s.events.length = 0; expect(adventure(s, 'fake')).toBe(true);
  s.events.push({ type: 'guest', how: 'start', id: 'baker', name: 'Test' }); fakeStep(s); expect(s.fake).toBeUndefined(); s.events.length = 0;
  openCipher(s, (p + 1) % s.countries.length); fakeStep(s); expect(s.fake).toBeUndefined(); delete s.cipher; delete s.asked; s.events.length = 0;
  fakeStep(s); expect(s.fake).toBeDefined(); s.day += FAKE_DAYS + 1; fakeStep(s); expect(s.fake).toBeUndefined();
});
