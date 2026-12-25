// Firmenzeichen: aus Name und Branche gezeichnet, damit jede Firma wiederzuerkennen ist.

import type { FirmKind } from '../sim';

const PAIR = [['#d9b44a', '#14213a'], ['#c8503c', '#f4efe3'], ['#2f7f9c', '#f4efe3'], ['#3f7d5a', '#f4efe3'], ['#6b4f8f', '#f4efe3'], ['#e08a3c', '#14213a'], ['#f4efe3', '#27466a'], ['#1d3557', '#e6b93f']];
/** Platte 48 × 48 in sechs Formen. */
const PLATE = ['M24 2A22 22 0 1 1 23.9 2Z', 'M24 1 45 13V35L24 47 3 35V13Z', 'M3 3H45V45H3Z', 'M24 1 47 24 24 47 1 24Z', 'M4 4H44V28Q44 42 24 47 4 42 4 28Z', 'M14 3H45V34L34 45H3V14Z'];
/** Sinnbild der Branche in der Mitte; a = Zeichenfarbe, b = Grund. */
const MARK: Record<FirmKind, (a: string, b: string) => string> = {
  food: (a) => `<path d="M24 38V16" stroke="${a}" stroke-width="2.4"/>${[17, 23, 29].map((y) => `<path d="M24 ${y + 4}Q15 ${y + 3} 15 ${y - 5} 24 ${y - 4} 24 ${y + 4}Q33 ${y + 3} 33 ${y - 5} 24 ${y - 4} 24 ${y + 4}Z" fill="${a}"/>`).join('')}<path d="M24 15Q20 11 24 6.5 28 11 24 15Z" fill="${a}"/>`,
  arms: (a, b) => `<path d="M24 10 36 15V25Q36 34 24 39 12 34 12 25V15Z" fill="${a}"/><path d="M16 21 24 16 32 21M16 28 24 23 32 28" stroke="${b}" stroke-width="3" fill="none"/>`,
  motor: (a, b) => `<path d="${gear(24, 24, 14, 11, 9)}" fill="${a}"/><circle cx="24" cy="24" r="6.5" fill="${b}"/><circle cx="24" cy="24" r="2.5" fill="${a}"/>`,
  chips: (a, b) => `<path d="${[18, 24, 30].map((v) => `M${v} 10V38M10 ${v}H38`).join('')}" stroke="${a}" stroke-width="2.2"/><rect x="14" y="14" width="20" height="20" rx="2" fill="${a}"/><rect x="19" y="19" width="10" height="10" fill="${b}"/>`,
  ship: (a) => `<path d="M10 28H38L33 36H15Z" fill="${a}"/><path d="M23 9V26H12Q20 20 23 9ZM26 13Q34 19 35 26H26Z" fill="${a}"/><path d="M10 40Q14 37 18 40T26 40 34 40 38 39" stroke="${a}" stroke-width="2" fill="none"/>`,
  energy: (a) => `<path d="M27 8 13 27H22L20 40 35 20H26Z" fill="${a}"/>`,
};
function gear(x: number, y: number, out: number, inn: number, n: number): string {
  let d = '';
  for (let i = 0; i < n * 4; i++) { const r = i % 4 < 2 ? out : inn, w = ((i + (i % 2 ? -0.18 : 0.18)) / (n * 4)) * Math.PI * 2; d += `${i ? 'L' : 'M'}${(x + Math.cos(w) * r).toFixed(1)} ${(y + Math.sin(w) * r).toFixed(1)}`; }
  return d + 'Z';
}
/** Zeichen einer Firma; gleicher Name und gleiche Branche ergeben immer dasselbe. */
export function brandHtml(f: { kind: FirmKind; name: string }): string {
  let h = 11;
  for (const ch of f.name + f.kind) h = (h * 33 + ch.charCodeAt(0)) % 100003;
  const [ground, sign] = PAIR[h % PAIR.length], plate = PLATE[Math.floor(h / 8) % PLATE.length], ring = Math.floor(h / 48) % 2;
  return `<svg class="brand" viewBox="0 0 48 48" aria-hidden="true"><path d="${plate}" fill="${ground}"/>${ring ? `<path d="${plate}" fill="none" stroke="${sign}" stroke-width="1.6" transform="translate(24 24) scale(.88) translate(-24 -24)"/>` : ''}<g transform="translate(24 24) scale(.82) translate(-24 -24)">${MARK[f.kind](sign, ground)}</g></svg>`;
}
