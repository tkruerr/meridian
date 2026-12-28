// Zaungäste: Beim Zuschauen lugt ab und zu ein Tier vom Bildrand herein. Wer es antippt, entdeckt es und bekommt es ins Fotoalbum auf der Seite „Erfolge“.
// Der Film läuft dabei weiter, niemand muss etwas tun. Gemerkt wird im Browser, über alle Partien hinweg. Zwölf Tiere gibt es.

import { make } from './art';
import { ease, line, oval } from './slips';
import { t } from './i18n';

type Ctx = CanvasRenderingContext2D;
export const PEEK_IDS = ['hedgehog', 'mouse', 'fox', 'frog', 'owl', 'raccoon', 'squirrel', 'duck', 'hare', 'penguin', 'cat', 'bear'] as const;
export type PeekId = (typeof PEEK_IDS)[number];
const KEY = 'meridian.peek', FUR: Record<PeekId, string> = { hedgehog: '#d8b088', mouse: '#b8b4bc', fox: '#e8823a', frog: '#7ac05a', owl: '#a87a50', raccoon: '#9a98a4', squirrel: '#c8703a', duck: '#ffd84a', hare: '#d8c0a0', penguin: '#2c3448', cat: '#f0a050', bear: '#96643e' };
let got: Partial<Record<PeekId, number>> = (() => { try { const x = JSON.parse(localStorage.getItem(KEY) || '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } })();
export const peekCount = (): number => PEEK_IDS.filter((id) => got[id]).length;
/** Merkt sich den Fund und liefert die Zeile dazu; done, wenn gerade das letzte Tier dazukam */
export function peekFound(id: PeekId): { text: string; fresh: boolean; done: boolean } {
  const fresh = !got[id]; got = { ...got, [id]: (got[id] ?? 0) + 1 }; try { localStorage.setItem(KEY, JSON.stringify(got)); } catch { /* kein Speicher */ }
  const n = peekCount(), m = PEEK_IDS.length, done = fresh && n === m; return { text: t(done ? 'zg_all' : fresh ? 'zg_new' : 'zg_again', { x: t('zg_' + id), n, m }), fresh, done };
}
export const PEEK_IN = 0.9, PEEK_STAY = 4.6, PEEK_REST = 75, PEEK_ODDS = 0.4;
export interface PeekBeat { text: string; picks?: unknown; tap?: boolean; hold?: boolean; ms?: number; sound?: string; title?: string }
/** Nur beim Zuschauen, wenn genug Zeit bleibt, und nie in einem traurigen Moment */
export const peekable = (b: PeekBeat): boolean => !b.picks && !b.tap && !b.hold && b.text.length >= 45 && (b.ms ?? 9999) >= 4200 && b.sound !== 'loss' && b.sound !== 'alarm';
/** Welches Tier diesmal, meist eines, das noch fehlt */
export function peekPick(rand: () => number, have: Partial<Record<PeekId, number>> = got): PeekId { const miss = PEEK_IDS.filter((id) => !have[id]), l = miss.length && rand() < 0.75 ? miss : PEEK_IDS; return l[Math.min(l.length - 1, Math.floor(rand() * l.length))]; }
/** Wie weit es herausschaut, 0 bis 1; u: Sekunden seit Beginn, hit: Sekunden seit dem Antippen */
export const peekOut = (u: number, hit?: number): number => (hit !== undefined ? 1.12 - 1.12 * ease(hit, 0.9, 1.3) : ease(u, 0, 0.45) - ease(u, PEEK_STAY - 0.45, PEEK_STAY));
const tri = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = c.strokeStyle = f; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.closePath(); c.fill(); c.stroke(); };
/** Der Kopf um 0, 0, etwa 34 im Halbmesser */
export function peekHead(c: Ctx, id: PeekId, time: number, joy: boolean): void {
  const f = FUR[id], ink = '#2a2028', blink = !joy && time % 2.7 < 0.13; let eye = 11, ey = -4, wide = 5; c.save(); c.lineCap = c.lineJoin = 'round';
  if (id === 'hedgehog') for (let i = 0; i < 15; i++) { const a = -Math.PI * 1.08 + (i * Math.PI * 1.16) / 14; tri(c, i % 2 ? '#6a4a34' : '#7e5a40', 24 * Math.cos(a - 0.13), 24 * Math.sin(a - 0.13), 47 * Math.cos(a), 45 * Math.sin(a), 24 * Math.cos(a + 0.13), 24 * Math.sin(a + 0.13)); }
  if (id === 'mouse') for (const d of [-1, 1]) { oval(c, f, 25 * d, -25, 19); oval(c, '#f0b0b8', 25 * d, -25, 12); }
  if (id === 'fox' || id === 'cat' || id === 'raccoon') for (const d of [-1, 1]) { tri(c, id === 'raccoon' ? '#6a6874' : f, 7 * d, -26, 31 * d, -10, 28 * d, -47); tri(c, id === 'raccoon' ? '#d8d4dc' : id === 'fox' ? '#3a2a2c' : '#f0b8a0', 16 * d, -27, 26 * d, -20, 25 * d, -37); }
  if (id === 'squirrel') for (const d of [-1, 1]) { tri(c, f, 10 * d, -27, 27 * d, -16, 25 * d, -40); for (let i = 0; i < 3; i++) line(c, '#8a4422', 3, 24 * d, -38, (20 + i * 6) * d, -54 + i * 3); }
  if (id === 'hare') for (const d of [-1, 1]) { oval(c, f, 13 * d, -50, 9, 28, 0.14 * d + 0.05 * Math.sin(time * 3)); oval(c, '#f0b8b0', 13 * d, -48, 4.5, 20, 0.14 * d + 0.05 * Math.sin(time * 3)); }
  if (id === 'bear') for (const d of [-1, 1]) { oval(c, f, 25 * d, -24, 13); oval(c, '#d8a878', 25 * d, -23, 7); }
  if (id === 'owl') for (const d of [-1, 1]) tri(c, f, 8 * d, -28, 28 * d, -18, 29 * d, -44);
  if (id === 'frog') for (const d of [-1, 1]) oval(c, f, 18 * d, -26, 15);
  oval(c, f, 0, 0, 35, 31);
  if (id === 'fox') for (const d of [-1, 1]) oval(c, '#fff4e4', 17 * d, 12, 17, 14, -0.4 * d); if (id === 'hedgehog') oval(c, '#f0d4b0', 0, 6, 26, 22); if (id === 'penguin') { for (const d of [-1, 1]) oval(c, '#ffffff', 12 * d, 0, 15, 18); oval(c, '#ffffff', 0, 14, 22, 14); } if (id === 'raccoon') { oval(c, '#eceaf0', 0, 10, 25, 17); for (const d of [-1, 1]) oval(c, '#4a4854', 14 * d, -3, 14, 10, 0.35 * d); } if (id === 'owl') { for (const d of [-1, 1]) oval(c, '#f4e0bc', 14 * d, -3, 16); eye = 14; ey = -3; wide = 8; } if (id === 'frog') { eye = 18; ey = -28; wide = 7; for (const d of [-1, 1]) oval(c, '#fffdf0', 18 * d, -27, 10.5); } if (id === 'hare' || id === 'squirrel') oval(c, '#fff2e0', 0, 13, 18, 13); if (id === 'bear') oval(c, '#dcb080', 0, 12, 16, 12);
  for (const d of [-1, 1]) if (joy) { c.strokeStyle = id === 'raccoon' ? '#fff' : ink; c.lineWidth = 3.6; c.beginPath(); c.arc(eye * d, ey + 3, 6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else if (blink) line(c, id === 'raccoon' ? '#fff' : ink, 3, eye * d - 5, ey, eye * d + 5, ey); else { if (id === 'raccoon') oval(c, '#fff', eye * d, ey, 7); oval(c, ink, eye * d, ey, wide, wide + 1); oval(c, '#fff', eye * d + 1.8, ey - 2.2, 1.9); }
  if (id === 'duck' || id === 'penguin' || id === 'owl') { const w = id === 'owl' ? 6 : 14, y = id === 'owl' ? 6 : 8, open = joy ? 6 : 0; tri(c, '#e87a28', -w, y, w, y, 0, y + (id === 'owl' ? 13 : 9) + open); tri(c, '#ff9a3a', -w, y, w, y, 0, y + (id === 'owl' ? 10 : 5)); }
  else if (id === 'frog') { c.strokeStyle = '#3a6a30'; c.lineWidth = 3.6; c.beginPath(); c.arc(0, joy ? -2 : -8, joy ? 20 : 22, 0.45, Math.PI - 0.45); c.stroke(); if (joy) oval(c, '#e8707a', 0, 15, 8, 5); }
  else { oval(c, id === 'mouse' || id === 'hare' || id === 'cat' ? '#e8707a' : ink, 0, 7, id === 'bear' || id === 'hedgehog' ? 6.5 : 4.6, id === 'bear' ? 5 : 4); if (joy) { c.fillStyle = '#8a3034'; c.beginPath(); c.arc(0, 13, 8, 0, Math.PI); c.fill(); } else { c.strokeStyle = ink; c.lineWidth = 2.4; for (const d of [-1, 1]) { c.beginPath(); c.arc(4.6 * d, 12, 4.6, 0.2, Math.PI - 0.2); c.stroke(); } } if (id === 'mouse' || id === 'cat' || id === 'raccoon') for (const d of [-1, 1]) for (const q of [0, 1]) line(c, 'rgba(255,255,255,.85)', 1.8, 14 * d, 10 + q * 5, 38 * d, 6 + q * 9); if (id === 'hare' || id === 'squirrel') { c.fillStyle = '#fff'; c.fillRect(-4, 13, 8, 8); line(c, '#c8b8a8', 1, 0, 13, 0, 21); } }
  for (const d of [-1, 1]) if (id !== 'penguin' && id !== 'raccoon' && id !== 'owl') oval(c, 'rgba(240,110,110,.35)', 23 * d, 9, 6, 4.4); c.restore();
}
/** Lage auf der Leinwand in Pixeln: Mitte des Kopfes und Größe */
export function peekAt(w: number, h: number, left: boolean): { x: number; y: number; k: number } { const k = Math.max(0.72, Math.min(1.25, h / 520)); return { x: left ? 38 * k : w - 38 * k, y: h * 0.46, k }; }
/** Kopf und zwei Pfoten am Bildrand, in Pixeln der Leinwand */
export function drawPeek(c: Ctx, id: PeekId, w: number, h: number, left: boolean, u: number, hit?: number): void {
  const out = peekOut(u, hit); if (out <= 0) return; const { x, y, k } = peekAt(w, h, left), d = left ? 1 : -1, joy = hit !== undefined, hop = joy ? -14 * Math.abs(Math.sin(hit * 9)) : 0;
  c.save(); c.translate(x - d * 92 * k * (1 - out) * 1.08, y + hop); c.scale(k, k); c.save(); c.rotate(d * (0.2 + 0.05 * Math.sin(u * 2.4))); oval(c, 'rgba(0,0,0,.22)', 3, 6, 38, 34); peekHead(c, id, u, joy); c.restore(); const paw = id === 'duck' || id === 'penguin' ? '#ff9a3a' : FUR[id]; for (const q of [-1, 1]) { const py = 4 + q * 43, wave = joy && q < 0 ? 12 * Math.sin(hit * 16) - 14 : 0; oval(c, 'rgba(0,0,0,.25)', -33 * d + 2, py + wave + 3, 13, 9); oval(c, paw, -33 * d, py + wave, 13, 9); for (const z of [-4, 1, 6]) line(c, 'rgba(40,20,20,.35)', 1.6, -33 * d + z * d + 3 * d, py + wave - 4, -33 * d + z * d + 4 * d, py + wave + 3); }
  if (joy) for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 40 + 46 * Math.min(1, hit / 0.6); c.globalAlpha = Math.max(0, 1 - hit / 0.9); oval(c, ['#ffd86b', '#ff8a7a', '#8fd3ff'][i % 3], r * Math.cos(a), r * Math.sin(a), 5); } c.restore();
}
/** Die Reihe im Fotoalbum: entdeckte Tiere mit Namen, sonst ein Schatten */
export function peekHtml(esc: (v: string) => string): string {
  const n = peekCount(); return `<h3>${esc(t('zg_t'))} · ${n} / ${PEEK_IDS.length}</h3><p class="hint">${esc(t('zg_in'))}</p><div class="peeks">${PEEK_IDS.map((id) => { const on = !!got[id], src = make(`peek:${id}:${on ? 1 : 0}`, 96, 104, 2, (c) => { c.save(); c.translate(48, 66); c.scale(0.82, 0.82); peekHead(c, id, 1, false); if (!on) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(140,130,150,.45)'; c.fillRect(0, 0, 400, 400); } c.restore(); }); return `<figure class="${on ? 'on' : ''}"><img alt="" src="${src}"><figcaption>${esc(on ? t('zg_' + id) : '?')}</figcaption></figure>`; }).join('')}</div>`;
}
