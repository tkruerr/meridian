// Reporter beim Zuschauen: Er wählt aus, was die Kamera als Nächstes zeigt. Wichtiges geht vor, und jedes Bild steht lange genug.

export interface Scene { text: string; day: number; weight: number; cell: number; /** zweiter Ort, der mit ins Bild soll */ other?: number }

/** Wie sehenswert ein Ereignis ist; was fehlt, bekommt kein eigenes Bild. */
export const WEIGHT: Record<string, number> = { eliminated: 5, capital: 5, annexed: 4, strike: 4, war: 3, revolt: 3, wonder: 2, peace: 1 };
export const SHOT_MS = 8000, CALM_AFTER_MS = 20000, HANDS_MS = 20000, OLD_DAYS = 60;

export class Reporter {
  on = true;
  now: Scene | null = null;
  private since = -Infinity;
  private hands = -Infinity;
  private queue: Scene[] = [];
  /** Ein Ereignis zur Auswahl stellen. */
  offer(x: Scene): void { this.queue.push(x); if (this.queue.length > 40) this.queue.shift(); }
  /** Der Zuschauer bewegt die Karte selbst: eine Weile nicht dazwischenfahren. */
  touch(now: number): void { this.hands = now; }
  /** Neue Partie. */
  reset(): void { this.queue = []; this.now = null; this.since = this.hands = -Infinity; }
  /**
   * Das nächste Bild, falls jetzt eines dran ist. `fight` nennt ein laufendes Gefecht, wenn nichts gemeldet ist.
   * `null` heißt: alles bleibt, wie es ist. `'world'` heißt: Es ist ruhig, zurück zur Übersicht.
   */
  next(now: number, day: number, fight: () => Scene | null): Scene | 'world' | null {
    if (!this.on || now - this.since < SHOT_MS || now - this.hands < HANDS_MS) return null;
    this.queue = this.queue.filter((x) => day - x.day <= OLD_DAYS && day >= x.day);
    let best = -1;
    this.queue.forEach((x, i) => { if (best < 0 || x.weight >= this.queue[best].weight) best = i; });
    let shot = best < 0 ? null : this.queue.splice(best, 1)[0];
    if (!shot) { const f = fight(); if (f && f.cell !== this.now?.cell) shot = f; else if (f) { this.since = now; return null; } }
    if (shot) {
      const { cell, day: when } = shot;
      this.queue = this.queue.filter((x) => x.cell !== cell || Math.abs(x.day - when) > 5); // derselbe Vorgang am selben Ort: nicht zweimal zeigen
      this.now = shot; this.since = now; return shot;
    }
    if (this.now && now - this.since > CALM_AFTER_MS) { this.now = null; this.since = now; return 'world'; }
    return null;
  }
}
