// Weltrat: Alle anderthalb Jahre stimmen alle Länder über einen Antrag ab. Beschlüsse gelten anderthalb Jahre.

import { jitter } from './pace';
import { THREAT_NOTICE } from './balance';
import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import { rand } from './rng';
import { updateStats } from './state';
import type { GameState, MotionKind } from './types';

export const COUNCIL_FIRST = 300;
export const COUNCIL_GAP = 420;
export const VOTE_DAYS = 45;
export const RESOLUTION_DAYS = 540;
export const MOTIONS: readonly MotionKind[] = ['sanction', 'aid', 'freetrade', 'science', 'health', 'disarm', 'nonuke'];
export const needsTarget = (k: MotionKind): boolean => k === 'sanction' || k === 'aid';

export const votesOf = (s: GameState, c: number): number => 1 + Math.floor(Math.log2(1 + s.stats[c].pop / 1e6) / 2);
export const lobbyCost = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income) * 20;
export const motionCost = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income) * 30;

function mix(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Haltung eines KI-Landes zum Antrag: > 0 dafür. Fest je Antrag, damit die Vorschau stimmt. */
function leaning(s: GameState, c: number): number {
  const m = s.council!, k = s.countries[c];
  const noise = (mix(m.until * 31 + c, 77) - 0.5) * 50;
  switch (m.kind) {
    case 'sanction': return c === m.target ? -99 : -relation(s, c, m.target) + s.countries[m.target].threat * 0.5 - 12 + noise * 0.6;
    case 'aid': return c === m.target ? 99 : relation(s, c, m.target) + 12 - (k.treasury < 0 ? 40 : 0) + noise;
    case 'freetrade': return k.course === 'isolation' ? -99 : 18 + (k.course === 'trade' ? 30 : 0) + noise;
    case 'science': return 10 + Math.min(20, k.dev / 2) + noise;
    case 'health': return 16 + noise;
    case 'disarm': return 25 - 60 * k.aggression * 0.8 - (s.wars.some((w) => w.a === c || w.b === c) ? 30 : 0) + noise + 8;
    case 'nonuke': return (k.nukes ? -60 : 25) + noise;
  }
}
export function tally(s: GameState): { yes: number; no: number; lobby: number } {
  let yes = 0, no = 0;
  const m = s.council;
  if (!m) return { yes, no, lobby: 0 };
  for (const k of s.countries) {
    if (!k.alive) continue;
    const v = votesOf(s, k.id);
    if (k.id === s.player) { if (m.vote === 1) yes += v; else if (m.vote === -1) no += v; continue; }
    if (leaning(s, k.id) > 0) yes += v; else no += v;
  }
  const lobby = Math.round((m.lobby ?? 0) * 0.08 * (yes + no));
  return { yes: Math.max(0, yes + lobby), no: Math.max(0, no - lobby), lobby };
}

export function vote(s: GameState, yes: boolean): boolean {
  const m = s.council;
  if (!m) return false;
  m.vote = yes ? 1 : -1;
  return true;
}
/** Stimmen werben: verschiebt je Einsatz 8 % der Stimmen in die Richtung der eigenen Stimme (höchstens dreimal). */
export function lobby(s: GameState): boolean {
  const m = s.council, p = s.player;
  if (!m || !m.vote || Math.abs(m.lobby ?? 0) >= 3 || s.countries[p].treasury < lobbyCost(s, p)) return false;
  s.countries[p].treasury -= lobbyCost(s, p);
  m.lobby = (m.lobby ?? 0) + m.vote;
  return true;
}
function open(s: GameState, kind: MotionKind, target: number): void {
  s.council = { kind, target, until: s.day + VOTE_DAYS };
  s.nextMotion = s.day + COUNCIL_GAP - jitter(s, 1, 100);
  s.events.push({ type: 'motion', kind, target });
}
export function canPropose(s: GameState, c: number, kind: MotionKind, target: number): boolean {
  if (s.council || !MOTIONS.includes(kind) || (s.resolutions ?? []).some((r) => r.kind === kind && r.target === (needsTarget(kind) ? target : -1))) return false;
  if (s.day < COUNCIL_FIRST / 2 || (s.nextMotion ?? COUNCIL_FIRST) - s.day > COUNCIL_GAP - 120) return false; // 4 Monate Pause nach einer Sitzung
  if (needsTarget(kind) && !s.countries[target]?.alive) return false;
  return s.countries[c].alive && s.countries[c].treasury >= motionCost(s, c);
}
export function propose(s: GameState, c: number, kind: MotionKind, target: number): boolean {
  if (!canPropose(s, c, kind, target)) return false;
  s.countries[c].treasury -= motionCost(s, c);
  if (kind === 'sanction') addRelation(s, c, target, -20);
  if (kind === 'aid' && c !== target) addRelation(s, c, target, 10);
  open(s, kind, needsTarget(kind) ? target : -1);
  if (c === s.player) s.council!.vote = 1;
  return true;
}

export function councilStep(s: GameState): void {
  if (s.resolutions?.length) {
    const n = s.resolutions.length;
    s.resolutions = s.resolutions.filter((r) => r.until > s.day && (r.target < 0 || s.countries[r.target].alive));
    if (s.resolutions.length !== n) updateStats(s);
  }
  const m = s.council;
  if (m) {
    if (m.target >= 0 && !s.countries[m.target].alive) { delete s.council; return; }
    if (s.day < m.until) return;
    const { yes, no } = tally(s);
    const passed = yes > no;
    if (passed) {
      (s.resolutions ??= []).push({ kind: m.kind, target: m.target, until: s.day + (m.kind === 'aid' ? 1 : RESOLUTION_DAYS) });
      if (m.kind === 'aid') {
        // Alle anderen legen zusammen
        for (const k of s.countries) {
          if (!k.alive || k.id === m.target || k.treasury <= 0) continue;
          const g = Math.min(k.treasury * 0.05, s.stats[k.id].income, Math.max(0.5, s.stats[m.target].income) * 5);
          k.treasury -= g; s.countries[m.target].treasury += g;
        }
      }
      updateStats(s);
    }
    if (m.vote && passed === (m.vote > 0)) bump(s, 'votes');
    s.events.push({ type: 'resolution', kind: m.kind, target: m.target, passed, yes: yes / Math.max(1, yes + no) });
    delete s.council;
    return;
  }
  s.nextMotion ??= COUNCIL_FIRST - jitter(s, 1, 110); // beim ersten Aufruf der Partie
  if (s.day < s.nextMotion) return;
  const active = new Set((s.resolutions ?? []).map((r) => r.kind));
  const pool = MOTIONS.filter((k) => !active.has(k));
  let kind = pool[Math.floor(rand(s) * pool.length)] ?? 'aid', target = -1;
  const worst = s.countries.filter((k) => k.alive && k.threat >= THREAT_NOTICE).sort((a, b) => b.threat - a.threat || a.id - b.id)[0];
  // Bedrohliche Länder kommen bevorzugt auf die Tagesordnung
  if (worst && !active.has('sanction') && rand(s) < worst.threat / 100) kind = 'sanction';
  if (kind === 'sanction') { if (worst) target = worst.id; else kind = 'health'; }
  if (kind === 'aid') {
    const poor = s.countries.filter((k) => k.alive).sort((a, b) => (b.weary ?? 0) - (a.weary ?? 0) || a.dev - b.dev || a.id - b.id);
    target = poor[Math.floor(rand(s) * Math.min(5, poor.length))].id;
  }
  open(s, kind, target);
}
