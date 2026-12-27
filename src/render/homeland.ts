// Verlorene Heimat: Im Exil gehört das Land jemand anderem. Damit man es auf der Karte wiederfindet, umrandet eine
// goldene, gestrichelte Linie das Kernland. Sie wird nur neu gezeichnet, wenn sich Zoomstufe oder Kernland ändern.
import type { Graphics } from 'pixi.js';

/** Geschlossene Umrisse aller Zellen, für die `inside` gilt, als Punkte in Zellen; Inseln unter `least` Kanten fallen weg. */
export function outlines(cells: readonly number[], W: number, least = 8): [number, number][][] {
  const own = new Set(cells), V = W + 1, next = new Map<number, number[]>();
  const edge = (a: number, b: number) => { const l = next.get(a); if (l) l.push(b); else next.set(a, [b]); };
  for (const i of own) {
    const x = i % W, y = Math.floor(i / W), a = y * V + x;
    if (!own.has(i - W)) edge(a, a + 1);
    if (x === W - 1 || !own.has(i + 1)) edge(a + 1, a + V + 1);
    if (!own.has(i + W)) edge(a + V + 1, a + V);
    if (x === 0 || !own.has(i - 1)) edge(a + V, a);
  }
  const loops: [number, number][][] = [];
  for (const start of next.keys()) {
    while (next.get(start)?.length) {
      const loop: [number, number][] = [];
      for (let v = start; ; ) {
        const to = next.get(v)?.pop();
        if (to === undefined) break;
        loop.push([((v % V) + (to % V)) / 2, (Math.floor(v / V) + Math.floor(to / V)) / 2]); // Kantenmitten: die Treppen werden zu Schrägen
        v = to;
        if (v === start) break;
      }
      if (loop.length >= least) loops.push(loop);
    }
  }
  return loops;
}

/** Zeichnet die Umrisse gestrichelt; `zoom` hält Strich und Lücken auf dem Bildschirm gleich groß. */
export function drawHomeland(g: Graphics, loops: readonly [number, number][][], cell: number, zoom: number, gold: number, ink: number): void {
  const dash = 9 / zoom, gap = 6 / zoom;
  for (const [color, width, alpha] of [[ink, 5, 0.6], [gold, 2.5, 1]] as const) {
    for (const p of loops) {
      let on = true, left = dash, [px, py] = p[0];
      g.moveTo(px * cell, py * cell);
      for (let i = 1; i <= p.length; i++) {
        const [qx, qy] = p[i % p.length], len = Math.hypot(qx - px, qy - py) * cell;
        for (let t = 0; t < len; ) {
          const step = Math.min(left, len - t); t += step; left -= step;
          const x = (px + ((qx - px) * t) / len) * cell, y = (py + ((qy - py) * t) / len) * cell;
          if (on) g.lineTo(x, y); else g.moveTo(x, y);
          if (left <= 1e-9) { on = !on; left = on ? dash : gap; if (on) g.moveTo(x, y); }
        }
        px = qx; py = qy;
      }
    }
    g.stroke({ color, width: width / zoom, alpha, cap: 'round', join: 'round' });
  }
}
