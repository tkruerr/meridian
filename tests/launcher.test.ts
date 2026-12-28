import { describe, expect, it } from 'vitest';
import { isNewSince, mixNews, parseManifest, parseNews, planUpdate } from '../src/launcher/manifest';
import news from '../src/launcher/news.json';
// @ts-expect-error reines Node-Skript ohne Typen
import { latestNews, parseChanges } from '../tools/build-manifest.mjs';

const cur = { build: 'aaaaaaa', builtAt: '2026-12-25T10:00:00.000Z' };
const next = { version: '0.2.0', build: 'bbbbbbb', builtAt: '2026-12-25T11:00:00.000Z' };

describe('Launcher', () => {
  it('installiert Neues von selbst, bietet es ohne Automatik nur an', () => {
    expect(planUpdate(next, cur, true, false)).toBe('install');
    expect(planUpdate(next, cur, false, false)).toBe('offer');
    expect(planUpdate({ ...next, build: cur.build }, cur, true, false)).toBe('current');
    expect(planUpdate(null, cur, true, false)).toBe('current');
  });
  it('startet direkt nach einem Update kein zweites von selbst (keine Endlosschleife)', () => {
    expect(planUpdate(next, cur, true, true)).toBe('offer');
  });
  it('mischt die Themen eines Tages, ohne Tage zu vertauschen', () => {
    const n = (id: string, date: string, de: string) => ({ id, date, image: 'land' as const, title: { de, en: de }, text: { de: '', en: '' } });
    const l = [n('a', '2026-12-28', 'Kampagne: A'), n('b', '2026-12-28', 'Kampagne: B'), n('c', '2026-12-28', 'Krieg'), n('d', '2026-12-28', 'Handel'), n('e', '2026-12-27', 'Kampagne: E'), n('f', '2026-12-27', 'Meer')];
    expect(mixNews(l).map((x) => x.id).join('')).toBe('acdbfe');
    expect(mixNews(parseNews(news))).toHaveLength(news.length);
  });
  it('lässt kaputte Einträge weg und verwirft Angaben ohne Version', () => {
    expect(parseManifest({ news: [] })).toBeNull();
    expect(parseManifest('x')).toBeNull();
    const m = parseManifest({ ...next, news: [{ id: 1 }, ...news], changes: [{ title: 'Gut', date: next.builtAt, pr: 3 }, { title: 5 }, null] })!;
    expect(m.news).toHaveLength(news.length);
    expect(m.changes).toEqual([{ title: 'Gut', date: next.builtAt, pr: 3 }]);
  });
  it('mitgelieferte Neuigkeiten sind vollständig', () => {
    expect(parseNews(news)).toHaveLength(news.length);
    expect(new Set(news.map((n) => n.id)).size).toBe(news.length);
  });
  it('erkennt, was seit dem letzten Build dazukam', () => {
    expect(isNewSince({ title: '', date: next.builtAt }, cur.builtAt)).toBe(true);
    expect(isNewSince({ title: '', date: cur.builtAt }, cur.builtAt)).toBe(false);
    expect(isNewSince({ title: '', date: next.builtAt }, null)).toBe(false);
  });
  it('macht aus Merges eine Änderungsliste', () => {
    const log = [
      '2026-12-25T04:08:07+01:00\x1fMerge pull request #89 from a/b\x1fFronttaktik\n\nMehr',
      '2026-12-24T04:08:07+01:00\x1fKlang verbessert (#88)\x1f',
      '2026-12-23T04:08:07+01:00\x1fDirekt gepusht\x1f',
      '2026-12-22T04:08:07+01:00\x1fMerge branch main\x1f',
    ].join('\x1e\n') + '\x1e\n';
    expect(parseChanges(log)).toEqual([
      { title: 'Fronttaktik', date: '2026-12-25T03:08:07.000Z', pr: 89 },
      { title: 'Klang verbessert', date: '2026-12-24T03:08:07.000Z', pr: 88 },
    ]);
  });
});

it('schickt nur die neuesten Meldungen mit, und zwar die, die der Launcher auch mitgeliefert zeigen würde', () => {
  const list = latestNews(news);
  expect(list).toHaveLength(60);
  expect(parseNews(list).map((n) => n.id)).toEqual(parseNews(news).slice(0, 60).map((n) => n.id));
});
