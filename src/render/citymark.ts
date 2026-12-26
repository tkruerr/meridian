// Kennzahl für alles, was die Städte-Ebene zeigt. Nur wenn sie sich ändert, wird die Ebene neu gezeichnet: Eine Grenze, die
// irgendwo in der Welt um ein Feld rückt, ändert an den Städten nichts.
import { foundStage, hasStraits, isShut, NONE, roleActive, STRAIT_IDS, straitOwner, type GameState } from '../sim';

const LEVELS = ['factory', 'barracks', 'fort', 'university', 'port', 'airbase'] as const;

/** seen: von nah, nur diese Orte sind mit allen Häusern im Bild. Ohne seen: von fern, dann zählen nur Besitz, Festungen und eigene Baustellen. */
export function cityMark(s: GameState, seen?: (cell: number) => boolean): number {
  let h = 2166136261;
  const mix = (v: number) => { h = Math.imul(h ^ v, 16777619); };
  for (const c of s.cities ?? []) {
    if (seen && !seen(c.cell)) continue;
    const o = s.owner[c.cell], land = o === NONE ? undefined : s.countries[o];
    mix(o * 4 + (land?.capital === c.cell ? 2 : 0) + (c.job && (seen || o === s.player) ? 1 : 0));
    if (seen) for (const b of LEVELS) mix(c.b[b] ?? 0); else mix(c.b.fort ?? 0);
    mix(Math.round(Math.log2(Math.max(1, c.pop)) * (seen ? 10 : 3))); // Wachstum zählt erst, wenn man es sieht
    if (c.grow !== undefined) mix(100 + foundStage(c));
    if (c.role) { for (let i = 0; i < c.role.length; i++) mix(c.role.charCodeAt(i)); mix(roleActive(s, c) ? 1 : 0); }
  }
  if (seen) s.countries.forEach((c, id) => { if (c.wonders?.length) mix(id * 64 + c.wonders.length); if (c.wonder) mix(id * 64 + 63); });
  for (const w of s.walls ?? []) { mix(w.works.length); for (const c of w.cells) mix(s.owner[c] === s.player ? 1 : 0); }
  for (const b of s.bases ?? []) { mix(b.city); mix(b.ready <= s.day ? 1 : 0); }
  if (hasStraits(s) && s.player >= 0) for (const id of STRAIT_IDS) mix(straitOwner(s, id) === s.player ? 1 : isShut(s, id, s.player) ? 2 : 0);
  return h >>> 0;
}
