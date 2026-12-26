// Raketenabwehr (nur Spieler): Eine feindliche Rakete auf eigenes Gebiet kommt als Schwarm aus dreien. Zu sehen ist nur der Anfang jeder Bahn,
// der Spieler sagt voraus, in welchem der sechs Viertel sie landet. Erst danach steht der Schaden fest. Ohne Zufallsstrom.

import { cellDistance } from './grid';
import { mods } from './mods';
import { asking } from './pace';
import { addStab } from './realm';
import { rand } from './rng';
import { atWar } from './state';
import { MISSILE_FORCE, strikeHit } from './strikes';
import type { GameState, SalvoJob } from './types';

export const SALVO_N = 3, SALVO_LANES = 6, SALVO_DAYS = 4, SALVO_GAP = 100, SALVO_NEAR = 14, SALVO_STAB = [0, 0, 2, 4] as const;
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5d3, 0x9e3779b1) ^ Math.imul(b + 0x2a9, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
export interface SalvoPath { from: number; to: number; top: number; see: number; lane: number }
export const salvoX = (lane: number): number => 262 + lane * 95;
/** Bahn der Rakete i im Bild (Boden bei 300): Start, Ziel, Scheitelhöhe und welcher Anteil zu sehen ist. Jede hat ihr eigenes Viertel. */
export function salvoPath(seed: number, i: number): SalvoPath {
  const used: number[] = []; let left = true, lane = 0;
  for (let k = 0; k <= i; k++) {
    left = ((mix(seed, 9) >> k) & 1) === 0;
    const open = Array.from({ length: SALVO_LANES }, (_, v) => v).filter((v) => !used.includes(v) && (left ? v >= 2 : v <= 3));
    lane = open[mix(seed, k) % open.length]; used.push(lane);
  }
  const off = mix(seed, i + 20) % 76, edge = 212 + off;
  return { from: left ? edge : 1000 - edge, to: salvoX(lane), top: 82 + (mix(seed, i + 30) % 56), see: [0.64, 0.56, 0.48][i], lane };
}
export const salvoHits = (x: Pick<SalvoJob, 'seed' | 'shots'>): number => x.shots.filter((v, i) => v === salvoPath(x.seed, i).lane).length;
export const salvoOpen = (s: GameState): boolean => !!s.salvo && !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.salvo.by]?.alive && atWar(s, s.player, s.salvo.by);
/** Nächste eigene Stadt am Einschlagsort, sonst -1. */
function near(s: GameState, cell: number): number {
  let best = -1, d = SALVO_NEAR;
  (s.cities ?? []).forEach((c, i) => { const q = s.owner[c.cell] === s.player ? cellDistance(c.cell, cell, s.W) : d; if (q < d) { d = q; best = i; } });
  return best;
}
/** Aus strike: Hält die Rakete auf, bis der Spieler sie abgewehrt hat. false: Sie schlägt ganz normal ein. */
export function salvoHold(s: GameState, by: number, on: number, cell: number): boolean {
  if (on !== s.player || s.owner[cell] !== on || s.salvo || s.exile || s.day < (s.salvoNext ?? 0) || s.asked === s.day) return false;
  const city = near(s, cell); if (city < 0) return false;
  openSalvo(s, by, city, cell); return true;
}
export function openSalvo(s: GameState, by: number, city: number, cell: number, seed = s.day * 47 + cell + (s.relSeed ?? 0)): void {
  asking(s); s.salvo = { by, city, cell, until: s.day + SALVO_DAYS, seed, shots: [] }; s.salvoNext = s.day + SALVO_GAP;
  s.events.push({ type: 'salvo', how: 'start', by, city });
}
function land(s: GameState, x: SalvoJob, hits: number): void {
  delete s.salvo; const shot = hits >= SALVO_N, p = s.player;
  const lost = shot ? 0 : strikeHit(s, x.by, p, 'missile', x.cell, MISSILE_FORCE * (1 - hits / SALVO_N), hits < 2);
  s.events.push({ type: 'strike', kind: 'missile', by: x.by, on: p, cell: x.cell, lost: Math.round(lost), shot });
}
/** at: Viertel 0 bis 5 für die nächste Rakete; -1: den Rest der Automatik überlassen */
export function salvoShot(s: GameState, at: number): boolean {
  if (!salvoOpen(s)) return false;
  const x = s.salvo!;
  if (at === -1) { land(s, x, rand(s) < Math.min(0.8, mods(s, s.player).shield) ? SALVO_N : salvoHits(x)); return true; }
  if (!Number.isInteger(at) || at < 0 || at >= SALVO_LANES) return false;
  x.shots.push(at); if (x.shots.length < SALVO_N) return true;
  const n = salvoHits(x); land(s, x, n); addStab(s, s.player, SALVO_STAB[n]); s.events.push({ type: 'salvo', how: 'done', by: x.by, city: x.city, n });
  return true;
}
export function salvoStep(s: GameState): void {
  if (!s.salvo) return;
  if (!salvoOpen(s)) delete s.salvo; else if (s.day > s.salvo.until) salvoShot(s, -1);
}
