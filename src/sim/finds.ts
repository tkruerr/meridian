// Fundstücke auf der Karte (nur Spieler): Alle paar Monate taucht im eigenen Land oder vor der Küste etwas Ungewöhnliches
// auf. Wer es entdeckt und antippt, bekommt eine Kleinigkeit und füllt sein Fundbuch. Keine Meldung, keine Pause, und wer
// es übersieht, verliert nichts. Auswahl ohne Zufallsstrom, damit die übrige Welt unverändert bleibt.

import { addStab } from './realm';
import type { FindId, GameState } from './types';

export const FIND_FIRST = 25, FIND_STAY = 120, FIND_GAP = 80, FIND_SPREAD = 60, FIND_ALL_DAYS = 40, FIND_PAGE = 10, FIND_FAR = 5;
/** Nach je FIND_PAGE verschiedenen Funden gibt es FIND_ALL_DAYS Tageseinnahmen extra.
 *  gold in Tageseinnahmen, stab in Punkten, mood für Volk oder Handel. */
export const FINDS: Record<FindId, { sea?: boolean; gold?: number; stab?: number; mood?: 'people' | 'trade' }> = {
  balloon: { stab: 2 }, chest: { gold: 10 }, sheep: { mood: 'people' }, ufo: { gold: 6 }, bones: { gold: 5, stab: 1 }, kite: { stab: 2 },
  bottle: { sea: true, gold: 6 }, whale: { sea: true, stab: 2 }, duck: { sea: true, mood: 'people' }, wreck: { sea: true, gold: 12 },
  gnome: { stab: 2 }, piano: { mood: 'people' }, sock: { gold: 3, stab: 1 }, booth: { mood: 'trade' }, shroom: { stab: 2 }, key: { gold: 9 }, robot: { gold: 6, stab: 1 },
  turtle: { sea: true, stab: 2 }, islet: { sea: true, mood: 'trade' }, crate: { sea: true, mood: 'people' },
};
export const FIND_IDS = Object.keys(FINDS) as FindId[], FIND_MOOD = 6;

const hash = (a: number, b: number): number => {
  let h = Math.imul(a + 0x3d1, 0x9e3779b1) ^ Math.imul(b + 0x9a7, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return (h ^ (h >>> 13)) >>> 0;
};
/** Eine Zelle rund um die Hauptstadt: eigenes Land oder offenes Wasser in Sichtweite; -1, wenn nichts passt. Zuerst mit Abstand
 *  zur Hauptstadt, damit das Bild weder sie noch ihre Armeen verdeckt; nur in winzigen Ländern auch dicht daneben. */
function place(s: GameState, sea: boolean, seed: number): number {
  const p = s.player, cap = s.countries[p].capital, x0 = cap % s.W, y0 = (cap / s.W) | 0;
  for (let j = 0; j < 320; j++) {
    const i = j % 160, h = hash(seed, i), r = 3 + (i / 160) * 22, x = (x0 + Math.round((((h & 1023) / 1023) * 2 - 1) * r) + s.W) % s.W, y = y0 + Math.round(((((h >>> 10) & 1023) / 1023) * 2 - 1) * r);
    if (y < 1 || y >= s.H - 1) continue;
    if (j < 160 && Math.hypot(Math.min(Math.abs(x - x0), s.W - Math.abs(x - x0)), y - y0) < FIND_FAR) continue;
    const c = y * s.W + x;
    if (sea ? s.terrain[c] === 0 && s.terrain[c - s.W] === 0 && s.terrain[c + s.W] === 0 : s.terrain[c] !== 0 && s.owner[c] === p && c !== cap) return c;
  }
  return -1;
}
export const findGold = (s: GameState, id: FindId): number => (FINDS[id].gold ?? 0) * Math.max(0.05, s.stats[s.player].income);
export function findStep(s: GameState): void {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile) { if (s.finds?.now) delete s.finds.now; return; }
  const f = (s.finds ??= { next: s.day + FIND_FIRST, got: [] });
  if (f.now) { if (s.day <= f.now.until) return; delete f.now; f.next = s.day + FIND_GAP; return; }
  if (s.day < f.next) return;
  // Was noch im Fundbuch fehlt, kommt zuerst
  const at = hash(s.day, p);
  for (const pool of [FIND_IDS.filter((x) => !f.got.includes(x)), FIND_IDS]) for (let i = 0; i < pool.length; i++) {
    const id = pool[(at + i) % pool.length], cell = place(s, !!FINDS[id].sea, s.day);
    if (cell >= 0) { f.now = { id, cell, until: s.day + FIND_STAY }; return; }
  }
  f.next = s.day + FIND_GAP;
}
export function takeFind(s: GameState): boolean {
  const f = s.finds, p = s.player;
  if (!f?.now || !s.countries[p]?.alive || s.exile) return false;
  const { id } = f.now, w = FINDS[id], k = s.countries[p], had = f.got.length;
  k.treasury += findGold(s, id);
  if (w.stab) addStab(s, p, w.stab);
  if (w.mood && s.factions?.mood) s.factions.mood[w.mood] = Math.min(100, s.factions.mood[w.mood] + FIND_MOOD);
  if (!f.got.includes(id)) f.got.push(id);
  if (f.got.length > had && f.got.length % FIND_PAGE === 0) k.treasury += FIND_ALL_DAYS * Math.max(0.05, s.stats[p].income);
  delete f.now;
  f.next = s.day + FIND_GAP + (hash(s.day, p + 3) % FIND_SPREAD);
  return true;
}
