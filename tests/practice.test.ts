// Abenteuerbuch: Jedes Abenteuer startet aus jeder Lage, endet mit Sternen und lässt die echte Partie unberührt.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import type { Beat } from '../src/ui/cinema';
import type { Studio } from '../src/ui/films';
import { initI18n } from '../src/ui/i18n';
import { DRILL_IDS, practiceFilm, stars } from '../src/ui/practice';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
vi.mock('../src/ui/portrait', () => ({ portraitHtml: () => '' }));
beforeAll(() => { initI18n(); });
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3); s.player = s.countries.findIndex((c) => c.tag === 'DEU');
const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: () => { throw new Error('darf die echte Partie nicht anfassen'); }, fmt: (v) => String(Math.round(v)), date: () => '1.1.', warScene: () => 'land' };
const end = (b: Beat) => /^[★☆]{3}$/.test(b.title ?? '');
it('Jedes Abenteuer läuft bis zu den Sternen, im Frieden wie im Krieg, und ändert nichts', () => {
  for (const war of [false, true]) {
    if (war) declareWar(s, s.player, s.stats[s.player].neighbors[0]);
    const was = saveGame(s);
    for (const id of DRILL_IDS) for (const seed of [1, 77, 4242]) {
      const f = practiceFilm(o, id, () => seed); let b = f.next(), n = 0, asked = 0, rounds = 0;
      while (b && n++ < 160) {
        if (end(b)) { rounds++; b.picks![rounds > 1 ? 1 : 0].go(); }
        else if (b.picks) { asked++; const free = b.picks.filter((x) => !x.off && x.icon !== 'RefreshCw'); free[(seed + asked) % 3 === 0 && asked > 1 ? free.length - 1 : 0].go(); }
        b = f.next();
      }
      expect(b, id).toBeNull(); expect(asked, id).toBeGreaterThan(0); expect(rounds, `${id} ${seed}`).toBe(2); expect(stars(id)).toBeGreaterThanOrEqual(0);
    }
    expect(saveGame(s)).toBe(was);
  }
});
