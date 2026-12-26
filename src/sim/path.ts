import { SEA_PATH_COST } from './balance';
import { atWar, hasAccess } from './state';
import { NONE as NO_ONE, type GameState } from './types';
import { GATES, gateAt, gateOpen, hasStraits } from './strait';
import { wallCosts } from './wall';

export const NAVAL = -2;
/** Kennung einer Flotte dieses Landes in der Wegsuche: Meerengen sind nicht für jeden offen. */
export const navalOf = (owner: number): number => NAVAL - owner;
const NONE = NO_ONE, SEA = SEA_PATH_COST; // lokal: In der Suche ist ein importierter Wert im Testlauf spürbar langsamer
const HURRY = 1.3, PROBE_AFTER = 1500, PROBE_CELLS = 4000;

/** Zellen der Meerengen, durch die dieses Land gerade fahren darf. */
function gatesFor(s: GameState, who: number, all: boolean): Set<number> {
  const out = new Set<number>();
  if (hasStraits(s)) for (const id of Object.keys(GATES) as (keyof typeof GATES)[]) if (all || gateOpen(s, id, who)) for (const c of GATES[id]!) out.add(c);
  return out;
}

/**
 * A*-Wegsuche auf dem Raster. Armeen dürfen eigenes Gebiet, Gebiet von Kriegsgegnern und
 * Verbündeten (auch Lehnsherr und Vasall), herrenloses Land und das Meer (Truppentransport) betreten – nicht aber neutrale Länder.
 */
export class PathFinder {
  private g: Float32Array;
  private from: Int32Array;
  private stamp: Uint32Array;
  private closed: Uint32Array;
  private gen = 0;
  private heapNodes: Int32Array;
  private heapPrio: Float32Array;
  private heapSize = 0;
  private may = new Uint8Array(0);
  private flood = new Int32Array(PROBE_CELLS);
  private probed: Uint32Array;

  constructor(private N: number) {
    this.g = new Float32Array(N);
    this.from = new Int32Array(N);
    this.stamp = new Uint32Array(N);
    this.closed = new Uint32Array(N);
    this.probed = new Uint32Array(N);
    this.heapNodes = new Int32Array(N * 2);
    this.heapPrio = new Float32Array(N * 2);
  }

  /** `who` = navalOf(Land): Kriegsschiffe, die nur auf dem Meer und durch Meerengen fahren. */
  static passable(s: GameState, cell: number, who: number): boolean {
    if (PathFinder.enters(s, cell, who)) return true;
    const gate = gateAt(s, cell);
    return !!gate && gateOpen(s, gate, who <= NAVAL ? NAVAL - who : who);
  }
  /** Darf dort jemand bleiben? In fremden Meerengen nicht: Sie sind nur Durchfahrt. */
  private static enters(s: GameState, cell: number, who: number): boolean {
    if (s.terrain[cell] === 0) return true;
    if (who <= NAVAL) return false;
    const o = s.owner[cell];
    return o === NONE || o === who || atWar(s, who, o) || hasAccess(s, who, o);
  }

  /** Liefert die Zellfolge ohne die Startzelle, oder null. `forced`: als stünden alle Meerengen offen. */
  find(s: GameState, start: number, goal: number, who: number, maxExpand = 120000, forced = false): number[] | null {
    if (start === goal) return [];
    if (!PathFinder.enters(s, goal, who)) return null;
    const { W, H } = s;
    const gen = ++this.gen;
    if (gen === 0xffffffff) {
      this.stamp.fill(0);
      this.closed.fill(0);
      this.probed.fill(0);
      this.gen = 1;
    }
    const gx = goal % W;
    const gy = Math.floor(goal / W);
    // Bots suchen zielstrebiger: höchstens HURRY-mal so lange Wege, dafür nur ein Bruchteil der Felder
    const hurry = maxExpand < 120000 ? HURRY : 1;
    const h = (i: number) => {
      let dx = Math.abs((i % W) - gx);
      if (dx > W / 2) dx = W - dx;
      const dy = Math.abs(Math.floor(i / W) - gy);
      return hurry * (Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy));
    };
    this.heapSize = 0;
    this.stamp[start] = this.gen;
    this.g[start] = 0;
    this.from[start] = -1;
    this.push(start, h(start));
    // Durchgangsrecht je Besitzer nur einmal nachschlagen: Die Suche fragt es zigtausendfach ab
    const n = s.countries.length, terrain = s.terrain, owner = s.owner, land = who > NAVAL, gates = gatesFor(s, land ? who : NAVAL - who, forced);
    if (this.may.length !== n) this.may = new Uint8Array(n);
    const may = this.may;
    may.fill(0); // 0: noch nicht nachgeschlagen, 1: ja, 2: nein
    const ask = (o: number) => (may[o] = o === who || atWar(s, who, o) || hasAccess(s, who, o) ? 1 : 2);
    const open = (i: number) => terrain[i] === 0 || (land && (owner[i] === NONE || (may[owner[i]] || ask(owner[i])) === 1)) || gates.has(i);
    const wall = wallCosts(s, who);
    let expanded = 0;
    while (this.heapSize > 0) {
      const cur = this.pop();
      if (this.closed[cur] === this.gen) continue;
      this.closed[cur] = this.gen;
      if (cur === goal) return this.reconstruct(goal);
      if (++expanded > maxExpand) return null;
      // Lange Suche: Liegt das Ziel in einem abgeschlossenen Gebiet, bricht sie hier ab, statt alles abzugrasen
      if (expanded === PROBE_AFTER && this.sealed(s, start, goal, open)) return null;
      const gc = this.g[cur], x = cur % W, row = cur - x;
      const l = x === 0 ? W - 1 : x - 1, r = x === W - 1 ? 0 : x + 1;
      const up = row === 0 ? -1 : row - W, down = row + W >= W * H ? -1 : row + W;
      const oL = open(row + l), oR = open(row + r), oU = up >= 0 && open(up + x), oD = down >= 0 && open(down + x);
      for (let k = 0; k < 8; k++) {
        let nb = -1, diag = false;
        // keine diagonalen Sprünge über Landecken neutraler Länder
        switch (k) {
          case 0: if (oU && oL) { nb = up + l; diag = true; } break;
          case 1: if (oU) nb = up + x; break;
          case 2: if (oU && oR) { nb = up + r; diag = true; } break;
          case 3: if (oL) nb = row + l; break;
          case 4: if (oR) nb = row + r; break;
          case 5: if (oD && oL) { nb = down + l; diag = true; } break;
          case 6: if (oD) nb = down + x; break;
          default: if (oD && oR) { nb = down + r; diag = true; }
        }
        if (nb < 0 || this.closed[nb] === this.gen || (diag && !open(nb))) continue;
        let cost = diag ? Math.SQRT2 : 1;
        if (terrain[nb] === 0) cost *= SEA;
        else if (wall) cost += wall(nb);
        const ng = gc + cost;
        if (this.stamp[nb] !== this.gen || ng < this.g[nb]) {
          this.stamp[nb] = this.gen;
          this.g[nb] = ng;
          this.from[nb] = cur;
          this.push(nb, ng + h(nb));
        }
      }
    }
    return null;
  }

  /** Ist das Ziel von einem kleinen Gebiet umschlossen, in dem der Start nicht liegt? Flutet vom Ziel aus höchstens PROBE_CELLS Zellen. */
  private sealed(s: GameState, start: number, goal: number, open: (i: number) => boolean): boolean {
    const list = this.flood, seen = this.probed, gen = this.gen, W = s.W, end = W * s.H;
    let size = 1;
    list[0] = goal; seen[goal] = gen;
    for (let q = 0; q < size; q++) {
      const c = list[q], x = c % W, row = c - x;
      for (let dy = -W; dy <= W; dy += W) {
        const r = row + dy;
        if (r < 0 || r >= end) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const n = r + (x + dx + W) % W;
          if (seen[n] === gen) continue;
          if (n === start || size >= PROBE_CELLS) return false;
          if (!open(n)) continue;
          seen[n] = gen;
          list[size++] = n;
        }
      }
    }
    return true;
  }

  private reconstruct(goal: number): number[] {
    const out: number[] = [];
    for (let c = goal; this.from[c] !== -1; c = this.from[c]) out.push(c);
    return out.reverse();
  }

  private push(node: number, prio: number): void {
    if (this.heapSize >= this.heapNodes.length) {
      const nn = new Int32Array(this.heapNodes.length * 2);
      nn.set(this.heapNodes);
      const np = new Float32Array(this.heapPrio.length * 2);
      np.set(this.heapPrio);
      this.heapNodes = nn;
      this.heapPrio = np;
    }
    let i = this.heapSize++;
    const nodes = this.heapNodes, pr = this.heapPrio;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (pr[p] <= prio) break;
      nodes[i] = nodes[p];
      pr[i] = pr[p];
      i = p;
    }
    nodes[i] = node;
    pr[i] = prio;
  }

  private pop(): number {
    const nodes = this.heapNodes, pr = this.heapPrio;
    const top = nodes[0];
    const last = --this.heapSize;
    const ln = nodes[last], lp = pr[last];
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= last) break;
      if (c + 1 < last && pr[c + 1] < pr[c]) c++;
      if (pr[c] >= lp) break;
      nodes[i] = nodes[c];
      pr[i] = pr[c];
      i = c;
    }
    nodes[i] = ln;
    pr[i] = lp;
    return top;
  }

  get size(): number {
    return this.N;
  }
}
