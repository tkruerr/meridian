// Die alte Inschrift: Aus den Tafeln folgt genau eine Antwort, Wertung, kommt von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GLYPH_DAYS, GLYPH_FIRST, GLYPH_PICKS, GLYPH_ROUNDS, GLYPH_STAB, glyphRound, glyphStep, glyphText, loadGame, openGlyph, saveGame, type GlyphWord } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'glyph', pick });
it('Aus den Tafeln folgt genau eine Antwort', () => {
  const at = new Set<number>(), perms = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((v, i) => perms(l.filter((_, q) => q !== i)).map((x) => [v, ...x])));
  for (let seed = 0; seed < 200; seed++) for (let round = 0; round < GLYPH_ROUNDS; round++) {
    const r = glyphRound(seed, round); at.add(r.ok); expect(r.picks).toHaveLength(GLYPH_PICKS); expect(new Set(r.picks.map(String)).size).toBe(GLYPH_PICKS); expect(new Set(r.signs.flat()).size).toBe(10); expect(r.known.map(String)).not.toContain(String(r.ask));
    // Ohne die Reihenfolge zu kennen: Welche Deutungen passen zu allen Tafeln, und was heißt dann die Frage?
    const ask = glyphText(r, r.ask), rows = r.known.map((w) => glyphText(r, w)), means = new Set<string>();
    for (const order of perms([...r.order])) {
      const dict = new Map<string, number>(), back = new Map<string, number>(); let fits = true;
      r.known.forEach((w, i) => rows[i].forEach((g, j) => { const a = order[j], v = w[a], x = `${j}:${g}`, y = `${j}:${v}`; if ((dict.has(x) && dict.get(x) !== v) || (back.has(y) && back.get(y) !== g)) fits = false; dict.set(x, v); back.set(y, g); }));
      if (!fits || ask.some((g, j) => !dict.has(`${j}:${g}`))) continue;
      const word = [...r.ask] as number[]; ask.forEach((g, j) => { word[order[j]] = dict.get(`${j}:${g}`)!; }); means.add(String(word));
    }
    expect([...means]).toEqual([String(r.ask as GlyphWord)]);
  }
  expect(at.size).toBe(GLYPH_PICKS);
});
it('Lohn nach gelesenen Zeilen', () => {
  for (let n = 0; n <= 3; n++) {
    k.stab = 50; openGlyph(s, 7 + n); expect(loadGame(saveGame(s)).glyph).toEqual(s.glyph); expect(go(4)).toBe(false); const seed = s.glyph!.seed;
    for (let r = 0; r < 3; r++) { const { ok } = glyphRound(seed, r); expect(go(r < n ? ok : (ok + 1) % 4)).toBe(true); }
    expect(s.glyph).toBeUndefined(); expect(k.stab).toBe(50 + GLYPH_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'glyph', how: 'done', n: Math.max(1, n) });
  }
  const e = s.events.length + 1; openGlyph(s, 9); go(-1); expect(s.glyph).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = GLYPH_FIRST + 1; delete s.glyphNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; glyphStep(s); expect(s.glyph).toBeDefined(); s.day += GLYPH_DAYS + 1; glyphStep(s); expect(s.glyph).toBeUndefined();
});
