import { SEA_PATH_COST } from './balance';
import { atWar, hasAccess } from './state';
import { NONE, type GameState } from './types';
import { DIRS8, neighbor } from './grid';

export const NAVAL = -2;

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

  constructor(private N: number) {
    this.g = new Float32Array(N);
    this.from = new Int32Array(N);
    this.stamp = new Uint32Array(N);
    this.closed = new Uint32Array(N);
    this.heapNodes = new Int32Array(N * 2);
    this.heapPrio = new Float32Array(N * 2);
  }

  /** `who` = NAVAL: Kriegsschiffe, die nur auf dem Meer fahren. */
  static passable(s: GameState, cell: number, who: number): boolean {
    if (s.terrain[cell] === 0) return true;
    if (who === NAVAL) return false;
    const o = s.owner[cell];
    return o === NONE || o === who || atWar(s, who, o) || hasAccess(s, who, o);
  }

  /** Liefert die Zellfolge ohne die Startzelle, oder null. */
  find(s: GameState, start: number, goal: number, who: number, maxExpand = 120000): number[] | null {
    if (start === goal) return [];
    if (!PathFinder.passable(s, goal, who)) return null;
    const { W, H } = s;
    const gen = ++this.gen;
    if (gen === 0xffffffff) {
      this.stamp.fill(0);
      this.closed.fill(0);
      this.gen = 1;
    }
    const gx = goal % W;
    const gy = Math.floor(goal / W);
    const h = (i: number) => {
      let dx = Math.abs((i % W) - gx);
      if (dx > W / 2) dx = W - dx;
      const dy = Math.abs(Math.floor(i / W) - gy);
      return Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy);
    };
    this.heapSize = 0;
    this.stamp[start] = this.gen;
    this.g[start] = 0;
    this.from[start] = -1;
    this.push(start, h(start));
    let expanded = 0;
    while (this.heapSize > 0) {
      const cur = this.pop();
      if (this.closed[cur] === this.gen) continue;
      this.closed[cur] = this.gen;
      if (cur === goal) return this.reconstruct(goal);
      if (++expanded > maxExpand) return null;
      const gc = this.g[cur];
      for (const [dx, dy] of DIRS8) {
        const nb = neighbor(cur, dx, dy, W, H);
        if (nb < 0 || this.closed[nb] === this.gen) continue;
        if (!PathFinder.passable(s, nb, who)) continue;
        // keine diagonalen Sprünge über Landecken neutraler Länder
        if (dx !== 0 && dy !== 0) {
          const a = neighbor(cur, dx, 0, W, H);
          const b = neighbor(cur, 0, dy, W, H);
          if ((a >= 0 && !PathFinder.passable(s, a, who)) || (b >= 0 && !PathFinder.passable(s, b, who))) continue;
        }
        let cost = dx !== 0 && dy !== 0 ? Math.SQRT2 : 1;
        if (s.terrain[nb] === 0) cost *= SEA_PATH_COST;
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
