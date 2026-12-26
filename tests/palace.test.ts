// Putschnacht als Film: Jede Wahl führt zu ihrem Ausgang, und der Film zeigt, was in der Partie wirklich passiert ist.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, type GameState } from '../src/sim';
import { initI18n } from '../src/ui/i18n';
import { coupFilm, type Studio } from '../src/ui/films';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
vi.mock('../src/ui/portrait', () => ({ portraitHtml: () => '' }));
beforeAll(() => { initI18n(); });
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s: GameState = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: (c) => { applyCommand(s, p, c); }, fmt: (v) => String(Math.round(v)), date: () => '1.1.', warScene: () => 'land' };
it('Radio, treue Truppen und Handel enden im Film wie in der Partie', () => {
  const seen = new Set<string>();
  for (let day = 500; day < 540; day++) for (const i of [0, 1, 2]) {
    delete s.junta; s.day = day; s.events.length = 0; s.countries[p].treasury = 500; s.countries[p].stab = 60; s.coup = { until: day + 8, v: 30, done: [], night: true };
    const f = coupFilm(o, true); let b = f.next(), last = '', n = 0;
    while (b && n++ < 20) { if (b.shot.k === 'palace') last = b.shot.what; b.picks?.[i].go(); b = f.next(); }
    const e = s.events.at(-1), how = e?.type === 'coup' ? e.how : ''; expect(b).toBeNull(); expect(s.coup).toBeUndefined();
    expect(last).toBe({ won: 'flowers', lost: 'junta', deal: 'leave' }[how as 'won']); seen.add(i + how);
  }
  expect([...seen].sort()).toEqual(['0lost', '0won', '1lost', '1won', '2deal']);
});
