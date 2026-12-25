// Kartenzusätze (Städte, Rohstoffe, Gelände) an ein Spiel hängen: beim Start und bei alten Spielständen nach dem Laden.
import type { City, GameState, Scenario } from './types';

export function attachWorld(s: GameState, scn: Scenario): boolean {
  if (s.cities || !scn.cities || scn.width !== s.W || scn.height !== s.H) return false;
  s.cities = scn.cities.map(([de, en, cell, pop]): City => ({ de, en, cell, pop, b: {} }));
  s.deposits = (scn.deposits ?? []).map(([r, c]) => [r, c] as [number, number]);
  if (scn.relief) s.relief = scn.relief.slice();
  return true;
}
