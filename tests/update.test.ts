import { describe, expect, it } from 'vitest';
import { isNewerBuild } from '../src/ui/update';

const cur = { build: 'aaaaaaa', builtAt: '2026-12-13T10:00:00.000Z' };

describe('Update-Erkennung', () => {
  it('meldet einen neueren Build', () => {
    expect(isNewerBuild({ version: '0.1.0', build: 'bbbbbbb', builtAt: '2026-12-13T11:00:00.000Z' }, cur)).toBe(true);
  });
  it('ignoriert denselben Build', () => {
    expect(isNewerBuild({ version: '0.1.0', build: 'aaaaaaa', builtAt: '2026-12-14T00:00:00.000Z' }, cur)).toBe(false);
  });
  it('ignoriert ältere Builds (z. B. aus einem Cache)', () => {
    expect(isNewerBuild({ version: '0.1.0', build: 'ccccccc', builtAt: '2026-12-12T00:00:00.000Z' }, cur)).toBe(false);
  });
  it('ignoriert kaputte Antworten', () => {
    expect(isNewerBuild(null, cur)).toBe(false);
    expect(isNewerBuild({ build: 'x' }, cur)).toBe(false);
    expect(isNewerBuild({ build: 'x', builtAt: 'kein Datum' }, cur)).toBe(false);
  });
  it('meldet ein Update, wenn der laufende Build keine Zeit kennt', () => {
    expect(isNewerBuild({ build: 'x', builtAt: '2026-12-13T11:00:00.000Z' }, { build: 'dev', builtAt: '' })).toBe(true);
  });
});
