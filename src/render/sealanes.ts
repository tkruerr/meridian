// Handelswege über See: Zu jedem Handel zwischen zwei Küstenländern gehört eine Route, auf der Frachter fahren.
// Reine Anzeige; die Simulation kennt keine einzelnen Schiffe.

import type { Graphics } from 'pixi.js';
import { harborCell, type GameState } from '../sim';

const STEP = 2; // die Wegsuche läuft auf einem halb so feinen Raster
const MAX_LANES = 16;
export interface Lane { key: string; mine: boolean; pts: Float32Array; len: Float32Array }

export class SeaLanes {
  lanes: Lane[] = [];
  private paths = new Map<string, { pts: Float32Array; len: Float32Array } | null>();
  private sea: Uint8Array | null = null;
  private wanted: { key: string; mine: boolean; from: number; to: number }[] = [];
  private stamp = '';
  constructor(private cell: number) {}

  /** Rechnet höchstens einen neuen Weg je Aufruf, damit kein Bild stockt. */
  update(s: GameState): void {
    const stamp = `${s.trades?.length ?? 0}|${Math.floor(s.day / 15)}|${s.player}`;
    if (stamp !== this.stamp) { this.stamp = stamp; this.plan(s); }
    const next = this.wanted.find((w) => !this.paths.has(w.key));
    if (next) { this.paths.set(next.key, this.route(s, next.from, next.to)); this.collect(); }
  }

  private plan(s: GameState): void {
    const port = new Map<number, number>();
    const harbor = (c: number): number => {
      let v = port.get(c);
      if (v === undefined) {
        v = -1;
        let best = 0;
        (s.cities ?? []).forEach((q, i) => {
          if (s.owner[q.cell] !== c) return;
          const worth = q.pop * (q.b.port ? 4 : 1);
          if (worth > best) { const h = harborCell(s, i); if (h >= 0) { best = worth; v = h; } }
        });
        port.set(c, v);
      }
      return v;
    };
    const seen = new Set<string>(), p = s.player;
    this.wanted = [];
    for (const t of [...(s.trades ?? [])].sort((x, y) => Number(y.a === p || y.b === p) - Number(x.a === p || x.b === p))) {
      if (this.wanted.length >= MAX_LANES) break;
      const from = harbor(t.a), to = harbor(t.b), key = `${Math.min(from, to)}|${Math.max(from, to)}`;
      if (from < 0 || to < 0 || from === to || seen.has(key)) continue;
      seen.add(key);
      this.wanted.push({ key, mine: t.a === p || t.b === p, from, to });
    }
    if (this.paths.size > 200) this.paths.clear();
    this.collect();
  }

  private collect(): void {
    this.lanes = this.wanted.flatMap((w) => { const r = this.paths.get(w.key); return r ? [{ key: w.key, mine: w.mine, ...r }] : []; });
  }

  /** Breitensuche über das Meer, danach geglättet. null: kein Seeweg. */
  private route(s: GameState, from: number, to: number): { pts: Float32Array; len: Float32Array } | null {
    const w = Math.ceil(s.W / STEP), h = Math.ceil(s.H / STEP);
    if (!this.sea) {
      this.sea = new Uint8Array(w * h);
      for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) if (!s.terrain[y * s.W + x]) this.sea[(y >> 1) * w + (x >> 1)] = 1;
    }
    const sea = this.sea, at = (c: number) => (Math.floor(c / s.W) >> 1) * w + ((c % s.W) >> 1), a = at(from), b = at(to);
    const prev = new Int32Array(w * h).fill(-1), queue = new Int32Array(w * h);
    let head = 0, tail = 0;
    queue[tail++] = b; prev[b] = b;
    // erst gerade, dann schräge Nachbarn: so bleiben die Wege ruhig
    while (head < tail && prev[a] < 0) {
      const i = queue[head++], x = i % w, y = (i / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        const j = yy * w + ((x + dx + w) % w);
        if (!sea[j] || prev[j] >= 0) continue;
        prev[j] = i; queue[tail++] = j;
      }
    }
    if (prev[a] < 0) return null;
    const xs: number[] = [], ys: number[] = [];
    let shift = 0, last = -1;
    for (let i = a; ; i = prev[i]) {
      const x = i % w;
      if (last >= 0 && Math.abs(x - last) > w / 2) shift += x < last ? w : -w; // über die Datumsgrenze
      last = x;
      xs.push(x + shift); ys.push((i / w) | 0);
      if (i === b) break;
    }
    if (xs.length < 6) return null;
    const free = (x: number, y: number) => sea[Math.round(y) * w + ((Math.round(x) % w) + w) % w] === 1;
    for (let k = 0; k < 4; k++) { straighten(xs, ys, free); xs.reverse(); ys.reverse(); } // von beiden Enden aus
    for (let pass = 0; pass < 24; pass++) for (const v of [xs, ys]) { const o = v.slice(); for (let i = 1; i < v.length - 1; i++) v[i] = (o[i - 1] + o[i] * 2 + o[i + 1]) / 4; }
    const n = xs.length, pts = new Float32Array(n * 2), len = new Float32Array(n), k = this.cell * STEP;
    for (let i = 0; i < n; i++) { pts[i * 2] = (xs[i] + 0.5) * k; pts[i * 2 + 1] = (ys[i] + 0.5) * k; if (i) len[i] = len[i - 1] + Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]); }
    return { pts, len };
  }
}

/** Zieht den Weg zwischen den Landspitzen gerade, damit er nicht dem Raster folgt. */
function straighten(xs: number[], ys: number[], free: (x: number, y: number) => boolean): void {
  const clear = (i: number, j: number) => {
    const n = Math.ceil(Math.max(Math.abs(xs[j] - xs[i]), Math.abs(ys[j] - ys[i])));
    for (let k = 1; k < n; k++) if (!free(xs[i] + ((xs[j] - xs[i]) * k) / n, ys[i] + ((ys[j] - ys[i]) * k) / n)) return false;
    return true;
  };
  const ox: number[] = [], oy: number[] = [], last = xs.length - 1;
  for (let i = 0; i < last;) {
    let j = last;
    while (j > i + 1 && !clear(i, j)) j -= Math.max(1, (j - i) >> 4);
    j = Math.max(j, i + 1);
    const n = Math.max(1, Math.round(Math.hypot(xs[j] - xs[i], ys[j] - ys[i])));
    for (let k = 0; k < n; k++) { ox.push(xs[i] + ((xs[j] - xs[i]) * k) / n); oy.push(ys[i] + ((ys[j] - ys[i]) * k) / n); }
    i = j;
  }
  ox.push(xs[last]); oy.push(ys[last]);
  xs.splice(0, xs.length, ...ox); ys.splice(0, ys.length, ...oy);
}

/** Punkt und Richtung nach d Weltkoordinaten auf der Route. */
function along(l: Lane, d: number): [number, number, number] {
  let lo = 1, hi = l.len.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (l.len[m] < d) lo = m + 1; else hi = m; }
  const p = l.pts, i = lo * 2, k = (d - l.len[lo - 1]) / Math.max(1e-6, l.len[lo] - l.len[lo - 1]);
  return [p[i - 2] + (p[i] - p[i - 2]) * k, p[i - 1] + (p[i + 1] - p[i - 1]) * k, Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2])];
}

/** Gepunktete Wege und Frachter. u = ein Bildpunkt in Weltkoordinaten, width = Kartenbreite. */
export function drawLanes(g: Graphics, lanes: Lane[], u: number, time: number, view: { x: number; y: number; width: number; height: number }, width: number): void {
  const ink = 0x0b1624, k = Math.min(2.2, 1.15 + 0.4 / u ** 0.7);
  let ships = 0;
  for (const l of lanes) {
    const total = l.len[l.len.length - 1], color = l.mine ? 0xe6b93f : 0xb9d3cd;
    const seen = (x: number, y: number) => x > view.x && x < view.x + view.width && y > view.y && y < view.y + view.height;
    const wrap = (x: number) => ((x % width) + width) % width;
    const gap = 9 * u;
    let dots = 0;
    // Stück für Stück: Abschnitte außerhalb des Bildes kosten nur einen Vergleich
    for (let i = 1; i < l.len.length && dots < 400; i++) {
      const a = l.len[i - 1], b = Math.min(l.len[i], total - gap), long = l.len[i] - a, ax = l.pts[i * 2 - 2], ay = l.pts[i * 2 - 1], mx = wrap(ax);
      if (long <= 0 || ay < view.y - long || ay > view.y + view.height + long || mx < view.x - long || mx > view.x + view.width + long) continue;
      for (let d = Math.max(1, Math.ceil(a / gap)) * gap; d < b && dots < 400; d += gap) {
        const k = (d - a) / long, x = wrap(ax + (l.pts[i * 2] - ax) * k), y = ay + (l.pts[i * 2 + 1] - ay) * k;
        if (seen(x, y)) { g.circle(x, y, (l.mine ? 1.25 : 0.95) * u); dots++; }
      }
    }
    if (dots) g.fill({ color, alpha: l.mine ? 0.6 : 0.32 });
    const count = Math.max(1, Math.min(4, Math.round(total / 900)));
    for (let i = 0; i < count * 2 && ships < 60; i++) {
      const back = i % 2 === 1, phase = ((time * 7) / total + i / (count * 2) + (l.key.length * 0.13)) % 1;
      const [x0, y, w0] = along(l, (back ? 1 - phase : phase) * total), x = wrap(x0), w = back ? w0 + Math.PI : w0;
      if (!seen(x, y)) continue;
      ships++;
      const c = Math.cos(w) * u * k, n = Math.sin(w) * u * k;
      const P = (v: number[]) => { const o: number[] = []; for (let j = 0; j < v.length; j += 2) o.push(x + v[j] * c - v[j + 1] * n, y + v[j] * n + v[j + 1] * c); return o; };
      g.poly(P([-5, 0, -13, 2.6, -13, -2.6])).fill({ color: 0xd5e8ea, alpha: 0.35 });
      g.poly(P([6.5, 0, 3.6, 2, -5, 2, -5, -2, 3.6, -2])).fill({ color: ink }).stroke({ color: 0xf4efe3, width: 0.8 * u, alpha: 0.9 });
      g.poly(P([2.8, 1, -2.4, 1, -2.4, -1, 2.8, -1])).fill({ color: l.mine ? 0xe6b93f : 0xe08a4c });
    }
  }
}
