// Ersatz für den Land-Shader auf Geräten ohne WebGL: dieselben Zellen und Farben, auf eine Leinwand gemalt.
// Weiche Küsten und Grenzen über eine Abstimmung der Nachbarzellen; gemalt wird nur, was sich geändert hat.

import { Sprite, Texture } from 'pixi.js';

const SEA_ID = 255, LAND_ID = 254, PLAIN = 8, K = 4; // Bildpunkte je Zelle
const COAST = [226, 219, 200], GOLD = [230, 185, 63], LIT = [250, 246, 235];

export interface FlatLook { palette: Uint8Array; terrain: boolean; player: number; selected: number }

export class FlatLand {
  readonly sprite: Sprite;
  private canvas = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
  private last = '';
  private picked = -1;

  constructor(private W: number, private H: number, cellSize: number, private land: Uint8Array, private cover: Uint8Array) {
    Object.assign(this.canvas, { width: W * K, height: H * K });
    this.ctx = this.canvas.getContext('2d')!;
    this.sprite = new Sprite(Texture.from(this.canvas));
    this.sprite.scale.set(cellSize / K);
  }

  /** Nach einem Wechsel von Farben oder Ansicht alles, nach einem Wechsel der Auswahl nur deren Grenzen neu malen. */
  relook(cells: Uint8Array, k: FlatLook): void {
    const { W, H } = this, key = `${k.palette.join()}|${k.terrain}|${k.player}`, old = this.picked;
    if (key === this.last && old === k.selected) return;
    const all = key !== this.last;
    this.last = key; this.picked = k.selected;
    if (all) this.paint(cells, k);
    else for (let i = 0; i < W * H; i++) {
      const id = cells[i * 4];
      if ((id !== old && id !== k.selected) || id >= LAND_ID || cells[i * 4 + 2] & PLAIN) continue;
      const x = i % W, y = (i / W) | 0;
      this.paint(cells, k, x - 1, y - 1, x + 1, y + 1);
    }
    this.done();
  }

  paint(cells: Uint8Array, k: FlatLook, x0 = 0, y0 = 0, x1 = this.W - 1, y1 = this.H - 1): void {
    const { W, H, land, cover } = this;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W - 1, x1); y1 = Math.min(H - 1, y1);
    if (x1 < x0 || y1 < y0) return;
    const w = (x1 - x0 + 1) * K, img = this.ctx.createImageData(w, (y1 - y0 + 1) * K), d = img.data, vote = new Float32Array(256);
    const put = (o: number, c: ArrayLike<number>, at: number, f: number) => { d[o] = c[at] * f; d[o + 1] = c[at + 1] * f; d[o + 2] = c[at + 2] * f; d[o + 3] = 255; };
    const base = (o: number, id: number, i: number) => {
      const m = land[i * 4] / 255, dry = land[i * 4 + 2] / 255;
      if (id === SEA_ID) put(o, SEA, 0, 1);
      else if (id === LAND_ID) put(o, ICE, 0, 1);
      else if (k.terrain) put(o, m > 0.3 ? ROCK : dry > 0.4 ? SAND : land[i * 4 + 3] > 100 ? WOOD : cover[i * 4] > 100 ? COLD : GRASS, 0, 1 - m * 0.15);
      else put(o, k.palette, id * 4, 0.94 - m * 0.2);
    };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x, id = cells[i * 4], plain = cells[i * 4 + 2] & PLAIN, stripe = cells[i * 4 + 1];
      for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) {
        const o = (((y - y0) * K + v) * w + (x - x0) * K + u) * 4;
        if (plain) base(o, id, i);
        else {
          // Gewicht fällt mit dem Abstand; der Abstand zwischen Sieger und Zweitem zeigt die Grenze
          const px = (u + 0.5) / K, py = (v + 0.5) / K, seen: number[] = [];
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const j = (Math.max(0, Math.min(H - 1, y + dy)) * W + ((x + dx + W) % W)) * 4, q = cells[j], r2 = (px - dx - 0.5) ** 2 + (py - dy - 0.5) ** 2;
            if (!vote[q]) seen.push(q);
            vote[q] += Math.exp(-r2 / 0.7) * (1 + (cells[j + 2] >> 4) * 0.5);
          }
          let a = id, b = -1;
          for (const q of seen) if (vote[q] > vote[a]) a = q;
          for (const q of seen) if (q !== a && (b < 0 || vote[q] > vote[b])) b = q;
          const edge = b >= 0 && (vote[a] - vote[b]) / (vote[a] + vote[b]) < 0.24;
          for (const q of seen) vote[q] = 0;
          if (!edge) base(o, a, i);
          else if (a === k.player || b === k.player) put(o, GOLD, 0, 1);
          else if (a === k.selected || b === k.selected) put(o, LIT, 0, 1);
          else if (a === SEA_ID || b === SEA_ID) put(o, COAST, 0, 0.8);
          else put(o, INK, 0, 1);
        }
        // Besetztes Land und angekündigte Aufstände: Streifen in der Farbe des anderen Landes
        if (stripe && ((x * K + u + y * K + v) >> 1) % 4 === 0) put(o, k.palette, (stripe - 1) * 4, 0.9);
      }
    }
    this.ctx.putImageData(img, x0 * K, y0 * K);
  }
  done(): void { this.sprite.texture.source.update(); }
}
const SEA = [24, 58, 84], ICE = [196, 206, 212], INK = [18, 26, 40], ROCK = [132, 118, 104], SAND = [196, 172, 124], GRASS = [112, 134, 92], WOOD = [58, 112, 78], COLD = [178, 190, 192];
