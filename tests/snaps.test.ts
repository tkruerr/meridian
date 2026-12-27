// Fotoalbum: jeder große Augenblick hat genau einen Platz und eine Beschriftung, neue Bilder kleben nur einmal.
import { expect, it, vi } from 'vitest';
import { FATE_ART } from '../src/ui/fateart';
import { HIGH_ART } from '../src/ui/highart';
import { HOUR_ART } from '../src/ui/hourart';
import { initI18n, setLang, t } from '../src/ui/i18n';
import { SNAP_IDS, flipSnap, snap, snapBook, snapCount, snapFilm, snapOf, snapsHtml } from '../src/ui/snaps';
import { TURN_ART } from '../src/ui/turnart';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
vi.mock('../src/ui/portrait', () => ({ portraitHtml: () => '' }));
initI18n();
const own = { tag: 'DEU', color: [1, 2, 3] };
it('Jedes Bild hat genau einen Platz und einen Namen', () => {
  const all = [...new Set(Object.keys({ ...HOUR_ART, ...TURN_ART, ...HIGH_ART, ...FATE_ART }).filter((x) => x.startsWith('hour:')).map((x) => snapOf(x.slice(5))))];
  expect([...SNAP_IDS].sort()).toEqual(all.sort()); expect(new Set(SNAP_IDS).size).toBe(SNAP_IDS.length);
  for (const l of ['de', 'en'] as const) { setLang(l); for (const id of SNAP_IDS) for (const k of ['sn_' + id, 'sh_' + id]) expect(t(k)).not.toBe(k); }
});
it('Klebt jedes Bild einmal ein, andere Kulissen nie', () => {
  expect(snapFilm(0)).toBeNull(); expect(snap({ k: 'scene', kind: 'dawn' })).toBe(''); expect(snap({ k: 'question', what: 'one', id: 'yard:go', own })).toBe('');
  expect(snap({ k: 'question', what: 'one', id: 'hour:cup2', own })).toContain('1'); expect(snap({ k: 'question', what: 'one', id: 'hour:cup1', own })).toBe('');
  expect(snapBook().cup.h).toBe('cup2'); expect(snapCount()).toBe(1);
  const f = snapFilm(SNAP_IDS.indexOf('cup'))!; expect(f.next()?.title).toBe(t('sn_cup')); expect(f.next()).toBeNull();
  expect(snapsHtml((x) => x, () => '').match(/<figure/g)!.length).toBe(15);
  flipSnap(0); expect(snapsHtml((x) => x, () => '')).toContain(t('sh_throne')); flipSnap(0); expect(snapsHtml((x) => x, () => '')).not.toContain(t('sh_throne'));
});
