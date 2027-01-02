// Hilfsfunktionen für das Weltraster. x läuft ost-west und ist zyklisch (Datumsgrenze), y ist begrenzt.

export function wrapX(x: number, W: number): number {
  return ((x % W) + W) % W;
}

/** Nachbarzelle oder -1 außerhalb (oben/unten). */
export function neighbor(i: number, dx: number, dy: number, W: number, H: number): number {
  const y0 = (i / W) | 0, y = y0 + dy, x = i - y0 * W + dx;
  if (y < 0 || y >= H) return -1;
  return y * W + (x >= 0 && x < W ? x : wrapX(x, W));
}

export const DIRS8: ReadonlyArray<readonly [number, number]> = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

/** Kürzeste x-Differenz unter Berücksichtigung des Umlaufs. */
export function dxWrap(x1: number, x2: number, W: number): number {
  let d = x2 - x1;
  if (d > W / 2) d -= W;
  else if (d < -W / 2) d += W;
  return d;
}

export function cellDistance(a: number, b: number, W: number): number {
  const dx = Math.abs(dxWrap(a % W, b % W, W));
  const dy = Math.abs(((a / W) | 0) - ((b / W) | 0));
  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
}

export function cellLat(y: number, H: number): number {
  return 90 - ((y + 0.5) * 180) / H;
}

/** Entfernung auf der Kugel in Kilometern: Zellen allein überschätzen weite Wege im Norden. */
export function kmBetween(a: number, b: number, W: number, H: number): number {
  const r = Math.PI / 180, la = cellLat((a / W) | 0, H) * r, lb = cellLat((b / W) | 0, H) * r;
  const lon = (dxWrap(a % W, b % W, W) * 360 * r) / W;
  return 6371 * Math.acos(Math.min(1, Math.max(-1, Math.sin(la) * Math.sin(lb) + Math.cos(la) * Math.cos(lb) * Math.cos(lon))));
}
