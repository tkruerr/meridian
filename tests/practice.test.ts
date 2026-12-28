// Abenteuerbuch: Jedes Abenteuer startet aus jeder Lage, endet mit Sternen und lässt die echte Partie unberührt.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import type { Beat } from '../src/ui/cinema';
import type { Studio } from '../src/ui/films';
import { initI18n } from '../src/ui/i18n';
import { DRILL_IDS, SHELVES, practiceFilm, stars, TOUR_LEN, tourBook, tourFilm, tourIds } from '../src/ui/practice';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
vi.mock('../src/ui/portrait', () => ({ portraitHtml: () => '' }));
beforeAll(() => { initI18n(); });
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3); s.player = s.countries.findIndex((c) => c.tag === 'DEU');
const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: () => { throw new Error('darf die echte Partie nicht anfassen'); }, fmt: (v) => String(Math.round(v)), date: () => '1.1.', warScene: () => 'land' };
const end = (b: Beat) => /^[★☆]{3}$/.test(b.title ?? '');
// Frieden und Krieg getrennt, damit jeder Durchgang auch auf langsamen Rechnern in der Zeit bleibt
it.each([['im Frieden', false], ['im Krieg', true]] as const)('Jedes Abenteuer läuft %s bis zu den Sternen und ändert nichts', (_, war) => {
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
});
it('Wer nicht mitspielt oder sich freikauft, bekommt keine Bestnote', () => {
  const list: string[] = [];
  for (const id of DRILL_IDS) { const count = practiceFilm(o, id, () => 9); let last = 0; { const f = count; for (let b = f.next(); b; b = f.next()) if (b.picks) { last = b.picks.filter((x) => !x.off).length; break; } }
    for (let k = 1; k < last; k++) { const f = practiceFilm(o, id, () => 9); let b = f.next(), asked = 0, n = 0; for (; b && !end(b) && n++ < 60; b = f.next()) if (b.picks) { if (asked++) break; b.picks.filter((x) => !x.off)[k].go(); } if (b && end(b) && b.title === '★★★') list.push(`${id} ${k}`); } }
  expect(list).toEqual([]);
});
it('Runde: fünf verschiedene Abenteuer, Ergebnis und Bestleistung, Aufhören zählt nicht', () => {
  const all = new Set<string>(); for (let i = 0; i < 200; i++) { const l = tourIds(i * 977); expect(new Set(l).size).toBe(TOUR_LEN); expect(tourIds(i * 977)).toEqual(l); l.forEach((x) => all.add(x)); } expect(all.size).toBe(DRILL_IDS.length);
  const was = saveGame(s), play = (seed: number, day?: string, stop = -1) => { const f = tourFilm(o, seed, day), sum: Beat[] = []; let n = 0, boards = 0, k = 0; for (let b = f.next(); b && n++ < 900; b = f.next()) { if (b.shot.k === 'tour') { sum.push(b); if (b.picks) b.picks[boards++ === stop ? 1 : 0].go(); } else if (b.picks) { const free = b.picks.filter((x) => !x.off && x.icon !== 'RefreshCw'); free[k++ % 3 === 2 ? free.length - 1 : 0].go(); } } expect(n).toBeLessThan(900); return sum; };
  expect(play(5, '2026-12-26', 1)).toHaveLength(2); expect(tourBook().runs).toBeUndefined();
  const a = play(5, '2026-12-26'); expect(a).toHaveLength(TOUR_LEN + 1); const end = a[TOUR_LEN].shot; if (end.k !== 'tour') throw new Error(); const n = end.got.reduce((x, y) => x + y, 0); expect(end.got).toHaveLength(TOUR_LEN); expect(tourBook()).toMatchObject({ day: '2026-12-26', score: n, top: n, runs: 1 });
  play(99); expect(tourBook().runs).toBe(2); expect(tourBook().day).toBe('2026-12-26'); expect(tourBook().score).toBe(n); expect(saveGame(s)).toBe(was);
});

it('stellt jedes Abenteuer in genau ein Regal', () => {
  expect(Object.values(SHELVES).flat().sort()).toEqual([...DRILL_IDS].sort());
});
