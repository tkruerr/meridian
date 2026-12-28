// Speichern und Laden als JSON. Typisierte Arrays werden als Base64 abgelegt.

import { SAVE_VERSION, rebuildAccessMatrix, rebuildWarMatrix, sharedLand, updateGeography, updateStats } from './state';
import type { GameState } from './types';

const TYPED = ['terrain', 'landCells', 'owner', 'core', 'pop', 'cellIncome', 'relations'] as const;
const OPTIONAL_TYPED = ['relief', 'settled']; // nur in Welten mit Kartenzusätzen
const DERIVED = ['stats', 'warMatrix', 'accessMatrix', 'events', 'ownerVersion', 'warVersion'] as const;

// In Node (Tests, Werkzeuge) ist Buffer um ein Vielfaches schneller als btoa/atob
const NodeBuffer = (globalThis as { Buffer?: { from(a: ArrayBuffer | string, off?: number | string, len?: number): { toString(enc: string): string; buffer: ArrayBuffer; byteOffset: number; byteLength: number } } }).Buffer;

// Neue Browser wandeln selbst um, das geht rund dreißigmal so schnell wie der Umweg über btoa
type Native = Uint8Array & { toBase64?: () => string };
function toB64(a: ArrayBufferView): string {
  if (NodeBuffer) return NodeBuffer.from(a.buffer as ArrayBuffer, a.byteOffset, a.byteLength).toString('base64');
  const bytes = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  if ((bytes as Native).toBase64) return (bytes as Native).toBase64!();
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

const PIECE = 3 * 0x10000; // durch 3 teilbar, damit sich die Stücke ohne Lücke aneinanderreihen
/**
 * Wie saveGame, aber in Stücken: Der Stand wird sofort festgehalten, die großen Kartenfelder werden danach umgewandelt.
 * Zwischen den Stücken wird `rest` abgewartet, so hält das Speichern das laufende Spiel nicht an.
 */
export async function saveGameParts(s: GameState, rest: () => Promise<void> | void): Promise<string[]> {
  const held: [string, string | Uint8Array][] = []; // gleiche Reihenfolge wie bei saveGame
  for (const [k, v] of Object.entries(s)) {
    if ((DERIVED as readonly string[]).includes(k)) continue;
    if ((TYPED as readonly string[]).includes(k) || (OPTIONAL_TYPED.includes(k) && v)) { const a = v as ArrayBufferView; held.push([k, new Uint8Array(a.buffer as ArrayBuffer, a.byteOffset, a.byteLength).slice()]); }
    else { const x = JSON.stringify(v) as string | undefined; if (x !== undefined) held.push([k, x]); }
  }
  const out: string[] = [];
  for (const [k, v] of held) {
    out.push(`${out.length ? ',' : '{'}${JSON.stringify(k)}:`);
    if (typeof v === 'string') { out.push(v); continue; }
    out.push('"');
    for (let i = 0; i < v.length; i += PIECE) { await rest(); out.push(toB64(v.subarray(i, i + PIECE))); }
    out.push('"');
  }
  out.push('}');
  return out;
}

export function loadGame(json: string): GameState {
  const o = JSON.parse(json);
  if (o.version !== SAVE_VERSION) throw new Error(`Spielstand-Version ${o.version} wird nicht unterstützt`);
  const s = {
    ...o,
    terrain: sharedLand(new Uint8Array(fromB64(o.terrain)), o.W),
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
