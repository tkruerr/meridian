// Bildnisse der Generäle: aus Name und Eigenschaft gezeichnet, Orden nach Rang.

import { plain } from './tone';
import { blob, limb, poly, type Ctx } from '../render/scenes';
import { make } from './art';

const S = 84, INK = '#0c1423', GOLD = '#e6b93f', IVORY = '#f4efe3';
const SKIN = [['#f0c9a4', '#d3a37c'], ['#e0ad83', '#bd8760'], ['#c68a5e', '#a06a43'], ['#9a6540', '#77492b'], ['#6f4529', '#51301b']];
const HAIR = ['#1b1a20', '#3b2a20', '#6b4a2c', '#8f8d8c', '#c9c6be', '#7a3c22'];
const CLOTH = ['#33476a', '#46543c', '#5a5240', '#2b3c49', '#5b3a3a'];
/** Himmel hinter dem Kopf, je Eigenschaft eine Stimmung. */
const BACK: Record<string, [string, string]> = { trade: ['#24403c', '#d9b25a'], people: ['#4a2c33', '#e0875a'], science: ['#1d3a52', '#8fc4cf'], attack: ['#3a1f33', '#d9603c'], defence: ['#1d3450', '#7fa6b4'], march: ['#2f5f80', '#e8d7a8'], siege: ['#2c2a44', '#c9764a'], morale: ['#4a3a2a', '#f0c469'] };

/** Zivile Sprecher der Kräfte im Land: Anzug, Arbeitsjacke, Kittel. */
const CIVIL: Record<string, string> = { trade: '#27324a', people: '#4b5d74', science: '#d9dde0' };

/** Lebendiges Gesicht für die Zwischensequenzen: Stimmung −1 bis 1, Mund 0 bis 1, Lid 0 bis 1. */
export interface Mimic { mood: number; talk: number; blink: number }
const seed = (name: string): number => { let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 99991; return h; };
/** Brustbild ohne Hintergrund, 84 × 84, Ursprung oben links. */
export const drawBust = (c: Ctx, name: string, trait: string, level: number, live: Mimic): void => plain(c, () => draw(c, seed(name), trait, Math.min(5, level), live));
/** Haut- und Haarfarbe zu einem Namen, damit dieselbe Person in jeder Szene gleich aussieht. */
export const looksOf = (name: string): [string, string] => { const h = seed(name), pick = (n: number, k: number) => Math.floor((Math.abs(Math.sin(h * 0.137 + k * 12.9898) * 43758.5453) % 1) * n); return [SKIN[pick(SKIN.length, 1)][0], HAIR[pick(HAIR.length, 2)]]; };
/** Farbe der Jacke, damit Arme und Hände in einer Szene zum Bildnis passen */
export const coatOf = (name: string, trait: string): string => CIVIL[trait] ?? CLOTH[Math.floor((Math.abs(Math.sin(seed(name) * 0.137 + 3 * 12.9898) * 43758.5453) % 1) * CLOTH.length)];
export function portraitHtml(name: string, trait: string, level: number): string {
  const h = seed(name);
  return `<img class="portrait" alt="" decoding="sync" src="${make(`general${h}${trait}${Math.min(5, level)}`, S, S, 2.5, (c) => draw(c, h, trait, Math.min(5, level)), true)}">`;
}
/** Bildnis mit sichtbarer Stimmung, zum Beispiel am Auktionstisch: −1 bis 1, auf Wunsch mit Schweißperlen. */
export function moodPortrait(name: string, trait: string, mood: number, sweat = false): string {
  const h = seed(name);
  return `<img class="portrait" alt="" decoding="sync" src="${make(`mood${h}${trait}${mood}${sweat ? 's' : ''}`, S, S, 2.5, (c) => {
    draw(c, h, trait, 0); draw(c, h, trait, 0, { mood, talk: 0, blink: mood < 0 ? 0.15 : 0 });
    if (sweat) for (const [x, y] of [[29, 33], [55.5, 36], [28.5, 43]]) { c.fillStyle = '#9fd6ee'; c.beginPath(); c.moveTo(x, y - 4); c.quadraticCurveTo(x + 3, y + 1, x, y + 2); c.quadraticCurveTo(x - 3, y + 1, x, y - 4); c.fill(); }
  }, true)}">`;
}

function draw(c: Ctx, h: number, trait: string, level: number, live?: Mimic): void {
  const pick = (n: number, k: number) => Math.floor((Math.abs(Math.sin(h * 0.137 + k * 12.9898) * 43758.5453) % 1) * n);
  const [sky, glow] = BACK[trait] ?? BACK.march, [skin, shade] = SKIN[pick(SKIN.length, 1)], hair = HAIR[pick(HAIR.length, 2)], civil = CIVIL[trait], cloth = civil ?? CLOTH[pick(CLOTH.length, 3)];
  if (!live) {
  const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, sky); g.addColorStop(1, glow);
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  blob(c, '#ffe7b0', 42, 40, 58, 0.45);
  c.strokeStyle = 'rgba(255,240,205,.35)'; c.lineWidth = 0.9; for (const rx of [12, 25, 34]) { c.beginPath(); c.ellipse(42, 38, rx, 34, 0, 0, 7); c.stroke(); }
  }
  const face = pick(3, 4), w = 13 + face * 1.1, long = pick(3, 5) === 0; // Gesichtsbreite, lange Haare
  if (long) { c.fillStyle = hair; c.beginPath(); c.ellipse(42, 42, w + 5, 21, 0, 0, 7); c.fill(); }
  // Schultern, Hals, Kragen
  c.fillStyle = cloth; c.beginPath(); c.moveTo(6, S); c.quadraticCurveTo(8, 64, 30, 61); c.lineTo(54, 61); c.quadraticCurveTo(76, 64, 78, S); c.fill();
  c.fillStyle = shade; poly(c, 34, 50, 50, 50, 51, 64, 42, 70, 33, 64);
  c.fillStyle = IVORY; poly(c, 33, 61, 42, 71, 51, 61, 53, 65, 44, 76, 40, 76, 31, 65); c.fillStyle = INK; poly(c, 40, 69, 44, 69, 45, S, 39, S);
  c.fillStyle = cloth; c.globalAlpha = 0.999; poly(c, 30, 61, 39, 76, 37, S, 24, S); poly(c, 54, 61, 45, 76, 47, S, 60, S); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(0,0,0,.35)'; limb(c, 1, 31, 62, 40, 78); limb(c, 1, 53, 62, 44, 78);
  if (!civil) c.fillStyle = GOLD, poly(c, 9, 70, 24, 63, 26, 67, 11, 75), poly(c, 75, 70, 60, 63, 58, 67, 73, 75); // Schulterstücke
  // Kopf
  c.fillStyle = shade; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(42 + s * w, 41, 2.6, 4.2, 0, 0, 7); c.fill(); }
  c.fillStyle = skin; c.beginPath(); c.moveTo(42 - w, 28); c.lineTo(42 - w, 43); c.quadraticCurveTo(42 - w + 1, 57, 42, 59); c.quadraticCurveTo(42 + w - 1, 57, 42 + w, 43); c.lineTo(42 + w, 28); c.fill();
  c.save(); c.clip(); c.fillStyle = shade; c.globalAlpha = 0.55; c.fillRect(42 + w * 0.42, 24, 20, 40); if (!live || !civil) c.fillRect(20, 29, 44, 3.5); c.restore();
  c.fillStyle = hair; c.fillRect(42 - w - 0.6, 28, 3.2, 10); c.fillRect(42 + w - 2.6, 28, 3.2, 10);
  // Gesichtszüge
  const mood = live?.mood ?? 0, inner = 35.4 - mood * 1.6, outer = 36 + (mood < 0 ? mood * 0.8 : 0); // zornig ziehen sich die Brauen zur Nase
  if (live) { c.fillStyle = '#f3efe6'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(42 + s * 6.2, 40, 3.1, 2 * (1 - 0.25 * Math.abs(mood)), 0, 0, 7); c.fill(); } }
  c.strokeStyle = hair; limb(c, 1.8, 42 - 9, outer, 42 - 3.6, inner); limb(c, 1.8, 42 + 3.6, inner, 42 + 9, outer);
  c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(42 + s * 6.2, 40, 1.5, 1.7, 0, 0, 7); c.fill(); }
  if (live && live.blink > 0) { c.fillStyle = skin; for (const s of [-1, 1]) c.fillRect(42 + s * 6.2 - 3.4, 37.6, 6.8, 4.6 * live.blink); }
  c.strokeStyle = shade; limb(c, 1.5, 42.4, 39, 43.6, 46, 41, 46.6);
  const mouth = (y: number) => { if (!live) { c.strokeStyle = '#7a3f33'; limb(c, 1.4, 38.5, y, 45.5, y); return; } c.strokeStyle = '#7a3f33'; c.lineWidth = 1.3; if (live.talk > 0.12) { c.fillStyle = '#4a1f1c'; c.beginPath(); c.ellipse(42, y + 0.3, 3.2, 0.5 + 1.9 * live.talk, 0, 0, 7); c.fill(); c.stroke(); } else { c.beginPath(); c.moveTo(38, y - mood * 0.9); c.quadraticCurveTo(42, y + mood * 1.9, 46, y - mood * 0.9); c.stroke(); } };
  mouth(51.6);
  const beard = long ? 0 : pick(4, 6); // 1 Schnurrbart, 2 Vollbart
  if (beard === 1) { c.fillStyle = hair; poly(c, 42, 47.6, 49, 49.4, 50, 51.4, 42, 50.2, 34, 51.4, 35, 49.4); }
  if (beard === 2) { c.fillStyle = hair; c.beginPath(); c.moveTo(42 - w, 42); c.quadraticCurveTo(42 - w, 61, 42, 62); c.quadraticCurveTo(42 + w, 61, 42 + w, 42); c.quadraticCurveTo(42 + w - 3, 48, 48, 48); c.lineTo(36, 48); c.quadraticCurveTo(42 - w + 3, 48, 42 - w, 42); c.fill(); mouth(52); }
  if (civil ? trait === 'science' : pick(4, 7) === 0) { c.strokeStyle = INK; c.lineWidth = 1.1; for (const s of [-1, 1]) { c.beginPath(); c.arc(42 + s * 6.2, 40, 4.1, 0, 7); c.stroke(); } limb(c, 1.1, 40, 40, 44, 40); }
  if (civil && trait !== 'people') { c.fillStyle = skin; c.fillRect(42 - w + 0.6, 22.5, 2 * w - 1.2, 6.5); } // Stirn bis unter den Haaransatz
  if (civil) return civilian(c, trait, hair, w, h);
  // Schirmmütze, Barett oder Helm
  const hat = pick(3, 8);
  if (hat === 0) { c.fillStyle = cloth; c.beginPath(); c.moveTo(24, 22); c.quadraticCurveTo(24, 10, 42, 9); c.quadraticCurveTo(60, 10, 60, 22); c.lineTo(56, 27); c.lineTo(28, 27); c.fill(); c.fillStyle = '#a3372b'; c.fillRect(28, 24, 28, 4); c.fillStyle = INK; c.beginPath(); c.moveTo(27, 28); c.quadraticCurveTo(42, 38, 57, 28); c.fill(); }
  else if (hat === 1) { c.fillStyle = trait === 'defence' ? '#2c5a52' : '#7d2f2a'; c.beginPath(); c.moveTo(27, 29); c.quadraticCurveTo(20, 9, 44, 11); c.quadraticCurveTo(68, 13, 65, 27); c.quadraticCurveTo(60, 30, 56, 27); c.lineTo(56, 30); c.closePath(); c.fill(); c.fillStyle = INK; c.fillRect(27, 27, 30, 2.6); }
  else { c.fillStyle = '#4d5a48'; c.beginPath(); c.moveTo(25, 33); c.quadraticCurveTo(24, 9, 42, 9); c.quadraticCurveTo(60, 9, 59, 33); c.quadraticCurveTo(42, 26, 25, 33); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; limb(c, 1.1, 27, 31, 30, 50, 40, 60); limb(c, 1.1, 57, 31, 54, 50, 44, 60); }
  c.fillStyle = GOLD; const ex = hat === 1 ? 34 : 42, ey = hat === 0 ? 19 : 20; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 1.7 : 4; c.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); } c.fill();
  // Ordensspange: ein Band je Rang
  for (let i = 0; i < level; i++) { const x = 55 + (i % 3) * 5.6, y = 72 + Math.floor(i / 3) * 5; c.fillStyle = [GOLD, '#ee5a3c', '#7fb2c9', '#8fd3a2', IVORY][i]; c.fillRect(x, y, 4.8, 3.6); }
}

function civilian(c: Ctx, role: string, hair: string, w: number, h: number): void {
  if (role === 'people') { // Schiebermütze und rotes Halstuch
    c.fillStyle = '#6a5a45'; c.beginPath(); c.moveTo(26, 29); c.quadraticCurveTo(20, 12, 42, 11); c.quadraticCurveTo(66, 12, 60, 28); c.quadraticCurveTo(42, 22, 26, 29); c.fill();
    c.fillStyle = '#4b3f30'; c.beginPath(); c.moveTo(26, 29); c.quadraticCurveTo(42, 21, 60, 28); c.quadraticCurveTo(44, 32, 26, 29); c.fill();
    c.fillStyle = '#b8402f'; poly(c, 31, 61, 42, 66, 53, 61, 55, 66, 44, 73, 47, 83, 42, 80, 37, 83, 40, 73, 29, 66);
    return;
  }
  // Haar mit Seitenscheitel oder zurückgekämmt
  c.fillStyle = hair; c.beginPath(); c.moveTo(42 - w - 1, 33);
  if (h % 2) { c.quadraticCurveTo(42 - w - 3, 15, 44, 15); c.quadraticCurveTo(42 + w + 4, 16, 42 + w + 1, 33); c.quadraticCurveTo(42 + w - 2, 25, 50, 25); c.quadraticCurveTo(38, 27, 35, 23); c.quadraticCurveTo(31, 27, 42 - w - 1, 33); }
  else { c.quadraticCurveTo(42 - w - 4, 17, 42, 16); c.quadraticCurveTo(42 + w + 4, 17, 42 + w + 1, 33); c.quadraticCurveTo(42 + w - 3, 23, 42, 23); c.quadraticCurveTo(42 - w + 3, 23, 42 - w - 1, 33); }
  c.fill();
  if (role === 'trade') { c.fillStyle = GOLD; poly(c, 40.5, 69, 43.5, 69, 45, S, 39, S); poly(c, 60, 72, 68, 69, 69, 73, 62, 76); } // goldene Krawatte, Einstecktuch
  else { c.fillStyle = '#2f7f9c'; poly(c, 40.5, 69, 43.5, 69, 45, S, 39, S); c.strokeStyle = 'rgba(20,33,58,.35)'; limb(c, 1, 60, 74, 70, 74); c.fillStyle = '#c0503c'; c.fillRect(63, 69, 1.8, 6); c.fillStyle = '#2f5f80'; c.fillRect(66, 68, 1.8, 7); } // Stifte im Kittel
}
