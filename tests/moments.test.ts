// Krieg, Frieden und Bündnis: jede Fassung hat Bild und Text, und mit der Zeit kommen alle dran.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, type GameEvent } from '../src/sim';
import type { Beat } from '../src/ui/cinema';
import { shortFilm, type Studio } from '../src/ui/films';
import { initI18n } from '../src/ui/i18n';
import { freshMoment, MOMENT_N, momentId, MOMENTS } from '../src/ui/moments';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), q = s.countries.findIndex((c) => c.tag === 'POL');
const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: () => undefined, fmt: String, date: () => '1.1.', warScene: () => 'land' };
beforeAll(() => { initI18n(); });
it('Alle Fassungen kommen vor, mit Bild und Text', () => {
  const seen = new Set<string>();
  for (let day = 0; day < 60; day++) { s.day = day; for (const e of [{ type: 'war', a: p, b: q }, { type: 'war', a: q, b: p }, { type: 'peace', a: p, b: q }, { type: 'allianceFormed', a: q, b: p }] as GameEvent[]) {
    const f = shortFilm(o, e)!; let hit = 0; for (let b: Beat | null = f.next(); b; b = f.next()) { if (b.shot.k === 'moment') { hit++; seen.add(b.shot.id); expect(b.ms).toBeGreaterThan(2500); } for (const x of [b.title, b.text]) if (x) expect(x).not.toMatch(/\{\{|undefined|mom_/); } expect(hit).toBe(1);
  } }
  expect([...seen].sort()).toEqual(Object.keys(MOMENTS).sort()); expect(Object.keys(MOMENTS).length).toBe(MOMENT_N.w + MOMENT_N.p + MOMENT_N.a);
});
it('Derselbe Tag zeigt immer dieselbe Fassung', () => { expect(momentId('p', 40, 7)).toBe(momentId('p', 40, 7)); expect(new Set(Array.from({ length: MOMENT_N.p }, (_, d) => momentId('p', d, 7))).size).toBe(MOMENT_N.p); });
it('Vier Ereignisse hintereinander zeigen vier Fassungen, dasselbe Ereignis immer dieselbe', () => {
  for (const kind of ['w', 'p', 'a'] as const) { const ids = [10, 10 + MOMENT_N[kind], 10 + 2 * MOMENT_N[kind], 10 + 3 * MOMENT_N[kind]].map((d) => freshMoment(kind, d, 5)); expect(new Set(ids).size, kind).toBe(4); expect(freshMoment(kind, 10 + 3 * MOMENT_N[kind], 5)).toBe(ids[3]); }
});
