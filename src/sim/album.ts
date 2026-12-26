// Jahreszeiten-Album (nur Spieler): Eisstockschießen, Ostereier, Limonadenstand und Kürbisfest kleben je ein Bild ins Album. Wer in gut einem Jahr alle vier
// mitmacht, egal mit welchem Ergebnis, wird gefeiert. Danach ist das Album wieder leer. Ohne Zufallsstrom.

import { addStab } from './realm';
import type { GameState } from './types';

export const ALBUM_IDS = ['curl', 'egg', 'soda', 'gourd'] as const;
export type AlbumId = (typeof ALBUM_IDS)[number];
export const ALBUM_DAYS = 400, ALBUM_STAB = 5, ALBUM_PAY = 8;
/** Bilder, die noch gelten: Zu alte verblassen, dann muss man sie neu sammeln */
export const albumHave = (s: GameState): AlbumId[] => ALBUM_IDS.filter((id) => s.day - (s.album?.got[id] ?? -ALBUM_DAYS) < ALBUM_DAYS);
export const albumFull = (s: GameState): boolean => s.album?.full === s.day;
/** Nach einem Befehl des Spielers: neue Ereignisse ab `from` durchsehen */
export function noteAlbum(s: GameState, from: number): void {
  for (const e of s.events.slice(from)) {
    const id = ALBUM_IDS.find((k) => k === e.type); if (!id || !('how' in e) || e.how !== 'done') continue;
    const a = (s.album ??= { got: {} }); a.got[id] = s.day; if (albumHave(s).length < ALBUM_IDS.length) return;
    const gold = Math.max(0, s.stats[s.player].income) * ALBUM_PAY; a.got = {}; a.full = s.day; addStab(s, s.player, ALBUM_STAB); s.countries[s.player].treasury += gold; s.events.splice(from, 0, { type: 'album', gold }); return;
  }
}
