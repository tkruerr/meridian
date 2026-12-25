// Speichern und Laden als JSON. Typisierte Arrays werden als Base64 abgelegt.

import { SAVE_VERSION, rebuildAccessMatrix, rebuildWarMatrix, updateGeography, updateStats } from './state';
import type { GameState } from './types';

const TYPED = ['terrain', 'landCells', 'owner', 'core', 'pop', 'cellIncome', 'relations'] as const;
const OPTIONAL_TYPED = ['relief', 'settled']; // nur in Welten mit Kartenzusätzen
const DERIVED = ['stats', 'warMatrix', 'accessMatrix', 'events', 'ownerVersion', 'warVersion'] as const;

// In Node (Tests, Werkzeuge) ist Buffer um ein Vielfaches schneller als btoa/atob
const NodeBuffer = (globalThis as { Buffer?: { from(a: ArrayBuffer | string, off?: number | string, len?: number): { toString(enc: string): string; buffer: ArrayBuffer; byteOffset: number; byteLength: number } } }).Buffer;

function toB64(a: ArrayBufferView): string {
  if (NodeBuffer) return NodeBuffer.from(a.buffer as ArrayBuffer, a.byteOffset, a.byteLength).toString('base64');
  const bytes = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function fromB64(str: string): ArrayBuffer {
  if (NodeBuffer) { const b = NodeBuffer.from(str, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); }
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

export function saveGame(s: GameState): string {
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) {
    if ((DERIVED as readonly string[]).includes(k)) continue;
    o[k] = (TYPED as readonly string[]).includes(k) || (OPTIONAL_TYPED.includes(k) && v) ? toB64(v as ArrayBufferView) : v;
  }
  return JSON.stringify(o);
}

export function loadGame(json: string): GameState {
  const o = JSON.parse(json);
  if (o.version !== SAVE_VERSION) throw new Error(`Spielstand-Version ${o.version} wird nicht unterstützt`);
  const s = {
    ...o,
    terrain: new Uint8Array(fromB64(o.terrain)),
    landCells: new Int32Array(fromB64(o.landCells)),
    owner: new Uint16Array(fromB64(o.owner)),
    core: new Uint16Array(fromB64(o.core)),
    pop: new Float32Array(fromB64(o.pop)),
    cellIncome: new Float32Array(fromB64(o.cellIncome)),
    relations: new Int8Array(fromB64(o.relations)),
    ...(o.relief ? { relief: new Uint8Array(fromB64(o.relief)) } : {}),
    ...(o.settled ? { settled: new Uint8Array(fromB64(o.settled)) } : {}),
    warMatrix: new Uint8Array(o.countries.length ** 2),
    accessMatrix: new Uint8Array(o.countries.length ** 2),
    stats: o.countries.map(() => ({
      cells: 0, occupied: 0, pop: 0, area: 0, income: 0, upkeep: 0, manpowerCap: 0, armyStrength: 0, armies: 0,
      labelX: 0, labelY: 0, labelW: 0, labelCells: 0, samples: [], neighbors: [],
    })),
    events: [],
    ownerVersion: 0,
    warVersion: 0,
  } as GameState;
  rebuildWarMatrix(s);
  rebuildAccessMatrix(s);
  updateStats(s);
  updateGeography(s);
  return s;
}
