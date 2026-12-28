// Gespräch beim Gipfel, zehn weitere Bilder zu dem, was du gerade sagst: „talk:<Ton><3|4>“. Der Satz dazu ist fs_say_<Ton><3|4>.
// Links stehst du, rechts dein Gast. 280 breit, Boden bei 118, wie in slipart.ts.

import { boss } from './cheek';
import { coin, envoy } from './climb';
import type { Draw } from './dealart';
import { arc, folk, hop, lawn, out, poly, wall } from './intern';
import { sky } from './newsroom';
import { child } from './quiz';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** Alle Töne haben zu Satz 3 und 4 ein eigenes Bild, vorher gilt das Grundbild */
export const TALK_OWN = 3, TALK_SAYS = 5;
const room = (c: Ctx): void => { wall(c, '#d8c8a8', '#ccbc9c', '#a0704c'); };
const note = (c: Ctx, x: number, y: number, f: string): void => { oval(c, f, x, y, 3.4, 2.6); line(c, f, 1.6, x + 3, y, x + 3, y - 11, x + 8, y - 8); };
const elephant = (c: Ctx, x: number, y: number, k: number, t: number): void => {
  c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-20, -8, 10, 21]) { box(c, d % 4 ? '#8c98ac' : '#9ca8bc', d - 6, -26, 12, 26, 4); for (const q of [-3, 0, 3]) oval(c, '#e4e8f0', d + q, -2, 1.5, 1.8); } oval(c, '#a4b0c4', 0, -40, 32, 23); line(c, '#8c98ac', 2.6, 30, -46, 38, -34 + 3 * Math.sin(t * 3)); oval(c, '#a4b0c4', -34, -54, 18, 17);
  c.strokeStyle = '#a4b0c4'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-46, -50); c.quadraticCurveTo(-62, -44, -60, -68 + 2 * Math.sin(t * 3)); c.stroke(); oval(c, '#8c98ac', -23 + Math.sin(t * 4), -56, 11, 15); oval(c, '#c8b0bc', -23 + Math.sin(t * 4), -55, 7, 10); oval(c, '#ffffff', -40, -58, 2.8, 3); oval(c, '#1c2030', -40.6, -58, 1.4, 1.7); arc(c, '#6c788c', 1.6, -40, -48, 5, 0.4, 2.4); poly(c, '#fffaf0', -46, -46, -54, -40, -44, -42);
  box(c, '#c83c4c', -16, -64, 34, 26, 3); for (let i = 0; i < 5; i++) oval(c, '#ffd45e', -14 + i * 7.5, -38, 2, 3); c.restore();
};
const fern = (c: Ctx, x: number, y: number, t: number): void => { for (const d of [-1, 1]) { oval(c, '#3c2c28', x + d * 6, y - 2, 6, 3); box(c, '#5c6478', x + d * 5 - 2.4, y - 14, 5, 12, 0); } poly(c, '#c8704c', x - 16, y - 36, x + 16, y - 36, x + 12, y - 12, x - 12, y - 12); box(c, '#d8845c', x - 18, y - 40, 36, 7, 2); for (let i = 0; i < 11; i++) { const a = -2.9 + i * 0.27, s = 0.03 * Math.sin(t * 3 + i); c.strokeStyle = i % 2 ? '#4c9c54' : '#3c8448'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 40); c.quadraticCurveTo(x + 20 * Math.cos(a + s), y - 46 + 32 * Math.sin(a + s), x + 32 * Math.cos(a + s), y - 48 + 38 * Math.sin(a + s)); c.stroke(); } const b = Math.sin(t * 1.3) > 0.94 ? 0.6 : 4.4; for (const d of [-1, 1]) { oval(c, '#ffffff', x + d * 6, y - 60, 4.6, b); if (b > 1) oval(c, '#1c2030', x + d * 6 - 2, y - 60, 2, 2.4); } };

export const TALK_ART: Record<string, Draw> = {
  'talk:firm3': (c, t) => { // Der Kraftmensch mit der Kanone
    sky(c, t); lawn(c); const h = 2 * Math.sin(t * 3); boss(c, 88, 120, 0.7, 0.62); folk(c, 142, 122, 0.94, 1, { coat: '#5c7a4c', hat: '#4c6640', up: 1 }); c.save(); c.translate(142, 24 + h); c.rotate(-0.07 + 0.02 * Math.sin(t * 2)); box(c, '#4a5266', -34, -13, 66, 17, 7); box(c, '#3a4254', 26, -15, 9, 21, 3); oval(c, '#1c2030', 35, -4.5, 3, 8); oval(c, '#8a5438', -14, 4, 13, 13); oval(c, '#c8985c', -14, 4, 10, 10); for (let i = 0; i < 4; i++) line(c, '#8a5438', 2, -14 - 10 * Math.cos(i * 0.785), 4 - 10 * Math.sin(i * 0.785), -14 + 10 * Math.cos(i * 0.785), 4 + 10 * Math.sin(i * 0.785)); c.restore(); envoy(c, 196, 120, 0.7, 0.8, { sad: true });
  },
  'talk:firm4': (c, t) => { // Frühsport vor dem Fenster
    room(c); box(c, '#8a5438', 82, -4, 120, 66, 3); c.save(); c.beginPath(); c.rect(87, 1, 110, 56); c.clip(); c.translate(0, -44); out(c, t); lawn(c); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) folk(c, 84 + i * 19 + r * 9, 94 + r * 10 + hop(t, 6, 5), 0.34, 1, { coat: '#5c7a4c', hat: '#4c6640', up: 0.5 + 0.5 * Math.sin(t * 6) }); c.restore(); line(c, '#8a5438', 3, 142, 0, 142, 58); boss(c, 104, 120, 0.62, 0.62); envoy(c, 184, 120, 0.62, 0.6, { sad: true });
  },
  'talk:gift3': (c, t) => { // Der Elefant trägt das Gold und nascht am Hut
    sky(c, t); lawn(c); for (const x of [150, 172, 194]) coin(c, x + 4, 121, 4); elephant(c, 170, 122, 0.98, t); box(c, '#8a5438', 157, 48, 30, 16, 2); poly(c, '#a86c44', 157, 48, 160, 40, 184, 40, 187, 48); for (let i = 0; i < 4; i++) coin(c, 162 + i * 7, 45 - (i % 2) * 3, 3.6); boss(c, 86, 120, 0.7, 0.8); envoy(c, 116, 122, 0.5, 0.95, { sad: true });
  },
  'talk:gift4': (c, t) => { // Die Münztorte
    room(c); box(c, '#a86c3c', 104, 98, 78, 7, 2); for (const x of [110, 172]) box(c, '#8a5438', x, 105, 5, 17, 0); oval(c, '#ffffff', 143, 97, 34, 5); for (const [y, w, f] of [[80, 56, '#ffd0dc'], [62, 42, '#fff4dc'], [46, 28, '#ffd0dc']] as const) { box(c, f, 143 - w / 2, y, w, 17, 3); for (let i = 0; i * 9 < w - 4; i++) oval(c, '#ffffff', 147 - w / 2 + i * 9, y + 2, 4.6, 4); for (let i = 0; i * 12 < w - 8; i++) coin(c, 150 - w / 2 + i * 12, y + 11, 3.4); } coin(c, 143, 34 + 2 * Math.sin(t * 3), 9); boss(c, 88, 120, 0.7, 0.7); envoy(c, 200, 120, 0.7, 0.85);
  },
  'talk:yield3': (c, t) => { // Ihr tragt gemeinsam den Zaun
    out(c, t); lawn(c); const b = hop(t, 5, 3); for (let i = 0; i < 8; i++) { if (i > 1 && i < 6) continue; box(c, '#c88a50', 66 + i * 21, 84, 6, 20, 1); } line(c, '#c88a50', 3, 62, 91, 92, 91); line(c, '#c88a50', 3, 190, 91, 222, 91); boss(c, 94, 122 + b, 0.72, 0.5); envoy(c, 190, 122 + b, 0.72, 0.5); for (const y of [70, 84]) box(c, '#e0a468', 100, y + b, 84, 5, 1); for (let i = 0; i < 6; i++) { box(c, '#f0bc80', 105 + i * 14, 60 + b, 7, 38, 1); poly(c, '#f0bc80', 105 + i * 14, 61 + b, 108.5 + i * 14, 55 + b, 112 + i * 14, 61 + b); }
  },
  'talk:yield4': (c, t) => { // Das letzte Stück Kuchen
    room(c); boss(c, 92, 118, 0.7, 0.42); envoy(c, 192, 118, 0.7, 0.8); box(c, '#8a5438', 100, 94, 84, 7, 2); for (const x of [106, 172]) box(c, '#6c4028', x, 101, 5, 21, 0); const x = 146 + 5 * Math.sin(t * 1.6); oval(c, '#ffffff', x, 93, 19, 4); poly(c, '#d89a5c', x - 13, 91, x + 13, 91, x + 13, 80, x - 13, 86); poly(c, '#ffffff', x - 13, 86, x + 13, 80, x + 13, 76, x - 13, 83); oval(c, '#e8303c', x + 7, 74, 4, 4); line(c, 'rgba(255,255,255,.8)', 2, 112, 88, 120, 88); line(c, 'rgba(255,255,255,.8)', 2, 110, 82, 121, 82); for (let i = 0; i < 6; i++) oval(c, '#d89a5c', 110 + i * 3.4, 93 - (i % 2), 1, 1);
  },
  'talk:secret3': (c, t) => { // Die Zimmerpflanze hört mit
    room(c); box(c, '#8a5438', 100, 4, 44, 32, 2); box(c, '#8cc4dc', 104, 8, 36, 24, 0); poly(c, '#6c9c6c', 104, 32, 118, 16, 130, 32); boss(c, 92, 120, 0.72, 0.3, { tilt: 0.1 }); envoy(c, 146, 120, 0.72, 0.7, { tilt: -0.08, sad: true }); fern(c, 192, 121, t);
  },
  'talk:secret4': (c, t) => { // Mit der Taschenlampe unter dem Tisch
    wall(c, '#1c2038', '#20243e', '#181828'); glow(c, 'rgba(255,214,120,.75)', 142, 92, 74 + 3 * Math.sin(t * 5)); boss(c, 112, 136, 0.66, 0.35); envoy(c, 174, 136, 0.62, 0.35); poly(c, 'rgba(255,236,160,.45)', 140, 116, 146, 116, 172, 44, 114, 44); box(c, '#5c6478', 139, 112, 8, 16, 2); box(c, '#8a94a8', 137, 108, 12, 6, 2); poly(c, '#d8d0e8', 62, 34, 222, 34, 230, 62, 214, 54, 200, 62, 186, 54, 172, 60, 158, 53, 142, 60, 126, 53, 112, 60, 98, 54, 84, 62, 70, 54, 54, 62); box(c, '#f0ecf8', 62, 28, 160, 8, 2); for (const x of [68, 210]) box(c, '#5c3c30', x, 56, 7, 70, 0); oval(c, '#ffffff', 176, 26, 13, 3); box(c, '#ffffff', 169, 15, 13, 10, 3);
  },
  'talk:honour3': (c, t) => { // Elf Strophen vom Kinderchor
    room(c); poly(c, '#c8384c', 60, -20, 86, -20, 74, 50, 78, 92, 60, 92); poly(c, '#c8384c', 224, -20, 198, -20, 210, 50, 206, 92, 224, 92); box(c, '#a86c3c', 104, 96, 78, 9, 1); box(c, '#8a5438', 96, 105, 94, 12, 1); for (let i = 0; i < 4; i++) child(c, 114 + i * 19, 97, 0.42, i, t + i, Math.sin(t * 5 + i) > 0 ? 'oh' : 'glad'); for (let i = 0; i < 4; i++) child(c, 105 + i * 25, 118, 0.48, i + 3, t + i * 0.7, Math.sin(t * 5 + i * 2) > 0 ? 'oh' : 'glad'); for (let i = 0; i < 6; i++) { const u = (t * 0.3 + i / 6) % 1; c.globalAlpha = 1 - u; note(c, 106 + i * 15 + 4 * Math.sin(u * 8), 50 - 40 * u, i % 2 ? '#8a3c5c' : '#3c5c8a'); c.globalAlpha = 1; } boss(c, 82, 126, 0.6, 0.75); envoy(c, 204, 126, 0.6, 0.5); for (const d of [-1, 1]) oval(c, '#8cd0f4', 204 + d * 4, 82 + ((t * 9 + d * 4) % 9 + 9) % 9, 1.5, 2.2);
  },
  'talk:honour4': (c, t) => { // Rose und Käse, nach dem Gast benannt
    sky(c, t); lawn(c); for (const [x, w] of [[126, 30], [164, 34]] as const) { box(c, '#c8c0b4', x - w / 2, 92, w, 28, 1); box(c, '#e0d8cc', x - w / 2 - 3, 88, w + 6, 6, 1); box(c, '#ffd45e', x - 9, 101, 18, 9, 1); } line(c, '#4c8c4c', 3, 126, 88, 126 + Math.sin(t), 56); for (const d of [-1, 1]) oval(c, '#5ca85c', 126 + d * 7, 70 + d * 4, 7, 3.4); oval(c, '#d8304c', 126 + Math.sin(t), 46, 13, 12); arc(c, '#ff8a9a', 2, 126 + Math.sin(t), 46, 8, 0.4, 4.6); arc(c, '#ff8a9a', 2, 126 + Math.sin(t), 46, 4, 2.4, 7); poly(c, '#ffd45e', 146, 88, 184, 88, 184, 66, 146, 80); poly(c, '#ffe89a', 146, 80, 184, 66, 180, 61, 148, 76); for (const [x, y, r] of [[158, 83, 3], [172, 79, 4.4], [178, 85, 2.2], [165, 86, 1.8]] as const) oval(c, '#d8a030', x, y, r, r * 0.9); boss(c, 90, 121, 0.7, 0.72); envoy(c, 206, 121, 0.68, 0.85);
  },
};
