// Erinnerungsbild: ein Plakat des eigenen Reiches zum Speichern und Teilen. Oben die Karte mit dem eigenen Land in Gold,
// darunter Flagge, Name, Bilanz und die wichtigsten Ereignisse aus der Chronik.

import { NONE, type GameState } from '../sim';
import { FLAG_H, FLAG_SHEET, FLAG_W, flagPlace } from './flags';
import { dimmed, GOLD_LAND, paintWorld, smooth2x } from './worldpaint';

export const POSTER_W = 1080, POSTER_H = 1350;
const MAP_H = 600, PAD = 64, MAX_MOMENTS = 6;

interface Line { day: number; key: string; cls: string }
/** Wie viel ein Eintrag der Chronik für die Geschichte eines Reiches zählt. */
const WEIGHT: [RegExp, number][] = [
  [/^ev_(victory|nationCrown)$/, 100], [/^ev_(annexed|eliminated|capital)$/, 80], [/^ev_wonderDone$/, 70], [/^ev_freed$/, 60], [/^ev_peace$/, 55],
  [/^ev_(war|nation|fame\d)/, 50], [/^ev_(cityTaken|cityLost)$/, 45], [/_start\d?$/, 0],
];
const weight = (l: Line): number => WEIGHT.find(([r]) => r.test(l.key))?.[1] ?? (l.cls === 'good' ? 25 : l.cls === 'bad' ? 15 : 5);

/** Die wichtigsten Ereignisse in ihrer Reihenfolge. Was sich wiederholt, zählt jedes Mal weniger, damit nicht nur Eroberungen dastehen. */
export function moments<T extends Line>(list: readonly T[], max = MAX_MOMENTS): T[] {
  const left = [...list], out: T[] = [], seen = new Map<string, number>();
  while (out.length < max && left.length) {
    let best = -1, top = 0;
    left.forEach((l, i) => { const v = weight(l) * 0.5 ** (seen.get(l.key) ?? 0); if (v > top) { top = v; best = i; } });
    if (best < 0) break;
    const [l] = left.splice(best, 1);
    seen.set(l.key, (seen.get(l.key) ?? 0) + 1); out.push(l);
  }
  return list.filter((l) => out.includes(l));
}

/** Ausschnitt der Weltkarte um das eigene Land: fast alle Zellen sind darin, ferne Inseln dürfen fehlen. x kann über den Kartenrand reichen. */
export function homeFrame(s: Pick<GameState, 'W' | 'H' | 'landCells' | 'owner'>, id: number, home: number, aspect: number): { x: number; y: number; w: number; h: number } {
  const { W, H } = s, hx = home % W, dx: number[] = [], dy: number[] = [];
  for (const c of s.landCells) if (s.owner[c] === id) { dx.push(((c % W) - hx + W * 1.5) % W - W / 2); dy.push(Math.floor(c / W)); }
  // Von einem Rest aus verstreuten Inseln sähe man nichts: dann zählt der Platz der Hauptstadt
  if (dx.length < 40) { dx.splice(0, dx.length, 0); dy.splice(0, dy.length, Math.floor(home / W)); }
  dx.sort((a, b) => a - b); dy.sort((a, b) => a - b);
  // Der Kern (mittlere 60 Prozent) gibt vor, wie weit der Rand reichen darf: Übersee soll das Mutterland nicht klein machen
  const q = (a: number[], f: number) => a[Math.round((a.length - 1) * f)];
  const span = (a: number[]) => { const lo = q(a, 0.2), hi = q(a, 0.8), more = (hi - lo) * 1.2 + W / 60; return [Math.max(q(a, 0.03), lo - more), Math.min(q(a, 0.97), hi + more)]; };
  const [x0, x1] = span(dx), [y0, y1] = span(dy);
  const w = Math.round(Math.min(W, H * aspect, Math.max(W / 5, (x1 - x0) * 1.7, (y1 - y0) * 1.7 * aspect))), h = Math.round(w / aspect);
  return { x: Math.round(hx + (x0 + x1) / 2 - w / 2), y: Math.max(0, Math.min(H - h, Math.round((y0 + y1) / 2 - h / 2))), w, h };
}

export interface PosterText {
  name: string; span: string; heading: string;
  stats: [value: string, label: string][];
  moments: { date: string; text: string; cls: string }[];
}

const load = (src: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
type Ctx = CanvasRenderingContext2D;
const DISPLAY = 'Marcellus, serif', BODY = '"Barlow Semi Condensed", sans-serif';
const STAT = `600 58px ${BODY}`;
const IVORY = '#f4efe3', SOFT = '#a9b7c9', GOLD = '#e6b93f', NAVY = '#0f1b2d';

/** Text in höchstens zwei Zeilen; was nicht passt, endet mit Auslassungspunkten. */
function wrap(g: Ctx, text: string, max: number, rows = 2): string[] {
  const out = ['']; let rest = false;
  for (const w of text.split(' ')) {
    const at = out.length - 1, next = out[at] ? out[at] + ' ' + w : w;
    if (g.measureText(next).width <= max || !out[at]) out[at] = next;
    else if (out.length < rows) out.push(w);
    else { rest = true; break; }
  }
  if (rest) { let l = out[out.length - 1]; while (l && g.measureText(l + ' …').width > max) l = l.replace(/\s*\S+$/, ''); out[out.length - 1] = l + ' …'; }
  return out;
}

function drawMap(g: Ctx, s: GameState): void {
  const me = s.countries[s.player], land = me.alive ? s.owner : s.owner.map((o, c) => (s.core[c] === s.player ? s.player : o)); // gefallenes Land: seine Heimat bleibt golden
  const f = homeFrame({ ...s, owner: land }, s.player, me.capital, POSTER_W / MAP_H);
  let codes: Uint16Array = new Uint16Array(f.w * f.h), w = f.w, h = f.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = (f.y + y) * s.W + (((f.x + x) % s.W) + s.W) % s.W;
    codes[y * w + x] = !s.terrain[c] ? 0 : land[c] === NONE ? 1 : land[c] + 2;
  }
  while (w < POSTER_W) { codes = smooth2x(codes, w, h); w *= 2; h *= 2; }
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d')!, img = c.createImageData(w, h);
  paintWorld(codes, w, img.data, (id) => {
    if (id === s.player) return GOLD_LAND;
    const o = s.countries[id], d = dimmed(o?.color ?? [90, 90, 90]);
    return o?.overlord === s.player ? d.map((v, i) => v * 0.35 + GOLD_LAND[i] * 0.5) : d; // Vasallen in mattem Gold
  }, Math.round(w / 9), -1);
  c.putImageData(img, 0, 0);
  g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, POSTER_W, MAP_H);
  // die Ränder werden dunkler, unten geht die Karte in den Grund über
  const rim = g.createRadialGradient(POSTER_W / 2, MAP_H / 2, 260, POSTER_W / 2, MAP_H / 2, 720); rim.addColorStop(0, 'rgba(8,15,27,0)'); rim.addColorStop(1, 'rgba(8,15,27,.7)');
  g.fillStyle = rim; g.fillRect(0, 0, POSTER_W, MAP_H);
  const down = g.createLinearGradient(0, MAP_H * 0.68, 0, MAP_H); down.addColorStop(0, 'rgba(15,27,45,0)'); down.addColorStop(1, NAVY);
  g.fillStyle = down; g.fillRect(0, 0, POSTER_W, MAP_H + 1);
}

/** Zeichnet das Plakat und gibt es als JPEG zurück. */
export async function drawPoster(s: GameState, text: PosterText): Promise<Blob> {
  const [sheet, logo] = await Promise.all([load(FLAG_SHEET), load('./logo/meridian-icon-hell.svg'), document.fonts.load(`400 80px ${DISPLAY}`), document.fonts.load(`400 28px ${BODY}`), document.fonts.load(`600 28px ${BODY}`)]);
  const cv = Object.assign(document.createElement('canvas'), { width: POSTER_W, height: POSTER_H }), g = cv.getContext('2d')!;
  g.fillStyle = NAVY; g.fillRect(0, 0, POSTER_W, POSTER_H);
  drawMap(g, s);
  // Name und Flagge
  const me = s.countries[s.player], at = flagPlace(me.tag), fw = 132, fh = 99, fy = MAP_H - 62, tx = PAD + fw + 30;
  if (at) g.drawImage(sheet, at[0], at[1], FLAG_W, FLAG_H, PAD, fy, fw, fh);
  else { g.fillStyle = `rgb(${me.color.join()})`; g.fillRect(PAD, fy, fw, fh); }
  g.strokeStyle = 'rgba(244,239,227,.5)'; g.lineWidth = 2; g.strokeRect(PAD, fy, fw, fh);
  let size = 84; do g.font = `400 ${size}px ${DISPLAY}`; while (g.measureText(text.name).width > POSTER_W - PAD - tx && (size -= 3) > 34);
  g.fillStyle = IVORY; g.fillText(text.name, tx, fy + 60);
  g.font = `400 30px ${BODY}`; g.fillStyle = SOFT; g.fillText(text.span, tx, fy + 97);
  // Bilanz
  const sy = MAP_H + 92, wide = POSTER_W - PAD * 2;
  g.fillStyle = 'rgba(230,185,63,.55)'; g.fillRect(PAD, sy, wide, 2);
  // so breit wie ihr Text, mit gleichen Abständen dazwischen
  const cols = text.stats.map(([v, l]) => { g.font = STAT; const a = g.measureText(v).width; g.font = `400 26px ${BODY}`; return Math.max(a, g.measureText(l).width); });
  const gap = Math.max(16, (wide - cols.reduce((a, b) => a + b, 0)) / Math.max(1, cols.length - 1));
  let x = PAD;
  text.stats.forEach(([v, l], i) => {
    g.font = STAT; g.fillStyle = GOLD; g.fillText(v, x, sy + 74);
    g.font = `400 26px ${BODY}`; g.fillStyle = SOFT; g.fillText(l, x, sy + 112);
    x += cols[i] + gap;
  });
  // Ereignisse
  let y = sy + 188;
  const bottom = POSTER_H - 110;
  if (text.moments.length) {
    g.font = `400 38px ${DISPLAY}`; g.fillStyle = IVORY; g.fillText(text.heading, PAD, y); y += 52;
    for (const m of text.moments) {
      g.font = `400 29px ${BODY}`;
      const rows = wrap(g, m.text, POSTER_W - PAD * 2 - 200);
      if (y + (rows.length - 1) * 36 > bottom) break;
      g.fillStyle = SOFT; g.fillText(m.date, PAD, y);
      g.fillStyle = m.cls === 'good' ? '#8fd18f' : m.cls === 'bad' ? '#f0a08f' : GOLD;
      g.beginPath(); g.arc(PAD + 172, y - 9, 6, 0, 7); g.fill();
      g.fillStyle = IVORY; rows.forEach((r, i) => g.fillText(r, PAD + 200, y + i * 36));
      y += rows.length * 36 + 15;
    }
  }
  // Fußzeile
  g.drawImage(logo, PAD - 6, POSTER_H - 84, 48, 48);
  g.font = `400 32px ${DISPLAY}`; g.fillStyle = IVORY; g.fillText('Meridian', PAD + 54, POSTER_H - 49);
  return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('Bild nicht erzeugt'))), 'image/jpeg', 0.93));
}
