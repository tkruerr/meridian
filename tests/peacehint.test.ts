// Der Hinweis „zum Frieden bereit“ verschenkt keinen Sieg: Gibt der Gegner etwas her, steht es da und führt an den Verhandlungstisch.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { buildScenario } from '../src/data/scenario';
import { aiAcceptsPeace, applyCommand, createGame, tick } from '../src/sim';
import { initI18n, setLang } from '../src/ui/i18n';
import { moreToGet, treatySituation } from '../src/ui/peace';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('nennt im gewonnenen Krieg, was der Gegner hergibt', () => {
  initI18n(); setLang('de');
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 1), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('RUS')), e = id('LTU');
  tick(s);
  applyCommand(s, p, { t: 'declareWar', target: e });
  applyCommand(s, p, { t: 'standing', mode: 'attack' });
  for (let d = 0; d < 200 && !(d > 95 && aiAcceptsPeace(s, e, p)); d++) { tick(s); s.events.length = 0; }
  expect(aiAcceptsPeace(s, e, p)).toBe(true);
  const c = { s, name: (i: number) => s.countries[i].name, fmt: String, fdate: String, lang: 'de', esc: (x: string) => x, icon: () => '' } as never;
  const line = treatySituation(c).find((x) => x.c === e)!;
  expect(moreToGet(s, e)).toBe(true);
  expect(line.deal).toBe(e);
  expect(line.text).toContain('gibt dafür etwas her');
});
