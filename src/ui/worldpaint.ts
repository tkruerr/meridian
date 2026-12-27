// Weltkarte aus einem Raster von Besitzern: für den Zeitraffer und das Erinnerungsbild.

/** Verdoppelt ein Raster und rundet schräge Kanten ab (Scale2x), ohne Farben zu mischen. */
export function smooth2x(src: Uint16Array, w: number, h: number): Uint16Array {
  const out = new Uint16Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, e = src[k], b = y ? src[k - w] : e, d = x ? src[k - 1] : e, f = x < w - 1 ? src[k + 1] : e, v = y < h - 1 ? src[k + w] : e;
    const q = y * 4 * w + x * 2, round = b !== v && d !== f;
    out[q] = round && d === b ? d : e;
    out[q + 1] = round && b === f ? f : e;
    out[q + 2 * w] = round && d === v ? d : e;
    out[q + 2 * w + 1] = round && v === f ? f : e;
  }
  return out;
}

export const GOLD_LAND = [236, 196, 84] as const;
/** Farbe eines Landes neben dem eigenen Gold: gedämpft. */
export const dimmed = (c: readonly number[]): number[] => c.map((v) => v * 0.66);

/**
 * Malt ein Raster (0 Meer, 1 herrenlos, sonst Land + 2) in Bildpunkte: Grenzen dunkel, Küsten hell, dazu ein Gradnetz.
 * grid: Abstand der Gitterlinien in Bildpunkten, mid: Lage der Mittellinie.
 */
export function paintWorld(codes: Uint16Array, w: number, px: Uint8ClampedArray, land: (id: number) => readonly number[], grid = 60, mid = w >> 1): void {
  const cols = new Map<number, readonly number[]>();
  for (let k = 0, o = 0; k < codes.length; k++, o += 4) {
    const code = codes[k], x = k % w;
    const right = x < w - 1 ? codes[k + 1] : code, down = k + w < codes.length ? codes[k + w] : code;
    let r = 15, g = 34, b = 54, m = 1; // Meer
    if (code === 1) { r = 112; g = 120; b = 128; }
    else if (code >= 2) {
      let c = cols.get(code);
      if (!c) cols.set(code, (c = land(code - 2)));
      r = c[0]; g = c[1]; b = c[2];
    }
    if (right !== code || down !== code) m = code && right && down ? 0.55 : code ? 1.25 : 1.9; // Grenze dunkel, Küste hell
    else if (!code && (x === mid || k % (w * grid) < w || x % grid === 0)) m = 1.3; // Gradnetz
    px[o] = r * m; px[o + 1] = g * m; px[o + 2] = b * m; px[o + 3] = 255;
  }
}
