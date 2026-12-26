// Staatsorchester: Melodien ohne Leiern, nachspielen, Patzer, Lohn, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BAND_DAYS, BAND_FIRST, BAND_LENS, BAND_STAB, bandPart, bandStep, bandTune, createGame, loadGame, openBand, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
const play = (at: number) => applyCommand(s, p, { t: 'band', at });
it('Melodien klingen abwechslungsreich', () => {
  for (let n = 0; n < 300; n++) { const l = bandTune(n); expect(l).toHaveLength(BAND_LENS[2]); expect(l.every((v) => v >= 0 && v < 4)).toBe(true); expect(l.some((v, i) => v === l[i - 1] && v === l[i - 2])).toBe(false); expect(new Set(l).size).toBeGreaterThan(1); }
});
it('Drei Runden richtig nachgespielt', () => {
  s.day = 40; k.stab = 50; openBand(s, 4); const x = s.band!; expect(loadGame(saveGame(s)).band).toEqual(x); expect(play(4)).toBe(false);
  for (const n of BAND_LENS) { expect(bandPart(x)).toHaveLength(n); for (const v of bandPart(x)) expect(play(v)).toBe(true); }
  expect(s.band).toBeUndefined(); expect(k.stab).toBe(50 + BAND_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'band', how: 'done', n: 3 });
});
it('Drei Patzer beenden das Konzert ohne Schaden, absagen geht', () => {
  k.stab = 50; openBand(s, 4); const x = s.band!; for (const v of bandPart(x)) play(v); play(bandPart(x)[0]); expect(x.pos).toBe(1); for (let i = 0; i < 3; i++) { expect(s.band).toBeDefined(); play((bandPart(x)[x.pos] + 1) % 4); expect(x.pos).toBe(0); }
  expect(s.band).toBeUndefined(); expect(k.stab).toBe(50); expect(s.events.at(-1)).toMatchObject({ how: 'done', n: 1 }); const n = s.events.length; openBand(s, 4); play(-1); expect(s.band).toBeUndefined(); expect(s.events).toHaveLength(n + 1);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(BAND_FIRST / 5) * 5; delete s.bandNext; delete s.asked; delete s.adventure; bandStep(s); expect(s.band).toBeDefined(); s.day += BAND_DAYS + 1; bandStep(s); expect(s.band).toBeUndefined();
});
