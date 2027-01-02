// Abenteuerbuch: Jedes Abenteuer startet aus jeder Lage, endet mit Sternen und lässt die echte Partie unberührt.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import type { Beat } from '../src/ui/cinema';
import type { Studio } from '../src/ui/films';
import { initI18n, setLang } from '../src/ui/i18n';
import { DRILL_IDS, SHELVES, practiceFilm, stars, TOUR_LEN, tourBook, tourStreak, tourFilm, tourIds, matchFilm, matchPicks, seekDrills } from '../src/ui/practice';
import { DUEL_LEN, noteRival, RIVALS, rivalStars, rivalWins, rivalsDone, GOLD, goldCups, noteGold, rivalGold, SECRET, SECRET_CUPS } from '../src/ui/matchday';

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
    while (b && n++ < 300) { // nur gegen Endlosschleifen; der Stau braucht mit ziellosen Tipps gut 80 Bilder je Durchgang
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
  expect(tourStreak('2026-12-27')).toBe(1); expect(tourStreak('2026-12-28')).toBe(0);
  play(5, '2026-12-27'); expect(tourBook().row).toBe(2); play(5, '2026-12-27'); expect(tourBook().row).toBe(2);
  for (const d of ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01']) play(5, d); expect(tourBook().row).toBe(7);
  play(5, '2027-01-03'); expect(tourBook().row).toBe(1);
});

it('stellt jedes Abenteuer in genau ein Regal', () => {
  expect(Object.values(SHELVES).flat().sort()).toEqual([...DRILL_IDS].sort());
});
it('Nach einer guten Übung lädt die nächste Figur der Palastliga ein, danach geht es dort weiter', () => {
  const seen = new Set<number>();
  for (let seed = 1; seed < 40 && seen.size < 2; seed++) {
    const f = practiceFilm(o, 'kick', () => seed); let b = f.next(), n = 0; while (b && !end(b) && n++ < 160) { b.picks?.find((p) => !p.off)!.go(); b = f.next(); }
    const good = (b!.title!.match(/★/g) ?? []).length > 1; seen.add(+good); expect(b!.picks).toHaveLength(good ? 3 : 2); if (good) { b!.picks![2].go(); expect(f.next()!.shot.k).toBe('match'); }
  }
  expect(seen.size).toBe(2);
});
/** Tippt immer das Erste; wer damit nicht vorankommt (Rangieren im leeren Gleis), probiert nach einer Weile alles durch */
const tap = (b: Beat, n: number): void => { const q = b.picks?.filter((p) => !p.off); q?.[n > 150 ? (n * 7) % q.length : 0].go(); };
it('Palastliga: jede Figur ist etwas stärker, ein Sieg öffnet die nächste, Aufgeben zählt nicht', () => {
  const mean = RIVALS.map((r) => { let n = 0; for (let i = 0; i < 3000; i++) n += rivalStars(r, false, i * 7919 + 13); return n / 3000; }); for (let i = 1; i < mean.length; i++) expect(mean[i]).toBeGreaterThan(mean[i - 1]); expect(mean[0]).toBeLessThan(1); expect(mean[7]).toBeGreaterThan(2);
  for (const r of RIVALS) { const had = [...SHELVES[r.best].slice(0, 2)]; for (let i = 0; i < 60; i++) { const [a, b] = matchPicks(r, i * 1e6 + 77 * i, had); expect(SHELVES[r.best]).toContain(b); expect(SHELVES[r.best]).not.toContain(a); expect(had).not.toContain(b); } }
  const was = saveGame(s), play = (i: number, stop: number) => { let k = 0, asked = 0, end: Beat | null = null, n = 0; const f = matchFilm(o, i, () => 1000 + 77777 * k++); for (let b = f.next(); b && n++ < 900; b = f.next()) { if (b.shot.k === 'match' && b.picks) { if (b.shot.end) { end = b; b.picks[1].go(); } else b.picks[asked++ === stop ? 2 : asked % 2].go(); } else tap(b, n); } return end; };
  expect(rivalsDone()).toBe(0); expect(play(0, 1)).toBeNull(); expect(rivalsDone()).toBe(0);
  let won = 0; for (let i = 0; i < 2; i++) { const e = play(i, -1); if (e?.shot.k !== 'match') throw new Error(); expect(e.shot.mine).toHaveLength(DUEL_LEN); expect(e.shot.theirs).toHaveLength(DUEL_LEN); const a = e.shot.mine.reduce((x, y) => x + y, 0), b = e.shot.theirs.reduce((x, y) => x + y, 0); expect(e.shot.end).toBe(a >= b ? 'won' : 'lost'); expect(rivalWins(RIVALS[i].id)).toBe(a >= b ? 1 : 0); if (a >= b) won++; }
  expect(rivalsDone()).toBeLessThanOrEqual(won); expect(saveGame(s)).toBe(was);
});
it('Palastliga: Nach dem achten Sieg gibt es die Siegerehrung, und zwar nur einmal', () => {
  for (const r of RIVALS.slice(0, 7)) while (!rivalWins(r.id)) noteRival(r.id);
  const play = () => { let k = 0, n = 0, party = 0, won = false; const f = matchFilm(o, 7, () => 5 + 7 * k++); for (let b = f.next(); b && n++ < 900; b = f.next()) { if (b.shot.k === 'champs') party++; if (b.shot.k === 'match' && b.shot.end) { won = b.shot.end === 'won'; b.picks!.at(-1)!.go(); } else tap(b, n); } return { party, won }; };
  const a = play(), done = rivalsDone(); expect(a.party).toBe(a.won ? 1 : 0); expect(done).toBe(a.won ? 8 : 7); if (!a.won) noteRival('mara'); expect(rivalsDone()).toBe(8); expect(play().party).toBe(0);
});
it('Die Suche im Abenteuerbuch findet nach Namen, Beschreibung und ohne Umlaute', () => {
  setLang('de');
  expect(seekDrills('schaf')[0]).toBe('sheep'); expect(seekDrills('  ')).toEqual([]); expect(seekDrills('qqq')).toEqual([]);
  expect(seekDrills('elfmeter')).toEqual(['kick']); expect(seekDrills('ratsel')).toContain('coon'); // Schreibtisch-Rätsel
  expect(seekDrills('Torwart lehnt')).toEqual(['kick']); // Wörter aus der Beschreibung
});
it('Palastliga: Den Goldpokal gibt es nur für einen Sieg mit vielen Sternen und je Figur einmal', () => {
  for (const r of RIVALS) while (!rivalWins(r.id)) noteRival(r.id);
  let cups = 0; for (let g = 0; g < 12; g++) { let k = 0, n = 0; const had = rivalGold('waldi'), f = matchFilm(o, 0, () => 31 * g + 7 * k++); for (let b = f.next(); b && n++ < 900; b = f.next()) { if (b.shot.k === 'match' && b.shot.end) { const a = b.shot.mine.reduce((x, y) => x + y, 0), gold = b.shot.end === 'won' && a >= GOLD; expect(!!b.shot.gold).toBe(gold); expect(rivalGold('waldi')).toBe(had || gold); if (gold) cups++; b.picks!.at(-1)!.go(); } else if (b.shot.k === 'match' && b.picks) b.picks[1].go(); else tap(b, n); } }
  expect(noteGold('mara')).toBe(true); expect(noteGold('mara')).toBe(false); expect(cups).toBeLessThan(12);
});
it('Palastliga: Der geheime Gegner ist der stärkste und löst keine zweite Siegerehrung aus', () => {
  const mean = (r: (typeof RIVALS)[number]) => { let n = 0; for (let i = 0; i < 3000; i++) n += rivalStars(r, false, i * 7919 + 13); return n; }; expect(mean(SECRET)).toBeGreaterThan(mean(RIVALS[7]));
  for (const r of RIVALS) { while (!rivalWins(r.id)) noteRival(r.id); if (goldCups() < SECRET_CUPS) noteGold(r.id); } expect(goldCups()).toBeGreaterThanOrEqual(SECRET_CUPS);
  let k = 0, n = 0, party = 0, seen = false; const f = matchFilm(o, RIVALS.length, () => 5 + 7 * k++); for (let b = f.next(); b && n++ < 900; b = f.next()) { if (b.shot.k === 'champs') party++; if (b.shot.k === 'match') { expect(b.shot.id).toBe('blip'); if (b.shot.end) { seen = true; b.picks!.at(-1)!.go(); continue; } } const l = b.picks?.filter((p) => !p.off && p.icon !== 'RefreshCw'); l?.[n % 3 || b.shot.k === 'match' ? 0 : l.length - 1].go(); }
  expect(seen).toBe(true); expect(party).toBe(0); expect(rivalsDone()).toBe(8);
});
