// Winter auf der jeweiligen Halbkugel, für Stadtansichten und Kriegsmeldungen. Die Karte rechnet ihren Schnee selbst.

import { dateOf, type GameState } from '../sim';
import { cellLat } from '../sim/grid';

const SNOW_LAT = 44; // ab dieser Breite liegt im Winter Schnee

export function snowy(s: GameState, cell: number): boolean {
  const lat = cellLat((cell / s.W) | 0, s.H), month = +dateOf(s).slice(5, 7);
  return Math.abs(lat) > SNOW_LAT && (lat > 0 ? month === 12 || month < 3 : month > 5 && month < 9);
}
