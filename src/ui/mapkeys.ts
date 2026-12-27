// Karte mit der Tastatur bewegen: Pfeiltasten schieben, Plus und Minus zoomen. Solange eine Taste gehalten wird, läuft die Karte weiter.

export type MapKey = 'left' | 'right' | 'up' | 'down' | 'in' | 'out';
/** Welche Bewegung zu einer Taste gehört. Plus und Minus nach dem Zeichen, damit jede Tastaturbelegung passt. */
export function mapKey(key: string, code = ''): MapKey | null {
  switch (key) {
    case 'ArrowLeft': return 'left';
    case 'ArrowRight': return 'right';
    case 'ArrowUp': return 'up';
    case 'ArrowDown': return 'down';
    case '+': case '=': return 'in';
    case '-': case '_': return 'out';
  }
  return code === 'NumpadAdd' ? 'in' : code === 'NumpadSubtract' ? 'out' : null;
}

const SLOW = 380, FAST = 1300, RAMP_MS = 500; // Bildpunkte je Sekunde: ein Antippen rückt wenig, Halten wird schneller
const ZOOM = 1.6; // Zoomstufe je Sekunde als Exponent
const TAP_MS = 90; // auch ein sehr kurzer Druck bewegt die Karte sichtbar

export class MapKeys {
  private held = new Map<MapKey, number>(); // wie lange schon gehalten
  private due = new Map<MapKey, number>(); // losgelassen, aber noch nicht lange genug gelaufen
  press(k: MapKey): void { if (!this.held.has(k)) this.held.set(k, 0); this.due.delete(k); }
  lift(k: MapKey): void { const v = this.held.get(k); if (v === undefined) return; this.held.delete(k); if (v < TAP_MS) this.due.set(k, v); }
  drop(): void { this.held.clear(); this.due.clear(); }
  /** Bewegung für ein Bild von `ms` Dauer: Verschiebung in Bildpunkten und Zoomfaktor. Null, wenn nichts zu tun ist. */
  step(ms: number): { dx: number; dy: number; zoom: number } | null {
    if (!this.held.size && !this.due.size) return null;
    const on = new Map<MapKey, number>();
    for (const [k, v] of this.held) { on.set(k, ms); this.held.set(k, v + ms); }
    for (const [k, v] of this.due) { const run = Math.min(ms, TAP_MS - v); on.set(k, run); if (v + ms >= TAP_MS) this.due.delete(k); else this.due.set(k, v + ms); }
    const long = Math.max(0, ...this.held.values()), pace = (SLOW + (FAST - SLOW) * Math.min(1, long / RAMP_MS)) / 1000;
    const go = (k: MapKey) => on.get(k) ?? 0;
    let dx = (go('right') - go('left')) * pace, dy = (go('down') - go('up')) * pace;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; } // schräg nicht schneller als gerade
    return { dx, dy, zoom: Math.exp((ZOOM * (go('in') - go('out'))) / 1000) };
  }
}
