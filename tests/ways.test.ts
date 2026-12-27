// Auswege aus einem Krieg, der schlecht läuft.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, cheapPeace, createGame, inTrouble, loadGame, lostShare, saveGame, sueBlock, sueList, suePrice, tick } from '../src/sim';
import { waysHtml } from '../src/ui/ways';
import type { WinCtx } from '../src/ui/windows';
import { SURE_MS, sureAsked, sureKey, sureTap } from '../src/ui/sure';

vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' })); // Flaggen brauchen einen Browser

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Frieden gegen Land, Gold oder Abrüstung beendet den Krieg und wird später teurer', () => {
  const s = createGame(scn, 2), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('ROU')), foe = id('UKR');
  for (let d = 0; d < 10; d++) tick(s);
  expect(sueBlock(s, foe)).toBe('impossible');
  applyCommand(s, foe, { t: 'declareWar', target: p });
  expect(sueBlock(s, foe)).toBe('early');
  expect(applyCommand(s, p, { t: 'sue', target: foe, kind: 'land' })).toBe(false);
  while (sueBlock(s, foe) === 'early') tick(s);
  const list = sueList(s, foe, 'gold')!, price = suePrice(s, foe), later = loadGame(saveGame(s));
  expect(list[0]).toBe('repar');
  expect(applyCommand(s, p, { t: 'sue', target: foe, kind: 'gold' })).toBe(true);
  expect(atWar(s, p, foe)).toBe(false);
  expect(s.treaties?.some((x) => x.kind === 'repar' && x.by === foe && x.on === p)).toBe(true);
  for (let d = 0; d < 40; d++) tick(later);
  expect(inTrouble(later)).toBe(true);
  expect(suePrice(later, foe)).toBeGreaterThan(price);
});
it('der angezeigte Frieden wird wirklich angenommen', () => {
  let tried = 0;
  for (const seed of [1, 2, 3]) {
    const s = createGame(scn, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('ROU')), foe = id('UKR');
    for (let d = 0; d < 5; d++) tick(s);
    applyCommand(s, foe, { t: 'declareWar', target: p });
    for (let d = 0; d < 400 && atWar(s, p, foe); d++) {
      tick(s);
      const list = d % 10 ? null : cheapPeace(s, foe);
      if (!list) continue;
      expect(applyCommand(s, p, { t: 'treaty', target: foe, list })).toBe(true);
      expect(atWar(s, p, foe)).toBe(false);
      tried++;
      break;
    }
    expect(lostShare(s)).toBeGreaterThanOrEqual(0);
  }
  expect(tried).toBeGreaterThan(0);
});
it('ein Zugeständnis gilt erst beim zweiten, bewussten Tipp', () => {
  expect(sureTap('a', 1000)).toBe(false);
  expect(sureAsked('a', 1100)).toBe(true);
  expect(sureTap('a', 1100)).toBe(false); // Doppeltipp aus Versehen
  expect(sureTap('b', 2000)).toBe(false); // anderer Preis, neue Frage
  expect(sureTap('b', 2600)).toBe(true);
  expect(sureTap('b', 2700)).toBe(false);
  expect(sureTap('b', 2700 + SURE_MS)).toBe(false);
});
it('nur Schritte ohne Zurück fragen nach', () => {
  expect(sureKey({ a: 'disband' }, '3,4')).toBe('disband:3,4');
  expect(sureKey({ a: 'disband' }, '5')).not.toBe(sureKey({ a: 'disband' }, '3,4'));
  expect(sureKey({ a: 'merge' }, '3')).toBe('');
  expect(sureKey({ cmd: JSON.stringify({ t: 'fire', post: 'army' }) })).not.toBe('');
  expect(sureKey({ cmd: JSON.stringify({ t: 'exile', act: 'quit' }) })).not.toBe(''); // beendet die Partie
  for (const x of [{ t: 'wall', foe: 3, id: 'drop' }, { t: 'road', act: 'drop' }, { t: 'base', city: 2, on: false }]) expect(sureKey({ cmd: JSON.stringify(x) })).not.toBe('');
  for (const x of [{ t: 'road', act: 'build' }, { t: 'base', city: 2, on: true }]) expect(sureKey({ cmd: JSON.stringify(x) })).toBe('');
  expect(sureKey({ cmd: JSON.stringify({ t: 'exile', act: 'appeal' }) })).toBe('');
  expect(sureKey({ cmd: JSON.stringify({ t: 'invest' }) })).toBe('');
});
it('ein vorliegendes Friedensangebot steht als erster Ausweg da', () => {
  const s = createGame(scn, 2), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('ROU')), foe = id('UKR');
  applyCommand(s, foe, { t: 'declareWar', target: p });
  for (let d = 0; d < 80 && !inTrouble(s); d++) tick(s);
  expect(inTrouble(s)).toBe(true);
  const c = { s, esc: String, icon: () => '', fmt: String, name: (x: number) => s.countries[x].name, lang: 'de' } as unknown as WinCtx, first = (x: string) => /<button [^>]*>/.exec(x)?.[0] ?? '';
  expect(first(waysHtml(c, [foe]))).toContain(`data-card="offer:peace:${foe}"`);
  expect(waysHtml(c, [])).not.toContain('data-card');
});
