// Geheimcode: Hinweise stimmen, geknackt stärkt das Heer nur in diesem Krieg, kommt von allein, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CIPHER_AGE, CIPHER_DAYS, CIPHER_FIGHT, CIPHER_FX, CIPHER_TRIES, cipherFx, cipherMarks, cipherStep, createGame, loadGame, openCipher, saveGame } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL');
const run = (g: number[]) => applyCommand(s, p, { t: 'cipher', g });
it('Hinweise und Code', () => {
  expect(cipherMarks([1, 2, 3], [1, 3, 5])).toEqual([2, 1, 0]);
  const seen = new Set<string>(); for (let d = 1; d < 200; d++) { s.day = d; openCipher(s, foe); const c = s.cipher!.code; expect(new Set(c).size).toBe(3); expect(Math.max(...c)).toBeLessThan(6); seen.add(c.join()); } expect(seen.size).toBeGreaterThan(60);
  delete s.cipher; delete s.cipherNext;
});
it('Kommt im Krieg von allein, geknackt stärkt er nur so lange wie dieser Krieg dauert', () => {
  s.day = 203; cipherStep(s); expect(s.cipher).toBeUndefined();
  declareWar(s, p, foe); s.day = 203 + CIPHER_AGE + 5; while (s.day % 10 !== 3) s.day++; delete s.asked; cipherStep(s); expect(s.cipher?.foe).toBe(foe); expect(s.cipher!.until).toBe(s.day + CIPHER_DAYS);
  const code = [...s.cipher!.code], bad = [0, 1, 2, 3, 4, 5].filter((v) => !code.includes(v)); expect(loadGame(saveGame(s)).cipher).toEqual(s.cipher);
  expect(run([0, 0, 1])).toBe(false); expect(run([0, 1, 9])).toBe(false); expect(run(bad)).toBe(true); expect(s.cipher!.tries).toHaveLength(1); expect(run(code)).toBe(true);
  expect(s.cipher).toBeUndefined(); expect(cipherFx(s)).toEqual(CIPHER_FX); const was = s.day; s.day = was + CIPHER_FIGHT; expect(cipherFx(s)).toBeNull(); s.day = was; makePeace(s, p, foe); cipherStep(s); expect(s.cipherFx).toBeUndefined();
});
it('Vier Fehlversuche, Liegenlassen und Fristablauf beenden ihn ohne Vorteil', () => {
  s.truces = []; declareWar(s, p, foe); openCipher(s, foe); const bad = [0, 1, 2, 3, 4, 5].filter((v) => !s.cipher!.code.includes(v)); for (let i = 0; i < CIPHER_TRIES; i++) expect(run(bad)).toBe(true); expect(s.cipher).toBeUndefined(); expect(s.cipherFx).toBeUndefined(); expect(s.events.at(-1)).toMatchObject({ type: 'cipher', how: 'lost' });
  openCipher(s, foe); expect(run([])).toBe(true); expect(s.cipher).toBeUndefined(); openCipher(s, foe); s.day = s.cipher!.until + 1; cipherStep(s); expect(s.cipher).toBeUndefined();
});
