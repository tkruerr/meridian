// Stille Nacht an der Front (nur Spieler): In der Weihnachtszeit eines Kriegswinters schweigen die Waffen für einen Abend. Soldaten beider Seiten
// tauschen Geschenke, und der Spieler sucht für drei von ihnen das passende aus. Das senkt die Kriegsmüdigkeit und den Groll, der Krieg geht weiter.

import { addRelation } from './diplomacy';
import { jitter } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import type { GameState } from './types';

export const STILL_ROUNDS = 3, STILL_GIFTS = 4, STILL_DAYS = 8, STILL_WAR = 15, STILL_GAP = 600, STILL_YEAR = 1850, STILL_STAB = [1, 1, 2, 3] as const, STILL_REL = [4, 6, 9, 12] as const, STILL_WEARY = [0.03, 0.04, 0.06, 0.08] as const;
/** Was die drei Soldaten brauchen: 0 Schokolade, 1 Handschuhe, 2 Mundharmonika, 3 Socken; jeder etwas anderes */
export function stillNeeds(seed: number): number[] { const l = [0, 1, 2, 3], out: number[] = []; let h = (Math.imul(seed + 17, 0x9e3779b1) ^ 0x3c6ef372) >>> 0; while (out.length < STILL_ROUNDS) { h = (Math.imul(h ^ (h >>> 15), 0x85ebca77) + 0x6d2b79f5) >>> 0; out.push(...l.splice((h >>> 9) % l.length, 1)); } return out; }
/** Weihnachtszeit: 20. bis 29. Dezember, erst ab Zeiten mit Schützengräben */
export function stillSeason(s: GameState): boolean { const d = new Date(s.startDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + s.day); return d.getUTCMonth() === 11 && d.getUTCDate() >= 20 && d.getUTCDate() < 30 && d.getUTCFullYear() >= STILL_YEAR; }
export const stillOpen = (s: GameState): boolean => !!s.still && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.still.foe]?.alive && atWar(s, s.player, s.still.foe);
export function openStill(s: GameState, foe: number, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  s.still = { until: s.day + STILL_DAYS, foe, seed, picks: [] }; s.stillNext = s.day + STILL_GAP + jitter(s, 373, 200); s.events.push({ type: 'still', how: 'start', foe });
}
/** pick: Geschenk 0 bis 3, jedes nur einmal; -1: in den Gräben bleiben */
export function stillGo(s: GameState, pick: number): boolean {
  if (!stillOpen(s)) return false;
  const x = s.still!, p = s.player; if (pick === -1) { delete s.still; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick >= STILL_GIFTS || x.picks.includes(pick)) return false;
  x.picks.push(pick); if (x.picks.length < STILL_ROUNDS) return true;
  const need = stillNeeds(x.seed), n = x.picks.filter((v, i) => v === need[i]).length; delete s.still;
  addStab(s, p, STILL_STAB[n]); addRelation(s, p, x.foe, STILL_REL[n]); for (const c of [p, x.foe]) s.countries[c].weary = Math.max(0, (s.countries[c].weary ?? 0) - STILL_WEARY[n]);
  s.events.push({ type: 'still', how: 'done', foe: x.foe, n: Math.max(1, n) });
  return true;
}
export function stillStep(s: GameState): void {
  const p = s.player;
  if (s.still) { if (!stillOpen(s) || s.day > s.still.until) delete s.still; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.stillNext ?? 0) || !s.wars.length || !stillSeason(s) || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.glyph || s.raft || s.quiz || s.four || s.floe || s.coup?.night) return;
  // Der Krieg muss schon laufen; Nachbarn zuerst, denn dort liegen sich die Gräben gegenüber
  const foes = s.wars.filter((w) => (w.a === p || w.b === p) && s.day - w.start >= STILL_WAR).map((w) => (w.a === p ? w.b : w.a)).filter((c) => s.countries[c]?.alive), foe = foes.find((c) => s.stats[p].neighbors.includes(c)) ?? foes[0];
  if (foe !== undefined) openStill(s, foe);
}
