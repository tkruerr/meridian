/** Lage der Karte auf einer Achse: Ist sie größer als der freie Bereich von a bis b, bleibt kein Rand leer; ist sie kleiner, steht sie mittig. */
export function holdSpan(at: number, size: number, a: number, b: number): number {
  return size <= b - a ? (a + b - size) / 2 : Math.min(a, Math.max(b - size, at));
}
