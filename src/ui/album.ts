// Jahreszeiten-Album: aufgeschlagenes Buch mit vier Postkarten, jede ist das Schlussbild ihres Spiels (1000 breit, das Handy zeigt etwa 290 bis 710).

import { ALBUM_IDS, type AlbumId } from '../sim/album';
import { drawCurl } from './curl';
import { drawEgg } from './egg';
import { drawGourd } from './gourd';
import { t as say } from './i18n';
import { box, ease, line, oval } from './slips';
import { drawSoda } from './soda';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
/** have: eingeklebte Bilder; fresh: dieses kommt gerade dazu; full: alle vier, es wird gefeiert */
export interface AlbumShot { have: readonly AlbumId[]; fresh?: AlbumId; full?: boolean; own: Land; foe: Land }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (x: number, y: number, k: number, mood: number) => void }
const PW = 186, PH = 118, K = PW / 640, SPOT = [[302, 88], [512, 88], [302, 242], [512, 242]] as const, TINT = ['#7fb8dc', '#8ccb62', '#f2c94c', '#e08a3a'];
function card(c: Ctx, id: AlbumId, s: AlbumShot, t: number, k: Tools): void {
  c.save(); c.beginPath(); c.rect(0, 0, PW, PH); c.clip(); c.scale(K, K); c.translate(-180, -92);
  if (id === 'curl') drawCurl(c, { what: 'end', own: s.own, foe: s.foe, face: { name: '', trait: 'attack', level: 1 }, n: 1 }, t, 9, k); else if (id === 'egg') drawEgg(c, { what: 'end', n: 1 }, t, 9); else if (id === 'soda') drawSoda(c, { what: 'end', n: 1 }, t, 9); else drawGourd(c, { what: 'end', n: 1 }, t, 9);
  c.restore();
}
export function drawAlbum(c: Ctx, s: AlbumShot, t: number, b: number, k: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#5a3a2a'); g.addColorStop(1, '#3a241a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 14; i++) line(c, 'rgba(255,220,170,.06)', 3, -60, -40 + i * 56, 1060, -30 + i * 56);
  box(c, 'rgba(0,0,0,.35)', 276, 78, 460, 336, 12); box(c, '#8f2f2a', 272, 66, 456, 342, 12); box(c, '#fbf3dd', 282, 74, 216, 324, 5); box(c, '#fbf3dd', 502, 74, 216, 324, 5); line(c, 'rgba(90,60,30,.35)', 5, 500, 76, 500, 396);
  ALBUM_IDS.forEach((id, i) => {
    const [x, y] = SPOT[i], on = s.have.includes(id), now = s.fresh === id, q = now ? ease(b, 0.25, 0.75) : 1; c.save(); c.translate(x + PW / 2, y + PH / 2);
    box(c, 'rgba(90,60,30,.10)', -PW / 2, -PH / 2, PW, PH, 4); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(90,60,30,.45)'; c.lineWidth = 2; c.strokeRect(-PW / 2 + 3, -PH / 2 + 3, PW - 6, PH - 6); c.setLineDash([]); oval(c, TINT[i], 0, -4, 24); label(c, '?', 0, -3, 30, '#fff');
    if (on && q > 0) { const z = 1.7 - 0.7 * q; c.globalAlpha = q; c.rotate((i % 2 ? 0.02 : -0.025) + (1 - q) * 0.25); c.scale(z, z); box(c, 'rgba(60,40,20,.3)', -PW / 2 - 2, -PH / 2 + 1, PW + 9, PH + 9, 3); box(c, '#fff', -PW / 2 - 5, -PH / 2 - 5, PW + 10, PH + 10, 3); c.save(); c.translate(-PW / 2, -PH / 2); card(c, id, s, t, k); c.restore(); for (const d of [-1, 1]) { c.save(); c.translate(d * (PW / 2 - 6), -PH / 2 - 2); c.rotate(d * 0.7); box(c, 'rgba(240,220,140,.85)', -17, -6, 34, 12, 1); c.restore(); } }
    c.restore(); label(c, say('ja_' + id), x + PW / 2, y + PH + 19, 15, '#5a3a24');
  });
  if (s.full) { for (let i = 0; i < 60; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, [...TINT, '#fff'][i % 5], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 620 * q, 8, 11, 2); } const z = ease(b, 0.9, 1.4); if (z > 0) { c.save(); c.translate(500, 226); c.scale(2 - z, 2 - z); c.globalAlpha = z; for (let i = 0; i < 14; i++) oval(c, i % 2 ? '#f2b91e' : '#b57e0a', 36 * Math.cos(i * 0.449), 36 * Math.sin(i * 0.449), 13); oval(c, '#f2b91e', 0, 0, 37); c.fillStyle = '#fff6d0'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = i * 0.6283 - Math.PI / 2; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.fill(); c.restore(); } }
  c.restore();
}
function label(c: Ctx, s: string, x: number, y: number, z: number, f: string): void { c.fillStyle = f; c.font = `700 ${z}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
