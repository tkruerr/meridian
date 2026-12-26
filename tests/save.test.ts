import 'fake-indexeddb/auto';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, saveGame, saveGameParts, tick } from '../src/sim';
import { SAVE_VERSION } from '../src/sim/state';
import {
  IdbSaveStore,
  SaveError,
  autosave,
  decodeSave,
  encodeSave,
  fileNameFor,
  importFile,
  loadFromSlot,
  migrate,
  readHeader,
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
