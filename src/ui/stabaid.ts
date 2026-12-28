// Was drückt die Stabilität am meisten, und was hilft dagegen? Ein Satz unter der Anzeige im Fenster „Staat“.
import { enemiesOf, stabTarget, type GameState } from '../sim';

const FINE = 60, SMALL = -3; // ab dem Normalwert oder bei kleinen Abzügen braucht niemand einen Rat
const TOPIC: Record<string, string> = { policy: 'stab', weary: 'weary', weary0: 'weary', over: 'land', occ: 'land', food: 'trade', debt: 'gold', blockade: 'stab', trust: 'stab' };

/** Der größte Abzug mit Textschlüssel und Thema der Spielhilfe, oder nichts, wenn alles in Ordnung ist. */
export function stabAid(s: GameState, p: number): { part: string; key: string; topic: string } | null {
  const tg = stabTarget(s, p);
  if (tg.value >= FINE) return null;
  const worst = tg.parts.filter((x) => TOPIC[x.key]).sort((a, b) => a.v - b.v)[0];
  if (!worst || worst.v > SMALL) return null;
  // Müde mitten im Krieg braucht einen anderen Rat als müde im Frieden
  const key = worst.key === 'weary' && !enemiesOf(s, p).length ? 'weary0' : worst.key;
  return { part: worst.key, key: 'sth_' + key, topic: TOPIC[key] };
}
