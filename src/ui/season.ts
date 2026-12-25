// Winter auf der jeweiligen Halbkugel, für Stadtansichten und Kriegsmeldungen. Die Karte rechnet ihren Schnee selbst.

import { dateOf, type GameState } from '../sim';
import { cellLat } from '../sim/grid';

const SNOW_LAT = 44; // ab dieser Breite liegt im Winter Schnee

export function snowy(s: GameState, cell: number): boolean {
  const lat = cellLat((cell / s.W) | 0, s.H), month = +dateOf(s).slice(5, 7);
  return Math.abs(lat) > SNOW_LAT && (lat > 0 ? month === 12 || month < 3 : month > 5 && month < 9);
}

/** Große Trockengebiete als Kästen: West, Ost, Süd, Nord (Sahara, Arabien bis Iran, Kernasien, Gobi, Inneres Australien, Namib und Kalahari). */
const DRY = [[-17, 36, 14.5, 33], [36, 60, 13, 36], [54, 68, 35, 44], [76, 112, 37, 46], [115, 143, -32, -18], [13, 25, -28, -18]];
export function dusty(s: GameState, cell: number): boolean {
  const lat = cellLat((cell / s.W) | 0, s.H), lon = ((cell % s.W) * 360) / s.W - 180;
  return DRY.some(([w, e, a, b]) => lon >= w && lon <= e && lat >= a && lat <= b);
}
