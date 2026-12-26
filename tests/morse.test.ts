// Blinkzeichen: Tabelle enthält alle Buchstaben, das Blinken stimmt mit dem Morsecode überein, Wertung, nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, MORSE, MORSE_DAYS, MORSE_STAB, MORSE_TABLE, MORSE_WAR, MORSE_WORDS, morseScore, morseSheet, morseStep, openMorse, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { blink } from '../src/ui/morse';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'morse', at });
it('Jede Tabelle hat acht verschiedene Zeichen und jeden Buchstaben des Wortes, alle Wörter kommen vor', () => {
  expect(new Set(Object.values(MORSE)).size).toBe(26); const seen = new Set<string>();
  for (let seed = 0; seed < 200; seed++) MORSE_WORDS.forEach((_, r) => { const q = morseSheet(seed, r); seen.add(q.word); expect(q.table).toHaveLength(MORSE_TABLE); expect(new Set(q.table).size).toBe(MORSE_TABLE); for (const c of q.word) expect(q.table).toContain(c); });
  expect(seen.size).toBe(MORSE_WORDS.flat().length);
});
it('Die Lampe blinkt genau den Code: kurz für Punkt, lang für Strich', () => {
  for (const code of Object.values(MORSE)) { const got: number[] = []; let on = false; for (let i = 0; i < 100 * 10; i++) { const f = blink(code, i / 100); if (f.on && !on) { if (got.length === code.length) break; got.push(0); } if (f.on) got[got.length - 1]++; on = f.on; } expect(got.map((n) => (n > 60 ? '-' : '.')).join('')).toBe(code); }
});
it('Irrtümer kosten nur Sterne', () => {
  for (const miss of [0, 1, 2]) {
    k.stab = 50; openMorse(s, 7); expect(go(MORSE_TABLE)).toBe(false); expect(go(0.5)).toBe(false);
    for (let i = 0; i < miss; i++) { const q = morseSheet(7, 0); expect(go(q.table.findIndex((c) => c !== q.word[0]))).toBe(true); expect(s.morse).toMatchObject({ round: 0, pos: 0, miss: i + 1 }); }
    for (let g = 0; s.morse && g < 20; g++) { const x = s.morse, q = morseSheet(7, x.round); expect(loadGame(saveGame(s)).morse).toEqual(x); expect(go(q.table.indexOf(q.word[x.pos]))).toBe(true); }
    expect(s.morse).toBeUndefined(); expect(k.stab).toBe(50 + MORSE_STAB[morseScore(miss)]); expect(s.events.at(-1)).toMatchObject({ type: 'morse', how: 'done', n: morseScore(miss) });
  }
  openMorse(s, 7); for (let g = 0; s.morse && g < 60; g++) { const x = s.morse, q = morseSheet(7, x.round); go(q.table.findIndex((c) => c !== q.word[x.pos])); } expect(s.morse).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 }); // wer nur danebentippt, kommt trotzdem ans Ende
  openMorse(s, 4); go(-1); expect(s.morse).toBeUndefined();
});
it('Kommt nur im Krieg und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.morseNext; }; s.wars.length = 0; s.day = 136; clear(); morseStep(s); expect(s.morse).toBeUndefined();
  declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); morseStep(s); expect(s.morse).toBeUndefined(); s.day += Math.ceil(MORSE_WAR / 5) * 5 + 30; clear(); morseStep(s); expect(s.morse).toBeDefined(); s.day += MORSE_DAYS + 1; morseStep(s); expect(s.morse).toBeUndefined();
});
