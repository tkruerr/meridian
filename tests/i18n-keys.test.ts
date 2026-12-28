import { expect, it } from 'vitest';
import * as main from '../src/ui/i18n';
import { deBots } from '../src/ui/i18n-bots';
import { deFilm } from '../src/ui/i18n-film';
import { deGuest } from '../src/ui/i18n-guest';
import { deFront } from '../src/ui/i18n-front';
import { deHelp } from '../src/ui/i18n-help';
import { deSaga } from '../src/ui/i18n-saga';
import { deTurns } from '../src/ui/i18n-turns';
import { deWorld } from '../src/ui/i18n-world';

// Die Textdateien werden zu einer Liste verschmolzen. Steht ein Schlüssel in zweien, verschwindet einer der Texte unbemerkt.
it('Kein Textschlüssel steht in zwei Dateien', () => {
  const files = { main: main.de, world: deWorld, front: deFront, bots: deBots, saga: deSaga, help: deHelp, film: deFilm, guest: deGuest, turns: deTurns }, home = new Map<string, string>(), twice: string[] = [];
  for (const [f, list] of Object.entries(files)) for (const k of Object.keys(list)) { if (home.has(k)) twice.push(`${k}: ${home.get(k)} und ${f}`); home.set(k, f); }
  expect(twice).toEqual([]);
});
// Meldungen werden als Text gezeigt, Auszeichnungen stünden wörtlich da.
it('Kein Text enthält HTML', () => { for (const list of [main.de, deWorld, deFront, deBots, deSaga, deHelp, deFilm, deGuest, deTurns]) for (const [k, v] of Object.entries(list)) expect(/<\/?[a-z]/.test(v), k).toBe(false); });
// „Neuer Orden: {{x}}.“ setzt den Punkt selbst.
it('Beschreibungen von Erfolgen enden ohne Punkt', () => { for (const lang of ['de', 'en'] as const) { main.initI18n(); main.setLang(lang); for (const k of Object.keys({ ...main.de, ...deFront, ...deWorld })) if (/^ad_/.test(k)) expect(main.t(k), k).not.toMatch(/\.$/); } });
