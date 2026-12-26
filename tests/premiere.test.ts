// Premieren im Labor: jede Technologie hat Bild und Text, der Film nennt sie, die Erfinderwerkstatt geht vor.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, TECHS, type GameEvent } from '../src/sim';
import { openCogs } from '../src/sim/cogs';
import { shortFilm, type Studio } from '../src/ui/films';
import { initI18n, t } from '../src/ui/i18n';
import { deFilm, enFilm } from '../src/ui/i18n-film';
import { PREMIERES } from '../src/ui/premiere';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
beforeAll(() => { initI18n(); });
it('Jede Technologie hat ihre eigene Vorführung', () => {
  expect(Object.keys(PREMIERES).sort()).toEqual(TECHS.map((x) => x.id).sort());
  for (const l of [deFilm, enFilm] as Record<string, string>[]) expect(new Set(TECHS.map((x) => l['prm_' + x.id])).size).toBe(TECHS.length);
});
it('Der Film zeigt erst das Tuch, dann die Erfindung', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: () => undefined, fmt: String, date: () => '1.1.', warScene: () => 'land' };
  for (const { id } of TECHS) {
    const e: GameEvent = { type: 'tech', country: p, tech: id }, f = shortFilm(o, e)!, a = f.next()!, b = f.next()!; expect(f.next()).toBeNull();
    expect(a.shot).toMatchObject({ k: 'premiere', what: 'veil', id }); expect(b.shot).toMatchObject({ k: 'premiere', what: 'show', id }); expect(b.title).toBe(t('tech_' + id)); expect(b.text).toBe(t('prm_' + id)); expect(b.text!.length).toBeLessThan(170);
  }
  expect(shortFilm(o, { type: 'tech', country: p + 1, tech: 'drill' })).toBeNull(); openCogs(s, 'drill'); expect(shortFilm(o, { type: 'tech', country: p, tech: 'drill' })).toBeNull();
});
