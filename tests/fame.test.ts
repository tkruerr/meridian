// Ruf des Herrschers: Taten sammeln Punkte, Beinamen kommen, verblassen und wechseln.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, fameFx, famePoints, loadGame, saveGame } from '../src/sim';
import { fameStep, noteDeed } from '../src/sim/fame';
import { mods, refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const game = () => { const s = createGame(scn, 4); s.player = s.countries.findIndex((c) => c.tag === 'DEU'); return s; };
const months = (s: ReturnType<typeof game>, n: number) => { for (let i = 0; i < n; i++) { s.day += 30 - (s.day % 30); fameStep(s); } };
it('Nur geglückte Befehle des Spielers zählen', () => {
  const s = game(), p = s.player, q = s.countries.findIndex((c) => c.tag === 'POL');
  s.countries[p].treasury = 1e5;
  expect(applyCommand(s, p, { t: 'tax', v: -1 })).toBe(true);
  expect(famePoints(s, 'kind')).toBe(1.5);
  expect(applyCommand(s, p, { t: 'tax', v: -1 })).toBe(false);
  expect(applyCommand(s, q, { t: 'tax', v: -1 })).toBe(true);
  expect(famePoints(s, 'kind')).toBe(1.5);
});
it('Beiname mit Vorteil, zweite Stufe, Wechsel und Verblassen', () => {
  let s = game();
  refreshMods(s);
  const dmg = mods(s, s.player).dmg;
  noteDeed(s, ['iron', 10]);
  months(s, 1);
  expect(s.fame).toMatchObject({ id: 'iron', lvl: 1 });
  noteDeed(s, ['iron', 15]);
  months(s, 1);
  expect(s.fame!.lvl).toBe(2);
  refreshMods(s);
  expect(mods(s, s.player).dmg).toBeCloseTo(dmg + 0.06);
  s = loadGame(saveGame(s));
  noteDeed(s, ['friend', 25]);
  months(s, 1);
  expect(s.fame!.id).toBe('iron'); // Vorsprung noch zu klein
  noteDeed(s, ['friend', 5]);
  months(s, 1);
  expect(s.fame!.id).toBe('friend');
  months(s, 60);
  expect(s.fame!.id).toBeUndefined();
  expect(fameFx(s)).toBeUndefined();
});
it('Texte in beiden Sprachen', () => {
  const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
  for (const k of Object.keys(de).filter((x) => /^(fa|ev_fame)/.test(x))) expect(en[k], k).toBeTruthy();
});
