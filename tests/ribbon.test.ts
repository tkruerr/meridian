// Einweihungen: jedes Gebäude, Projekt und jede Ware hat Bild und Text, und Gleiches läuft nicht zweimal kurz hintereinander.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { BUILDINGS, createGame, PROJECTS, type GameEvent } from '../src/sim';
import type { Beat } from '../src/ui/cinema';
import { shortFilm, type Studio } from '../src/ui/films';
import { initI18n } from '../src/ui/i18n';
import { keepReel, REELS_MAX, stale } from '../src/ui/reels';
import { RIBBONS } from '../src/ui/ribbon';
import { RIBBONS_B } from '../src/ui/ribbonb';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), q = s.countries.findIndex((c) => c.tag === 'POL'), city = s.cities!.findIndex((c) => s.owner[c.cell] === p);
const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: () => undefined, fmt: String, date: () => '1.1.', warScene: () => 'land' };
const see = (e: GameEvent): string[] => { const f = shortFilm(o, e)!, ids: string[] = []; for (let b: Beat | null = f.next(); b; b = f.next()) { if (b.shot.k === 'ribbon') { ids.push(b.shot.id); expect(RIBBONS[b.shot.id] ?? RIBBONS_B[b.shot.id]).toBeTypeOf('function'); } for (const x of [b.title, b.text]) if (x) expect(x).not.toMatch(/\{\{|undefined|rbn_/); } return ids; };
beforeAll(() => { initI18n(); });
it('Jeder Anlass hat sein Bild', () => {
  const seen = new Set<string>(), add = (e: GameEvent) => { const l = see(e); expect(l.length).toBeGreaterThan(0); for (const x of l) seen.add(x); };
  for (const b of BUILDINGS) for (const level of [1, 2, 3]) add({ type: 'cityBuilt', country: p, city, b, level });
  for (const project of PROJECTS) add({ type: 'project', country: p, project, done: true });
  for (const r of [-1, 0, 1, 2, 3]) { add({ type: 'trade', a: p, b: q, r, on: true }); add({ type: 'trade', a: q, b: p, r, on: true }); }
  add({ type: 'promoted', name: 'Anna Berg', pick: 'march' }); add({ type: 'allianceBroken', a: p, b: q, by: q }); add({ type: 'annexed', vassal: q, overlord: p }); add({ type: 'pocket', owner: q, cell: 5, men: 9000, by: p });
  expect([...seen].sort()).toEqual([...Object.keys(RIBBONS), ...Object.keys(RIBBONS_B)].sort()); // beide Fassungen kommen dran
});
it('Andere Länder feiern für sich', () => {
  for (const e of [{ type: 'cityBuilt', country: q, city, b: 'port', level: 1 }, { type: 'project', country: p, project: 'trade', done: false }, { type: 'trade', a: p, b: q, r: 0, on: false }, { type: 'promoted', name: 'X', pick: 'march', by: q }] as GameEvent[]) expect(shortFilm(o, e)).toBeNull();
});
it('Gleiches läuft erst wieder, wenn es aus der Liste gefallen ist', () => {
  delete s.reels; const e: GameEvent = { type: 'cityBuilt', country: p, city, b: 'port', level: 1 }; expect(stale(s, e)).toBe(false); keepReel(s, e, shortFilm(o, e)!); expect(stale(s, { ...e, level: 2 })).toBe(true); expect(stale(s, { ...e, b: 'fort' })).toBe(false);
  for (let i = 0; i < REELS_MAX; i++) keepReel(s, { type: 'tech', country: p, tech: 'drill' }, { next: () => null } as never); expect(stale(s, e)).toBe(false); delete s.reels;
});
