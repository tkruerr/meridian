import 'fake-indexeddb/auto';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, saveGame, saveGameParts, tick } from '../src/sim';
import { SAVE_VERSION } from '../src/sim/state';
import {
  IdbSaveStore,
  KEPT_GAMES,
  SaveError,
  autosave,
  chapterOf,
  decodeSave,
  encodeSave,
  fileNameFor,
  importFile,
  lastChapter,
  loadChapter,
  loadFromSlot,
  loadNewest,
  migrate,
  readHeader,
  saveChapter,
  saveToSlot,
} from '../src/save';

const meta = JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8'));
const scn = buildScenario(meta);

function game(seed = 3, days = 30) {
  const s = createGame(scn, seed);
  s.player = s.countries.find((c) => c.tag === 'DEU')!.id;
  for (let d = 0; d < days; d++) tick(s);
  return s;
}
const code = (p: Promise<unknown>) => p.then(() => 'ok', (e) => (e instanceof SaveError ? e.code : String(e)));
let dbn = 0;
const freshStore = () => new IdbSaveStore(`test-${dbn++}`);

describe('Dateiformat', () => {
  it('Speichern und Laden ergibt denselben Zustand und läuft gleich weiter', async () => {
    const s = game();
    const { header, bytes } = await encodeSave(s, 'Test');
    expect(header).toMatchObject({ saveVersion: SAVE_VERSION, player: 'DEU', name: 'Test', gameDate: '2026-01-31' });
    expect(readHeader(bytes)).toEqual(header);
    const back = await decodeSave(bytes);
    expect(back.migrated).toBe(false);
    expect(saveGame(back.state)).toBe(saveGame(s));
    for (let d = 0; d < 50; d++) (tick(s), tick(back.state));
    expect(saveGame(back.state)).toBe(saveGame(s));
  });

  it('speichert in Stücken genau den Stand vom Anfang, auch wenn das Spiel dabei weiterläuft', async () => {
    const s = game(), before = saveGame(s);
    let pauses = 0;
    const parts = await saveGameParts(s, async () => { if (pauses++ < 3) tick(s); });
    expect(pauses).toBeGreaterThan(10);
    expect(parts.join('') === before).toBe(true);
    expect(saveGame(s) === before).toBe(false);
  });

  it('komprimiert deutlich', async () => {
    const s = game();
    const { bytes } = await encodeSave(s, 'x');
    expect(bytes.length).toBeLessThan(saveGame(s).length / 3);
  });

  it('erkennt fremde und beschädigte Dateien', async () => {
    const { bytes } = await encodeSave(game(), 'x');
    expect(await code(decodeSave(new TextEncoder().encode('hallo welt')))).toBe('not-a-save');
    const broken = bytes.slice();
    broken[broken.length - 10] ^= 0xff;
    expect(await code(decodeSave(broken))).toBe('corrupt');
    expect(await code(decodeSave(bytes.slice(0, 20)))).toBe('corrupt');
  });
});

describe('Migrationen', () => {
  const table = {
    1: (s: any) => ({ ...s, version: 2, a: 1 }),
    2: (s: any) => ({ ...s, version: 3, b: s.a + 1 }),
  };
  it('laufen Schritt für Schritt bis zur Zielversion', () => {
    expect(migrate({ version: 1 }, 3, table)).toEqual({ version: 3, a: 1, b: 2 });
    expect(migrate({ version: 3, z: 0 }, 3, table)).toEqual({ version: 3, z: 0 });
  });
  it('lehnen neuere Stände und Lücken ab', () => {
    expect(() => migrate({ version: 4 }, 3, table)).toThrow(/neueren/);
    expect(() => migrate({ version: 1 }, 4, table)).toThrow(/Keine Migration von Version 3/);
  });
  it('jede Version unter SAVE_VERSION hat eine Migration', async () => {
    const { migrations } = await import('../src/save/migrations');
    for (let v = 1; v < SAVE_VERSION; v++) expect(migrations[v], `Migration ${v}`).toBeTypeOf('function');
  });
});

describe('Beispielstände aller Versionen', () => {
  const dir = 'tests/fixtures/saves';
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.meridian'));
  it('es gibt einen Beispielstand für die aktuelle Version', () => {
    expect(files).toContain(`v${SAVE_VERSION}.meridian`);
  });
  it.each(files)('%s lädt und läuft weiter', async (f) => {
    const { state } = await decodeSave(new Uint8Array(fs.readFileSync(`${dir}/${f}`)));
    expect(state.version).toBe(SAVE_VERSION);
    expect(state.countries.length).toBeGreaterThan(0);
    for (let d = 0; d < 10; d++) tick(state);
  });
});

describe('IndexedDB-Slots', () => {
  it('speichert, listet, lädt und löscht', async () => {
    const store = freshStore();
    const s = game();
    await saveToSlot(store, 'slot-1', s, 'Mein Frankreich');
    const list = await store.list();
    expect(list.map((e) => [e.id, e.name, e.kind])).toEqual([['slot-1', 'Mein Frankreich', 'manual']]);
    const { state } = await loadFromSlot(store, 'slot-1');
    expect(saveGame(state)).toBe(saveGame(s));
    await store.delete('slot-1');
    expect(await store.list()).toEqual([]);
    expect(await code(loadFromSlot(store, 'slot-1'))).toBe('not-found');
  });

  it('Autosave rotiert über drei Slots', async () => {
    const store = freshStore();
    const s = game(3, 1);
    const used: string[] = [];
    for (let i = 0; i < 5; i++) {
      tick(s);
      used.push((await autosave(store, s)).id);
      await new Promise((r) => setTimeout(r, 2));
    }
    expect(used).toEqual(['auto-1', 'auto-2', 'auto-3', 'auto-1', 'auto-2']);
    expect((await store.list()).length).toBe(3);
  });

  it('ein neues Spiel verdrängt nie das alte: von jeder anderen Partie bleibt der letzte Stand', async () => {
    const store = freshStore(), wait = () => new Promise((r) => setTimeout(r, 2));
    const save = async (s: ReturnType<typeof game>, n: number) => { for (let i = 0; i < n; i++) { tick(s); await autosave(store, s); await wait(); } };
    const a = game(3, 1), b = game(4, 1);
    await save(a, 4); const last = saveGame(a);
    await save(b, 5);
    const list = await store.list(), kept = list.filter((e) => e.game === a.game);
    expect([list.length, kept.length]).toEqual([4, 1]);
    const back = (await loadFromSlot(store, kept[0].id)).state;
    expect(saveGame(back)).toBe(last);
    await save(back, 3); // weitergespielt: gleiche Partie, eigene Plätze
    expect((await store.list()).map((e) => e.game).sort()).toEqual([a.game, a.game, a.game, b.game].sort());
    for (let i = 0; i < KEPT_GAMES + 2; i++) await save(game(5, 0), 1);
    expect(new Set((await store.list()).map((e) => e.game)).size).toBe(KEPT_GAMES + 1);
  });

  it('alte Stände ohne Kennung bleiben erhalten, und bei vollem Speicher weicht ein eigener älterer Stand', async () => {
    const store = freshStore(), old = game(3, 1), s = game(4, 1);
    s.player = s.countries.findIndex((c) => c.tag === 'TUR');
    const { header, bytes } = await encodeSave(old, 'Autosave 2');
    await store.put({ ...header, id: 'auto-2', kind: 'auto', size: bytes.length }, bytes);
    await autosave(store, s);
    const put = store.put.bind(store);
    store.put = async (e, x) => { if (!(await store.get(e.id))) throw new DOMException('voll', 'QuotaExceededError'); return put(e, x); };
    tick(s); await autosave(store, s);
    expect((await store.list()).map((e) => [e.id, e.player]).sort()).toEqual([['auto-1', 'TUR'], ['auto-2', 'DEU']]);
    await expect(autosave(store, game(5, 1))).rejects.toThrow('voll');
  });

  it('ist der neueste Stand beschädigt, geht es mit dem nächstälteren derselben Partie weiter', async () => {
    const store = freshStore(), s = game(3, 1), other = game(4, 1), wait = () => new Promise((r) => setTimeout(r, 2));
    const hurt = async (id: string) => { const x = (await store.load(id))!; x[x.length - 50] ^= 255; await store.put((await store.get(id))!, x); };
    await autosave(store, s); await wait(); const day = (tick(s), s.day);
    await autosave(store, s); await wait(); tick(s);
    const last = await autosave(store, s); await wait();
    await saveToSlot(store, 'slot-x', other, 'andere Partie'); // die darf nie einspringen
    expect((await loadNewest(store, last.id)).older).toBe(false);
    await hurt(last.id);
    const r = await loadNewest(store, last.id);
    expect([r.older, r.state.day, r.state.game]).toEqual([true, day, s.game]);
    for (const e of await store.list()) if (e.game === s.game && e.id !== last.id) await hurt(e.id);
    expect(await code(loadNewest(store, last.id))).toBe('corrupt');
  });

  it('importiert eine Datei als neuen Slot', async () => {
    const store = freshStore();
    const { bytes } = await encodeSave(game(), 'Geteilt');
    const entry = await importFile(store, new Blob([bytes as BlobPart]));
    expect(entry.name).toBe('Geteilt');
    expect((await loadFromSlot(store, entry.id)).state.player).toBeGreaterThanOrEqual(0);
    expect(await code(importFile(store, new Blob(['kein spielstand'])))).toBe('not-a-save');
  });

  it('Dateinamen sind sauber', () => {
    expect(fileNameFor({ name: 'Mein Reich / Test!', gameDate: '2030-02-01' })).toBe('Mein-Reich-Test-2030-02-01.meridian');
  });
});

it('Kapitelanfänge der Kampagne: je Kapitel ein Stand, der keine Autosaves verdrängt und als eigene Partie weitergeht', async () => {
  const store = freshStore(), s = game(3, 2), auto = await autosave(store, s);
  await saveChapter(store, s, 2); tick(s); await saveChapter(store, s, 2); await saveChapter(store, s, 3);
  const all = await store.list(), day = s.day;
  expect(all.filter((e) => chapterOf(e.id)).map((e) => chapterOf(e.id)).sort()).toEqual([2, 3]);
  expect(['auto-1', 'saga-3@v4', 'saga-x', 'slot-saga-3'].map(chapterOf)).toEqual([0, 0, 0, 0]);
  const { state } = await loadChapter(store, 'saga-2'); expect(state.day).toBe(day); expect(state.game).toBeUndefined();
  await autosave(store, state); expect(state.game).not.toBe(s.game); expect(await store.get(auto.id)).toBeTruthy(); expect(await store.get('saga-3')).toBeTruthy();
  const tale = (game: string, ch: number, root?: string) => ({ game, saga: { ch, root } }) as never;
  expect([tale(s.game!, 3), tale(s.game!, 2), tale(s.game!, 1), tale('andere', 3), tale('andere', 3, s.game)].map((x) => lastChapter(all, x)?.id)).toEqual(['saga-3', 'saga-2', undefined, undefined, 'saga-3']);
});
