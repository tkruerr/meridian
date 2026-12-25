import { describe, expect, it } from 'vitest';
import { isNewSince, parseManifest, parseNews, planUpdate } from '../src/launcher/manifest';
import news from '../src/launcher/news.json';
// @ts-expect-error reines Node-Skript ohne Typen
import { parseChanges } from '../tools/build-manifest.mjs';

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
