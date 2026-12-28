// Freiwillige: Ein Bot, der einem Freund im Krieg beisteht, aber keine Front mit dem Gegner findet, hilft trotzdem. Jeden Monat
// schickt er Männer und, wenn seine Kasse voll ist, Gold. Ohne Zufallsstrom.

import { enemiesOf, findWar } from './state';
import type { Country, GameState, War } from './types';

export const VOL_WAIT = 30, VOL_MEN = 0.08, VOL_MOST = 8000, VOL_RICH = 60, VOL_GOLD = 8, VOL_SHARE = 20;
/** Männer aus dem Ausland gehen auch über die eigene Obergrenze hinaus, sonst verfielen sie bei voller Reserve am nächsten Tag. */
export function addMen(c: Country, n: number): void { if (n > 0) { c.manpower += n; c.guests = (c.guests ?? 0) + n; } }
/** Was davon noch über der Obergrenze liegt. Ist es verbraucht, gilt wieder nur die eigene Grenze. */
export function guestMen(c: Country, cap: number): number {
  if (!c.guests) return 0;
  const left = Math.min(c.guests, Math.max(0, c.manpower - cap));
  if (left > 0) c.guests = left; else delete c.guests;
  return left;
}
/** Steht der Helfer noch ohne Front da? */
export function idleHelp(s: GameState, w: War): boolean {
  const h = w.help;
  return h !== undefined && w.a !== s.player && w.hot === undefined && s.day - w.start >= VOL_WAIT && !s.stats[w.a].neighbors.includes(w.b)
    && s.countries[w.a].alive && s.countries[h].alive && !!findWar(s, h, w.b);
}
export function volunteerStep(s: GameState): void {
  if (!s.cities || s.day % 30 !== 19) return;
  const sent = new Set<string>(); // wer gegen mehrere Gegner hilft, schickt trotzdem nur einmal
  for (const w of s.wars) {
    if (!idleHelp(s, w)) continue;
    const by = s.countries[w.a], to = s.countries[w.help!], key = `${w.a}-${w.help}`;
    // Wer selbst angegriffen ist, braucht seine Leute daheim
    if (sent.has(key) || enemiesOf(s, w.a).some((e) => s.stats[w.a].neighbors.includes(e))) continue;
    sent.add(key);
    const inc = Math.max(0, s.stats[w.a].income), men = Math.floor(Math.max(0, Math.min(VOL_MOST, by.manpower * VOL_MEN)));
    const gold = by.treasury > VOL_RICH * inc ? Math.min(VOL_GOLD * inc, VOL_SHARE * Math.max(0, s.stats[w.help!].income)) : 0;
    by.manpower -= men; addMen(to, men);
    by.treasury -= gold; to.treasury += gold;
    // Nur die erste Hilfe wird gemeldet, danach kommt sie still
    if (w.help === s.player && men >= 1000 && s.day - w.start < VOL_WAIT + 30) s.events.push({ type: 'volunteers', by: w.a, men, foe: w.b });
  }
}
