// Kleine Bilder für die Fenster: Truppen, Fernwaffen und Weltwunder, gezeichnet aus denselben Silhouetten wie der Startbildschirm.
// Jedes Bild entsteht beim ersten Zeigen und bleibt dann im Speicher.

import { onSight } from './lazypic';
import { PLAY_ART } from './art-play';
import { drake, drakeEgg } from '../render/drake';
import { person, at, blob, hedgehog, howitzer, jet, limb, poly, Scene, soldier, tank, warship, type Ctx, type SceneKind } from '../render/scenes';

const W = 132, H = 84, INK = '#0c1423', RIM = 'rgba(255,214,150,.6)', GOLD = '#e6b93f', IVORY = '#f4efe3';
type Sky = [string, string, string];
const DUSK: Sky = ['#2c3454', '#a9583f', '#f3bd6b'], SEA: Sky = ['#12344a', '#3a7083', '#b9d3cd'], NIGHT: Sky = ['#0d0f20', '#5a2838', '#d9603c'], DAY: Sky = ['#2f5f80', '#86adb4', '#f2e2b6'], SPACE: Sky = ['#050a16', '#0c1a34', '#1d3a63'];

function sky(c: Ctx, s: Sky, sun = true, x = 92, y = 50, r = 26): void {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s[0]); g.addColorStop(0.6, s[1]); g.addColorStop(1, s[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (sun) { blob(c, '#ffe7b0', x, y, r * 2.2, 0.5); c.fillStyle = 'rgba(255,240,205,.92)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(110,60,30,.28)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, r * 0.45, r, 0, 0, 7); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); }
}
const ground = (c: Ctx, y: number, col = INK) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 4) c.lineTo(x, y + Math.sin(x * 0.06) * 1.8 + Math.sin(x * 0.19) * 0.7); c.lineTo(W, H); c.fill(); };
const water = (c: Ctx, y: number, a: string, b: string) => { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, W, H - y); };
const stars = (c: Ctx) => { for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(244,239,227,${0.25 + ((i * 37) % 60) / 90})`; c.fillRect((i * 53.7) % W, (i * 31.3) % H, i % 7 ? 0.8 : 1.5, i % 7 ? 0.8 : 1.5); } };

/** Saal des Gipfeltreffens: zwei Staatschefs am Tisch, das Wetter vor dem Fenster zeigt die Stimmung (0 frostig, 1 offen, 2 herzlich). */
function salon(c: Ctx, mood: 0 | 1 | 2): void {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c2438'); g.addColorStop(1, '#2c2a36'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.moveTo(40, 58); c.lineTo(40, 26); c.quadraticCurveTo(66, 4, 92, 26); c.lineTo(92, 58); c.closePath(); c.clip();
  sky(c, [NIGHT, DUSK, DAY][mood], mood > 0, 66, 46, 17);
  if (mood === 0) { for (let i = 0; i < 9; i++) blob(c, '#14101c', 40 + i * 6.5, 18 + (i % 3) * 5, 12, 0.8); c.strokeStyle = IVORY; limb(c, 0.9, 74, 22, 70, 32, 74, 33, 68, 47); c.strokeStyle = 'rgba(200,212,226,.4)'; for (let i = 0; i < 34; i++) { const x = 40 + ((i * 17.3) % 54), y = 16 + ((i * 11.9) % 44); limb(c, 0.4, x, y, x - 1, y + 5); } }
  c.fillStyle = 'rgba(12,20,35,.55)'; for (let i = 0; i < 12; i++) c.fillRect(39 + i * 4.6, 53 - ((i * 7) % 5) * 1.7, 4, 12);
  c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.moveTo(40, 58); c.lineTo(40, 26); c.quadraticCurveTo(66, 4, 92, 26); c.lineTo(92, 58); c.stroke(); c.lineWidth = 0.6; for (const x of [57, 75]) { c.beginPath(); c.moveTo(x, 58); c.lineTo(x, 17.5); c.stroke(); } limb(c, 0.6, 40, 32, 92, 32);
  for (const x of [22, 110]) { blob(c, '#ffd28a', x, 26, 17, 0.6); c.fillStyle = IVORY; poly(c, x - 3.4, 28, x + 3.4, 28, x + 2, 22, x - 2, 22); c.fillStyle = GOLD; c.fillRect(x - 0.6, 28, 1.2, 4); }
  // die beiden am Tisch: einander zugewandt, bei schlechter Stimmung mit verschränkten Armen
  for (const d of [-1, 1]) at(c, 66 + d * (mood === 2 ? 15 : 22), 62, 1, () => {
    c.fillStyle = INK; poly(c, -11, 6, -10, -11, -4, -15, 4, -15, 9, -11, 10, 6); c.beginPath(); c.arc(1, -20.5, 5, 0, 7); c.fill();
    c.fillStyle = IVORY; poly(c, 3, -15, 6, -14, 4.4, -7); c.fillStyle = d < 0 ? '#7fb2c9' : GOLD; poly(c, 4.2, -13.6, 5.4, -13.4, 5, -8);
    c.strokeStyle = '#1b2740'; if (mood === 0) limb(c, 3, -7, -8, 3, -4, 8, -7); else if (mood === 1) limb(c, 3, -5, -9, 1, -2, 10, -1); else limb(c, 3, -4, -10, 5, -5, 14.5, -5);
  }, d > 0);
  if (mood === 2) { c.fillStyle = IVORY; c.beginPath(); c.ellipse(66, 57, 3.4, 2, 0, 0, 7); c.fill(); }
  c.fillStyle = '#5a3a2a'; c.fillRect(18, 62, 96, 4); c.fillStyle = '#3a241c'; c.fillRect(18, 66, 96, 20); c.fillStyle = GOLD; c.fillRect(18, 65.4, 96, 0.8);
  c.fillStyle = IVORY; poly(c, 42, 62, 44, 60.6, 53, 60.6, 51, 62); poly(c, 81, 62, 79, 60.6, 88, 60.6, 90, 62);
}

/** Freies Ministeramt: ein leerer Sessel hinter dem Schreibtisch. Wand und Tisch zeigen, worum es geht. */
function office(c: Ctx, post: 'eco' | 'war' | 'dip'): void {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, { eco: '#1d3340', war: '#2c2f33', dip: '#26304f' }[post]); g.addColorStop(1, { eco: '#2f4a4a', war: '#4a3f38', dip: '#4a4560' }[post]);
  c.fillStyle = g; c.fillRect(0, 0, W, H); blob(c, '#ffe2a4', 66, 34, 58, 0.5);
  c.strokeStyle = GOLD; c.lineWidth = 1.2;
  if (post === 'eco') { // Kurve nach oben
    c.fillStyle = IVORY; c.fillRect(6, 12, 36, 28); c.strokeRect(6, 12, 36, 28); c.fillStyle = '#3a7083'; for (let i = 0; i < 5; i++) c.fillRect(10 + i * 6, 36 - 4 - i * 3, 4, 4 + i * 3); c.strokeStyle = '#d9603c'; limb(c, 1.6, 10, 29, 17, 26, 23, 27, 30, 19, 37, 16);
  } else if (post === 'war') { // Lagekarte mit Pfeil
    c.fillStyle = '#d8c79c'; c.fillRect(6, 12, 36, 28); c.strokeRect(6, 12, 36, 28); c.fillStyle = '#8f9f6c'; poly(c, 8, 38, 8, 24, 16, 20, 22, 27, 20, 38); c.fillStyle = '#7a8fa0'; poly(c, 40, 14, 40, 32, 32, 30, 28, 20, 32, 14); c.strokeStyle = '#a63a34'; limb(c, 2, 14, 31, 22, 25, 30, 24); c.fillStyle = '#a63a34'; poly(c, 29, 20, 36, 23, 30, 28);
  } else for (const [x, a, b] of [[14, '#3a628c', IVORY], [30, '#7a2f2a', GOLD]] as const) { // zwei Fahnen
    c.strokeStyle = GOLD; limb(c, 1.4, x, 8, x, 62); c.fillStyle = a; poly(c, x, 10, x + 13, 13, x + 11, 38, x, 42); c.fillStyle = b; poly(c, x, 19, x + 12.4, 21, x + 11.8, 28, x, 30);
  }
  // Fenster mit Mond über der Stadt
  c.save(); c.beginPath(); c.rect(94, 10, 30, 36); c.clip(); sky(c, DUSK, true, 113, 24, 9); c.fillStyle = INK; for (let i = 0; i < 7; i++) c.fillRect(93 + i * 5, 42 - ((i * 7) % 5) * 2, 4.4, 12); c.restore(); c.strokeStyle = GOLD; c.lineWidth = 1.2; c.strokeRect(94, 10, 30, 36); limb(c, 0.8, 109, 10, 109, 46);
  // der leere Sessel
  c.fillStyle = '#4a1f22'; c.beginPath(); c.moveTo(48, 66); c.lineTo(48, 24); c.quadraticCurveTo(66, 8, 84, 24); c.lineTo(84, 66); c.fill(); c.fillStyle = '#8a3a38'; c.beginPath(); c.moveTo(52, 66); c.lineTo(52, 27); c.quadraticCurveTo(66, 14, 80, 27); c.lineTo(80, 66); c.fill();
  c.fillStyle = '#5f2629'; for (const [x, y] of [[59, 32], [73, 32], [66, 40], [59, 48], [73, 48]]) { c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); } c.fillStyle = GOLD; c.beginPath(); c.arc(66, 14.6, 2.4, 0, 7); c.fill();
  c.fillStyle = '#5a3a2a'; c.fillRect(8, 60, 116, 5); c.fillStyle = '#3a241c'; c.fillRect(12, 65, 108, 20); c.fillStyle = GOLD; c.fillRect(8, 64.2, 116, 0.8);
  c.fillStyle = IVORY; poly(c, 57, 60, 59, 57.4, 75, 57.4, 77, 60); // die Ernennung liegt bereit
  if (post === 'eco') for (const [x, n] of [[88, 3], [97, 6], [106, 4]] as const) for (let k = 0; k < n; k++) { c.fillStyle = k % 2 ? '#b9862a' : GOLD; c.fillRect(x, 58 - k * 2.2, 8, 2.2); }
  else if (post === 'war') { c.fillStyle = '#46583e'; c.beginPath(); c.ellipse(100, 56, 11, 9, 0, Math.PI, 0); c.fill(); c.fillStyle = '#36452f'; c.fillRect(87, 55.4, 26, 2.6); c.fillStyle = GOLD; c.beginPath(); c.arc(100, 51.6, 1.8, 0, 7); c.fill(); }
  else { c.strokeStyle = GOLD; c.lineWidth = 1.4; c.beginPath(); c.arc(100, 47, 10.4, -0.9, 2.2); c.stroke(); limb(c, 1.6, 100, 57, 100, 60); limb(c, 2, 94, 60, 106, 60); c.fillStyle = '#3a7083'; c.beginPath(); c.arc(100, 47, 8.6, 0, 7); c.fill(); c.fillStyle = '#8fae7a'; poly(c, 95, 42, 101, 40, 103, 45, 98, 49); poly(c, 101, 50, 106, 48, 104, 53); }
}

/** Münzstapel vor dem Schatzamt: je höher die Steuern, desto höher die Stapel. */
function coins(c: Ctx, s: Sky, heights: number[]): void {
  sky(c, s, true, 66, 60, 24);
  c.fillStyle = 'rgba(12,20,35,.55)'; for (let i = 0; i < 16; i++) c.fillRect(i * 9, 62 - ((i * 7) % 5) * 2.4, 8, 24);
  c.fillStyle = INK; c.fillRect(0, 76, W, 10); c.fillStyle = GOLD; c.fillRect(0, 76, W, 0.8);
  heights.forEach((n, i) => {
    const x = 66 + (i - (heights.length - 1) / 2) * 17;
    for (let k = 0; k < n; k++) { const y = 74 - k * 3.1, q = ((i * 5 + k * 3) % 3) - 1; c.fillStyle = '#7d5516'; c.beginPath(); c.ellipse(x + q * 0.5, y + 1, 7.4, 2.3, 0, 0, 7); c.fill(); c.fillStyle = k === n - 1 ? '#ffe39a' : GOLD; c.beginPath(); c.ellipse(x + q * 0.5, y - 0.4, 7.4, 2.2, 0, 0, 7); c.fill(); }
  });
}
/** Angetretene Truppe: wenige große Gestalten oder dichte Reihen. */
function ranks(c: Ctx, s: Sky, rows: [n: number, y: number, k: number, col: string][]): void {
  sky(c, s, true, 66, 46, 26);
  for (const [n, y, k, col] of rows) { c.fillStyle = col; c.fillRect(0, y - 1, W, H); for (let i = 0; i < n; i++) at(c, (W * (i + 0.5)) / n, y, k, () => soldier(c, col, 0, 0)); }
}

const ART: Record<string, (c: Ctx) => void> = {
  // Hilfe „Einstellungen“: ein Schaltpult mit drei Reglern und einem Drehknopf
  desk(c) {
    sky(c, ['#0f1830', '#27365a', '#c98a52'], true, 64, 34, 24);
    c.fillStyle = '#1b2a44'; poly(c, 8, 52, 120, 52, 128, 82, 0, 82); c.fillStyle = '#263a5c'; poly(c, 8, 52, 120, 52, 121, 55, 7, 55);
    [[24, 16], [42, 8], [60, 13]].forEach(([x, v]) => { c.fillStyle = '#0d1728'; c.fillRect(x - 1, 57, 2, 20); c.fillStyle = '#e6b93f'; c.fillRect(x - 1, 57 + v, 2, 20 - v); c.fillStyle = '#f4efe3'; c.fillRect(x - 5, 55 + v, 10, 4); });
    c.fillStyle = '#0d1728'; c.beginPath(); c.arc(95, 67, 11, 0, 7); c.fill(); c.fillStyle = '#d9d2c0'; c.beginPath(); c.arc(95, 67, 8, 0, 7); c.fill();
    c.strokeStyle = '#c0492f'; c.lineWidth = 2; c.beginPath(); c.moveTo(95, 67); c.lineTo(100, 61.5); c.stroke();
    c.fillStyle = '#e6b93f'; for (let i = 0; i < 7; i++) { const a = 2.4 + i * 0.76; c.beginPath(); c.arc(95 + Math.cos(a) * 14, 67 + Math.sin(a) * 13, 0.9, 0, 7); c.fill(); }
  },
  // Hilfe „Das Spiel ruckelt“: eine Schnecke mit der Weltkugel als Haus
  snail(c) {
    sky(c, ['#152844', '#3f6a80', '#f0c98a'], false); ground(c, 66, '#2c4a3a');
    c.strokeStyle = '#f4efe355'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 71); c.lineTo(34, 70); c.stroke();
    c.fillStyle = '#d9a66c'; c.beginPath(); c.moveTo(28, 71); c.quadraticCurveTo(44, 60, 62, 62); c.quadraticCurveTo(80, 64, 86, 50); c.quadraticCurveTo(90, 42, 97, 45); c.quadraticCurveTo(103, 49, 99, 58); c.quadraticCurveTo(94, 71, 80, 71); c.closePath(); c.fill();
    c.strokeStyle = '#d9a66c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(94, 46); c.lineTo(93, 35); c.moveTo(98, 47); c.lineTo(103, 37); c.stroke();
    for (const [x, y] of [[93, 34], [103, 36]]) { c.fillStyle = '#f4efe3'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); c.fillStyle = '#0d1728'; c.beginPath(); c.arc(x + 0.9, y, 1.1, 0, 7); c.fill(); }
    c.strokeStyle = '#8a5a34'; c.lineWidth = 1.1; c.beginPath(); c.arc(97, 52, 3, 0.3, 1.9); c.stroke();
    c.fillStyle = '#f0e6cf'; c.beginPath(); c.arc(58, 44, 20, 0, 7); c.fill();
    c.strokeStyle = '#a9804c'; c.lineWidth = 0.8; for (const r of [7, 14]) { c.beginPath(); c.ellipse(58, 44, r, 20, 0, 0, 7); c.stroke(); } for (const d of [-10, 0, 10]) { const w = Math.sqrt(400 - d * d); c.beginPath(); c.moveTo(58 - w, 44 + d); c.lineTo(58 + w, 44 + d); c.stroke(); }
    c.strokeStyle = '#e6b93f'; c.lineWidth = 2; c.beginPath(); c.moveTo(58, 22); c.lineTo(58, 64); c.stroke(); c.fillStyle = '#e6b93f'; c.beginPath(); c.arc(58, 21, 2.2, 0, 7); c.fill();
  },
  ...PLAY_ART,
  // Pinguine in der Badewanne
  bathtub(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fc4d4'); g.addColorStop(1, '#d5ebe8'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 9; i++) limb(c, 0.8, i * 16 + 2, 0, i * 16 + 2, 66); for (let i = 0; i < 5; i++) limb(c, 0.8, 0, i * 15 + 4, W, i * 15 + 4); c.fillStyle = '#c98f5e'; c.fillRect(0, 70, W, 14);
    c.strokeStyle = GOLD; limb(c, 2.4, 116, 62, 116, 14, 102, 14, 102, 19); for (let i = 0; i < 4; i++) limb(c, 0.8, 99 + i * 2, 23, 98 + i * 2.6, 32);
    const bird = (x: number, y: number, k: number) => at(c, x, y, k, () => { c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 9, 14, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -15, 7.4, 0, 7); c.fill(); poly(c, -8, -6, -15, -12, -7, 2); poly(c, 8, -6, 15, -12, 7, 2); c.fillStyle = IVORY; c.beginPath(); c.ellipse(0, 3, 6, 11, 0, 0, 7); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 2.8, -16, 2.6, 0, 7); c.fill(); } c.fillStyle = INK; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 2.6, -16, 1, 0, 7); c.fill(); } c.fillStyle = '#f29a2c'; poly(c, -2.8, -13, 2.8, -13, 0, -8.6); });
    bird(34, 46, 0.86); bird(94, 47, 0.8); bird(52, 41, 1.05); bird(76, 42, 1); c.fillStyle = '#ffffff'; for (let i = 0; i < 17; i++) { c.beginPath(); c.arc(21 + i * 5.6, 51 + (i % 3) * 1.6, 4.4 + (i % 2) * 1.4, 0, 7); c.fill(); } c.fillStyle = IVORY; poly(c, 13, 50, 119, 50, 108, 74, 25, 74); c.fillStyle = '#cfd8d6'; poly(c, 17, 58, 115, 58, 108, 74, 25, 74); c.fillStyle = IVORY; c.fillRect(10, 48.5, 112, 4); c.fillStyle = GOLD; for (const x of [32, 94]) c.fillRect(x, 74, 7, 5);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(64, 46, 5, 3, 0, 0, 7); c.fill(); c.beginPath(); c.arc(67, 42, 2.8, 0, 7); c.fill();
  },
  // Zirkuszelt und ein Elefant unter dem Apfelbaum
  circus(c) {
    sky(c, DAY, false); c.fillStyle = '#7fae58'; c.fillRect(0, 62, W, 24); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? IVORY : '#d8432f'; poly(c, 38, 12, 8 + i * 7.5, 38, 15.5 + i * 7.5, 38); poly(c, 10 + i * 7, 38, 17 + i * 7, 38, 17 + i * 7, 66, 10 + i * 7, 66); } c.fillStyle = '#3a1c22'; poly(c, 32, 66, 38, 44, 44, 66); c.strokeStyle = INK; limb(c, 1, 38, 12, 38, 4); c.fillStyle = GOLD; poly(c, 38, 4, 48, 6.6, 38, 9.4); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(8 + i * 7.5, 38.6, 1.7, 0, 7); c.fill(); }
    c.fillStyle = '#6a4630'; poly(c, 114, 68, 121, 68, 120, 30, 115, 30); for (const [x, y, r] of [[117, 20, 14], [105, 25, 9], [128, 26, 10]] as const) { c.fillStyle = '#4c8a4c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#e2453a'; for (const [x, y] of [[110, 17], [121, 13], [124, 25], [103, 27]]) { c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.fill(); }
    c.fillStyle = '#8b93a5'; c.beginPath(); c.ellipse(78, 54, 14, 11, 0, 0, 7); c.fill(); for (const x of [68, 75, 82, 88]) c.fillRect(x - 2.4, 58, 5.2, 16); c.beginPath(); c.arc(92, 45, 9, 0, 7); c.fill(); c.strokeStyle = '#8b93a5'; limb(c, 4.4, 98, 47, 104, 46, 107, 39, 105, 31); limb(c, 1.4, 65, 50, 61, 58); c.fillStyle = '#727b8e'; c.beginPath(); c.ellipse(87, 46, 5.6, 8, 0.2, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(95.4, 42.6, 1.2, 0, 7); c.fill(); c.fillStyle = IVORY; poly(c, 98, 50, 104, 53, 99, 53); c.fillStyle = '#d8432f'; poly(c, 71, 44, 84, 43, 85, 53, 72, 54); c.fillStyle = GOLD; c.fillRect(71, 52, 14, 1.6);
  },
  // Alte Straßenbahn am Berg, hinten schieben alle
  tram(c) {
    sky(c, ['#3f5f86', '#c98a78', '#ffd9a0'], true, 100, 30, 13); c.fillStyle = '#55647f'; for (let i = 0; i < 10; i++) c.fillRect(i * 14 - 2, 36 - ((i * 7) % 5) * 3.4 - i, 12, 60); c.fillStyle = '#2b3547'; poly(c, 0, 80, W, 56, W, 86, 0, 86); c.strokeStyle = '#a9b4c2'; limb(c, 1, 0, 80, W, 56); limb(c, 0.8, 0, 30, W, 8);
    c.save(); c.translate(76, 65); c.rotate(-0.18); c.fillStyle = '#d8432f'; c.beginPath(); c.roundRect(-34, -30, 68, 26, 4); c.fill(); c.fillStyle = IVORY; c.fillRect(-34, -13, 68, 3); c.fillRect(-32, -33, 64, 4); c.fillStyle = '#ffe2a4'; for (let i = 0; i < 5; i++) c.fillRect(-30 + i * 12.4, -26, 9.6, 10); c.strokeStyle = INK; limb(c, 1.2, 0, -33, 8, -42, -2, -47); c.fillStyle = IVORY; c.beginPath(); c.arc(28, -8, 2.4, 0, 7); c.fill(); for (const x of [-20, 20]) { c.fillStyle = INK; c.beginPath(); c.arc(x, -3, 4.6, 0, 7); c.fill(); c.fillStyle = '#a9b4c2'; c.beginPath(); c.arc(x, -3, 1.8, 0, 7); c.fill(); } c.fillStyle = INK; c.font = '700 8px sans-serif'; c.textAlign = 'center'; c.fillText('7', 0, -5.6); c.restore();
    for (const [x, y, f] of [[36, 73, '#3f8fc0'], [25, 75, GOLD], [13, 77, '#4f8f6b']] as const) { c.strokeStyle = INK; limb(c, 2, x, y - 8, x - 5, y); limb(c, 2, x, y - 8, x + 1, y); c.strokeStyle = f; limb(c, 4.6, x, y - 9, x + 3, y - 16); limb(c, 1.8, x + 3, y - 15, x + 9, y - 15); c.fillStyle = '#e6b08a'; c.beginPath(); c.arc(x + 5, y - 20.4, 3, 0, 7); c.fill(); }
  },
  // Geleitzug: Frachter hintereinander, ein Kriegsschiff sichert, vorne ein Sehrohr
  sail(c) {
    sky(c, ['#2a3a5c', '#8a6a78', '#eeb98a'], true, 88, 44, 21); c.fillStyle = '#46506e'; c.fillRect(0, 52, W, 3); water(c, 54, '#47637f', '#12233c');
    const ship = (x: number, y: number, k: number, col: string) => at(c, x, y, k, () => { c.fillStyle = col; poly(c, -24, -4, 26, -5, 21, 6, -20, 6); c.fillRect(-20, -17, 9, 13); c.fillRect(-17, -24, 4, 8); c.fillStyle = '#ffe2a4'; c.fillRect(-18.6, -14, 6, 1.6); for (let i = 0; i < 6; i++) for (let r = 0; r < 2; r++) { c.fillStyle = ['#c65a3c', GOLD, '#3f7a86', '#d9d3c6'][(i + r * 3 + (x | 0)) % 4]; c.fillRect(-9 + i * 5, -8.6 - r * 4, 4.6, 3.7); } });
    ship(104, 53, 0.55, '#33405c'); ship(66, 58, 0.78, '#222d47'); ship(26, 66, 1.05, INK); c.strokeStyle = 'rgba(244,239,227,.4)'; for (const [x, y, w] of [[2, 73, 48], [50, 63, 34], [92, 56.6, 24], [70, 78, 30], [104, 70, 22]]) limb(c, 0.9, x, y, x + w, y);
    c.fillStyle = c.strokeStyle = INK; at(c, 96, 74, 0.95, () => { poly(c, -30, -5, 32, -7, 24, 5, -26, 5); poly(c, -12, -6, -8, -16, 8, -16, 12, -6); c.fillRect(-3, -26, 3, 12); limb(c, 1, 3, -16, 3, -30); limb(c, 1, -1, -25, 7, -25); c.fillRect(15, -11, 7, 5); limb(c, 1.8, 21, -9.6, 31, -12); c.fillRect(-23, -9, 7, 5); limb(c, 1.8, -23, -8, -32, -11); });
  },
  // Börsenfieber: die Kurve schießt nach oben, Händler jubeln
  bourse(c) {
    sky(c, ['#0d1f33', '#17405a', '#2c6a6c'], false); blob(c, '#ffe7b0', 104, 16, 34, 0.7); c.strokeStyle = 'rgba(244,239,227,.14)'; for (let i = 1; i < 6; i++) limb(c, 0.7, 0, i * 12, W, i * 12); for (let i = 1; i < 11; i++) limb(c, 0.7, i * 13, 0, i * 13, 66);
    const y = [62, 59, 61, 56, 58, 51, 53, 45, 47, 37, 30]; c.fillStyle = 'rgba(230,185,63,.22)'; c.beginPath(); c.moveTo(0, 70); y.forEach((v, i) => c.lineTo(i * 11, v)); c.lineTo(110, 70); c.fill(); c.strokeStyle = GOLD; c.lineJoin = 'round'; c.lineWidth = 2.8; c.beginPath(); y.forEach((v, i) => (i ? c.lineTo(i * 11, v) : c.moveTo(0, v))); c.stroke(); c.fillStyle = GOLD; poly(c, 117, 22, 115.4, 33, 106, 26.6);
    c.fillStyle = c.strokeStyle = INK; for (let i = 0; i < 9; i++) { const x = 6 + i * 15, h = 68 + (i * 7) % 5; c.beginPath(); c.arc(x, h, 4.6, 0, 7); c.fill(); c.fillRect(x - 6, h + 4.8, 12, 20); if (i % 2) { limb(c, 2.6, x - 4, h + 7, x - 8, h - 9); limb(c, 2.6, x + 4, h + 7, x + 8, h - 10); c.fillStyle = IVORY; c.fillRect(x + 5.4, h - 15, 5.4, 6.4); c.fillStyle = INK; } }
  },
  // Einbruch: die Kurve stürzt, Papiere fliegen
  crash(c) {
    sky(c, ['#160f1e', '#3c1a26', '#7a2f2a'], false); c.strokeStyle = 'rgba(244,239,227,.12)'; for (let i = 1; i < 6; i++) limb(c, 0.7, 0, i * 12, W, i * 12); for (let i = 1; i < 11; i++) limb(c, 0.7, i * 13, 0, i * 13, 72);
    const y = [26, 20, 23, 14, 17, 11, 30, 27, 48, 45, 66]; c.fillStyle = 'rgba(238,90,60,.2)'; c.beginPath(); c.moveTo(0, 76); y.forEach((v, i) => c.lineTo(i * 11, v)); c.lineTo(110, 76); c.fill(); c.strokeStyle = '#ee5a3c'; c.lineJoin = 'round'; c.lineWidth = 3; c.beginPath(); y.forEach((v, i) => (i ? c.lineTo(i * 11, v) : c.moveTo(0, v))); c.stroke(); c.fillStyle = '#ee5a3c'; poly(c, 114, 74, 103.6, 67, 114.6, 63.4);
    for (let i = 0; i < 9; i++) { const x = 60 + (i * 29) % 70, v = 6 + (i * 17) % 44; at(c, x, v, 1, () => { c.rotate(i * 0.9); c.fillStyle = i % 3 ? '#d9d3c6' : IVORY; c.fillRect(-3.4, -4.4, 6.8, 8.8); c.fillStyle = 'rgba(12,20,35,.5)'; c.fillRect(-2.2, -2.4, 4.4, 0.9); c.fillRect(-2.2, -0.4, 3.2, 0.9); }); }
    ground(c, 76); c.fillStyle = c.strokeStyle = INK; c.beginPath(); c.arc(28, 58, 5, 0, 7); c.fill(); poly(c, 20, 80, 21, 66, 26, 63, 34, 65, 36, 80); limb(c, 3, 33, 66, 36, 58, 31, 55); limb(c, 3, 22, 67, 20, 59, 25, 55);
  },
  // Ein Bündnis zerbricht: zwei Schilde Seite an Seite, ein Keil schlägt dazwischen
  split(c) {
    sky(c, DUSK, true, 66, 40, 27); ground(c, 76); const shield = (x: number, col: string, rot: number) => at(c, x, 45, 1, () => { c.rotate(rot); c.fillStyle = INK; c.beginPath(); c.moveTo(-19, -25); c.lineTo(19, -25); c.quadraticCurveTo(20, 14, 0, 28); c.quadraticCurveTo(-20, 14, -19, -25); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-15.6, -21.6); c.lineTo(15.6, -21.6); c.quadraticCurveTo(16.4, 11, 0, 23); c.quadraticCurveTo(-16.4, 11, -15.6, -21.6); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(-15.6, -21.6); c.lineTo(0, -21.6); c.lineTo(0, 23); c.quadraticCurveTo(-16.4, 11, -15.6, -21.6); c.fill(); });
    shield(38, '#31608a', -0.16); shield(94, '#7a2f2a', 0.16); at(c, 38, 45, 1, () => { c.rotate(-0.16); c.fillStyle = IVORY; poly(c, -10, 2, 0, -9, 10, 2, 10, 7, 0, -4, -10, 7); poly(c, -10, -7, 0, -18, 10, -7, 10, -2, 0, -13, -10, -2); }); at(c, 94, 45, 1, () => { c.rotate(0.16); c.fillStyle = GOLD; poly(c, 0, -14, 9, 0, 0, 12, -9, 0); });
    blob(c, '#ffe2a4', 66, 48, 22, 0.9); c.fillStyle = '#c9ced8'; poly(c, 57, 0, 75, 0, 66, 56); c.fillStyle = '#eef0f4'; poly(c, 57, 0, 64, 0, 66, 56); c.strokeStyle = GOLD; for (const [x, y] of [[56, 62], [66, 68], [76, 62], [50, 54], [82, 54]]) limb(c, 1.6, 66 + (x - 66) * 0.5, 54 + (y - 54) * 0.5, x, y);
  },
  // Friedensmarsch: weiße Fahnen, Kerzen, eine Taube vor der Sonne
  march(c) {
    sky(c, ['#33506f', '#a9808c', '#f2c79a'], true, 66, 34, 23); c.fillStyle = '#5f5670'; for (let i = 0; i < 5; i++) { c.fillRect(-4 + i * 9, 30 + i * 6, 10, 60); c.fillRect(126 - i * 9, 30 + i * 6, 10, 60); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(52, 30); c.quadraticCurveTo(60, 25, 66, 29); c.quadraticCurveTo(66, 16, 80, 12); c.quadraticCurveTo(79, 24, 74, 29); c.quadraticCurveTo(82, 30, 86, 36); c.quadraticCurveTo(76, 38, 69, 36); c.quadraticCurveTo(60, 37, 52, 30); c.fill(); c.strokeStyle = '#4d7f62'; limb(c, 1.2, 53, 31, 46, 35); limb(c, 1.6, 49, 33, 47, 30);
    for (const [x, y, f] of [[22, 44, 1], [112, 42, -1]] as const) { c.strokeStyle = INK; limb(c, 1.8, x, 74, x, y - 14); c.fillStyle = IVORY; c.beginPath(); c.moveTo(x, y - 14); c.quadraticCurveTo(x + f * 10, y - 18, x + f * 20, y - 12); c.lineTo(x + f * 20, y); c.quadraticCurveTo(x + f * 10, y - 5, x, y - 1); c.fill(); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 + r; i++) { const k = 0.7 + r * 0.22, x = 66 + (i - 4 - r / 2) * (11 + r * 3), y = 57 + r * 9; c.fillStyle = ['#4a4560', '#2c3049', INK][r]; c.beginPath(); c.arc(x, y, 4.6 * k, 0, 7); c.fill(); c.fillRect(x - 5.8 * k, y + 4.8 * k, 11.6 * k, 26); if ((i + r) % 3 === 0) { blob(c, '#ffdf9a', x + 6 * k, y + 5, 6, 0.8); c.fillStyle = '#fff3cf'; c.fillRect(x + 5.3 * k, y + 4, 1.6, 4); } }
  },
  // Weltspiele: Feuerschale über dem Stadion
  torch(c) {
    sky(c, DUSK, false); c.fillStyle = '#3a2a3c'; c.beginPath(); c.ellipse(66, 78, 84, 30, 0, 0, 7); c.fill(); c.fillStyle = '#241d30'; c.beginPath(); c.ellipse(66, 82, 70, 21, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,226,164,.75)'; for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const w = Math.PI * (1.06 + i * 0.0355); c.fillRect(66 + Math.cos(w) * (80 - r * 5), 78 + Math.sin(w) * (27 - r * 3), 1.2, 1.2); }
    c.fillStyle = '#ee5a3c'; for (let i = 0; i < 6; i++) c.fillRect(i * 24 + 4, 52 - Math.sin((i + 0.6) / 6 * 3.1) * 14, 1, 10), poly(c, i * 24 + 5, 52 - Math.sin((i + 0.6) / 6 * 3.1) * 14, i * 24 + 13, 54 - Math.sin((i + 0.6) / 6 * 3.1) * 14, i * 24 + 5, 57 - Math.sin((i + 0.6) / 6 * 3.1) * 14);
    blob(c, '#ff9a45', 66, 26, 40, 0.8); blob(c, '#ffe2a4', 66, 28, 18, 0.9); c.fillStyle = INK; poly(c, 61, 86, 64, 46, 68, 46, 71, 86); poly(c, 48, 38, 84, 38, 76, 48, 56, 48); c.fillStyle = GOLD; c.fillRect(47, 36.6, 38, 2.4);
    c.fillStyle = '#ff7a35'; c.beginPath(); c.moveTo(51, 37); c.quadraticCurveTo(50, 22, 60, 18); c.quadraticCurveTo(60, 8, 70, 3); c.quadraticCurveTo(68, 13, 76, 17); c.quadraticCurveTo(84, 26, 80, 37); c.fill(); c.fillStyle = '#ffe39a'; c.beginPath(); c.moveTo(58, 37); c.quadraticCurveTo(58, 27, 66, 19); c.quadraticCurveTo(68, 27, 73, 28); c.quadraticCurveTo(75, 33, 73, 37); c.fill();
  },
  // Pokal im Flutlicht
  trophy(c) {
    sky(c, ['#0e2038', '#1d4a4e', '#3f7a52'], false); for (const x of [14, 118]) { blob(c, '#fff3cf', x, 14, 30, 0.8); c.fillStyle = INK; c.fillRect(x - 1, 14, 2, 50); c.fillRect(x - 8, 8, 16, 9); c.fillStyle = '#fffbe8'; for (let i = 0; i < 6; i++) c.fillRect(x - 6.6 + (i % 3) * 4.8, 9.6 + ((i / 3) | 0) * 3.4, 3.4, 2.2); }
    c.fillStyle = '#2f6b46'; c.fillRect(0, 64, W, 24); c.fillStyle = '#397b50'; for (let i = 0; i < 4; i++) poly(c, 10 + i * 34, 64, 26 + i * 34, 64, 22 + i * 38, 88, 2 + i * 38, 88); blob(c, '#ffe7b0', 66, 38, 40, 0.7);
    c.fillStyle = '#c99a2c'; c.beginPath(); c.moveTo(46, 14); c.quadraticCurveTo(47, 46, 63, 50); c.lineTo(63, 60); c.lineTo(69, 60); c.lineTo(69, 50); c.quadraticCurveTo(85, 46, 86, 14); c.fill(); c.strokeStyle = '#c99a2c'; c.lineWidth = 3.4; c.beginPath(); c.arc(46, 25, 9, 1.2, 4.9); c.stroke(); c.beginPath(); c.arc(86, 25, 9, 4.5, 8.2); c.stroke();
    c.fillStyle = '#ffe39a'; poly(c, 50, 15, 57, 15, 59, 40, 54, 34); c.fillStyle = GOLD; c.fillRect(44, 12, 44, 3.6); c.fillStyle = INK; poly(c, 52, 70, 56, 60, 76, 60, 80, 70); c.fillRect(48, 70, 36, 8); c.fillStyle = GOLD; c.fillRect(60, 72.4, 12, 3); c.fillStyle = IVORY; c.beginPath(); c.arc(104, 74, 7, 0, 7); c.fill(); c.fillStyle = INK; poly(c, 104, 70.6, 107, 73, 106, 76.6, 102, 76.6, 101, 73);
  },
  // Der gefeierte General: Brust voller Orden, hinter ihm Fahnen
  marshal(c) {
    sky(c, ['#1a1830', '#5a2f3e', '#b5663f'], false); for (const [x, col] of [[12, '#8f2a22'], [34, '#c0392b'], [98, '#c0392b'], [120, '#8f2a22']] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 10, 0); c.quadraticCurveTo(x - 14, 40, x - 8, 86); c.lineTo(x + 10, 86); c.quadraticCurveTo(x + 4, 40, x + 11, 0); c.fill(); } blob(c, '#ffd690', 66, 30, 38, 0.8);
    c.fillStyle = '#1d2b3f'; c.beginPath(); c.moveTo(24, 88); c.quadraticCurveTo(26, 56, 52, 50); c.lineTo(80, 50); c.quadraticCurveTo(106, 56, 108, 88); c.fill(); c.fillStyle = '#7b4a35'; c.fillRect(58, 40, 16, 13); c.beginPath(); c.ellipse(66, 32, 10.4, 13, 0, 0, 7); c.fill(); c.fillStyle = '#d9d3c6'; c.fillRect(59, 36.6, 14, 2.6); c.fillStyle = INK; c.fillRect(59.5, 29, 4.4, 1.6); c.fillRect(68.2, 29, 4.4, 1.6);
    c.fillStyle = '#16202f'; c.beginPath(); c.moveTo(48, 22); c.quadraticCurveTo(48, 8, 66, 7); c.quadraticCurveTo(84, 8, 84, 22); c.fill(); c.fillStyle = '#8f2a22'; c.fillRect(54, 20, 24, 4); c.fillStyle = INK; poly(c, 53, 24, 79, 24, 77, 28, 55, 28); c.fillStyle = GOLD; c.beginPath(); c.arc(66, 16, 3.6, 0, 7); c.fill(); c.fillRect(54, 23.4, 24, 1);
    c.fillStyle = IVORY; poly(c, 60, 50, 72, 50, 66, 62); c.fillStyle = INK; poly(c, 64, 52, 68, 52, 69, 70, 66, 74, 63, 70); for (const x of [36, 96]) { c.fillStyle = GOLD; c.beginPath(); c.ellipse(x, 57, 10, 3.6, x < 66 ? -0.35 : 0.35, 0, 7); c.fill(); for (let i = 0; i < 5; i++) c.fillRect(x - 9 + i * 4.2, 58, 1.4, 6); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = 77 + i * 6.4, y = 65 + r * 10; c.fillStyle = ['#ee5a3c', '#7fb2c9', IVORY, '#4d7f62'][(i + r) % 4]; c.fillRect(x - 2, y, 4, 3.4); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y + 5.4, 2.3, 0, 7); c.fill(); }
  },
  // Heldin: Orden am Band, dahinter die Soldatin im Morgenlicht
  medal(c) {
    sky(c, DUSK, true, 92, 40, 24); ground(c, 74); at(c, 92, 80, 0.8, () => soldier(c, INK, 0, 0)); c.fillStyle = '#c0392b'; poly(c, 26, 0, 38, 0, 48, 36, 40, 38); c.fillStyle = '#8f2a22'; poly(c, 58, 0, 46, 0, 36, 36, 44, 38); c.fillStyle = IVORY; poly(c, 30.6, 0, 33.4, 0, 43.6, 37, 41.6, 37.5); poly(c, 53.4, 0, 50.6, 0, 40.4, 37, 42.4, 37.5);
    blob(c, '#ffe7b0', 42, 56, 30, 0.8); c.fillStyle = '#c99a2c'; const st: number[] = []; for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 13.6 : 20; st.push(42 + Math.cos(w) * r, 56 + Math.sin(w) * r); } poly(c, ...st); c.fillStyle = GOLD; c.beginPath(); c.arc(42, 56, 12, 0, 7); c.fill(); c.fillStyle = '#fff1c4'; const s5: number[] = []; for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3.6 : 8.8; s5.push(42 + Math.cos(w) * r, 56 + Math.sin(w) * r); } poly(c, ...s5);
  },
  // Junge Gründer: Licht in der Garage, zwei Tüftler vor ihrer Maschine
  garage(c) {
    sky(c, ['#0f1a33', '#2b3560', '#6a5a7c'], false); stars(c); c.fillStyle = '#cfd8e6'; c.beginPath(); c.arc(16, 15, 6, 0, 7); c.fill(); ground(c, 74, '#151d2e');
    c.fillStyle = '#54362f'; c.fillRect(24, 26, 92, 50); c.fillStyle = '#3a2420'; poly(c, 18, 28, 70, 4, 122, 28); c.fillStyle = '#ffdf9a'; c.fillRect(34, 32, 72, 44); c.fillStyle = '#f3c877'; c.fillRect(34, 60, 72, 16); c.fillStyle = '#8b97aa'; for (let i = 0; i < 3; i++) c.fillRect(34, 30 + i * 2.4, 72, 1.6);
    c.fillStyle = 'rgba(255,223,154,.22)'; poly(c, 34, 76, 106, 76, 124, 88, 16, 88);
    c.fillStyle = '#7a4a2c'; c.fillRect(52, 62, 40, 3); c.fillRect(55, 65, 2.4, 11); c.fillRect(87, 65, 2.4, 11);
    c.fillStyle = '#3a628c'; c.fillRect(60, 50, 18, 12); c.fillStyle = '#cfe3ee'; c.beginPath(); c.arc(69, 44, 7, 0, 7); c.fill(); c.fillStyle = '#5cc6b0'; c.beginPath(); c.arc(69, 45.5, 4.6, 0, 7); c.fill(); c.strokeStyle = GOLD; limb(c, 1.4, 78, 54, 84, 54, 84, 42); c.fillStyle = '#ee5a3c'; c.beginPath(); c.arc(84, 40.6, 2.2, 0, 7); c.fill(); c.fillStyle = GOLD; for (const x of [63, 67, 71]) c.fillRect(x, 55, 2.4, 2.4);
    for (const [dx, dy] of [[-9, -6], [0, -11], [9, -6]]) { c.strokeStyle = '#fff6d8'; limb(c, 1.2, 69 + dx, 44 + dy, 69 + dx * 1.5, 44 + dy * 1.5); }
    for (const [x, d] of [[45, 1], [98, -1]] as const) { c.fillStyle = c.strokeStyle = INK; c.beginPath(); c.arc(x, 43, 4.6, 0, 7); c.fill(); poly(c, x - 5, 78, x - 5, 50, x, 47.6, x + 5, 50, x + 5, 78); limb(c, 2.8, x + d * 3, 52, x + d * 9, 57, x + d * 13, 53); }
    c.fillStyle = INK; poly(c, 96, 40, 104, 36, 103, 45, 100, 46);
  },
  // Die geteilte Stadt blüht auf: Marktstände beiderseits der alten Grenze, dazwischen Wimpel
  market(c) {
    sky(c, ['#3a6a8c', '#9cc0bd', '#f6e4b4'], true, 66, 34, 18); c.fillStyle = '#6f6a72'; for (const [x, w, h] of [[2, 18, 30], [20, 14, 22], [98, 16, 24], [114, 18, 34]] as const) { c.fillRect(x, 62 - h, w, h); poly(c, x - 1, 62 - h, x + w / 2, 54 - h, x + w + 1, 62 - h); } c.fillStyle = '#ffdf9a'; for (const [x, y] of [[7, 40], [13, 40], [25, 46], [104, 44], [119, 36], [125, 36], [119, 46]]) c.fillRect(x, y, 3, 5);
    ground(c, 66, '#6a4c3a'); c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.moveTo(14, 28); c.quadraticCurveTo(66, 48, 118, 24); c.stroke(); for (let i = 0; i < 11; i++) { const f = (i + 0.5) / 11, x = 14 + 104 * f, y = 28 * (1 - f) * (1 - f) + 96 * f * (1 - f) + 24 * f * f; c.fillStyle = [GOLD, '#ee5a3c', '#3a7083', IVORY][i % 4]; poly(c, x - 3, y, x + 3, y, x, y + 6.5); }
    for (const [x, col] of [[12, '#3a7083'], [84, '#a63a34']] as const) { c.fillStyle = '#4a2f22'; c.fillRect(x + 2, 50, 2, 26); c.fillRect(x + 32, 50, 2, 26); c.fillRect(x, 65, 36, 11); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? IVORY : col; poly(c, x + 3 + i * 5, 44, x + 8 + i * 5, 44, x + 6 + i * 6, 53, x + i * 6, 53); } for (let i = 0; i < 6; i++) { c.fillStyle = ['#ee5a3c', GOLD, '#6f9a6c'][i % 3]; c.beginPath(); c.arc(x + 5 + i * 5.2, 63.4, 2.7, 0, 7); c.fill(); } }
    c.fillStyle = c.strokeStyle = INK; for (const [x, d] of [[59, 1], [73, -1]] as const) { c.beginPath(); c.arc(x, 51, 4.4, 0, 7); c.fill(); poly(c, x - 5, 82, x - 4.6, 58, x, 55.4, x + 4.6, 58, x + 5, 82); limb(c, 2.8, x + d * 3, 59, x + d * 7, 65); } c.fillStyle = IVORY; c.beginPath(); c.arc(66, 65, 2.2, 0, 7); c.fill();
  },
  // Risse im Brückenpfeiler, ein Prüfer leuchtet sie an
  cracks(c) {
    sky(c, ['#2a3c55', '#7c7f8c', '#e6c79a'], true, 22, 36, 15); water(c, 66, '#5a7f8e', '#1b3449'); c.fillStyle = '#4d5666'; c.fillRect(0, 10, W, 9); c.fillStyle = '#6b7484'; c.fillRect(0, 8, W, 3); c.fillStyle = '#39414f'; c.fillRect(8, 19, 12, 52); c.fillStyle = '#a3a8ae'; poly(c, 60, 19, 104, 19, 100, 78, 64, 78); c.fillStyle = '#848a93'; poly(c, 90, 19, 104, 19, 100, 78, 88, 78);
    blob(c, '#fff0b8', 76, 44, 20, 0.75); c.strokeStyle = '#1a202b'; limb(c, 2, 74, 19, 78, 30, 72, 40, 80, 50, 75, 61, 79, 78); limb(c, 1.3, 78, 30, 87, 35, 92, 33); limb(c, 1.3, 72, 40, 66, 45); limb(c, 1.3, 80, 50, 89, 56, 90, 64); limb(c, 1, 75, 61, 68, 67); c.fillStyle = '#a3a8ae'; for (const [x, y] of [[70, 80], [84, 82], [77, 79]]) poly(c, x, y, x + 5, y - 2, x + 6, y + 2, x + 1, y + 3);
    c.fillStyle = '#5a3a2a'; poly(c, 18, 72, 60, 72, 54, 82, 24, 82); c.fillStyle = c.strokeStyle = INK; poly(c, 32, 74, 32, 54, 36, 51, 42, 51, 45, 55, 45, 74); c.beginPath(); c.arc(39, 46.4, 4.6, 0, 7); c.fill(); limb(c, 3, 43, 55, 50, 53, 55, 50); c.fillStyle = GOLD; c.beginPath(); c.arc(39, 45, 5.4, Math.PI, 0); c.fill(); c.fillRect(33, 44.6, 13, 1.6); c.fillStyle = 'rgba(255,240,184,.4)'; poly(c, 56, 49, 72, 34, 80, 56);
  },
  // Unfall im Labor: zerbrochener Kolben, grüner Dunst kriecht zur Tür
  labspill(c) {
    sky(c, ['#0c1626', '#16283a', '#1f3b42'], false); c.fillStyle = '#22384c'; c.fillRect(92, 14, 28, 58); c.fillStyle = '#ffdf9a'; c.fillRect(98, 20, 16, 12); c.fillStyle = '#ee5a3c'; c.beginPath(); c.arc(106, 8, 3.4, 0, 7); c.fill(); blob(c, '#ff5a3c', 106, 8, 18, 0.5); c.fillStyle = '#0a121e'; c.fillRect(0, 72, W, 14);
    c.fillStyle = '#31495e'; c.fillRect(8, 16, 60, 2.4); for (const [x, col] of [[14, '#3a628c'], [28, GOLD], [42, '#a63a34'], [56, '#3a628c']] as const) { c.fillStyle = 'rgba(207,227,238,.5)'; c.fillRect(x - 1.4, 4, 2.8, 5); c.beginPath(); c.arc(x, 11.5, 4.6, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, 11.5, 3.6, 0, Math.PI); c.fill(); }
    c.fillStyle = '#4b6076'; c.fillRect(6, 46, 62, 4); c.fillRect(10, 50, 3, 22); c.fillRect(61, 50, 3, 22); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) blob(c, '#58d06a', 46 + i * 6.6, 70 - ((i * 5) % 4) * 3, 13 + (i % 3) * 3, 0.32); blob(c, '#8df08a', 56, 48, 22, 0.55); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#7fe07a'; c.beginPath(); c.ellipse(56, 47, 12, 2.4, 0, 0, 7); c.fill(); c.fillRect(64, 47, 2.6, 16); c.beginPath(); c.ellipse(66, 74, 17, 3.2, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(225,240,248,.85)'; c.beginPath(); c.moveTo(38, 46); c.lineTo(36, 36); c.lineTo(41, 40); c.lineTo(44, 33); c.lineTo(48, 41); c.lineTo(53, 37); c.lineTo(52, 46); c.fill(); poly(c, 60, 72, 66, 68, 68, 73); poly(c, 74, 74, 77, 69, 81, 74); c.fillStyle = '#58d06a'; poly(c, 38, 46, 37.4, 42.6, 52, 42.6, 52, 46);
    c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = GOLD; c.beginPath(); c.moveTo(22, 24); c.lineTo(33, 43); c.lineTo(11, 43); c.closePath(); c.fill(); c.fillStyle = INK; c.fillRect(20.9, 30, 2.4, 7); c.fillRect(20.9, 38.6, 2.4, 2.4);
  },
  // Wem gehört das Gold? Geborgene Truhe an Deck, zwei greifen danach, einer hält die Urkunde hoch
  claim(c) {
    sky(c, SEA, true, 66, 30, 20); water(c, 50, '#5f8f9f', '#16324a'); c.fillStyle = '#6a452e'; c.fillRect(0, 68, W, 18); c.fillStyle = '#4a2f20'; for (let i = 0; i < 4; i++) c.fillRect(0, 71 + i * 4, W, 0.8);
    blob(c, '#ffe08a', 66, 50, 26, 0.75); c.fillStyle = '#4a2c1c'; poly(c, 48, 48, 50, 34, 82, 34, 84, 48); c.fillStyle = GOLD; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(51 + i * 3.8, 51 - ((i * 5) % 3) * 1.6, 3.2, 0, 7); c.fill(); } c.fillStyle = '#7a4a2c'; c.fillRect(46, 53, 40, 19); c.fillStyle = '#c99a2c'; c.fillRect(46, 53, 40, 2.2); c.fillRect(50, 53, 3, 19); c.fillRect(79, 53, 3, 19); c.fillRect(63, 56, 6, 6); c.fillStyle = '#7fae8a'; poly(c, 46, 72, 48, 64, 51, 72);
    for (const [x, d, col] of [[26, 1, '#3a628c'], [106, -1, '#7a2f2a']] as const) { c.fillStyle = c.strokeStyle = INK; c.beginPath(); c.arc(x, 34, 5.2, 0, 7); c.fill(); poly(c, x - 7, 84, x - 6, 44, x, 40, x + 6, 44, x + 7, 84); limb(c, 3.4, x + d * 4, 46, x + d * 13, 53, x + d * 20, 51); c.fillStyle = col; c.fillRect(x - 6, 29, 12, 3.4); poly(c, x - 6, 44, x + 6, 44, x + d * -5, 62); }
    c.strokeStyle = INK; limb(c, 3.2, 110, 46, 117, 38, 116, 28); c.fillStyle = IVORY; c.fillRect(107, 12, 18, 16); c.fillStyle = '#9a8a6a'; for (let i = 0; i < 3; i++) c.fillRect(110, 15.4 + i * 3, 12, 1); c.fillStyle = '#a63a34'; c.beginPath(); c.arc(120, 25, 2.2, 0, 7); c.fill();
  },
  officeEco: (c) => office(c, 'eco'), officeWar: (c) => office(c, 'war'), officeDip: (c) => office(c, 'dip'),
  // Preisverleihung: Urkunde, Lorbeer und Pult im Licht
  laurel(c) {
    sky(c, ['#141a33', '#3a2f55', '#7a4f5c'], false); c.fillStyle = 'rgba(255,231,176,.16)'; poly(c, 40, 0, 56, 0, 96, 86, 20, 86); poly(c, 92, 0, 78, 0, 40, 86, 112, 86); blob(c, '#ffe7b0', 66, 40, 42, 0.75); c.strokeStyle = '#4d7f62'; for (const f of [-1, 1]) { c.lineWidth = 2; c.beginPath(); c.arc(66, 36, 27, f > 0 ? -1.1 : Math.PI + 1.1, f > 0 ? 1.45 : Math.PI - 1.45, f < 0); c.stroke(); for (let i = 0; i < 9; i++) { const w = -1.05 + i * 0.29, x = 66 + f * Math.cos(w) * 27, y = 36 + Math.sin(w) * 27; c.fillStyle = i % 2 ? '#79a86f' : '#5c9163'; at(c, x, y, 1, () => { c.rotate(f * (w + 0.5)); c.beginPath(); c.ellipse(f * 3, -2.4, 6, 2.3, f * -0.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(f * -3, -2.4, 6, 2.3, f * 0.6, 0, 7); c.fill(); }); } }
    c.fillStyle = '#c99a2c'; c.beginPath(); c.arc(66, 36, 18, 0, 7); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(66, 36, 15.6, 0, 7); c.fill(); c.fillStyle = '#8a641a'; poly(c, 63, 26, 69, 26, 69, 33, 75.6, 45, 56.4, 45, 63, 33); c.fillRect(61.4, 24.6, 9.2, 2); c.fillStyle = '#fff1c4'; poly(c, 60.6, 40, 71.4, 40, 73.6, 43.6, 58.4, 43.6);
    c.fillStyle = INK; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(4 + i * 15.5, 79 + (i % 2) * 2, 5, 0, 7); c.fill(); c.fillRect(-3 + i * 15.5, 83, 14, 6); }
  },
  // Handschlag über dem Hafen
  shake(c) {
    sky(c, SEA, true, 66, 30, 22); water(c, 56, '#5f8f9f', '#16324a'); c.fillStyle = '#27506a'; for (const x of [10, 28, 104]) { c.fillRect(x, 34, 2, 24); c.fillRect(x - 5, 34, 20, 2); c.fillRect(x + 7, 26, 1.6, 9); } for (let i = 0; i < 7; i++) { c.fillStyle = ['#ee5a3c', GOLD, '#3a7083'][i % 3]; c.fillRect(36 + i * 9, 52 - (i % 2) * 5, 8, 5); }
    c.fillStyle = '#1d2b3f'; poly(c, 0, 58, 34, 50, 40, 66, 0, 86); c.fillStyle = '#7a3a2c'; poly(c, W, 58, 98, 50, 92, 66, W, 86); c.fillStyle = IVORY; poly(c, 34, 49.4, 40, 48, 46, 64.4, 40, 67); poly(c, 98, 49.4, 92, 48, 86, 64.4, 92, 67);
    c.fillStyle = '#e0ad83'; c.beginPath(); c.moveTo(39, 50); c.lineTo(58, 43); c.quadraticCurveTo(72, 42, 80, 54); c.lineTo(76, 64); c.lineTo(62, 68); c.lineTo(45, 64); c.fill(); c.fillStyle = '#8a5638'; c.beginPath(); c.moveTo(93, 50); c.lineTo(76, 45); c.quadraticCurveTo(66, 45, 58, 53); c.quadraticCurveTo(60, 58, 68, 55); c.lineTo(87, 64); c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(60 + i * 5.4, 66.6 - i * 0.6, 2.6, 4.4, 0.4, 0, 7); c.fill(); }
  },
  // Heimkehr: ein Soldat mit Krücke, jemand läuft ihm entgegen
  homecoming(c) {
    sky(c, ['#3a4a6a', '#c98a76', '#f6cf98'], true, 74, 42, 24); c.fillStyle = '#7a5f6a'; c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(40, 48, 80, 60); c.quadraticCurveTo(110, 66, W, 56); c.lineTo(W, 90); c.lineTo(0, 90); c.fill(); c.fillStyle = '#3d3340'; poly(c, 100, 60, 100, 40, 114, 28, 128, 40, 128, 60); c.fillStyle = '#ffdf9a'; c.fillRect(110, 45, 7, 8); ground(c, 74);
    c.fillStyle = c.strokeStyle = INK; c.beginPath(); c.arc(40, 37, 5, 0, 7); c.fill(); c.beginPath(); c.arc(40, 36, 6.4, Math.PI, 0); c.fill(); c.fillRect(32.6, 35, 15, 1.8); poly(c, 34, 43, 46, 43, 46, 62, 35, 62); c.fillStyle = '#46583e'; c.fillRect(26.6, 44, 8, 14); limb(c, 4, 38, 61, 37, 78); limb(c, 4, 43, 61, 46, 70); limb(c, 1.8, 51, 47, 53, 79); limb(c, 1.8, 48, 47, 54, 47); limb(c, 3, 45, 46, 52, 56);
    c.fillStyle = c.strokeStyle = '#7a2f2a'; c.beginPath(); poly(c, 76, 52, 83, 51, 88, 68, 74, 68); limb(c, 2.6, 77, 54, 67, 50); limb(c, 2.6, 80, 54, 70, 56); c.fillStyle = c.strokeStyle = INK; c.beginPath(); c.arc(78, 46.6, 4, 0, 7); c.fill(); poly(c, 80, 43, 88, 46, 86, 50, 80, 50); limb(c, 2.6, 77, 68, 73, 78); limb(c, 2.6, 84, 68, 91, 74);
  },
  // Volksredner auf der Kiste, vor ihm die Menge
  speaker(c) {
    sky(c, DUSK, true, 84, 34, 24); c.fillStyle = '#5a3442'; for (let i = 0; i < 9; i++) c.fillRect(i * 16, 50 - ((i * 7) % 4) * 5, 13, 40);
    c.fillStyle = '#4a2c22'; poly(c, 73, 66, 97, 66, 99, 84, 71, 84); c.fillStyle = INK; c.strokeStyle = INK; poly(c, 78, 66, 79, 38, 84, 34, 89, 34, 93, 38, 93, 66); c.beginPath(); c.arc(86, 28, 5.2, 0, 7); c.fill();
    limb(c, 3.2, 81, 38, 73, 32, 70, 20); limb(c, 3.2, 91, 39, 97, 47, 92, 52); c.beginPath(); c.arc(69.6, 18.6, 2.4, 0, 7); c.fill(); c.fillStyle = '#ee5a3c'; poly(c, 84, 34, 88, 34, 87, 44, 85, 44);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const x = i * 13 + r * 6 - 2, y = 68 + r * 8 + ((i * 5) % 3); c.fillStyle = c.strokeStyle = r ? INK : '#2a2033'; c.beginPath(); c.arc(x, y, 4.4, 0, 7); c.fill(); c.fillRect(x - 6, y + 4.6, 12, 20); if ((i + r) % 4 === 1) limb(c, 2.4, x + 4, y + 7, x + 7, y - 9); }
  },
  // Rakete am Startturm in der Abenddämmerung, Dampf am Boden, Scheinwerfer und Zuschauer
  launchpad(c) {
    sky(c, ['#101a33', '#5a3a5c', '#f0a868'], true, 26, 44, 17); ground(c, 74, '#1b2233');
    for (const [x, d] of [[34, 1], [100, -1]] as const) { c.fillStyle = 'rgba(255,240,200,.16)'; poly(c, x, 74, 66 - d * 8, 6, 66 + d * 10, 6); }
    c.strokeStyle = '#2b3550'; for (const x of [80, 90]) limb(c, 1.6, x, 74, x, 12); c.lineWidth = 0.9; for (let y = 14; y < 72; y += 8) { limb(c, 0.9, 80, y, 90, y + 8); limb(c, 0.9, 90, y, 80, y + 8); } limb(c, 1.6, 71, 24, 80, 24); limb(c, 1.6, 71, 44, 80, 44);
    c.fillStyle = IVORY; c.fillRect(61, 22, 10, 48); poly(c, 61, 22, 66, 8, 71, 22); c.fillStyle = '#c9c2b4'; c.fillRect(68, 22, 3, 48); c.fillStyle = '#d9603c'; c.fillRect(61, 32, 10, 3); poly(c, 61, 58, 54, 71, 61, 71); poly(c, 71, 58, 78, 71, 71, 71); poly(c, 64, 13.6, 66, 8, 68, 13.6);
    c.fillStyle = INK; c.beginPath(); c.arc(66, 27, 1.8, 0, 7); c.fill(); for (let i = 0; i < 9; i++) blob(c, '#f4e2cc', 40 + i * 6.4, 74 - (i % 2) * 2, 9 + (i % 3) * 2, 0.5);
    c.fillStyle = INK; for (let i = 0; i < 9; i++) { const x = 6 + i * 15, y = 82 - ((i * 5) % 3); c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); c.fillRect(x - 3, y + 2, 6, 8); }
  },
  // Kapsel über der Erde, am Fenster ein Mensch im Helm
  orbit(c) {
    sky(c, SPACE, false); stars(c); c.fillStyle = '#2d6f86'; c.beginPath(); c.arc(66, 150, 88, 0, 7); c.fill(); c.fillStyle = '#6f9a6c'; for (const [x, y, a, b] of [[38, 74, 13, 4], [82, 70, 17, 4], [108, 80, 9, 3]] as const) { c.beginPath(); c.ellipse(x, y, a, b, 0.15, 0, 7); c.fill(); }
    blob(c, '#9fd8ee', 66, 62, 60, 0.18); at(c, 66, 36, 1, () => {
      c.fillStyle = '#c9c2b4'; poly(c, -16, 14, -7, -14, 7, -14, 16, 14); c.fillStyle = IVORY; poly(c, -16, 14, -7, -14, 1, -14, 4, 14); c.fillStyle = '#5a4636'; c.fillRect(-17, 14, 34, 4); c.fillStyle = '#d9603c'; c.fillRect(-7, -17, 14, 3);
      c.fillStyle = GOLD; c.beginPath(); c.arc(0, 2, 7.6, 0, 7); c.fill(); c.fillStyle = '#14233c'; c.beginPath(); c.arc(0, 2, 6.2, 0, 7); c.fill(); c.fillStyle = IVORY; c.beginPath(); c.arc(0, 3.4, 4.2, 0, 7); c.fill(); c.fillStyle = '#c98a62'; c.beginPath(); c.arc(0, 3.6, 2.8, 0, 7); c.fill();
      c.fillStyle = '#3a628c'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) c.fillRect(d > 0 ? 17 + i * 8 : -24 - i * 8, 2, 7, 10);
    }, false, -0.2);
  },
  // Heimische Firma: Werkshalle mit Sägedach und Schornsteinen, davor Gründerin und Lastwagen mit Kisten
  firm(c) {
    sky(c, ['#1f3a56', '#b0705a', '#f4cf8e'], true, 98, 38, 26); ground(c, 70, '#33302e');
    c.fillStyle = '#4a2f2a'; c.fillRect(22, 14, 7, 34); c.fillRect(34, 20, 7, 28); c.fillStyle = '#e8d6bd55'; for (const [x, y, r] of [[27, 9, 5], [34, 5, 6], [43, 3, 7], [39, 15, 4], [46, 12, 5]] as const) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = '#7a4334'; c.fillRect(14, 48, 78, 26); c.fillStyle = '#5d3128'; for (let i = 0; i < 4; i++) poly(c, 14 + i * 19.5, 48, 14 + i * 19.5, 36, 33.5 + i * 19.5, 48);
    c.fillStyle = '#ffd98a'; for (let i = 0; i < 6; i++) c.fillRect(19 + i * 12, 54, 7, 7); c.fillStyle = '#2c1a18'; c.fillRect(66, 63, 16, 11);
    c.fillStyle = GOLD; c.fillRect(26, 50, 30, 1.4); c.fillStyle = '#27466a'; c.fillRect(82, 62, 26, 14); c.fillStyle = '#3a628c'; poly(c, 108, 66, 116, 66, 120, 71, 120, 76, 108, 76); c.fillStyle = '#cfe3ee'; poly(c, 110, 67.5, 115, 67.5, 118, 71, 110, 71);
    c.fillStyle = INK; for (const x of [88, 101, 114]) { c.beginPath(); c.arc(x, 77, 3.6, 0, 7); c.fill(); } c.fillStyle = '#c08a4a'; c.fillRect(54, 72, 8, 8); c.fillRect(63, 74, 6, 6); c.fillRect(56, 65, 7, 7);
    c.fillStyle = INK; c.beginPath(); c.arc(38, 55, 5, 0, 7); c.fill(); poly(c, 30, 88, 31, 66, 34, 61.5, 42, 61.5, 45, 66, 46, 88); c.strokeStyle = INK; limb(c, 3.6, 44, 66, 52, 60); c.fillStyle = IVORY; poly(c, 50, 52, 58, 53, 56.5, 62, 48.5, 61);
  },
  // Wahllokal: Urne mit Weltkugel, eine Hand wirft den Zettel ein, dahinter die Schlange
  ballot(c) {
    sky(c, ['#24344e', '#8a6a5c', '#f0c98a'], true, 66, 40, 25); ground(c, 70, '#3a2a30');
    for (const [x, d] of [[12, 0], [27, 2], [105, 1], [120, 3]] as const) { c.fillStyle = INK; c.beginPath(); c.arc(x, 40 + d, 5, 0, 7); c.fill(); poly(c, x - 7, 74, x - 6, 50 + d, x - 3, 46 + d, x + 3, 46 + d, x + 6, 50 + d, x + 7, 74); }
    c.fillStyle = '#5a3a2a'; c.fillRect(30, 72, 72, 4); c.fillStyle = '#3a241c'; c.fillRect(30, 76, 72, 12);
    c.fillStyle = '#27466a'; c.fillRect(45, 46, 42, 26); c.fillStyle = '#1b3350'; poly(c, 87, 46, 93, 42, 93, 69, 87, 72); c.fillStyle = '#3a628c'; poly(c, 45, 46, 51, 42, 93, 42, 87, 46); c.fillStyle = INK; poly(c, 59, 44.8, 60.5, 43.4, 78, 43.4, 76.5, 44.8);
    c.strokeStyle = GOLD; c.lineWidth = 1.1; c.beginPath(); c.arc(66, 59, 8, 0, 7); c.stroke(); c.beginPath(); c.ellipse(66, 59, 3.4, 8, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(58, 59); c.lineTo(74, 59); c.stroke();
    c.fillStyle = IVORY; poly(c, 61, 44, 63, 24, 77, 25.5, 75, 44); c.strokeStyle = '#7a2f2a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(66, 33); c.lineTo(69, 37); c.lineTo(74, 29); c.stroke();
    c.strokeStyle = INK; limb(c, 8, 146, 21, 100, 22.5); limb(c, 5, 96, 23, 84, 25); limb(c, 3, 84, 24, 76, 25.5); limb(c, 2.4, 85, 27, 78, 30); c.strokeStyle = IVORY; limb(c, 7.6, 98.4, 22.6, 96.8, 22.7);
  },
  // Unruhige Nacht: Feuer auf der Straße, Schatten davor, eine Reihe Schilde
  riot(c) {
    sky(c, NIGHT, false); c.fillStyle = '#1a1626'; for (let i = 0; i < 9; i++) c.fillRect(i * 16 - 3, 18 + ((i * 11) % 5) * 5, 15, 70); c.fillStyle = 'rgba(230,185,63,.55)'; for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) if ((i * 3 + k * 5) % 4 === 0) c.fillRect(i * 16 + 2, 44 + k * 7, 2.6, 3.4);
    for (let i = 0; i < 7; i++) blob(c, '#0d0a14', 62 + i * 5, 34 - i * 5, 11 + i * 2, 0.6);
    c.globalCompositeOperation = 'lighter'; blob(c, '#ff6a2c', 60, 62, 40, 0.9); blob(c, '#ffd690', 60, 66, 18, 0.9); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#ff8a3a'; poly(c, 44, 76, 47, 58, 52, 64, 57, 44, 63, 60, 68, 52, 72, 64, 76, 76); c.fillStyle = '#ffe0a0'; poly(c, 52, 76, 56, 62, 60, 68, 64, 60, 68, 76); ground(c, 74);
    c.fillStyle = c.strokeStyle = INK; for (const [x, d] of [[16, 1], [32, 1], [84, -1]] as const) { c.beginPath(); c.arc(x, 48, 4, 0, 7); c.fill(); poly(c, x - 5, 66, x - 5, 53, x + 5, 53, x + 4, 66); limb(c, 3, x - 2, 65, x - 6, 78); limb(c, 3, x + 2, 65, x + 7, 78); limb(c, 2.6, x + d * 3, 55, x + d * 10, 46); limb(c, 2.6, x - d * 3, 55, x - d * 8, 62); }
    for (const x of [102, 115, 128]) { c.fillStyle = INK; c.beginPath(); c.arc(x + 4, 47, 4.6, 0, 7); c.fill(); c.fillStyle = '#31425f'; c.fillRect(x - 5, 51, 11, 26); c.fillStyle = 'rgba(244,239,227,.35)'; c.fillRect(x - 5, 51, 1.4, 26); c.fillRect(x - 3, 54, 7, 4); }
  },
  // Streik: Werkstor zu, Feuertonne davor, Schilder in der Luft
  picket(c) {
    sky(c, ['#24314d', '#6d6a78', '#d9b48a'], true, 100, 40, 20); c.fillStyle = '#2a3247'; poly(c, 0, 80, 0, 40, 18, 30, 18, 40, 36, 30, 36, 40, 54, 30, 54, 80); c.fillRect(60, 12, 7, 60); c.fillRect(72, 20, 6, 60);
    ground(c, 75); c.strokeStyle = '#101a2c'; for (let i = 0; i < 12; i++) limb(c, 1.5, 6 + i * 11, 48, 6 + i * 11, 78); limb(c, 2, 0, 50, W, 50); limb(c, 2, 0, 72, W, 72); c.strokeStyle = GOLD; limb(c, 1.6, 60, 58, 72, 66); limb(c, 1.6, 72, 58, 60, 66);
    blob(c, '#ff9a45', 66, 68, 20, 0.75); c.fillStyle = '#ffb45c'; poly(c, 61, 71, 63, 61, 66, 66, 69, 59, 71, 71); c.fillStyle = '#1b2436'; c.fillRect(59, 70, 14, 14);
    for (const [x, y, col] of [[18, 28, '#ee5a3c'], [44, 34, IVORY], [92, 33, GOLD], [116, 27, '#ee5a3c']] as const) { c.strokeStyle = c.fillStyle = INK; limb(c, 1.8, x + 5, 60, x + 5, y); c.beginPath(); c.arc(x, 56, 4.8, 0, 7); c.fill(); poly(c, x - 7, 86, x - 6, 62, x + 6, 62, x + 7, 86); limb(c, 3, x + 4, 65, x + 6, 56); c.fillStyle = col; c.fillRect(x - 6, y - 7, 22, 13); c.fillStyle = 'rgba(12,20,35,.75)'; c.fillRect(x - 3, y - 4, 16, 2); c.fillRect(x - 3, y, 10, 2); }
  },
  // Leerer Tresor: Tür offen, innen nur Spinnweben und eine Münze
  vault(c) {
    sky(c, ['#141c2e', '#2a3650', '#4a5268'], false); blob(c, '#ffe2a4', 52, 30, 46, 0.35); c.fillStyle = '#0a101c'; c.fillRect(0, 74, W, 12); c.fillStyle = '#5c6a82'; c.fillRect(22, 10, 60, 64); c.fillStyle = '#0b111e'; c.fillRect(28, 16, 48, 52);
    c.strokeStyle = '#33415c'; for (const y of [33, 50]) limb(c, 1.6, 28, y, 76, y); c.strokeStyle = 'rgba(244,239,227,.45)'; for (const [x, y] of [[44, 16], [40, 26], [30, 30]]) limb(c, 0.6, 28, 16, x, y); limb(c, 0.6, 38, 16, 36, 22, 28, 25); limb(c, 0.6, 43, 16, 39.6, 25, 29, 29);
    c.fillStyle = '#7a889f'; poly(c, 82, 10, 112, 4, 112, 82, 82, 74); c.fillStyle = '#66748c'; poly(c, 86, 15, 108, 10, 108, 76, 86, 69); c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.ellipse(97, 42, 6.5, 9, 0, 0, 7); c.stroke(); limb(c, 1.6, 97, 31, 97, 53); limb(c, 1.6, 89, 42, 105, 42);
    c.fillStyle = '#7d5516'; c.beginPath(); c.ellipse(52, 66.6, 5, 1.8, 0, 0, 7); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.ellipse(52, 65.6, 5, 1.8, 0, 0, 7); c.fill();
  },
  // Skandal: Koffer voller Scheine unter der Schreibtischlampe
  bribe(c) {
    sky(c, ['#0e1322', '#2a2434', '#5a3d38'], false); blob(c, '#ffdf9a', 66, 44, 52, 0.6); c.fillStyle = '#3a241c'; c.fillRect(0, 66, W, 20); c.fillStyle = '#5a3a2a'; c.fillRect(0, 64, W, 3);
    c.fillStyle = '#1b2436'; poly(c, 32, 40, 38, 12, 98, 12, 100, 40); c.fillStyle = '#2b3850'; poly(c, 36, 38, 41, 15, 95, 15, 97, 38); c.fillStyle = '#1b2436'; c.fillRect(28, 44, 76, 22); c.fillStyle = '#0e1626'; c.fillRect(31, 41, 70, 6);
    for (let i = 0; i < 6; i++) { const x = 33 + i * 11.2; c.fillStyle = '#4d7f62'; c.fillRect(x, 36 - (i % 2) * 2, 10, 9); c.fillStyle = '#a9cfa9'; c.fillRect(x, 36 - (i % 2) * 2, 10, 2); c.fillStyle = IVORY; c.fillRect(x + 3.6, 36 - (i % 2) * 2, 2.8, 9); }
    c.fillStyle = GOLD; c.fillRect(42, 47, 6, 5); c.fillRect(84, 47, 6, 5); c.strokeStyle = '#0e1626'; limb(c, 2.4, 58, 48, 58, 54, 74, 54, 74, 48); c.fillStyle = c.strokeStyle = INK; limb(c, 7, W, 62, 112, 58); limb(c, 2.6, 112, 57, 103, 54); limb(c, 2.6, 113, 60, 104, 58); c.fillStyle = IVORY; c.fillRect(114, 53.6, 3, 9);
  },
  // Lostrommel mit Kugeln
  lotto(c) {
    sky(c, DAY, false); blob(c, '#fff3cf', 66, 40, 50, 0.7); c.fillStyle = INK; c.fillRect(0, 76, W, 10); poly(c, 48, 78, 58, 60, 74, 60, 84, 78); c.fillStyle = 'rgba(20,40,64,.35)'; c.beginPath(); c.arc(66, 38, 29, 0, 7); c.fill();
    const cols = [GOLD, '#ee5a3c', IVORY, '#3a7083', '#7fb2c9']; for (let i = 0; i < 17; i++) { const r = i % 7, row = (i / 7) | 0, x = 66 + (r - 3) * (7.2 - row * 0.2) + (row % 2) * 3.4, y = 58 - row * 7 - Math.abs(r - 3) * Math.abs(r - 3) * 1.15; c.fillStyle = cols[(i * 3) % 5]; c.beginPath(); c.arc(x, y, 3.8, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x - 1.2, y - 1.3, 1, 0, 7); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(66, 38, 29, 0, 7); c.stroke(); limb(c, 1, 37, 38, 95, 38); c.beginPath(); c.lineWidth = 1; c.ellipse(66, 38, 13, 29, 0, 0, 7); c.stroke(); limb(c, 2.6, 95, 38, 107, 38, 107, 50); c.fillStyle = '#ee5a3c'; c.beginPath(); c.arc(107, 51, 3.4, 0, 7); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(22, 71, 6, 0, 7); c.fill(); c.fillStyle = INK; c.font = '700 8px sans-serif'; c.textAlign = 'center'; c.fillText('7', 22, 74);
  },
  // Briefkastenfirmen: eine Wand voller Fächer, eine Tür
  boxes(c) {
    sky(c, ['#1a2438', '#34425c', '#8d7a66'], false); blob(c, '#ffe2a4', 40, 24, 54, 0.4); for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = 6 + i * 13.4, y = 7 + r * 13.4, on = (i * 5 + r * 3) % 7 === 0; c.fillStyle = on ? '#8a6a34' : '#46546e'; c.fillRect(x, y, 12, 12); c.fillStyle = '#141d30'; c.fillRect(x + 2, y + 2.6, 8, 1.6); c.fillStyle = on ? '#ffe39a' : 'rgba(230,185,63,.7)'; c.fillRect(x + 2.6, y + 7.4, 6.8, 2.2); if ((i * 7 + r * 5) % 9 === 0) { c.fillStyle = IVORY; poly(c, x + 3, y + 3.6, x + 10, y + 1, x + 11, y + 4, x + 4, y + 6.4); } }
    c.fillStyle = '#10182a'; c.fillRect(0, 76, W, 10); c.fillStyle = '#2a1f24'; c.fillRect(94, 14, 30, 62); c.fillStyle = '#ffdf9a'; c.fillRect(98, 19, 22, 20); c.fillStyle = INK; c.beginPath(); c.arc(109, 30, 4, 0, 7); c.fill(); poly(c, 101, 39, 103, 35, 115, 35, 117, 39); c.fillStyle = GOLD; c.beginPath(); c.arc(98.6, 50, 1.6, 0, 7); c.fill();
  },
  // Alter Schatz: Vase und Maske in der Vitrine
  relic(c) {
    sky(c, ['#18203a', '#3b3550', '#8a5f52'], false); blob(c, '#ffe7b0', 66, 34, 48, 0.75); c.fillStyle = '#10182a'; c.fillRect(0, 76, W, 10); c.fillStyle = '#26334b'; c.fillRect(40, 62, 52, 16); c.fillStyle = GOLD; c.fillRect(40, 61, 52, 1.4); c.fillRect(56, 67, 20, 5);
    c.fillStyle = '#a4512f'; c.beginPath(); c.moveTo(58, 61); c.quadraticCurveTo(42, 40, 60, 27); c.lineTo(60, 20); c.lineTo(72, 20); c.lineTo(72, 27); c.quadraticCurveTo(90, 40, 74, 61); c.fill(); c.strokeStyle = '#a4512f'; c.lineWidth = 2.4; c.beginPath(); c.arc(56, 29, 6, 1.6, 5.6); c.stroke(); c.beginPath(); c.arc(76, 29, 6, 3.8, 1.5); c.stroke();
    c.fillStyle = INK; c.fillRect(58, 18, 16, 3); c.fillRect(52, 36, 28, 1.6); c.fillRect(52, 49, 28, 1.6); for (let i = 0; i < 6; i++) poly(c, 52.6 + i * 4.6, 47, 55 + i * 4.6, 40, 57.2 + i * 4.6, 47); c.strokeStyle = 'rgba(244,239,227,.55)'; c.lineWidth = 1; c.strokeRect(40, 9, 52, 52); c.fillStyle = 'rgba(244,239,227,.10)'; poly(c, 44, 60, 60, 10, 70, 10, 54, 60);
    for (const [x, h] of [[18, 56], [112, 54], [124, 60]]) { c.fillStyle = INK; c.beginPath(); c.arc(x, h, 4.4, 0, 7); c.fill(); poly(c, x - 6.5, 86, x - 5.6, h + 6, x + 5.6, h + 6, x + 6.5, 86); }
  },
  // Jugendparlament: junge Leute im Halbrund, einer meldet sich
  youth(c) {
    sky(c, DAY, true, 66, 26, 17); c.fillStyle = '#31506a'; for (let i = 0; i < 6; i++) c.fillRect(8 + i * 22.4, 4, 4, 48); c.fillStyle = '#274056'; c.fillRect(0, 48, W, 40);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const x = 66 + (i - 3) * (17 + r * 4), y = 44 + r * 18 - Math.abs(i - 3) * 1.8, up = (i + r * 2) % 4 === 1; c.fillStyle = ['#ee5a3c', GOLD, '#7fb2c9', IVORY, '#4d7f62'][(i * 2 + r) % 5]; poly(c, x - 6, y + 16, x - 5, y + 5, x + 5, y + 5, x + 6, y + 16); c.strokeStyle = c.fillStyle; if (up) limb(c, 2.6, x + 4, y + 7, x + 7.4, y - 7); c.fillStyle = INK; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); if (up) { c.beginPath(); c.arc(x + 7.6, y - 8.6, 1.7, 0, 7); c.fill(); } if (!r) { c.fillStyle = '#7a4a2c'; c.fillRect(0, y + 13 + Math.abs(i - 3) * 1.8, W, i === 6 ? 3 : 0); } }
    c.fillStyle = '#5a3a2a'; c.fillRect(0, 77, W, 9); c.fillStyle = GOLD; c.fillRect(0, 76.4, W, 0.9);
  },
  camp(c) { sky(c, ['#0b1428', '#22385a', '#5b6f86'], false); stars(c); ground(c, 74); c.fillStyle = '#26334b'; poly(c, 8, 77, 30, 40, 52, 77); c.fillStyle = '#16213a'; poly(c, 30, 40, 52, 77, 38, 77); poly(c, 25, 77, 30, 54, 35, 77); c.fillStyle = '#26334b'; poly(c, 92, 77, 111, 46, 130, 77); c.fillStyle = '#16213a'; poly(c, 111, 46, 130, 77, 118, 77); c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a3d', 72, 68, 34, 0.9); blob(c, '#ffe0a0', 72, 70, 12, 1); c.globalCompositeOperation = 'source-over'; c.strokeStyle = INK; limb(c, 3, 63, 79, 82, 74); limb(c, 3, 81, 79, 62, 74); c.fillStyle = '#ffd98a'; poly(c, 67, 74, 72, 58, 77, 74); at(c, 56, 79, 0.62, () => soldier(c, INK, 0, 2)); at(c, 92, 79, 0.62, () => soldier(c, INK, 0, 2), true); },
  merc(c) { sky(c, ['#1a1f36', '#5b3f3a', '#c98a45'], true, 96, 42, 22); ground(c, 76); at(c, 40, 78, 0.95, () => soldier(c, INK, 0, 0)); at(c, 74, 78, 0.95, () => soldier(c, INK, 0, 0), true); c.fillStyle = '#e2c793'; c.beginPath(); c.ellipse(108, 73, 12, 9, 0, 0, 7); c.fill(); poly(c, 102, 66, 105, 58, 111, 58, 114, 66); c.strokeStyle = '#7d5516'; limb(c, 1.4, 103, 65, 113, 65); c.fillStyle = GOLD; for (const [x, y] of [[92, 79], [98, 81], [118, 81], [124, 79]]) { c.beginPath(); c.ellipse(x, y, 4.6, 1.9, 0, 0, 7); c.fill(); } },
  taxlow(c) { coins(c, DAY, [1, 2, 1]); },
  taxmid(c) { coins(c, SEA, [3, 4, 5, 4, 3]); },
  taxhigh(c) { coins(c, DUSK, [5, 7, 8, 7, 8, 7, 5]); },
  draftpro(c) { ranks(c, DAY, [[3, 101, 1.05, INK]]); },
  draftreg(c) { ranks(c, SEA, [[7, 81, 0.68, '#2a5a6b'], [5, 95, 0.86, INK]]); },
  draftall(c) { ranks(c, DUSK, [[13, 66, 0.5, '#8a4a3c'], [11, 75, 0.6, '#4a2f3c'], [9, 86, 0.72, INK]]); },
  salon0(c) { salon(c, 0); }, salon1(c) { salon(c, 1); }, salon2(c) { salon(c, 2); },
  // Werben einer Großmacht: Gesandter mit Truhe vor dem kleinen Rathaus, der Rivale wartet als Schatten im Hintergrund
  woo(c) {
    sky(c, DUSK, true, 72, 40, 19); c.save(); c.translate(0, -7);
    c.globalAlpha = 0.55; c.fillStyle = '#4a2c48'; c.beginPath(); c.arc(117, 30, 9, 0, 7); c.fill(); poly(c, 98, 72, 101, 48, 110, 40, 124, 40, 133, 48, 134, 72); c.globalAlpha = 1;
    c.fillStyle = '#26334b'; c.fillRect(8, 40, 34, 32); poly(c, 5, 41, 25, 28, 45, 41); c.fillRect(22, 18, 6, 14); poly(c, 21, 19, 25, 12, 29, 19); c.fillStyle = GOLD; for (const x of [12, 20, 28, 36]) c.fillRect(x, 46, 3, 6); c.fillStyle = IVORY; c.beginPath(); c.arc(25, 24, 2, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(22, 59, 6, 13);
    ground(c, 71); c.fillRect(0, 80, W, 14);
    c.fillStyle = INK; c.strokeStyle = INK;
    for (const [x, k, d] of [[50, 0.92, 1], [84, 1.08, -1]] as const) { c.beginPath(); c.arc(x, 47 - 4 * k, 4 * k, 0, 7); c.fill(); poly(c, x - 6.5 * k, 73, x - 6 * k, 53, x - 3 * k, 48, x + 3 * k, 48, x + 6 * k, 53, x + 6.5 * k, 73); limb(c, 2.6, x + 4 * d, 53, x + 9 * d, 57, x + 13 * d, d > 0 ? 58 : 54); }
    c.fillStyle = '#7a4a2c'; c.fillRect(60, 64, 14, 9); poly(c, 60, 63, 62, 56, 76, 54, 74, 63); c.fillStyle = GOLD; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(62 + i * 2.1, 63 - (i % 3) * 1.2, 1.7, 0, 7); c.fill(); } c.fillRect(66, 64, 2.2, 9); blob(c, '#ffe08a', 67, 62, 13, 0.6);
    c.restore();
  },
  // Einladung: gesiegelter Brief vor einem erleuchteten Palast
  invite(c) {
    sky(c, NIGHT, false); stars(c); blob(c, '#ffb45a', 66, 50, 62, 0.45); c.fillStyle = '#2a2038'; c.fillRect(14, 36, 104, 30); poly(c, 48, 37, 66, 24, 84, 37); c.fillRect(10, 34, 112, 3); c.beginPath(); c.ellipse(66, 24, 9, 8, 0, Math.PI, 0); c.fill(); c.strokeStyle = GOLD; limb(c, 1, 66, 17, 66, 10); c.fillStyle = GOLD; poly(c, 66, 10, 75, 12, 66, 14.6);
    c.fillStyle = '#ffd28a'; for (let i = 0; i < 12; i++) if (i < 4 || i > 7) c.fillRect(18 + i * 8.4, 42, 4, 9); for (let i = 0; i < 4; i++) c.fillRect(52 + i * 8.2, 41, 3.4, 20); ground(c, 63, '#17142a');
    at(c, 66, 55, 1, () => { c.fillStyle = 'rgba(0,0,0,.35)'; poly(c, -25, -11, 27, -11, 27, 19, -25, 19); c.fillStyle = IVORY; poly(c, -27, -14, 25, -14, 25, 16, -27, 16); c.strokeStyle = '#b8a98a'; limb(c, 0.9, -27, -14, -1, 4, 25, -14); limb(c, 0.7, -27, 16, -7, 0); limb(c, 0.7, 25, 16, 5, 0); c.fillStyle = '#b33a2c'; c.beginPath(); c.arc(-1, 3, 5.4, 0, 7); c.fill(); c.strokeStyle = '#ffd0a0'; c.lineWidth = 0.7; c.beginPath(); c.arc(-1, 3, 3.3, 0, 7); c.moveTo(-1, -0.3); c.lineTo(-1, 6.3); c.stroke(); }, false, -0.08);
  },
  // Pleite: verschlossene Staatsbank, davor eine Schlange
  broke(c) {
    sky(c, ['#262f38', '#5d6a70', '#b7a98c'], false); c.fillStyle = '#3b4650'; poly(c, 26, 30, 72, 12, 118, 30); c.fillRect(28, 31, 88, 4); for (let i = 0; i < 6; i++) c.fillRect(33 + i * 14.6, 36, 6, 30); c.fillRect(24, 65, 96, 8); c.fillStyle = '#1d252d'; c.fillRect(63, 40, 18, 26); c.strokeStyle = '#8a98a0'; limb(c, 1.6, 60, 44, 84, 60); limb(c, 1.6, 84, 44, 60, 60); c.fillStyle = GOLD; c.beginPath(); c.arc(72, 52, 3.2, 0, 7); c.fill(); c.strokeStyle = '#1d252d'; limb(c, 0.9, 88, 24, 84, 30, 89, 34, 86, 42); c.strokeStyle = '#ee5a3c'; limb(c, 1.6, 60, 19.5, 67, 22.5, 71, 20.5, 80, 27); c.fillStyle = '#ee5a3c'; poly(c, 83, 29, 77.4, 28.4, 81.4, 24.4);
    ground(c, 73); c.fillStyle = INK; for (let i = 0; i < 7; i++) { const x = 8 + i * 8.4, k = 0.9 + ((i * 7) % 5) * 0.05; c.beginPath(); c.arc(x, 58, 2.9 * k, 0, 7); c.fill(); poly(c, x - 4, 76, x - 3.8, 64, x - 2, 61.4, x + 2, 61.4, x + 3.8, 64, x + 4, 76); }
  },
  // Handelskrieg: zwei Frachter Bug an Bug, dazwischen die Zollschranke
  tariff(c) {
    sky(c, DUSK, true, 66, 42, 25); water(c, 58, '#7a4a48', '#101a2c'); c.strokeStyle = 'rgba(255,226,170,.4)'; for (let i = 0; i < 10; i++) limb(c, 0.8, 38 + (i * 23) % 56, 64 + (i % 5) * 4, 46 + (i * 23) % 56, 64 + (i % 5) * 4);
    for (const d of [1, -1]) at(c, 66 - d * 38, 66, 1, () => { c.fillStyle = INK; poly(c, -40, -8, 25, -8, 31, -13, 24, 7, -40, 7); c.fillStyle = d > 0 ? '#2f6f96' : '#b33a2c'; c.fillRect(-40, 2.6, 65, 2.2); const col = d > 0 ? ['#7fb2c9', '#4f8fb0', IVORY] : ['#ee5a3c', '#c8462f', GOLD]; for (let i = 0; i < 5; i++) for (let k = 0; k < 4 - (i === 4 ? 2 : i === 3 ? 1 : 0); k++) { c.fillStyle = col[(i * 2 + k) % 3]; c.fillRect(-36 + i * 11, -14.6 - k * 6.6, 10.2, 6); c.fillStyle = 'rgba(12,20,35,.25)'; for (let l = 0; l < 3; l++) c.fillRect(-33.6 + i * 11 + l * 2.6, -14 - k * 6.6, 0.8, 4.8); } }, d < 0);
    c.fillStyle = INK; c.fillRect(63.6, 34, 4.8, 46); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? IVORY : '#ee5a3c'; c.fillRect(63.6, 38 + i * 6, 4.8, 6); } blob(c, '#ff5a3a', 66, 30, 15, 0.9); c.fillStyle = '#ff7a55'; c.beginPath(); c.arc(66, 30, 4.4, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(62, 33.4, 8, 2);
  },
  // Der andere schlägt zurück: ein Zollstempel saust auf die Frachtpapiere
  stamp(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a22'); g.addColorStop(1, '#5c2f2a'); c.fillStyle = g; c.fillRect(0, 0, W, H); blob(c, '#ffb070', 70, 40, 70, 0.5); c.fillStyle = '#2b1a17'; c.fillRect(0, 62, W, 24); c.fillStyle = '#6d4230'; c.fillRect(0, 62, W, 1.4);
    at(c, 42, 70, 1, () => { c.fillStyle = '#cfc6b2'; poly(c, -36, 4, 30, 0, 38, 11, -34, 15); c.fillStyle = IVORY; poly(c, -34, -2, 32, -5, 40, 6, -31, 10); c.strokeStyle = '#8f8570'; for (let i = 0; i < 4; i++) limb(c, 0.9, -27 + i * 1.2, 0.6 + i * 2.3, -4 - (i % 2) * 6, -0.4 + i * 2.3); });
    c.strokeStyle = '#d9402c'; c.lineWidth = 2; c.beginPath(); c.ellipse(64, 71, 13, 4.4, -0.04, 0, 7); c.stroke(); limb(c, 2, 55, 72.4, 73, 69.6);
    c.strokeStyle = 'rgba(255,225,190,.55)'; for (const [x, a] of [[70, 6], [80, 1], [104, 4], [114, 10]]) limb(c, 1.2, x + 4, a, x - 1, a + 13);
    at(c, 88, 42, 1, () => { c.fillStyle = '#b33a2c'; c.fillRect(-17, 9, 34, 6); c.fillStyle = '#3a2218'; c.fillRect(-17, 3, 34, 7); poly(c, -6, 3, -4, -12, 4, -12, 6, 3); c.fillStyle = '#54321f'; c.beginPath(); c.arc(0, -15, 8, 0, 7); c.fill(); c.fillStyle = INK; poly(c, 5, -30, 46, -46, 56, -24, 13, -10); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-9 + i * 0.6, -24 + i * 5, 17, 5, 2.4); c.fill(); } c.fillStyle = IVORY; poly(c, 13, -33, 18, -35, 26, -14.6, 21, -13); c.fillStyle = GOLD; c.beginPath(); c.arc(19, -20, 1.4, 0, 7); c.fill(); }, false, 0.2);
  },
  // Loch in der Sperre: Schnellboot mit Kisten schleicht ohne Licht am Suchscheinwerfer vorbei
  smuggle(c) {
    sky(c, ['#060c1a', '#12233e', '#35526b'], false); stars(c); blob(c, '#dfe9f5', 21, 19, 18, 0.22); c.fillStyle = '#e9eef5'; c.beginPath(); c.arc(24, 18, 7, 0, 7); c.fill(); c.fillStyle = '#101c33'; c.beginPath(); c.arc(27.4, 16, 6.2, 0, 7); c.fill();
    c.fillStyle = '#0a1424'; poly(c, 0, 54, 0, 44, 14, 38, 26, 45, 40, 54); water(c, 53, '#1c3850', '#040a14');
    at(c, 97, 54, 0.27, () => warship(c, '#081020', 'rgba(150,190,220,.5)')); c.fillStyle = 'rgba(255,240,190,.24)'; poly(c, 88, 35, 88, 38, 30, 63, 60, 57); c.fillStyle = 'rgba(255,240,190,.3)'; c.beginPath(); c.ellipse(46, 59.6, 17, 2.4, -0.1, 0, 7); c.fill(); blob(c, '#fff0c0', 88, 36.5, 7, 0.95);
    c.strokeStyle = 'rgba(190,220,235,.25)'; for (let i = 0; i < 9; i++) limb(c, 0.7, (i * 37) % 120, 62 + (i % 6) * 3.6, ((i * 37) % 120) + 11, 62 + (i % 6) * 3.6);
    c.fillStyle = 'rgba(200,228,238,.35)'; poly(c, 0, 78, 38, 73, 38, 77, 0, 84); at(c, 66, 74, 1.1, () => { c.fillStyle = '#03070f'; poly(c, -29, -7, 20, -7, 34, -10, 22, 4, -26, 4); c.fillStyle = '#8a5a34'; for (const [x, y] of [[-24, -14], [-15, -14], [-20, -21], [-6, -14]]) { c.fillRect(x, y, 8.2, 6.6); } c.strokeStyle = '#4a2c1a'; for (const [x, y] of [[-24, -14], [-15, -14], [-20, -21], [-6, -14]]) limb(c, 0.8, x, y + 6.4, x + 8.2, y); c.fillStyle = '#03070f'; c.strokeStyle = '#03070f'; c.beginPath(); c.arc(9, -20, 3.4, 0, 7); c.fill(); poly(c, 4, -6, 5, -15, 13, -15, 13, -6); limb(c, 2, 12, -13, 17, -10); c.fillRect(4.6, -23.4, 9, 1.8); poly(c, 15, -7, 19, -14, 20.6, -14, 21, -7); });
  },
  // Handelssperre: Kriegsschiffe riegeln die Hafeneinfahrt ab, der Frachter liegt fest
  blockade(c) {
    sky(c, SEA, true, 100, 34, 18); c.fillStyle = '#28506a'; for (let i = 0; i < 9; i++) c.fillRect(i * 7, 44 - ((i * 13) % 17), 6, 20); c.strokeStyle = '#1b3b52'; for (const x of [14, 36]) { limb(c, 1.8, x, 52, x, 24); limb(c, 1.8, x - 7, 25, x + 13, 25); limb(c, 0.9, x + 9, 25, x + 9, 34); } water(c, 50, '#33697b', '#071520');
    at(c, 30, 55, 0.62, () => { c.fillStyle = '#17324a'; poly(c, -34, -6, 28, -6, 22, 7, -30, 7); c.fillRect(-32, -19, 9, 14); for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { c.fillStyle = ['#ee5a3c', GOLD, '#7fb2c9', IVORY, '#8fd3a2'][(i + k * 2) % 5]; c.fillRect(-20 + i * 9, -13 - k * 7, 8.2, 6.4); } });
    c.strokeStyle = INK; for (let i = 0; i <= 12; i++) { const x = i * 11.4, y = 63 + Math.sin(i * 0.9) * 1.2; c.fillStyle = i % 2 ? '#ee5a3c' : IVORY; c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); if (i) limb(c, 0.8, x - 9, 64, x - 2.4, y); }
    c.strokeStyle = 'rgba(214,240,240,.4)'; for (let i = 0; i < 8; i++) limb(c, 0.8, (i * 41) % 124, 70 + (i % 4) * 3.8, ((i * 41) % 124) + 10, 70 + (i % 4) * 3.8);
    at(c, 104, 60, 0.2, () => warship(c, '#13283c', 'rgba(255,214,150,.5)'), true); at(c, 62, 76, 0.33, () => warship(c, INK, RIM));
  },
  // Der eigene Drache: das Ei im Heu, drei Gelüste, der große Tag
  dgnegg(c) { dragonScene(c, 'egg'); }, dgnfeed0(c) { dragonScene(c, 0); }, dgnfeed1(c) { dragonScene(c, 1); }, dgnfeed2(c) { dragonScene(c, 2); }, dgnfire(c) { dragonScene(c, 'fire'); }, dgnwater(c) { dragonScene(c, 'water'); }, dgnstone(c) { dragonScene(c, 'stone'); },
  // Besuch aus dem All: Absturz im Kornfeld, Nächte in der Scheune, Scheinwerfer, Abflug, Rettung
  ufocrash(c) { ufoNight(c, 'crash'); }, ufoseen(c) { ufoNight(c, 'seen'); }, ufobye(c) { ufoNight(c, 'bye'); }, ufoback(c) { ufoNight(c, 'back'); },
  ufospoons(c) { ufoBarn(c, 'spoons'); }, ufopress(c) { ufoBarn(c, 'press'); }, ufostorm(c) { ufoBarn(c, 'storm'); }, ufoschool(c) { ufoBarn(c, 'school'); }, ufomagnet(c) { ufoBarn(c, 'magnet'); }, ufohome(c) { ufoBarn(c, 'home'); }, ufoagents(c) { ufoBarn(c, 'agents'); }, ufocostume(c) { ufoBarn(c, 'costume'); }, ufogoat(c) { ufoBarn(c, 'goat'); }, uforocket(c) { ufoBarn(c, 'rocket'); }, ufosnow(c) { ufoBarn(c, 'snow'); }, uforadio(c) { ufoBarn(c, 'radio'); },
  // Zeitmaschine im Uhrturm: Schrank mit Zifferblatt, Zahnrädern und Leuchtspirale
  timelab(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1440'); g.addColorStop(1, '#5a3a7a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const a = i * 0.32, r = 6 + i * 2.1; c.fillStyle = `rgba(${150 + i},${220 - i},255,${0.5 - i * 0.004})`; c.beginPath(); c.arc(W * 0.5 + Math.cos(a) * r * 1.5, H * 0.46 + Math.sin(a) * r * 0.6, 1.6 + i * 0.02, 0, 7); c.fill(); }
    const cog = (x: number, y: number, r: number, f: string): void => { c.fillStyle = f; for (let i = 0; i < 10; i++) { c.save(); c.translate(x, y); c.rotate((i / 10) * Math.PI * 2); c.fillRect(-r * 0.16, -r * 1.22, r * 0.32, r * 0.5); c.restore(); } c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#2a1c4a'; c.beginPath(); c.arc(x, y, r * 0.36, 0, 7); c.fill(); };
    cog(W * 0.2, H * 0.68, H * 0.17, '#c9973a'); cog(W * 0.29, H * 0.88, H * 0.12, '#8a94a8'); cog(W * 0.82, H * 0.34, H * 0.14, '#b8722f'); cog(W * 0.76, H * 0.82, H * 0.16, '#d6b05a');
    c.fillStyle = '#6a3c22'; c.beginPath(); c.roundRect(W * 0.4, H * 0.16, W * 0.2, H * 0.84, 6); c.fill(); c.fillStyle = '#8f5530'; c.beginPath(); c.roundRect(W * 0.415, H * 0.5, W * 0.17, H * 0.5, 4); c.fill();
    c.fillStyle = 'rgba(150,240,255,.85)'; c.beginPath(); c.roundRect(W * 0.44, H * 0.56, W * 0.12, H * 0.44, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(W * 0.455, H * 0.6, 3, H * 0.34);
    c.fillStyle = '#f4efe3'; c.beginPath(); c.arc(W * 0.5, H * 0.32, H * 0.13, 0, 7); c.fill(); c.strokeStyle = '#e6b93f'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#20182e'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(W * 0.5, H * 0.24); c.lineTo(W * 0.5, H * 0.32); c.lineTo(W * 0.475, H * 0.36); c.stroke();
    c.fillStyle = '#e2583c'; c.beginPath(); c.arc(W * 0.5, H * 0.12, H * 0.045, 0, 7); c.fill(); c.fillStyle = 'rgba(255,120,80,.3)'; c.beginPath(); c.arc(W * 0.5, H * 0.12, H * 0.09, 0, 7); c.fill();
  },
  // Gefasster Spion: Zelle, Gitterfenster und Lichtstreifen, Hut neben ihm auf der Pritsche
  jail(c) {
    c.fillStyle = '#1b2438'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(244,239,227,.07)'; for (let y = 0; y < 5; y++) { limb(c, 0.7, 0, 14 + y * 12, W, 14 + y * 12); for (let x = 0; x < 8; x++) limb(c, 0.7, x * 20 + (y % 2) * 10, 14 + y * 12, x * 20 + (y % 2) * 10, 26 + y * 12); }
    c.save(); c.beginPath(); c.rect(84, 12, 32, 24); c.clip(); c.fillStyle = '#3c5f86'; c.fillRect(84, 12, 32, 24); blob(c, '#ffe7b0', 101, 25, 16, 0.6); c.fillStyle = '#fff0cd'; c.beginPath(); c.arc(101, 25, 7.5, 0, 7); c.fill(); c.restore(); c.strokeStyle = INK; for (let i = 0; i < 5; i++) limb(c, 1.8, 87 + i * 6.5, 12, 87 + i * 6.5, 36); c.strokeStyle = '#5b6b86'; c.lineWidth = 2; c.strokeRect(84, 12, 32, 24);
    c.fillStyle = 'rgba(255,226,160,.15)'; poly(c, 84, 36, 116, 36, 84, 85, 24, 85);
    c.fillStyle = '#0c1423'; c.fillRect(0, 71, W, 14); c.fillStyle = '#4a5a74'; c.fillRect(18, 58, 72, 4); c.fillRect(22, 62, 3, 11); c.fillRect(83, 62, 3, 11);
    c.fillStyle = '#080e1a'; c.strokeStyle = '#080e1a'; c.beginPath(); c.arc(53, 30, 6, 0, 7); c.fill(); poly(c, 42, 59, 43, 41, 50, 36, 57, 37, 64, 44, 64, 59); limb(c, 7, 48, 57, 64, 56, 65, 72); limb(c, 4.4, 60, 43, 68, 51, 73, 53); limb(c, 3, 65, 72, 71, 72); c.fillStyle = IVORY; c.fillRect(70, 51, 4.4, 4); c.fillStyle = '#080e1a';
    c.beginPath(); c.ellipse(31, 57, 9, 1.7, 0, 0, 7); c.fill(); poly(c, 25, 57, 26, 50, 31, 51, 36, 50, 37, 57); c.fillStyle = '#b33a2c'; c.fillRect(25, 54, 12, 1.8);
    c.fillStyle = '#6b7a92'; for (let i = 0; i < 4; i++) c.fillRect(2 + i * 5, 0, 1.8, H); c.fillRect(0, 40, 19, 2.4);
  },
  // Schrägseilbrücke im Abendlicht, ein Schiff fährt darunter durch
  bridge(c) {
    sky(c, DUSK, true, 66, 34, 17); c.fillStyle = '#5a4a5c'; poly(c, 0, 58, 0, 44, 18, 38, 34, 58); poly(c, 132, 58, 132, 41, 112, 36, 98, 58);
    c.fillStyle = '#17405c'; c.fillRect(0, 58, W, 28); c.strokeStyle = 'rgba(255,214,150,.45)'; for (let i = 0; i < 9; i++) limb(c, 0.8, 50 + ((i * 7) % 13), 61 + i * 2.6, 70 + ((i * 11) % 17), 61 + i * 2.6);
    c.strokeStyle = INK; for (const x of [38, 94]) { for (let i = 1; i < 8; i++) { limb(c, 0.6, x, 15 + i * 1.6, x - i * 5, 49); limb(c, 0.6, x, 15 + i * 1.6, x + i * 4, 49); } } c.fillStyle = INK; for (const x of [38, 94]) poly(c, x - 1.4, 10, x + 1.4, 10, x + 3, 66, x - 3, 66); c.fillRect(0, 49, W, 3.4);
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 3 ? '#ffe6a8' : '#ff7a55'; c.fillRect(6 + i * 14.5, 47.2, 3.4, 1.8); } c.fillStyle = IVORY; poly(c, 54, 63, 78, 63, 75, 68, 57, 68); c.fillRect(60, 59.4, 9, 3.8); c.fillStyle = '#ee5a3c'; c.fillRect(63, 56, 3, 3.6);
  },
  // Goldschiff am Meeresgrund, ein Taucher leuchtet hinein
  wreck(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f8a9c'); g.addColorStop(0.55, '#14506e'); g.addColorStop(1, '#0a2036'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(214,244,240,.1)'; for (let i = 0; i < 4; i++) poly(c, 14 + i * 28, 0, 24 + i * 28, 0, 8 + i * 30, 85, -14 + i * 30, 85);
    c.fillStyle = '#0a1a2c'; c.beginPath(); c.moveTo(0, 85); c.lineTo(0, 72); c.quadraticCurveTo(40, 64, 80, 71); c.quadraticCurveTo(110, 75, W, 68); c.lineTo(W, 85); c.fill();
    at(c, 82, 58, 1, () => { c.fillStyle = '#2a2230'; poly(c, -36, -10, -30, 14, 26, 14, 36, -14, 24, -8, -20, -8); c.fillStyle = '#4a3a3c'; for (let i = 0; i < 3; i++) c.fillRect(-32 + i * 1.6, -4 + i * 5, 62 - i * 3, 1); c.strokeStyle = '#2a2230'; limb(c, 2.2, -8, -8, -12, -38); limb(c, 1.6, -21, -28, -2, -31); limb(c, 2, 14, -8, 16, -24); c.fillStyle = '#0a1420'; c.beginPath(); c.arc(-12, 4, 6, 0, 7); c.fill(); }, false, -0.1);
    c.fillStyle = 'rgba(255,240,180,.28)'; poly(c, 41, 43, 72, 53, 68, 73); blob(c, '#ffd84a', 66, 65, 14, 0.8); c.fillStyle = GOLD; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(57 + (i % 6) * 3.4, 71 - (i > 5 ? 2.6 : 0) - (i % 2), 2.2, 1.3, 0, 0, 7); c.fill(); }
    at(c, 30, 38, 1, () => { c.fillStyle = INK; c.strokeStyle = INK; c.beginPath(); c.arc(8, -1, 4.4, 0, 7); c.fill(); limb(c, 7, 4, 1, -9, -2); limb(c, 3.4, -9, -2, -20, -1, -27, -6); limb(c, 3.4, -9, -1, -18, 4, -26, 3); limb(c, 2.8, 3, 2, 11, 5); c.fillStyle = '#e0a23c'; c.beginPath(); c.roundRect(-8, -9, 11, 5, 2.4); c.fill(); c.fillStyle = '#9fe0e6'; c.fillRect(9.4, -3, 3, 3.4); }, false, 0.12);
    c.strokeStyle = 'rgba(230,250,250,.7)'; c.lineWidth = 0.8; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(41 + Math.sin(i * 2) * 2, 31 - i * 5.4, 1 + (i % 3) * 0.6, 0, 7); c.stroke(); }
  },
  // Bergwerk: Stolleneingang im Fels mit Lore voller Erz
  shaft(c) {
    sky(c, DUSK, true, 108, 20, 11); c.fillStyle = '#4d4252'; poly(c, 0, 85, 0, 30, 26, 8, 48, 16, 70, 6, 100, 34, 132, 44, 132, 85); c.fillStyle = '#5f5162'; poly(c, 26, 8, 48, 16, 40, 44, 20, 50); poly(c, 70, 6, 100, 34, 84, 48, 72, 26);
    c.fillStyle = '#0a0f1a'; c.beginPath(); c.moveTo(24, 74); c.lineTo(24, 46); c.quadraticCurveTo(44, 30, 64, 46); c.lineTo(64, 74); c.fill(); blob(c, '#ffb45a', 44, 50, 17, 0.75); c.fillStyle = '#7a5232'; c.fillRect(21, 42, 5, 32); c.fillRect(62, 42, 5, 32); poly(c, 17, 43, 17, 37, 71, 37, 71, 43); c.strokeStyle = INK; limb(c, 0.8, 44, 43, 44, 47); c.fillStyle = '#ffe6a8'; c.beginPath(); c.arc(44, 49, 2.4, 0, 7); c.fill();
    c.fillStyle = '#2b2430'; c.fillRect(0, 73, W, 12); c.strokeStyle = '#8b93a4'; limb(c, 1.4, 36, 75, 132, 75); limb(c, 1.4, 30, 80, 132, 80);
    c.fillStyle = '#d9824a'; for (const [x, y, q] of [[82, 51, 5], [91, 48, 6.4], [101, 51, 5.4]]) poly(c, x - q, y + 4, x - q * 0.6, y - q * 0.7, x + q * 0.5, y - q, x + q, y + 4); c.fillStyle = GOLD; for (const [x, y] of [[84, 50], [92, 45], [100, 49], [94, 51]]) poly(c, x, y - 1.8, x + 1.8, y, x, y + 1.8, x - 1.8, y);
    c.fillStyle = INK; poly(c, 73, 54, 111, 54, 106, 71, 78, 71); c.fillStyle = '#33415c'; c.fillRect(73, 54, 38, 2.6); for (const x of [84, 100]) { c.fillStyle = INK; c.beginPath(); c.arc(x, 73.5, 4.4, 0, 7); c.fill(); c.fillStyle = '#8b93a4'; c.beginPath(); c.arc(x, 73.5, 1.5, 0, 7); c.fill(); }
  },
  // Geteilte Stadt: Mauer zwischen warmen und kalten Fenstern
  wall(c) {
    sky(c, NIGHT, true, 66, 22, 12); for (let i = 0; i < 4; i++) for (const k of [0, 1]) { const h = 30 + ((i * 13 + k * 7) % 17), x = k ? 117 - i * 14 : i * 14; c.fillStyle = k ? '#141d33' : '#3a2734'; c.fillRect(x, 66 - h, 13.4, h); poly(c, x - 1, 66 - h, x + 6.7, 59 - h, x + 14.4, 66 - h); c.fillStyle = k ? '#5e7698' : '#ffce6a'; for (let j = 0; j < 6; j++) if ((i + j + k) % 3) c.fillRect(x + 2.6 + (j % 2) * 5.4, 70 - h + (j >> 1) * 8, 2.8, 3.8); }
    c.fillStyle = '#39405a'; c.fillRect(0, 66, W, 19); c.fillStyle = '#8e97a8'; poly(c, 58, 40, 70, 40, 82, 85, 46, 85); c.fillStyle = '#6b7488'; poly(c, 70, 40, 73, 41, 88, 85, 82, 85); c.strokeStyle = 'rgba(12,20,35,.5)'; for (let i = 1; i < 5; i++) limb(c, 0.8, 58 - i * 2.4, 40 + i * 9, 70 + i * 2.4, 40 + i * 9);
    c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 5; i++) c.arc(58 + i * 3, 37.4, 2.4, 0, 7); c.stroke(); c.fillStyle = '#ee5a3c'; c.beginPath(); c.arc(62, 63, 3, 0, 7); c.arc(67.4, 63, 3, 0, 7); c.fill(); poly(c, 59.2, 64.4, 70.2, 64.4, 64.7, 71.4);
    c.fillStyle = INK; for (const x of [34, 101]) { c.beginPath(); c.arc(x, 60, 2.8, 0, 7); c.fill(); poly(c, x - 3.6, 77, x - 3, 63.6, x + 3, 63.6, x + 3.6, 77); } c.strokeStyle = INK; limb(c, 1.8, 36, 65, 42, 58); limb(c, 1.8, 99, 65, 92, 58);
  },
  // Schnellzug, der auf den Betrachter zurast
  train(c) {
    sky(c, SEA, true, 100, 28, 13); c.fillStyle = '#35707a'; poly(c, 0, 56, 22, 36, 44, 50, 70, 38, 100, 52, 132, 42, 132, 62, 0, 62); c.fillStyle = '#4d8a5c'; c.fillRect(0, 57, W, 28); c.fillStyle = '#6b6470'; poly(c, 0, 68, W, 62, W, 72, 0, 82); c.strokeStyle = INK; limb(c, 1.2, 0, 73, W, 66); for (const x of [16, 62, 108]) { limb(c, 1.6, x, 72, x, 22); limb(c, 1.2, x, 26, x + 10, 26); } limb(c, 0.6, 0, 27, W, 26);
    c.fillStyle = IVORY; c.beginPath(); c.moveTo(0, 38); c.lineTo(78, 40); c.quadraticCurveTo(104, 43, 118, 61); c.quadraticCurveTo(119, 66, 110, 66.6); c.lineTo(0, 72.5); c.fill(); c.fillStyle = '#ee5a3c'; poly(c, 0, 58, 110, 57, 117, 61.5, 116, 63.6, 0, 63); c.fillStyle = INK; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(3 + i * 12, 44.5, 9, 6.6, 1.4); c.fill(); } poly(c, 82, 44, 92, 45.4, 103, 53, 84, 53); c.fillStyle = '#9fd4e4'; poly(c, 84, 45.6, 91, 46.6, 95, 49.6, 85, 49.6); blob(c, '#fff3c0', 113, 58, 10, 0.95); c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) limb(c, 0.8, 0, 33 - i * 5, 30 + i * 9, 33 - i * 5);
  },
  // Feldpost: Briefe und ein Foto auf der Munitionskiste, Helm daneben, Zeltlicht
  letters(c) {
    sky(c, NIGHT, true, 104, 26, 11); c.fillStyle = '#2b2a3c'; poly(c, 0, 62, 0, 22, 22, 8, 46, 62); c.fillStyle = '#ffce6a'; poly(c, 12, 62, 22, 22, 30, 62); ground(c, 60, '#171a2c'); c.fillStyle = '#5c4a34'; c.fillRect(20, 60, 96, 26); c.fillStyle = '#7a6244'; poly(c, 20, 60, 30, 49, 108, 49, 116, 60); c.strokeStyle = '#3a2e22'; limb(c, 1, 20, 72, 116, 72); c.fillStyle = '#d8b24a'; c.fillRect(62, 64, 12, 5);
    at(c, 52, 45, 1, () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-15, -8, 34, 22); c.fillStyle = IVORY; c.fillRect(-17, -10, 34, 22); c.strokeStyle = '#b8ab8e'; limb(c, 0.8, -17, -10, 0, 3, 17, -10); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#4f86b0' : '#ee5a3c'; c.fillRect(-16.6 + i * 4.8, 9.6, 3.6, 1.9); } c.fillStyle = '#ee5a3c'; c.fillRect(9.4, -8, 5.6, 6.4); }, false, -0.16);
    at(c, 80, 46, 1, () => { c.fillStyle = '#fffaf0'; c.fillRect(-8, -10, 17, 20); c.fillStyle = '#8fb4c8'; c.fillRect(-6, -8, 13, 13); c.fillStyle = INK; for (const [x, q] of [[-2.4, 2.2], [3, 1.7]]) { c.beginPath(); c.arc(x, -2.4, q, 0, 7); c.fill(); poly(c, x - q * 1.5, 5, x - q, 0, x + q, 0, x + q * 1.5, 5); } }, false, 0.14);
    c.fillStyle = '#4a5a3c'; c.beginPath(); c.arc(101, 53, 11, Math.PI, 0); c.fill(); c.beginPath(); c.roundRect(88, 51.6, 26, 3.4, 1.6); c.fill(); c.strokeStyle = '#6b7d54'; limb(c, 1, 91, 49, 111, 49);
  },
  // Hacker: Rücken vor drei leuchtenden Bildschirmen
  hacker(c) {
    c.fillStyle = '#0a1220'; c.fillRect(0, 0, W, H); blob(c, '#3fc4a0', 66, 36, 64, 0.4); for (const [x, w, y] of [[8, 34, 20], [45, 42, 12], [90, 34, 20]]) { const h = x === 45 ? 34 : 27; c.fillStyle = '#26334b'; c.beginPath(); c.roundRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2, 1.6); c.fill(); c.fillStyle = '#0d2b30'; c.fillRect(x, y, w, h); for (let i = 0; i < h / 3.4 - 1; i++) { c.fillStyle = i % 4 === 2 ? GOLD : '#6fe0b8'; c.globalAlpha = 0.85; c.fillRect(x + 2.4 + (i % 3) * 2.4, y + 2.4 + i * 3.4, 6 + ((i * 11 + x) % (w - 16)), 1.4); } c.globalAlpha = 1; }
    c.fillStyle = '#ee5a3c'; c.beginPath(); c.roundRect(94, 27, 26, 12, 1); c.fill(); c.fillStyle = IVORY; poly(c, 107, 28.6, 112, 37.2, 102, 37.2); c.fillStyle = '#ee5a3c'; c.fillRect(106.5, 31.4, 1, 3); c.fillRect(106.5, 35.2, 1, 1);
    c.fillStyle = '#16203a'; c.fillRect(0, 63, W, 22); c.fillStyle = INK; c.beginPath(); c.moveTo(38, 85); c.quadraticCurveTo(40, 59, 57, 55); c.quadraticCurveTo(54, 35, 66, 34); c.quadraticCurveTo(78, 35, 75, 55); c.quadraticCurveTo(92, 59, 94, 85); c.fill(); c.strokeStyle = 'rgba(111,224,184,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(41, 72); c.quadraticCurveTo(44, 60, 57, 55); c.quadraticCurveTo(54, 35, 66, 34); c.quadraticCurveTo(78, 35, 75, 55); c.quadraticCurveTo(88, 60, 91, 72); c.stroke(); c.fillStyle = IVORY; c.fillRect(102, 57, 6, 7); c.fillStyle = '#ee5a3c'; c.fillRect(102, 59.4, 6, 2);
  },
  // Kraftwerk mit Kühltürmen am Fluss
  reactor(c) {
    sky(c, SEA, true, 66, 34, 14); for (const [x, y, q] of [[34, 14, 9], [44, 8, 12], [58, 5, 10], [100, 16, 9], [110, 10, 11], [122, 7, 10]]) blob(c, '#ffffff', x, y, q * 1.5, 0.75); c.fillStyle = '#4c7480'; poly(c, 0, 66, 0, 54, 30, 48, 80, 54, 132, 46, 132, 66);
    for (const [x, k] of [[32, 1], [98, 0.88]]) at(c, x, 66, k, () => { const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#e6ded0'); g.addColorStop(1, '#7d8796'); c.fillStyle = g; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-9, -24, -13, -45); c.lineTo(13, -45); c.quadraticCurveTo(9, -24, 20, 0); c.fill(); c.fillStyle = '#38465c'; c.beginPath(); c.ellipse(0, -45, 13, 2.6, 0, 0, 7); c.fill(); c.fillStyle = '#ee5a3c'; c.fillRect(-11, -36, 22, 2.6); });
    c.fillStyle = '#c9c2b4'; c.fillRect(54, 52, 24, 14); c.beginPath(); c.arc(66, 52, 10, Math.PI, 0); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(66, 52, 6, 0, 7); c.fill(); c.fillStyle = INK; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 - 0.52 + i * 2.094; c.beginPath(); c.moveTo(66, 52); c.arc(66, 52, 5, a, a + 1.047); c.fill(); } c.fillStyle = GOLD; c.beginPath(); c.arc(66, 52, 1.5, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(66, 52, 0.9, 0, 7); c.fill();
    water(c, 66, '#2f6a80', '#123048'); c.strokeStyle = 'rgba(255,240,205,.35)'; for (let i = 0; i < 8; i++) limb(c, 0.8, (i * 29) % 110, 70 + i * 1.8, ((i * 29) % 110) + 16, 70 + i * 1.8);
  },
  // Schulzimmer: Tafel, Lehrerin und Kinderköpfe
  school(c) {
    c.fillStyle = '#b98a58'; c.fillRect(0, 0, W, H); blob(c, '#ffe7b0', 20, 24, 50, 0.7); c.fillStyle = '#7a5232'; c.fillRect(42, 10, 78, 40); c.fillStyle = '#24493f'; c.fillRect(44.5, 12.5, 73, 35); c.strokeStyle = 'rgba(244,239,227,.85)'; c.lineWidth = 1.1; c.beginPath(); c.arc(100, 29, 11, 0, 7); c.moveTo(89, 29); c.lineTo(111, 29); c.ellipse(100, 29, 5, 11, 0, 0, 7); c.stroke(); for (let i = 0; i < 4; i++) limb(c, 1.1, 66, 20 + i * 6, 72 + ((i * 7) % 11), 20 + i * 6);
    c.fillStyle = '#9fc6d4'; c.fillRect(6, 10, 26, 32); c.strokeStyle = IVORY; c.lineWidth = 1.8; c.strokeRect(6, 10, 26, 32); limb(c, 1.2, 19, 10, 19, 42); limb(c, 1.2, 6, 26, 32, 26); c.fillStyle = '#8a6238'; c.fillRect(0, 60, W, 26);
    c.fillStyle = INK; c.strokeStyle = INK; c.beginPath(); c.arc(50, 25, 5, 0, 7); c.fill(); c.beginPath(); c.arc(46, 21.4, 2.8, 0, 7); c.fill(); poly(c, 41, 62, 45, 32.6, 55, 32.6, 59, 62); limb(c, 2.6, 53, 35, 60, 38, 68, 29); limb(c, 2.6, 46, 35, 43, 47);
    for (const [x, y, k, j] of [[18, 68, 1, 0], [44, 71, 1.05, 1], [74, 69, 1, 0], [102, 72, 1.08, 2], [124, 67, 0.95, 1]]) at(c, x, y, k, () => { c.fillStyle = ['#2e2233', '#4a2c20', '#14101c'][j]; c.beginPath(); c.arc(0, -6, 5.6, 0, 7); c.fill(); if (j === 1) for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 6.4, -4, 2.4, 0, 7); c.fill(); } c.fillStyle = ['#4f86b0', '#ee5a3c', '#5f9a6a'][j]; c.beginPath(); c.roundRect(-8.6, 0.6, 17.2, 20, 5); c.fill(); }); c.strokeStyle = '#5f9a6a'; limb(c, 3, 109, 74, 113, 58); c.fillStyle = '#e8c39a'; c.beginPath(); c.arc(113.4, 56.4, 2, 0, 7); c.fill();
  },
  // Kutter holt das volle Netz ein, Möwen darüber
  trawler(c) {
    sky(c, DAY, true, 26, 34, 14); water(c, 56, '#2f7288', '#0f3048'); c.strokeStyle = IVORY; for (const [x, y] of [[92, 16], [106, 24], [78, 26], [118, 13]]) { c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - 5, y - 2); c.quadraticCurveTo(x - 2, y - 4, x, y); c.quadraticCurveTo(x + 2, y - 4, x + 5, y - 2); c.stroke(); }
    c.strokeStyle = INK; limb(c, 1.8, 62, 50, 62, 14); limb(c, 1.5, 62, 24, 95, 18); limb(c, 0.6, 62, 14, 95, 18); limb(c, 0.6, 62, 14, 32, 48); limb(c, 0.7, 95, 18, 95, 34); c.fillStyle = 'rgba(190,214,220,.55)'; c.beginPath(); c.moveTo(95, 32); c.quadraticCurveTo(84, 46, 87, 54); c.quadraticCurveTo(95, 61, 103, 54); c.quadraticCurveTo(106, 46, 95, 32); c.fill(); c.strokeStyle = 'rgba(12,20,35,.5)'; for (let i = 0; i < 4; i++) { limb(c, 0.5, 95, 33, 88 + i * 4.6, 56); limb(c, 0.5, 90 - i, 40 + i * 4.6, 100 + i, 40 + i * 4.6); }
    c.fillStyle = IVORY; for (const [x, y, a] of [[92, 46, 0.3], [98, 48, -0.4], [94, 53, 0.1], [99, 54, 0.5]]) at(c, x, y, 1, () => { c.beginPath(); c.ellipse(0, 0, 3.2, 1.4, 0, 0, 7); c.fill(); poly(c, 2.6, 0, 5, -1.6, 5, 1.6); }, false, a);
    c.fillStyle = IVORY; c.fillRect(38, 35, 17, 14); c.fillStyle = '#ee5a3c'; c.fillRect(36.4, 33, 20.4, 2.6); c.fillStyle = '#2a4a66'; c.fillRect(40.4, 38, 5, 4.6); c.fillRect(47.4, 38, 5, 4.6); c.fillStyle = '#b33a2c'; c.beginPath(); c.moveTo(20, 44); c.quadraticCurveTo(24, 58, 32, 64); c.lineTo(80, 64); c.lineTo(86, 48); c.lineTo(34, 49); c.fill(); c.fillStyle = IVORY; c.fillRect(27, 53, 57, 1.8); c.strokeStyle = 'rgba(255,255,255,.7)'; limb(c, 1.6, 18, 65, 92, 65); c.fillStyle = INK; c.beginPath(); c.arc(72, 38, 2.8, 0, 7); c.fill(); c.fillStyle = GOLD; poly(c, 68, 49, 69, 41, 75, 41, 76, 49);
  },
  // Aufmarsch: Panzerreihen rollen im Abendrot auf den geschlossenen Schlagbaum zu
  loom(c) {
    sky(c, NIGHT, true, 96, 40, 17); for (const [x, y, q] of [[88, 54, 17], [110, 52, 19], [70, 58, 13], [126, 57, 15]]) blob(c, '#c98a6a', x, y, q, 0.4); c.fillStyle = '#3a2030'; c.beginPath(); c.moveTo(0, 85); c.lineTo(0, 62); c.quadraticCurveTo(66, 48, W, 56); c.lineTo(W, 85); c.fill();
    for (const [x, y, k] of [[74, 57, 0.24], [91, 56, 0.24], [108, 56.5, 0.24], [124, 57.5, 0.24]]) at(c, x, y, k, () => tank(c, '#4e2836', '#4e2836'), true); for (const [x, y, k] of [[82, 65, 0.4], [112, 66, 0.42]]) at(c, x, y, k, () => tank(c, '#2a1826', RIM), true);
    ground(c, 73); at(c, 109, 81, 0.66, () => tank(c, INK, RIM), true);
    c.fillStyle = '#26334b'; c.fillRect(6, 44, 20, 32); c.fillStyle = INK; poly(c, 3, 45, 7, 39, 25, 39, 29, 45); c.fillStyle = '#ffd28a'; c.fillRect(11, 50, 10, 9); c.strokeStyle = INK; limb(c, 1, 16, 50, 16, 59); c.fillStyle = INK; c.fillRect(31, 54, 5, 24); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? IVORY : '#ee5a3c'; c.fillRect(33 + i * 6.4, 58, 6.4, 3.4); } c.fillStyle = '#ff5a3c'; c.beginPath(); c.arc(33.5, 52.6, 2, 0, 7); c.fill(); blob(c, '#ff5a3c', 33.5, 52.6, 8, 0.8);
    c.strokeStyle = INK; limb(c, 1.4, 30, 40, 30, 12); c.fillStyle = GOLD; c.beginPath(); c.moveTo(30, 13); c.quadraticCurveTo(38, 10, 46, 14); c.lineTo(46, 24); c.quadraticCurveTo(38, 20, 30, 23); c.fill();
  },
  // Stille Übung: Trupp pirscht nachts durch den Wald
  quiet(c) {
    sky(c, ['#0c1a34', '#27507c', '#6f9cb4'], true, 98, 22, 11); stars(c); for (let i = 0; i < 9; i++) { const x = i * 16.4, h = 42 + ((i * 17) % 20); c.fillStyle = i % 2 ? '#1f4a6a' : '#183c5a'; for (let j = 0; j < 3; j++) poly(c, x, 72 - h + j * 11, x + 7 + j * 2.6, 72 - h + 19 + j * 12, x - 7 - j * 2.6, 72 - h + 19 + j * 12); }
    ground(c, 72, '#081220'); for (const [x, k] of [[34, 0.8], [64, 0.84], [96, 0.88]]) at(c, x, 78, k, () => soldier(c, INK, x * 0.07, 0));
  },
  // Gemeinsame Übung: zwei Fahnen, Panzer und Flugzeuge in Formation
  joint(c) {
    sky(c, DAY, true, 66, 42, 18); for (const [x, y] of [[66, 13], [48, 21], [84, 21]]) at(c, x, y, 0.3, () => jet(c, INK)); ground(c, 70); at(c, 27, 76, 0.5, () => tank(c, INK, RIM)); at(c, 105, 76, 0.5, () => tank(c, INK, RIM), true);
    c.strokeStyle = INK; for (const [x, k, d] of [[54, '#4f86b0', -1], [78, GOLD, 1]] as const) { limb(c, 1.4, x, 76, x, 28); c.fillStyle = k; c.beginPath(); c.moveTo(x, 29); c.quadraticCurveTo(x + d * 9, 26, x + d * 18, 30); c.lineTo(x + d * 18, 41); c.quadraticCurveTo(x + d * 9, 37, x, 40); c.fill(); }
  },
  // Kalter Krieg: geteilte Weltkugel zwischen Raketen und Radarschirmen
  cold1(c) {
    for (const [x, k, l] of [[0, '#0f2745', '#4f83a8'], [66, '#2a1220', '#a8483e']] as const) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k); g.addColorStop(1, l); c.fillStyle = g; c.fillRect(x, 0, 66, H); } stars(c); blob(c, '#ffe7b0', 66, 42, 50, 0.4);
    for (const [k, l, d] of [['#6fa9cf', '#d3e6ee', -1], ['#c8483c', '#f0c0a0', 1]] as const) { c.fillStyle = k; c.beginPath(); c.arc(66 + d * 2, 42, 25, d < 0 ? Math.PI / 2 : -Math.PI / 2, d < 0 ? Math.PI * 1.5 : Math.PI / 2); c.fill(); c.strokeStyle = l; c.lineWidth = 0.9; c.beginPath(); c.ellipse(66 + d * 2, 42, 12, 25, 0, d < 0 ? Math.PI / 2 : -Math.PI / 2, d < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); for (const y of [-12, 0, 12]) { const q = Math.sqrt(625 - y * y); limb(c, 0.9, 66 + d * 2, 42 + y, 66 + d * (q + 1), 42 + y); } }
    c.fillStyle = IVORY; poly(c, 64.6, 12, 68, 12, 65, 26, 68.4, 40, 64, 54, 67.6, 73, 64, 73, 61.6, 54, 65, 40, 62, 26); ground(c, 72);
    for (const d of [-1, 1]) for (const [x, k] of [[36, 0.86], [48, 1], [60, 0.8]]) at(c, 66 + d * x, 74, k, () => { c.fillStyle = INK; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-3, -30); c.quadraticCurveTo(-2.4, -38, 0, -42); c.quadraticCurveTo(2.4, -38, 3, -30); c.lineTo(3, 0); c.fill(); poly(c, -3, -9, -7, 0, 7, 0, 3, -9); c.fillStyle = d < 0 ? '#8cc4e6' : '#ff8a6a'; c.fillRect(-3, -28, 6, 2.4); c.fillRect(-3, -14, 6, 1.4); });
  },
  // Tauwetter: Handschlag auf der Brücke, das Eis bricht auf
  cold0(c) {
    sky(c, ['#4f86a8', '#a9cdd2', '#fbe3b0'], true, 66, 40, 22); c.fillStyle = '#8fb4c0'; poly(c, 0, 62, 0, 44, 20, 34, 40, 50, 58, 62); poly(c, 132, 62, 132, 42, 110, 33, 92, 50, 74, 62); c.fillStyle = IVORY; poly(c, 20, 34, 13, 38, 19, 40, 24, 39, 27, 40); poly(c, 110, 33, 103, 40, 109, 39, 114, 41, 118, 37);
    water(c, 60, '#4f94a8', '#1f5570'); c.fillStyle = '#eaf4f4'; for (const [x, y, q] of [[14, 68, 11], [40, 77, 13], [73, 71, 8], [98, 79, 12], [120, 68, 9], [58, 65, 6]]) { c.fillStyle = 'rgba(12,40,60,.35)'; poly(c, x - q, y + 2, x - q * 0.4, y + 5, x + q, y + 3, x + q * 0.8, y); c.fillStyle = '#eaf4f4'; poly(c, x - q, y, x - q * 0.5, y - 3, x + q * 0.6, y - 2.6, x + q, y + 0.6, x - q * 0.2, y + 3); }
    c.fillStyle = '#3c4a5e'; c.beginPath(); c.moveTo(0, 64); c.lineTo(0, 55); c.quadraticCurveTo(66, 45, W, 55); c.lineTo(W, 64); c.quadraticCurveTo(110, 57, 96, 70); c.lineTo(90, 70); c.quadraticCurveTo(66, 46, 42, 70); c.lineTo(36, 70); c.quadraticCurveTo(22, 57, 0, 64); c.fill();
    for (const d of [-1, 1]) at(c, 66 + d * 9, 51.5, 1, () => { c.fillStyle = INK; c.strokeStyle = INK; c.beginPath(); c.arc(0, -25, 3.8, 0, 7); c.fill(); poly(c, -5, 0, -4.6, -18, -2, -20.6, 3, -20.6, 4.6, -17, 4.4, 0); limb(c, 2.6, 2, -17, 5, -11, 9, -12); c.fillStyle = d < 0 ? '#6fa9cf' : '#ee5a3c'; poly(c, 0.6, -20, 3.6, -20, 3, -11, 0.8, -11); }, d > 0);
    for (const [x, k, d] of [[30, '#6fa9cf', 1], [102, '#ee5a3c', -1]] as const) { c.strokeStyle = INK; limb(c, 1.3, x, 52, x, 18); c.fillStyle = k; c.beginPath(); c.moveTo(x, 19); c.quadraticCurveTo(x + d * 8, 16, x + d * 16, 20); c.lineTo(x + d * 16, 30); c.quadraticCurveTo(x + d * 8, 26, x, 29); c.fill(); }
  },
  // Am Abgrund: rotes Telefon, die Uhr steht kurz vor zwölf
  cold2(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c0b14'); g.addColorStop(1, '#7a2420'); c.fillStyle = g; c.fillRect(0, 0, W, H); blob(c, '#ff5a3c', 98, 32, 54, 0.6); c.fillStyle = 'rgba(12,20,35,.4)'; for (let i = 0; i < 6; i++) c.fillRect(i * 24, 0, 11, 64);
    c.fillStyle = INK; c.beginPath(); c.arc(98, 34, 23, 0, 7); c.fill(); c.fillStyle = IVORY; c.beginPath(); c.arc(98, 34, 20, 0, 7); c.fill(); c.fillStyle = 'rgba(238,90,60,.55)'; c.beginPath(); c.moveTo(98, 34); c.arc(98, 34, 20, -Math.PI / 2 - 0.5, -Math.PI / 2); c.fill(); c.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, q = i % 3 ? 17 : 15; limb(c, i % 3 ? 0.9 : 1.8, 98 + Math.cos(a) * q, 34 + Math.sin(a) * q, 98 + Math.cos(a) * 18.6, 34 + Math.sin(a) * 18.6); } limb(c, 2.6, 98, 34, 95.6, 22.4); c.strokeStyle = '#c8282a'; limb(c, 1.7, 98, 34, 93.6, 18); c.fillStyle = INK; c.beginPath(); c.arc(98, 34, 2.2, 0, 7); c.fill();
    c.fillStyle = '#3a1c1a'; c.fillRect(0, 68, W, 18); c.fillStyle = '#5a2c24'; c.fillRect(0, 66, W, 3);
    at(c, 40, 67, 1, () => { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 1, 28, 3, 0, 0, 7); c.fill(); c.fillStyle = '#e0302c'; c.beginPath(); c.moveTo(-23, 0); c.quadraticCurveTo(-20, -19, -11, -25); c.lineTo(11, -25); c.quadraticCurveTo(20, -19, 23, 0); c.fill(); c.fillStyle = '#b01e20'; c.fillRect(-23, -3, 46, 3); c.fillRect(-12, -29, 4, 6); c.fillRect(8, -29, 4, 6); c.fillStyle = IVORY; c.beginPath(); c.arc(0, -12, 8.6, 0, 7); c.fill(); c.fillStyle = '#b01e20'; for (let i = 0; i < 9; i++) { const a = i * 0.62 - 0.6; c.beginPath(); c.arc(Math.cos(a) * 6, -12 + Math.sin(a) * 6, 1.3, 0, 7); c.fill(); } c.beginPath(); c.arc(0, -12, 2.6, 0, 7); c.fill();
      c.fillStyle = '#ee4438'; c.beginPath(); c.moveTo(-27, -27); c.quadraticCurveTo(-26, -41, 0, -41); c.quadraticCurveTo(26, -41, 27, -27); c.lineTo(15, -27); c.quadraticCurveTo(15, -34, 8, -34.6); c.lineTo(-8, -34.6); c.quadraticCurveTo(-15, -34, -15, -27); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-6, -38.6, 12, 1.1, -0.04, 0, 7); c.fill(); });
    c.strokeStyle = '#ffb45a'; c.lineWidth = 1.2; for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(40, 34, 32 + i * 5, d < 0 ? Math.PI * 1.1 : Math.PI * 1.78, d < 0 ? Math.PI * 1.22 : Math.PI * 1.9); c.stroke(); }
  },
  // Teeküche der Sternwarte: die Mikrowelle als Quelle des Signals, draußen das Teleskop
  bread(c) { // Backstube: Steinofen mit Feuer, davor frische Brote
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a2a20'); g.addColorStop(1, '#8a4a2a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(20,10,10,.28)'; for (let y = 0; y < 60; y += 10) for (let x = (y / 10) % 2 ? -9 : 0; x < W; x += 18) c.fillRect(x, y, 16.6, 8.8);
    c.fillStyle = '#2a1613'; c.beginPath(); c.moveTo(34, 58); c.lineTo(34, 36); c.quadraticCurveTo(66, 2, 98, 36); c.lineTo(98, 58); c.fill();
    blob(c, '#ff8a3a', 66, 50, 34, 0.95); for (const [x, h] of [[52, 18], [62, 27], [73, 22], [82, 15]]) { c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x - 6, 58); c.quadraticCurveTo(x - 5, 58 - h * 0.6, x, 58 - h); c.quadraticCurveTo(x + 6, 58 - h * 0.5, x + 6, 58); c.fill(); }
    c.fillStyle = '#c9a06a'; c.fillRect(0, 58, W, 5); c.fillStyle = '#5b3622'; c.fillRect(0, 63, W, 21);
    for (const [x, y, k] of [[32, 57, 1], [68, 59, 1.15], [104, 57, 1]]) { c.fillStyle = '#c47a35'; c.beginPath(); c.ellipse(x, y, 17 * k, 9 * k, 0, 0, 7); c.fill(); c.fillStyle = '#e2a45a'; c.beginPath(); c.ellipse(x - 1, y - 2, 14 * k, 6 * k, 0, 0, 7); c.fill(); c.strokeStyle = '#8a4e20'; for (const d of [-6, 0, 6]) limb(c, 1.4, x + d - 2, y - 6 * k, x + d + 2, y + 1); }
  },
  oven(c) {
    c.fillStyle = '#26334b'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(8, 12, 44, 38); c.clip(); sky(c, SPACE, false); stars(c); c.fillStyle = '#4c6a86'; c.beginPath(); c.arc(30, 34, 11, 0.5, 3.65); c.fill(); c.strokeStyle = IVORY; limb(c, 1, 29, 35, 36, 25); limb(c, 1.6, 27, 43, 24, 52); c.restore(); c.strokeStyle = IVORY; c.lineWidth = 1.6; c.strokeRect(8, 12, 44, 38); limb(c, 1, 30, 12, 30, 50);
    c.fillStyle = '#5a3a2a'; c.fillRect(0, 63, W, 4); c.fillStyle = '#3a241c'; c.fillRect(0, 67, W, 20);
    c.fillStyle = IVORY; c.beginPath(); c.roundRect(64, 32, 50, 31, 2); c.fill(); blob(c, '#ffb45a', 82, 48, 30, 0.9); c.fillStyle = 'rgba(224,122,44,.9)'; c.fillRect(68, 36, 29, 22); c.fillStyle = INK; c.beginPath(); c.ellipse(82, 55, 9, 1.8, 0, 0, 7); c.fill(); c.fillStyle = IVORY; poly(c, 76, 54, 77, 47, 87, 47, 88, 54); c.fillStyle = '#203a52'; c.fillRect(100, 36, 11, 5); for (let i = 0; i < 6; i++) c.fillRect(100 + (i % 3) * 4, 44 + (i > 2 ? 5 : 0), 2.8, 3);
    c.strokeStyle = GOLD; c.lineWidth = 1.2; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(89, 30, i * 6, Math.PI * 1.25, Math.PI * 1.75); c.stroke(); }
  },
  // Schmuggelkönig: Hut und Zigarre im Lampenlicht, Geldstapel auf dem Tisch
  kingpin(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1024'); g.addColorStop(1, '#4a2230'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,214,140,.22)'; poly(c, 58, 14, 74, 14, 118, 70, 14, 70); c.strokeStyle = INK; limb(c, 1.2, 66, 0, 66, 9); c.fillStyle = GOLD; poly(c, 61, 8, 71, 8, 77, 15, 55, 15);
    c.fillStyle = INK; poly(c, 44, 68, 46, 49, 57, 43, 75, 43, 86, 49, 88, 68); c.beginPath(); c.arc(66, 35, 8, 0, 7); c.fill(); c.beginPath(); c.ellipse(66, 30, 15, 2.8, -0.05, 0, 7); c.fill(); poly(c, 57, 30, 58.6, 21, 66, 22.6, 73.4, 21, 75, 30); c.fillStyle = '#b33a2c'; c.fillRect(57.6, 26.6, 17, 2.4); c.fillStyle = IVORY; poly(c, 61, 43.5, 71, 43.5, 66, 54); c.fillStyle = '#b33a2c'; poly(c, 65, 45, 67, 45, 68, 53, 66, 56, 64, 53);
    c.strokeStyle = '#8a5a34'; limb(c, 1.8, 72, 38, 80, 39.5); blob(c, '#ff7a35', 80.5, 39.5, 4, 1); for (let i = 0; i < 7; i++) blob(c, '#cfc6b2', 82 + Math.sin(i) * 3, 36 - i * 4, 3 + i, 0.28);
    c.fillStyle = '#5a3a2a'; c.beginPath(); c.ellipse(66, 70, 62, 7, 0, 0, 7); c.fill(); c.fillStyle = '#3a241c'; c.fillRect(4, 70, 124, 16); for (const [x, n] of [[24, 4], [36, 6], [98, 5]]) for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#8fd3a2' : '#6fae84'; c.fillRect(x, 66 - i * 2.4, 10, 2.1); }
  },
  // Prozess: Waage über dem Richtertisch, der Hammer liegt bereit
  court(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c2030'); g.addColorStop(1, '#6a4030'); c.fillStyle = g; c.fillRect(0, 0, W, H); blob(c, '#ffd28a', 66, 28, 52, 0.55); c.fillStyle = 'rgba(12,20,35,.35)'; for (let i = 0; i < 7; i++) c.fillRect(6 + i * 19, 8, 7, 60);
    c.strokeStyle = GOLD; c.fillStyle = GOLD; limb(c, 2, 66, 58, 66, 16); limb(c, 1.6, 40, 24, 92, 18); c.beginPath(); c.arc(66, 14.5, 2.6, 0, 7); c.fill(); for (const [x, y] of [[40, 24], [92, 18]]) { limb(c, 0.8, x, y, x - 9, y + 19); limb(c, 0.8, x, y, x + 9, y + 19); c.beginPath(); c.arc(x, y + 18, 10, 0.1, Math.PI - 0.1); c.fill(); } poly(c, 56, 60, 60, 56, 72, 56, 76, 60);
    c.fillStyle = '#d8b24a'; c.fillRect(35, 37, 10, 4); c.fillStyle = IVORY; poly(c, 88, 27, 97, 26, 98, 34, 87, 35);
    c.fillStyle = '#5a3a2a'; c.fillRect(0, 60, W, 5); c.fillStyle = '#3a241c'; c.fillRect(0, 65, W, 20);
    at(c, 104, 55, 1, () => { c.fillStyle = '#8a5a34'; c.fillRect(-7, -5, 14, 9); c.fillStyle = GOLD; c.fillRect(-5, -5, 1.6, 9); c.fillRect(3.4, -5, 1.6, 9); c.strokeStyle = '#8a5a34'; limb(c, 2.4, 0, 2, -19, 5); }, false, -0.16);
  },
  // Wunderpille: große Kapsel vor dem Kreuz, davor das Fläschchen
  pill(c) {
    sky(c, SEA, false); blob(c, '#d9f2ea', 66, 40, 60, 0.6); c.fillStyle = 'rgba(244,239,227,.35)'; c.fillRect(57, 10, 18, 58); c.fillRect(37, 30, 58, 18);
    at(c, 70, 40, 1, () => { c.fillStyle = '#ee5a3c'; c.beginPath(); c.arc(-14, 0, 11, Math.PI / 2, Math.PI * 1.5); c.lineTo(0, -11); c.lineTo(0, 11); c.fill(); c.fillStyle = IVORY; c.beginPath(); c.arc(14, 0, 11, -Math.PI / 2, Math.PI / 2); c.lineTo(0, 11); c.lineTo(0, -11); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(-18, -7.4, 33, 3, 1.5); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.roundRect(-25, -11, 50, 22, 11); c.stroke(); }, false, -0.5);
    c.fillStyle = '#17324a'; c.fillRect(0, 67, W, 20); at(c, 26, 67, 1, () => { c.fillStyle = '#c98a4a'; c.beginPath(); c.roundRect(-9, -25, 18, 25, 2.5); c.fill(); c.fillStyle = IVORY; c.fillRect(-7, -31, 14, 6); c.fillRect(-9, -18, 18, 11); c.fillStyle = '#ee5a3c'; c.fillRect(-1.4, -17, 2.8, 9); c.fillRect(-4.5, -13.9, 9, 2.8); });
    for (const [x, k] of [[106, '#ee5a3c'], [116, IVORY], [112, GOLD]] as const) { c.fillStyle = k; c.beginPath(); c.ellipse(x, 64.6 - (x === 112 ? 4 : 0), 4.6, 2.4, 0, 0, 7); c.fill(); }
  },
  // Finale: Elfmeter im Flutlicht
  penalty(c) {
    sky(c, ['#0d1830', '#27406e', '#5b87a0'], false); for (const x of [14, 118]) { c.strokeStyle = INK; limb(c, 1.6, x, 50, x, 12); c.fillStyle = IVORY; c.fillRect(x - 6, 8, 12, 6); blob(c, '#fff0c8', x, 11, 26, 0.75); }
    c.fillStyle = '#1b2740'; c.fillRect(0, 34, W, 18); for (let i = 0; i < 120; i++) { c.fillStyle = [GOLD, IVORY, '#7fb2c9', '#d2553f'][i % 4]; c.globalAlpha = 0.6; c.fillRect((i * 13.7) % W, 35 + ((i * 7.3) % 15), 1.5, 1.7); } c.globalAlpha = 1;
    c.fillStyle = '#3f8055'; c.fillRect(0, 51, W, 34); c.fillStyle = '#4a9062'; for (let i = 0; i < 4; i++) poly(c, i * 36, 51, i * 36 + 18, 51, i * 40 + 14, 84, i * 40 - 8, 84);
    c.strokeStyle = 'rgba(244,239,227,.4)'; for (let i = 0; i <= 12; i++) limb(c, 0.4, 68 + i * 3.8, 27, 68 + i * 3.8, 54); for (let i = 0; i < 7; i++) limb(c, 0.4, 68, 28 + i * 4, 114, 28 + i * 4); c.strokeStyle = IVORY; limb(c, 1.9, 67, 55, 67, 26, 115, 26, 115, 55);
    at(c, 96, 45, 0.62, () => { c.fillStyle = INK; c.strokeStyle = INK; c.beginPath(); c.arc(12, -9, 4, 0, 7); c.fill(); limb(c, 6, 9, -4, -4, 5); limb(c, 3, 9, -5, 20, -14); limb(c, 3, 9, -2, 19, -8); limb(c, 3.4, -4, 5, -15, 5); limb(c, 3.4, -4, 5, -11, 13); }); c.fillStyle = IVORY; c.beginPath(); c.arc(80, 34, 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(244,239,227,.5)'; limb(c, 0.9, 46, 65, 76, 37);
    at(c, 34, 69, 0.95, () => { c.strokeStyle = INK; c.fillStyle = INK; c.beginPath(); c.arc(-1, -27, 4, 0, 7); c.fill(); limb(c, 6, -1, -21, -4, -11); limb(c, 3.6, -4, -10, -7, -4, -5, 3); limb(c, 3.6, -4, -10, 4, -7, 11, -3); limb(c, 2.8, -1, -20, -10, -15); limb(c, 2.8, -1, -20, 8, -20); });
  },
  // Bitte eines Vasallen: Dorf mit Baugerüst links, Bote mit Schriftrolle vor dem Banner des Schutzherrn
  patron(c) {
    sky(c, DAY, true, 70, 36, 18); c.save(); c.translate(0, -9); c.fillStyle = '#6d93a0'; poly(c, 0, 62, 20, 46, 42, 56, 66, 44, 96, 58, 132, 48, 132, 96, 0, 96);
    for (const [x, h] of [[8, 9], [22, 13], [37, 8]]) { c.fillStyle = '#203a52'; c.fillRect(x, 66 - h, 11, h); poly(c, x - 2, 66 - h, x + 5.5, 58 - h, x + 13, 66 - h); c.fillStyle = GOLD; c.fillRect(x + 4, 62 - h * 0.4, 2.4, 3); }
    c.strokeStyle = '#c98a4a'; for (const x of [50, 57, 64]) limb(c, 1, x, 67, x, 38); for (const y of [40, 49, 58]) limb(c, 1, 48, y, 66, y); limb(c, 0.8, 50, 58, 57, 49); limb(c, 0.8, 57, 49, 64, 40);
    ground(c, 66); c.fillRect(0, 80, W, 16);
    c.strokeStyle = INK; limb(c, 2, 112, 68, 112, 16); c.fillStyle = GOLD; c.beginPath(); c.arc(112, 15, 2, 0, 7); c.fill(); c.fillStyle = '#27406e'; poly(c, 100, 21, 124, 21, 124, 48, 112, 55, 100, 48); c.strokeStyle = GOLD; limb(c, 1.6, 98, 20.6, 126, 20.6); c.lineWidth = 1; c.beginPath(); c.arc(112, 34, 6, 0, 7); c.stroke(); limb(c, 1, 112, 26, 112, 43);
    c.fillStyle = INK; c.strokeStyle = INK; c.beginPath(); c.arc(100, 39.5, 4.1, 0, 7); c.fill(); poly(c, 93, 67, 94, 47.5, 97, 44.5, 103, 44.5, 106, 47.5, 107, 67); limb(c, 2.6, 96, 49, 92, 53);
    c.beginPath(); c.arc(80, 43, 3.8, 0, 7); c.fill(); poly(c, 74, 67, 75, 50, 78, 47.5, 82, 47.5, 85, 50, 86, 67); limb(c, 2.6, 82, 51, 87, 54, 90, 52); c.fillStyle = IVORY; c.fillRect(88, 46.5, 5, 7.5); c.fillStyle = GOLD; c.fillRect(87.2, 46, 6.6, 1.1); c.fillRect(87.2, 53.6, 6.6, 1.1); c.restore();
  },

  inf(c) { sky(c, DUSK); ground(c, 74); for (const [x, p, s] of [[34, 0, 0.9], [66, 0, 2.3], [98, 1, 0]]) at(c, x, 76, 0.86, () => soldier(c, INK, s, p)); },
  mtn(c) { sky(c, DAY, true, 98, 30, 17); c.fillStyle = '#5f7f8d'; poly(c, 0, 84, 0, 52, 26, 22, 48, 48, 74, 10, 108, 52, 132, 36, 132, 84); c.fillStyle = IVORY; poly(c, 74, 10, 63, 26, 71, 24, 76, 30, 82, 23, 87, 26); poly(c, 26, 22, 18, 32, 25, 31, 30, 34, 34, 31); c.fillStyle = INK; poly(c, 0, 84, 0, 80, 60, 70, 100, 56, 132, 48, 132, 84); at(c, 62, 71, 0.72, () => soldier(c, INK, 1.2, 0)); at(c, 100, 58, 0.72, () => soldier(c, INK, 2.2, 2, 1)); },
  art(c) { sky(c, DUSK, true, 60, 56, 27); ground(c, 74); at(c, 50, 76, 1.02, () => howitzer(c, INK, RIM, 0)); c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', 122, 5, 24, 0.8); blob(c, '#ffe7b0', 122, 5, 11, 1); c.globalCompositeOperation = 'source-over'; at(c, 22, 76, 0.62, () => soldier(c, INK, 0.5, 1)); },
  // Putsch: Panzer vor dem Parlament bei Nacht, Scheinwerfer auf der Kuppel
  putsch(c) {
    sky(c, NIGHT, true, 84, 40, 21);
    c.fillStyle = 'rgba(255,226,170,.16)'; poly(c, 28, 66, 58, 0, 76, 0); poly(c, 130, 66, 86, 0, 104, 0);
    const wall = '#3a2436', lit = '#6d4148', win = '#ffd48a';
    c.fillStyle = wall; c.fillRect(40, 45, 88, 24); c.fillStyle = lit; c.fillRect(40, 44, 88, 1.6); c.fillStyle = win; for (const x of [44, 51, 113, 120]) for (const y of [49, 56.5]) c.fillRect(x, y, 3.4, 4.6);
    c.fillStyle = wall; c.fillRect(72, 32, 24, 7); c.beginPath(); c.ellipse(84, 33, 11, 9.5, 0, Math.PI, 0); c.fill(); c.fillRect(83, 20, 2, 5); c.strokeStyle = lit; c.lineWidth = 0.7; for (const r of [3.6, 7.6]) { c.beginPath(); c.ellipse(84, 33, r, 9.5, 0, Math.PI, 0); c.stroke(); }
    c.fillStyle = '#4a2d3c'; poly(c, 61, 45, 84, 37, 107, 45); c.fillRect(63, 45, 42, 24); c.fillStyle = '#1d1220'; c.fillRect(65, 48, 38, 20); c.fillStyle = '#a56a55'; for (let x = 65; x < 104; x += 6.2) c.fillRect(x, 47.5, 2.4, 20);
    ground(c, 67, '#1c1420'); at(c, 119, 70, 0.34, () => tank(c, '#241828', RIM), true);
    ground(c, 73); at(c, 63, 74, 0.6, () => tank(c, INK, RIM)); for (const [x, y] of [[91, 74], [98, 75], [105, 74.4]]) at(c, x, y, 0.24, () => soldier(c, INK, 0, 0));
  },
  // Neue Weltordnung: der Herrscher allein nachts vor der leuchtenden Weltkarte
  worldmap(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070d1b'); g.addColorStop(1, '#182440'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    blob(c, '#8fb7d6', 66, 36, 74, 0.34); c.fillStyle = '#10223c'; c.fillRect(11, 8, 110, 54);
    c.save(); c.beginPath(); c.rect(11, 8, 110, 54); c.clip();
    c.strokeStyle = 'rgba(143,183,214,.22)'; for (let x = 21; x < 121; x += 11) limb(c, 0.35, x, 8, x, 62); for (let y = 17; y < 62; y += 9) limb(c, 0.35, 11, y, 121, y);
    c.fillStyle = '#6f97b5'; poly(c, 15, 17, 26, 14, 39, 14, 45, 20, 39, 26, 35, 31, 31, 33, 34, 38, 30, 37, 25, 31, 22, 24, 16, 21); poly(c, 44, 11, 53, 10, 51, 16, 47, 18);
    poly(c, 35, 38, 42, 38, 48, 43, 45, 50, 40, 55, 38, 61, 35, 54, 33, 44); poly(c, 88, 36, 92, 38, 97, 42, 92, 41); poly(c, 97, 46, 105, 44, 110, 51, 105, 56, 97, 54);
    c.fillStyle = GOLD; poly(c, 58, 24, 60, 18, 66, 13, 78, 14, 92, 11, 110, 14, 116, 17, 107, 21, 104, 28, 98, 31, 94, 37, 91, 32, 86, 38, 82, 31, 77, 30, 74, 34, 70, 28, 64, 27);
    poly(c, 58, 29, 70, 30, 73, 36, 78, 37, 72, 45, 70, 53, 66, 55, 64, 44, 57, 39, 55, 34);
    c.strokeStyle = 'rgba(16,34,60,.7)'; limb(c, 0.6, 72, 14, 74, 21, 71, 28); limb(c, 0.6, 74, 21, 86, 22, 91, 32); limb(c, 0.6, 86, 22, 92, 12); limb(c, 0.6, 60, 36, 72, 37); limb(c, 0.6, 65, 47, 71, 46);
    blob(c, '#fff0c0', 74, 24, 15, 0.55); c.restore();
    c.strokeStyle = GOLD; c.lineWidth = 0.9; c.strokeRect(11, 8, 110, 54); c.fillStyle = '#0a101e'; c.fillRect(0, 69, W, 16); blob(c, '#e6b93f', 66, 71, 44, 0.2);
    c.fillStyle = INK; poly(c, 53, 84, 54, 61, 58, 56, 64, 54, 68, 54, 74, 56, 78, 61, 79, 84); c.beginPath(); c.arc(66, 47.5, 6, 0, 7); c.fill(); c.fillRect(63.6, 51, 4.8, 5);
    c.strokeStyle = RIM; limb(c, 0.7, 53.6, 74, 54.2, 61, 58, 56.4, 63, 54.4); limb(c, 0.7, 78.4, 74, 77.8, 61, 74, 56.4, 69, 54.4); c.lineWidth = 0.7; c.beginPath(); c.arc(66, 47.5, 6, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
  },
  // Das Weltbündnis marschiert auf: viele Flaggen, Panzer und Flugzeuge vor rotem Himmel
  allies(c) {
    sky(c, ['#2a0f1c', '#9a2f2a', '#f0934e'], true, 66, 50, 24);
    for (const [x, y, k] of [[24, 14, 0.2], [38, 9, 0.24], [54, 15, 0.2], [96, 11, 0.22], [112, 17, 0.18]]) at(c, x, y, k, () => jet(c, '#1c0d18'));
    ground(c, 62, '#4a1b22'); for (let i = 0; i < 16; i++) at(c, 5 + i * 8.2, 64, 0.22, () => soldier(c, '#331320', 0, 0));
    const flags = [['#3f6fa8', IVORY, '#c65a3c'], ['#2f7a55', IVORY, GOLD], ['#c65a3c', GOLD, '#c65a3c'], ['#8fb7d6', IVORY, '#8fb7d6'], [GOLD, '#2c4a7a', GOLD], ['#2c4a7a', '#c65a3c', IVORY], ['#7ec89a', IVORY, '#2c4a7a']];
    flags.forEach((f, i) => { const x = 9 + i * 18, y = 25 + Math.abs(i - 3) * 2.2; c.fillStyle = '#1a0d16'; c.fillRect(x, y - 2, 1.1, 46); f.forEach((col, k) => { c.fillStyle = col; const h = 3.2, t = y + k * h; c.beginPath(); c.moveTo(x + 1.1, t); c.quadraticCurveTo(x + 5, t - 2, x + 8, t); c.quadraticCurveTo(x + 11, t + 2, x + 14.5, t); c.lineTo(x + 14.5, t + h); c.quadraticCurveTo(x + 11, t + h + 2, x + 8, t + h); c.quadraticCurveTo(x + 5, t + h - 2, x + 1.1, t + h); c.fill(); }); });
    ground(c, 71, '#1d0f1a'); for (const x of [24, 66, 108]) at(c, x, 74, 0.44, () => tank(c, INK, RIM));
    c.fillStyle = INK; c.fillRect(0, 77, W, 8);
  },
  // Weltfrieden: runder Tisch im Morgenlicht, in der Mitte der Vertrag
  roundtable(c) {
    sky(c, ['#4a6d8c', '#d9a877', '#ffe9b8'], true, 66, 34, 17); c.fillStyle = 'rgba(70,62,84,.55)'; for (let i = 0; i < 18; i++) c.fillRect(i * 7.5, 40 - ((i * 7) % 5) * 2, 6.4, 14);
    c.fillStyle = '#3b3046'; c.fillRect(0, 0, W, 5); for (const x of [0, 30, 61, 96, 126]) c.fillRect(x + (x === 61 ? 3 : 0), 0, x === 61 ? 2 : 6, 52); c.fillStyle = '#58455a'; c.fillRect(0, 50, W, 34); c.fillStyle = 'rgba(255,226,170,.2)'; poly(c, 38, 50, 94, 50, 118, 84, 14, 84);
    const sit = (x: number, y: number, k: number, tie: string, back: boolean) => at(c, x, y, k, () => { c.fillStyle = INK; poly(c, -8, 10, -7.4, -4, -3, -7, 3, -7, 7.4, -4, 8, 10); c.beginPath(); c.arc(0, -12, 4.4, 0, 7); c.fill(); if (!back) { c.fillStyle = IVORY; poly(c, -2.4, -7, 2.4, -7, 0, -1); c.fillStyle = tie; poly(c, -0.9, -6.6, 0.9, -6.6, 0, -0.6); } });
    const ties = ['#c65a3c', '#3f7a86', GOLD, '#7ec89a', '#8fb7d6', '#c65a3c', GOLD];
    ties.forEach((t, i) => { const a = (i - 3) / 3; sit(66 + a * 46, 50 + a * a * 6, 0.8, t, false); });
    c.fillStyle = '#4a2c20'; c.beginPath(); c.ellipse(66, 66, 59, 13, 0, 0, 7); c.fill(); c.fillStyle = '#8a5736'; c.beginPath(); c.ellipse(66, 63.6, 59, 12.4, 0, 0, 7); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 0.7; c.beginPath(); c.ellipse(66, 63.6, 54, 10.4, 0, 0, 7); c.stroke();
    for (let i = 0; i < 7; i++) { const a = (i - 3) / 3, x = 66 + a * 40, y = 56.6 + a * a * 3.6; c.fillStyle = '#2a1a16'; c.fillRect(x, y - 5, 0.6, 5); c.fillStyle = ties[i]; c.fillRect(x + 0.6, y - 5, 4, 2.6); }
    blob(c, '#fff3cf', 66, 64, 20, 0.65); c.fillStyle = IVORY; poly(c, 57, 60, 75, 60, 78, 69, 54, 69); c.strokeStyle = '#8a7a5c'; for (const y of [62, 63.8, 65.6]) limb(c, 0.45, 60, y, 72, y); c.fillStyle = '#c65a3c'; c.beginPath(); c.ellipse(72, 67, 1.7, 1.2, 0, 0, 7); c.fill();
    for (const x of [20, 112]) sit(x, 80, 1.15, IVORY, true);
  },
  // Welthandel: goldene Hafenstadt mit Hochhäusern, Kränen und Frachtern
  goldport(c) {
    sky(c, ['#3a2c4c', '#d08a45', '#ffe08a'], true, 60, 40, 21);
    const tower = (x: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, 56 - h, w, h); c.fillStyle = '#ffe9a8'; for (let r = 0; r * 4 < h - 5; r++) for (let q = 0; q * 3 < w - 2; q++) if ((r * 3 + q * 5 + (x | 0)) % 4) c.fillRect(x + 1.2 + q * 3, 59 - h + r * 4, 1.4, 2); };
    for (let i = 0; i < 14; i++) tower(i * 9.6, 8, 14 + ((i * 11) % 7) * 2.4, '#a8713c');
    for (const [x, w, h] of [[8, 9, 30], [22, 8, 38], [35, 11, 28], [51, 8, 44], [63, 10, 34], [76, 7, 26]]) tower(x, w, h, '#5a3626');
    c.fillStyle = '#5a3626'; poly(c, 51, 12, 55, 4, 59, 12); poly(c, 22, 18, 30, 18, 30, 14);
    water(c, 56, '#d79a4c', '#3a2230'); c.fillStyle = 'rgba(255,233,168,.55)'; for (let i = 0; i < 15; i++) c.fillRect(48 + ((i * 7.7) % 24), 58 + i * 1.7, 5 + (i % 4) * 2, 0.7);
    for (const x of [92, 111]) { c.strokeStyle = INK; limb(c, 1.6, x, 57, x, 24); limb(c, 1.6, x + 9, 57, x + 9, 24); limb(c, 0.8, x, 45, x + 9, 34, x, 34, x + 9, 45); limb(c, 1.8, x - 15, 24, x + 13, 24); limb(c, 0.7, x - 14, 24, x + 4, 14, x + 12, 24); limb(c, 1.2, x + 4, 24, x + 4, 14); limb(c, 0.5, x - 9, 24, x - 9, 33); c.fillStyle = GOLD; c.fillRect(x - 12, 33, 6, 3.4); }
    c.fillStyle = INK; c.fillRect(86, 55.5, 46, 3);
    const ship = (x: number, y: number, k: number, flip = false) => at(c, x, y, k, () => { c.fillStyle = INK; poly(c, -30, -5, 32, -6, 26, 7, -26, 7); c.fillRect(-26, -20, 9, 15); c.fillRect(-23, -26, 3, 6); c.fillStyle = '#ffe9a8'; c.fillRect(-24.5, -17, 6, 1.6); for (let i = 0; i < 6; i++) for (let r = 0; r < 2 + (i % 2); r++) { c.fillStyle = ['#c65a3c', GOLD, '#3f7a86', IVORY][(i + r * 3) % 4]; c.fillRect(-14 + i * 6.6, -9.6 - r * 4.2, 6, 3.7); } c.fillStyle = 'rgba(255,240,205,.6)'; c.fillRect(-32, 7, 62, 0.8); }, flip);
    ship(94, 66, 0.52, true); ship(38, 74, 0.92);
  },
  // Helena Voss' Yacht: Sie liegt genau auf der goldenen Linie
  yacht(c) {
    sky(c, ['#131a3a', '#5b4a76', '#e0a58c'], true, 70, 42, 22); c.strokeStyle = GOLD; c.lineWidth = 1.1; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, 56); c.stroke();
    water(c, 55, '#4b4a72', '#0f1a33'); c.strokeStyle = 'rgba(230,185,63,.55)'; c.lineWidth = 1; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(70 - 2 - (i % 3), 63 + i * 2.4); c.lineTo(70 + 2 + ((i * 2) % 3), 63 + i * 2.4); c.stroke(); }
    c.fillStyle = 'rgba(255,220,160,.35)'; for (let i = 0; i < 12; i++) c.fillRect(44 + ((i * 17) % 62), 62 + (i % 5) * 2.6, 5, 0.7);
    c.fillStyle = IVORY; poly(c, 36, 50, 112, 48, 101, 61, 42, 61); c.fillStyle = '#b9b4c4'; poly(c, 41, 57.5, 104, 57.5, 101, 61, 42, 61);
    c.fillStyle = '#e4dfd6'; poly(c, 44, 50, 46, 43, 88, 43, 95, 49); c.fillStyle = IVORY; poly(c, 51, 43, 53, 37, 78, 37, 84, 43); c.fillStyle = '#22294a'; poly(c, 47.6, 48, 48.6, 45, 87, 45, 91, 48); poly(c, 54.4, 41.6, 55.4, 38.8, 77, 38.8, 80, 41.6);
    c.fillStyle = '#ffd48a'; for (let i = 0; i < 6; i++) c.fillRect(50 + i * 6, 45.6, 3.4, 1.8); c.strokeStyle = IVORY; limb(c, 1, 62, 37, 60, 29); limb(c, 0.7, 58, 31, 64, 31); c.fillStyle = GOLD; c.fillRect(36, 50.6, 75, 0.8);
  },
  tank(c) { sky(c, DUSK, true, 48, 50, 28); ground(c, 74); at(c, 116, 74, 0.42, () => hedgehog(c, INK)); at(c, 54, 77, 0.94, () => tank(c, INK, RIM)); },
  fleet(c) { sky(c, SEA, true, 94, 44, 24); water(c, 62, '#2a5a6b', '#06131d'); at(c, 64, 66, 0.42, () => warship(c, INK, RIM)); water(c, 68, '#0f3040', '#04101a'); },
  air(c) { sky(c, NIGHT, true, 34, 56, 22); for (const [x, y, s] of [[78, 32, 0.85], [44, 18, 0.5], [40, 48, 0.5]]) { c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a45', x - 48 * s, y, 11 * s, 1); c.globalCompositeOperation = 'source-over'; at(c, x, y, s, () => jet(c, INK), false, -0.08); } ground(c, 78); },
  missile(c) { sky(c, NIGHT, false); stars(c); for (let i = 0; i < 16; i++) blob(c, '#e9d3b8', 22 + i * 2.5 + Math.sin(i) * 2, 80 - i * 2.6, 17 - i * 0.8, 0.42); ground(c, 78);
    c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a45', 60, 42, 24, 1); c.globalCompositeOperation = 'source-over';
    at(c, 82, 25, 1.25, () => {
      c.fillStyle = '#ffd36b'; poly(c, -21, -3.4, -36, 0, -21, 3.4); c.fillStyle = '#fff4d0'; poly(c, -21, -1.7, -29, 0, -21, 1.7);
      c.fillStyle = '#ee5a3c'; poly(c, -9, -4, -21, -11, -21, -4); poly(c, -9, 4, -21, 11, -21, 4); poly(c, 9, -4, 4, -8, 3, -4); poly(c, 9, 4, 4, 8, 3, 4);
      c.fillStyle = IVORY; c.fillRect(-21, -4, 36, 8); c.fillStyle = 'rgba(40,40,70,.28)'; c.fillRect(-21, 1, 36, 3); c.fillStyle = INK; c.fillRect(-12, -4, 2.4, 8); c.fillRect(8, -4, 1.4, 8);
      c.fillStyle = '#ee5a3c'; c.beginPath(); c.moveTo(15, -4); c.quadraticCurveTo(24, -3, 28, 0); c.quadraticCurveTo(24, 3, 15, 4); c.fill();
    }, false, -0.72); },
  nuke(c) { sky(c, ['#1a0f1c', '#7a2f2a', '#f5a44e'], false); blob(c, '#ffe7b0', 66, 62, 60, 0.8); for (let i = 0; i < 9; i++) blob(c, '#b84a2c', 66 + (i % 2 ? 1 : -1) * i * 0.8, 72 - i * 4.6, 11 - Math.abs(4 - i) * 0.9, 0.75); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.28; blob(c, i % 2 ? '#d9603c' : '#f2a65a', 66 + Math.cos(a) * 23, 25 + Math.sin(a) * 9, 14, 0.85); } blob(c, '#fff0c8', 66, 22, 18, 0.8); blob(c, '#e9b07a', 66, 76, 46, 0.35); ground(c, 77); },

  expo(c) { sky(c, DAY, true, 24, 28, 12); ground(c, 74, '#274a4c'); c.strokeStyle = '#17324a'; c.lineWidth = 1.3; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(76, 72, Math.abs(i) * 9.4, 48, 0, Math.PI, 2 * Math.PI); c.stroke(); } for (const y of [36, 46, 57]) { const q = 37.6 * Math.sqrt(1 - ((72 - y) / 48) ** 2); limb(c, 1.1, 76 - q, y, 76 + q, y); } c.fillStyle = 'rgba(244,239,227,.35)'; c.beginPath(); c.ellipse(76, 72, 37.6, 48, 0, Math.PI, 2 * Math.PI); c.fill(); for (const [x, k] of [[12, '#ee5a3c'], [22, GOLD], [32, IVORY]] as const) { c.strokeStyle = '#17324a'; limb(c, 1, x, 75, x, 46); c.fillStyle = k; poly(c, x, 46, x + 8, 49, x, 53); } },
  canal(c) { sky(c, DAY, true, 102, 26, 11); c.fillStyle = '#5b7b68'; c.fillRect(0, 46, W, 40); c.fillStyle = '#2d6f86'; poly(c, 58, 46, 74, 46, 122, 84, 10, 84); c.fillStyle = '#22404d'; poly(c, 58, 46, 10, 84, 0, 84, 0, 78, 52, 46); poly(c, 74, 46, 122, 84, 132, 84, 132, 78, 80, 46); at(c, 66, 72, 0.86, () => { c.fillStyle = INK; poly(c, -20, -4, 20, -4, 15, 10, -15, 10); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ee5a3c', GOLD, '#8fd3a2', IVORY][i]; c.fillRect(-16 + i * 8, -13, 7, 9); c.fillStyle = [GOLD, IVORY, '#ee5a3c', '#7fb2c9'][i]; c.fillRect(-16 + i * 8, -22, 7, 8.4); } }); },
  seedvault(c) { sky(c, ['#0c1830', '#25506b', '#a7cbd0'], false); for (let i = 0; i < 12; i++) blob(c, '#7be0b4', 10 + i * 11, 18 + Math.sin(i * 0.8) * 7, 13, 0.35); c.fillStyle = '#dfe9ec'; poly(c, 0, 84, 0, 58, 40, 40, 84, 52, 132, 34, 132, 84); c.fillStyle = '#22364f'; poly(c, 54, 78, 54, 30, 78, 26, 82, 78); c.fillStyle = '#7be0d8'; poly(c, 58, 44, 58, 34, 75, 31, 76, 44); c.fillStyle = GOLD; c.fillRect(63, 56, 10, 22); blob(c, '#f3d37b', 68, 68, 18, 0.5); },
  memorial(c) { sky(c, DAY, true, 66, 46, 28); ground(c, 74, '#14283a'); c.fillStyle = '#14283a'; c.fillRect(44, 68, 44, 8); c.fillRect(50, 62, 32, 7); poly(c, 62, 62, 64, 18, 66, 12, 68, 18, 70, 62); c.fillStyle = IVORY; at(c, 90, 26, 0.9, () => { poly(c, -12, 2, -2, -1, 4, -12, 8, -2, 15, -3, 8, 4, -2, 6); }); at(c, 36, 34, 0.65, () => { poly(c, -12, 2, -2, -1, 4, -12, 8, -2, 15, -3, 8, 4, -2, 6); }); },
  accelerator(c) { sky(c, SPACE, false); c.lineWidth = 7; c.strokeStyle = '#22405f'; c.beginPath(); c.ellipse(66, 44, 48, 25, 0, 0, 7); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#7fd4ff'; c.beginPath(); c.ellipse(66, 44, 48, 25, 0, 0, 7); c.stroke(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = i * 0.449; c.strokeStyle = i % 3 ? 'rgba(255,214,120,.8)' : 'rgba(127,212,255,.8)'; limb(c, 0.9, 66, 44, 66 + Math.cos(a) * (16 + (i % 4) * 6), 44 + Math.sin(a) * (10 + (i % 3) * 5)); } blob(c, '#ffe7b0', 66, 44, 20, 1); c.globalCompositeOperation = 'source-over'; },
  skycity(c) { sky(c, DUSK, true, 34, 34, 15); c.fillStyle = '#5b3a4b'; for (let i = 0; i < 15; i++) c.fillRect(i * 9.2, 62 - ((i * 7) % 5) * 4, 8, 40); c.fillStyle = INK; poly(c, 72, 84, 75, 40, 79, 10, 80, 2, 81, 10, 85, 40, 88, 84); poly(c, 88, 84, 90, 34, 96, 28, 102, 34, 104, 84); poly(c, 54, 84, 55, 46, 64, 40, 69, 46, 70, 84); c.fillRect(64, 50, 32, 3); c.fillStyle = GOLD; for (let i = 0; i < 34; i++) c.fillRect([58, 64, 78, 82, 93, 99][i % 6], 38 + ((i * 5) % 44), 1.7, 2.2); },
  dome(c) { sky(c, NIGHT, false); ground(c, 74); at(c, 66, 74, 1, () => { c.fillStyle = INK; for (const [x, w, h] of [[-26, 10, 16], [-14, 9, 24], [-3, 12, 18], [11, 9, 28], [22, 9, 14]]) c.fillRect(x, -h, w, h); }); const g = c.createRadialGradient(66, 74, 28, 66, 74, 56); g.addColorStop(0, 'rgba(127,212,255,0)'); g.addColorStop(1, 'rgba(127,212,255,.42)'); c.fillStyle = g; c.beginPath(); c.arc(66, 74, 54, Math.PI, 0); c.fill(); c.strokeStyle = '#a8e2ff'; c.lineWidth = 1.5; c.beginPath(); c.arc(66, 74, 54, Math.PI, 0); c.stroke(); for (const [x, y] of [[29, 34], [100, 31]]) { c.strokeStyle = 'rgba(255,200,140,.7)'; limb(c, 1.4, x + (x < 60 ? -20 : 20), y - 28, x, y); blob(c, '#ffb050', x, y, 13, 1); } },
  telescope(c) { sky(c, SPACE, false); stars(c); c.fillStyle = '#2d6f86'; c.beginPath(); c.arc(16, 96, 46, 0, 7); c.fill(); c.strokeStyle = '#8fd0dc'; c.lineWidth = 1.4; c.beginPath(); c.arc(16, 96, 46.6, 0, 7); c.stroke(); at(c, 80, 40, 1, () => { c.fillStyle = '#8fa3b8'; poly(c, -34, 20, 34, 20, 24, 27, -24, 27); c.strokeStyle = '#8fa3b8'; limb(c, 1.2, -16, 14, 0, -24, 16, 14); c.fillStyle = GOLD; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { if (Math.abs(q + r) > 2 || (!q && !r)) continue; const x = (q + r / 2) * 9.4, y = r * 8.1; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + 4.9 * Math.cos(k * 1.047 + 0.524), y + 4.9 * Math.sin(k * 1.047 + 0.524)); c.fill(); } }, false, -0.35); },

  // Gebäude
  factory(c) { sky(c, DUSK, true, 100, 44, 20); for (const [x, y] of [[24, 14], [44, 20]]) for (let i = 0; i < 6; i++) blob(c, '#2a2430', x + i * 7, y - i * 2.4, 7 + i * 1.8, 0.4); ground(c, 74); c.fillStyle = INK; poly(c, 18, 76, 20, 18, 28, 18, 30, 76); poly(c, 38, 76, 40, 25, 47, 25, 49, 76); poly(c, 50, 78, 50, 50, 68, 38, 68, 50, 86, 38, 86, 50, 104, 38, 104, 50, 120, 40, 120, 78); c.fillStyle = '#ee5a3c'; c.fillRect(20, 23, 8.4, 3); c.fillRect(40, 30, 7.4, 3); c.fillStyle = GOLD; for (let i = 0; i < 6; i++) c.fillRect(56 + i * 10.5, 58, 6, 7); },
  barracks(c) { sky(c, DUSK, true, 30, 44, 20); ground(c, 74); c.fillStyle = INK; poly(c, 44, 78, 44, 52, 54, 40, 122, 40, 128, 52, 128, 78); c.fillStyle = '#26334b'; poly(c, 44, 52, 54, 40, 122, 40, 128, 52); c.fillStyle = GOLD; for (let i = 0; i < 6; i++) c.fillRect(51 + i * 12.6, 58, 6, 8); limb(c, 1.6, 84, 40, 84, 10); c.fillStyle = '#ee5a3c'; poly(c, 85, 10, 106, 13, 102, 18, 106, 24, 85, 22); for (const x of [12, 25, 38]) at(c, x, 77, 0.62, () => soldier(c, INK, 0, 0)); },
  fort(c) { sky(c, NIGHT, true, 66, 34, 20); ground(c, 72); c.fillStyle = INK; const wall = (x: number, w: number, y: number) => { c.fillRect(x, y, w, 80 - y); for (let q = x; q < x + w - 2; q += 7) c.fillRect(q, y - 5, 4.4, 6); }; wall(8, 116, 52); wall(14, 22, 34); wall(96, 22, 34); wall(50, 32, 42); c.fillStyle = '#7a3a34'; c.beginPath(); c.moveTo(59, 80); c.lineTo(59, 64); c.arc(66, 64, 7, Math.PI, 0); c.lineTo(73, 80); c.fill(); c.fillStyle = GOLD; for (const x of [22, 27, 104, 109]) c.fillRect(x, 44, 2, 6); c.fillStyle = INK; limb(c, 4, 36, 47, 47, 42); limb(c, 4, 96, 47, 86, 42); },
  university(c) { sky(c, DAY, true, 104, 26, 13); ground(c, 74, '#274a4c'); c.fillStyle = '#17324a'; c.fillRect(20, 50, 92, 28); c.beginPath(); c.ellipse(66, 38, 21, 21, 0, Math.PI, 0); c.fill(); c.fillRect(45, 37, 42, 8); limb(c, 2, 66, 18, 66, 8); poly(c, 36, 52, 66, 40, 96, 52); c.fillStyle = IVORY; for (let i = 0; i < 6; i++) c.fillRect(40 + i * 9.6, 54, 4, 20); c.fillRect(36, 50.5, 60, 2.6); c.fillRect(34, 74, 64, 3); c.fillStyle = GOLD; for (const x of [25, 101]) for (const y of [56, 66]) c.fillRect(x, y, 5, 6); },
  port(c) { sky(c, SEA, true, 34, 38, 19); water(c, 60, '#2a5a6b', '#06131d'); at(c, 38, 66, 0.95, () => { c.fillStyle = INK; poly(c, -34, -6, 28, -6, 22, 7, -30, 7); c.fillRect(-32, -19, 9, 14); for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { c.fillStyle = ['#ee5a3c', GOLD, '#7fb2c9', IVORY, '#8fd3a2'][(i + k * 2) % 5]; c.fillRect(-20 + i * 9, -13 - k * 7, 8.2, 6.4); } }); c.fillStyle = INK; c.fillRect(84, 66, 50, 20); c.strokeStyle = INK; for (const x of [92, 114]) limb(c, 3, x, 68, x, 22); limb(c, 3, 52, 22, 128, 22); limb(c, 1.6, 103, 8, 60, 22); limb(c, 1.6, 103, 8, 126, 22); limb(c, 2.4, 103, 8, 103, 22); limb(c, 1, 66, 22, 66, 36); c.fillStyle = '#ee5a3c'; c.fillRect(61, 36, 10, 7); },
  airbase(c) { sky(c, DUSK, true, 96, 46, 22); c.fillStyle = INK; c.fillRect(0, 62, W, 24); c.fillStyle = '#26334b'; poly(c, 30, 62, 46, 62, 88, 84, -6, 84); c.fillStyle = IVORY; for (let i = 0; i < 4; i++) c.fillRect(37 + i * 1.2, 64 + i * 5.4, 1.4 + i * 0.6, 3); c.fillStyle = INK; poly(c, 104, 64, 106, 34, 116, 34, 118, 64); poly(c, 100, 34, 97, 22, 125, 22, 122, 34); c.fillStyle = '#7fb2c9'; poly(c, 101, 31, 99.4, 25, 122.6, 25, 121, 31); limb(c, 1.4, 111, 22, 111, 10); at(c, 48, 28, 0.62, () => jet(c, INK), false, -0.3); },

  // Themen der Entscheidungen
  crowd(c) { sky(c, DUSK, true, 66, 44, 26); ground(c, 78); for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const x = i * 11 + (r % 2) * 5 - 3, y = 62 + r * 9 + ((i * 7) % 4); c.fillStyle = ['#4a2f3c', '#2a2438', INK][r]; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); c.fillRect(x - 5.4, y + 4.4, 10.8, 26); if ((i * 5 + r * 3) % 7 === 0) { c.strokeStyle = c.fillStyle; limb(c, 2.4, x + 4, y + 7, x + 8, y - 9); } } for (const [x, y, k] of [[22, 34, IVORY], [66, 27, '#ee5a3c'], [106, 36, GOLD]] as const) { c.strokeStyle = INK; limb(c, 1.8, x, 66, x, y); c.fillStyle = k; c.fillRect(x - 13, y - 8, 26, 14); c.fillStyle = 'rgba(12,20,35,.75)'; c.fillRect(x - 9, y - 4, 18, 2); c.fillRect(x - 9, y + 0.6, 12, 2); } },
  gold(c) { sky(c, ['#0d1524', '#27324a', '#8a6a34'], false); blob(c, '#ffd98a', 66, 58, 60, 0.6); c.fillStyle = INK; c.fillRect(0, 72, W, 14); const bar = (x: number, y: number) => { c.fillStyle = '#b9862a'; poly(c, x - 14, y, x + 14, y, x + 11, y - 9, x - 11, y - 9); c.fillStyle = '#f3d37b'; poly(c, x - 11, y - 9, x + 11, y - 9, x + 9, y - 12, x - 9, y - 12); }; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) bar(21 + r * 15 + i * 30, 73 - r * 12.6); },
  quake(c) { sky(c, NIGHT, true, 104, 28, 14); c.fillStyle = '#4a2734'; for (let i = 0; i < 11; i++) at(c, 6 + i * 12, 72, 1, () => c.fillRect(-5, -14 - ((i * 7) % 5) * 4, 10, 40), false, ((i % 3) - 1) * 0.07); for (let i = 0; i < 9; i++) blob(c, '#b98a6a', i * 17, 68, 15, 0.35); ground(c, 70);
    const house = (x: number, r: number, h: number) => at(c, x, 73, 1, () => {
      c.fillStyle = INK; poly(c, -15, 6, -15, -h, -9, -h + 5, -4, -h - 4, 3, -h + 6, 9, -h, 15, -h + 9, 15, 6); c.fillStyle = '#f0b04f';
      for (let i = 0; i < 9; i++) if (i !== 2 && i !== 4) c.fillRect(-11 + (i % 3) * 8.6, -h + 12 + ((i / 3) | 0) * 10, 4.6, 5.4);
      c.strokeStyle = '#ee7a4a'; limb(c, 1.1, 2, -h + 6, -2, -h + 16, 4, -h + 25, -1, -h + 36);
    }, false, r);
    house(32, -0.17, 45); house(92, 0.2, 38);
    blob(c, '#ff8a45', 62, 78, 22, 0.8); c.fillStyle = '#ffb35c'; poly(c, 60, 66, 56, 71, 62, 75, 52, 88, 80, 88, 70, 77, 72, 72, 65, 70); c.fillStyle = '#3a0f12'; poly(c, 61, 69, 59, 71.4, 65, 75, 58, 88, 74, 88, 67, 77, 68.6, 73, 64, 71.6);
    c.fillStyle = INK; for (const [x, y, q] of [[114, 73, 6], [122, 75, 5], [10, 74, 5], [48, 76, 4]]) poly(c, x - q, y + 3, x - q * 0.6, y - q, x + q * 0.5, y - q * 0.8, x + q, y + 3); },
  lab(c) { sky(c, SPACE, false); blob(c, '#4fd0e0', 66, 50, 46, 0.4); c.fillStyle = '#0a1526'; c.fillRect(0, 72, W, 14); c.fillStyle = 'rgba(127,212,255,.25)'; poly(c, 58, 14, 74, 14, 74, 38, 94, 72, 38, 72, 58, 38); c.fillStyle = '#5fe0c8'; poly(c, 52, 48, 80, 48, 93, 71, 39, 71); c.strokeStyle = '#d5f1ff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(55, 14); c.lineTo(77, 14); c.moveTo(58, 14); c.lineTo(58, 38); c.lineTo(38, 72); c.lineTo(94, 72); c.lineTo(74, 38); c.lineTo(74, 14); c.stroke(); c.fillStyle = 'rgba(244,239,227,.8)'; for (const [x, y, r] of [[60, 60, 3], [72, 54, 2], [68, 65, 2.4], [64, 40, 1.8], [68, 30, 1.5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = GOLD; c.lineWidth = 1.2; for (const a of [0, 1.05, 2.1]) { c.beginPath(); c.ellipse(108, 32, 15, 5.6, a, 0, 7); c.stroke(); } c.fillStyle = '#ee5a3c'; c.beginPath(); c.arc(108, 32, 3, 0, 7); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = [GOLD, '#ee5a3c', '#7fd4ff', '#8fd3a2'][i]; c.fillRect(11 + i * 7, 56, 4.6, 14); c.strokeStyle = '#d5f1ff'; c.lineWidth = 0.7; c.strokeRect(11 + i * 7, 46, 4.6, 25); } },
  oil(c) { sky(c, DUSK, true, 94, 48, 24); ground(c, 74); c.strokeStyle = INK; limb(c, 2.4, 22, 76, 34, 12); limb(c, 2.4, 46, 76, 34, 12); for (let i = 0; i < 4; i++) { const y = 66 - i * 14, q = (y - 12) * 0.185; limb(c, 1.2, 34 - q, y, 34 + q - 1.6, y - 12); limb(c, 1.2, 34 + q, y, 34 - q + 1.6, y - 12); } c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', 34, 8, 13, 0.9); c.globalCompositeOperation = 'source-over'; limb(c, 3, 88, 76, 94, 46); limb(c, 3, 100, 76, 94, 46); limb(c, 4, 72, 52, 118, 40); c.fillStyle = INK; poly(c, 66, 46, 74, 48, 74, 58, 67, 62); c.fillRect(110, 40, 11, 13); limb(c, 1.2, 68, 60, 68, 76); limb(c, 2, 115, 52, 111, 74); },
  mine(c) { sky(c, DUSK, true, 40, 46, 24); ground(c, 72); c.strokeStyle = INK; limb(c, 3, 74, 76, 86, 18); limb(c, 3, 98, 76, 86, 18); limb(c, 2, 86, 18, 118, 74); limb(c, 1.4, 78, 56, 94, 56); limb(c, 1.4, 80, 40, 92, 40); limb(c, 1.6, 86, 16, 60, 58); c.lineWidth = 2.4; c.beginPath(); c.arc(86, 17, 8, 0, 7); c.stroke(); limb(c, 1, 78, 17, 94, 17); limb(c, 1, 86, 9, 86, 25); c.fillStyle = INK; poly(c, 48, 76, 48, 58, 66, 52, 66, 76); poly(c, 12, 62, 44, 62, 40, 74, 16, 74); c.fillStyle = '#c4683f'; poly(c, 14, 62, 20, 54, 27, 57, 33, 51, 42, 62); c.fillStyle = INK; for (const x of [20, 36]) { c.beginPath(); c.arc(x, 76, 3.4, 0, 7); c.fill(); } },
  crystal(c) { sky(c, SPACE, false); blob(c, '#a06fe0', 66, 52, 62, 0.75); c.fillStyle = INK; poly(c, 0, 84, 0, 70, 30, 62, 60, 68, 100, 60, 132, 72, 132, 84); for (const [x, y, w, h, t] of [[40, 70, 9, 30, -7], [60, 70, 13, 54, -2], [80, 68, 10, 40, 6], [97, 70, 7, 22, 9]]) { c.fillStyle = '#7f57bd'; poly(c, x - w, y, x - w + t, y - h + w, x + t, y - h, x + t, y); c.fillStyle = '#c9a7f2'; poly(c, x, y, x + t, y - h, x + w + t, y - h + w, x + w, y); } c.fillStyle = INK; poly(c, 0, 84, 0, 76, 40, 70, 90, 72, 132, 78, 132, 84); },
  safe(c) { sky(c, NIGHT, false); blob(c, '#ffe2a0', 54, 44, 58, 0.55); ground(c, 74); c.fillStyle = INK; c.fillRect(26, 14, 56, 62); c.fillStyle = '#e8c27a'; c.fillRect(32, 20, 44, 50); c.fillStyle = '#b98d45'; c.fillRect(32, 44, 44, 3); c.fillStyle = '#2f5f80'; poly(c, 38, 26, 60, 23, 62, 43, 40, 43); c.strokeStyle = IVORY; limb(c, 0.9, 43, 31, 56, 29); limb(c, 0.9, 43, 36, 57, 34); limb(c, 0.9, 50, 28, 51, 40); c.fillStyle = IVORY; c.fillRect(38, 55, 14, 13); c.fillStyle = GOLD; for (const [x, y] of [[57, 63], [65, 63], [61, 58]]) c.fillRect(x, y, 8, 4); c.fillStyle = '#26334b'; poly(c, 84, 14, 108, 6, 108, 84, 84, 76); c.strokeStyle = '#93a0b4'; c.lineWidth = 2; c.beginPath(); c.ellipse(97, 44, 6, 9, 0, 0, 7); c.stroke(); limb(c, 1.6, 97, 33, 97, 55); limb(c, 1.6, 89, 45, 105, 43); },
  boom(c) { sky(c, NIGHT, false); ground(c, 74); c.fillStyle = INK; poly(c, 10, 76, 12, 20, 20, 20, 22, 76); poly(c, 22, 78, 22, 50, 40, 38, 40, 50, 58, 38, 58, 50, 70, 56, 82, 48, 92, 60, 104, 56, 118, 66, 118, 78); for (let i = 0; i < 6; i++) blob(c, '#1d1820', 84 + i * 6, 30 - i * 5, 14 + i * 2.5, 0.6); c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', 78, 48, 36, 0.95); blob(c, '#ffe0a0', 78, 50, 17, 1); c.globalCompositeOperation = 'source-over'; c.fillStyle = INK; for (const [x, y, q] of [[56, 24, 4], [66, 14, 3], [100, 34, 4], [108, 46, 3], [92, 14, 3.4], [50, 36, 2.6]]) poly(c, x, y, x + q * 1.6, y - q * 0.6, x + q * 1.2, y + q); c.fillStyle = GOLD; for (let i = 0; i < 3; i++) c.fillRect(28 + i * 9, 60, 5, 7); },
  paper(c) { sky(c, DUSK, true, 100, 34, 18); ground(c, 76); at(c, 58, 42, 1, () => { c.fillStyle = INK; c.fillRect(-32, -29, 66, 64); c.fillStyle = IVORY; c.fillRect(-34, -32, 66, 64); c.fillStyle = INK; c.fillRect(-29, -27, 56, 8); c.fillStyle = '#ee5a3c'; c.fillRect(-29, -15, 27, 20); c.fillStyle = INK; c.beginPath(); c.arc(-15.5, -8, 4.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(-15.5, 5, 9, 7.6, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(12,20,35,.55)'; for (let i = 0; i < 6; i++) c.fillRect(3, -14 + i * 4, i % 3 === 2 ? 16 : 24, 1.8); for (let i = 0; i < 4; i++) c.fillRect(-29, 11 + i * 4.6, i === 3 ? 34 : 56, 1.8); }, false, -0.1); },
  elephant(c) { // Zirkuszelt bei Nacht, davor der Elefant mit dem Hahn obenauf
    sky(c, ['#131a38', '#4a3a66', '#d98a5a'], false); c.fillStyle = '#26304a'; c.fillRect(0, 68, W, 16);
    const top = 10, eave = 44; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? IVORY : '#c23a44'; poly(c, 52, top, 8 + i * 11, eave, 19 + i * 11, eave); c.fillStyle = i % 2 ? '#d8ceb8' : '#9a2a36'; c.fillRect(8 + i * 11, eave, 11, 25); c.beginPath(); c.arc(13.5 + i * 11, eave, 5.5, 0, Math.PI); c.fill(); }
    c.fillStyle = '#3a1426'; poly(c, 52, 48, 42, 69, 62, 69); c.fillStyle = '#ffd98a'; poly(c, 52, 54, 46, 69, 58, 69); c.strokeStyle = GOLD; limb(c, 1, 52, top, 52, 3); c.fillStyle = GOLD; poly(c, 52, 3, 61, 5.5, 52, 8);
    for (const [a, b] of [[-4, 24], [96, 136]] as const) { c.strokeStyle = 'rgba(244,239,227,.5)'; limb(c, 0.6, a, 22, (a + b) / 2, 28, b, 22); for (let i = 1; i < 5; i++) { c.fillStyle = i % 2 ? '#ffe39a' : '#ff9a6a'; c.beginPath(); c.arc(a + ((b - a) * i) / 5, 26 + (i === 2 || i === 3 ? 1.6 : 0), 1.4, 0, 7); c.fill(); } }
    c.fillStyle = '#7f8c9e'; for (const x of [88, 95, 106, 112]) c.fillRect(x, 60, 5.4, 16); c.fillStyle = '#9aa7b8'; c.beginPath(); c.ellipse(102, 55, 17, 12, 0, 0, 7); c.fill(); c.beginPath(); c.arc(84, 50, 9, 0, 7); c.fill(); c.strokeStyle = '#9aa7b8'; limb(c, 4.4, 78, 53, 74, 62, 76, 70, 71, 72); c.strokeStyle = '#7f8c9e'; limb(c, 1.2, 118, 52, 122, 60); c.fillStyle = '#7f8c9e'; c.beginPath(); c.ellipse(90, 50, 5, 8, 0.2, 0, 7); c.fill();
    c.strokeStyle = IVORY; limb(c, 1.8, 79, 57, 75, 58.6); c.fillStyle = INK; c.beginPath(); c.arc(80.5, 48, 1.1, 0, 7); c.fill(); c.fillStyle = '#c23a44'; c.fillRect(95, 43, 15, 13); c.fillStyle = GOLD; c.fillRect(95, 54.4, 15, 1.8);
    c.fillStyle = '#2f7a5a'; poly(c, 106, 38, 114, 30, 110, 40); c.fillStyle = IVORY; c.beginPath(); c.ellipse(102.5, 38, 6, 5, 0, 0, 7); c.fill(); c.beginPath(); c.arc(97.6, 32, 3.2, 0, 7); c.fill(); c.fillStyle = '#d8402f'; c.beginPath(); c.arc(96.6, 28.4, 1.5, 0, 7); c.arc(98.8, 28.2, 1.5, 0, 7); c.fill(); c.fillStyle = GOLD; poly(c, 95, 31, 91, 32.4, 95, 33.6); c.fillStyle = INK; c.beginPath(); c.arc(97, 31.4, 0.7, 0, 7); c.fill();
  },
  bikes(c) { // Zwei Rennfahrer Rad an Rad vor den Bergen
    sky(c, ['#1c2c50', '#5a5f8a', '#f0b070'], true, 94, 34, 17); c.fillStyle = '#4a5478'; poly(c, 0, 60, 22, 26, 40, 48, 60, 22, 92, 60); c.fillStyle = IVORY; poly(c, 22, 26, 16.6, 34.4, 22, 32, 27, 34, 28.6, 34); poly(c, 60, 22, 53.4, 30, 59, 28.6, 65, 31, 66.4, 29.6); c.fillStyle = '#33506a'; c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(40, 44, 80, 56); c.quadraticCurveTo(108, 62, W, 48); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = '#2a3346'; c.fillRect(0, 70, W, 14); c.fillStyle = IVORY; for (let i = 0; i < 6; i++) c.fillRect(4 + i * 24, 78, 13, 1.2);
    for (const [x, y, col, dark] of [[82, 68, '#2f6fc0', '#1f4a86'], [44, 73, '#d8402f', '#94281e']] as const) {
      c.lineWidth = 1.5; c.strokeStyle = '#10182a'; for (const d of [-13, 13]) { c.beginPath(); c.arc(x + d, y - 8, 8, 0, 7); c.stroke(); } c.lineWidth = 0.4; c.strokeStyle = 'rgba(244,239,227,.7)'; for (const d of [-13, 13]) for (let a = 0; a < 3; a++) { c.beginPath(); c.moveTo(x + d - 7.4 * Math.cos(a), y - 8 - 7.4 * Math.sin(a)); c.lineTo(x + d + 7.4 * Math.cos(a), y - 8 + 7.4 * Math.sin(a)); c.stroke(); }
      c.strokeStyle = GOLD; limb(c, 1.5, x - 13, y - 8, x - 5, y - 19, x + 9, y - 19, x, y - 8, x - 13, y - 8); limb(c, 1.5, x - 5, y - 19, x, y - 8); limb(c, 1.5, x + 13, y - 8, x + 8.4, y - 22, x + 13, y - 22);
      c.strokeStyle = '#e0ac80'; limb(c, 3, x - 4, y - 22, x + 5, y - 15, x + 1, y - 5); c.strokeStyle = dark; limb(c, 4, x - 5, y - 23, x + 3, y - 17); c.strokeStyle = col; limb(c, 7, x - 4, y - 26, x + 6, y - 33); c.strokeStyle = '#e0ac80'; limb(c, 2.4, x + 7, y - 31, x + 9, y - 25, x + 13, y - 23); c.fillStyle = '#e0ac80'; c.beginPath(); c.arc(x + 11, y - 38, 4, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x + 10.4, y - 40, 5.6, 3.6, 0.15, Math.PI, 0); c.fill(); c.fillStyle = IVORY; c.fillRect(x + 6, y - 40.4, 9, 1);
    }
  },
  praline(c) { // Eine Reihe Pralinen, in einer steckt die Chili, daneben die Milch
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1c30'); g.addColorStop(1, '#6a3f3a'); c.fillStyle = g; c.fillRect(0, 0, W, H); blob(c, '#ffd98a', 66, 26, 54, 0.55); c.fillStyle = '#7a4a30'; c.fillRect(0, 58, W, 26); c.fillStyle = GOLD; c.fillRect(0, 58, W, 0.8);
    c.fillStyle = '#c8d2dc'; c.beginPath(); c.ellipse(54, 63, 47, 7, 0, 0, 7); c.fill(); c.fillStyle = IVORY; c.beginPath(); c.ellipse(54, 61.6, 47, 6.6, 0, 0, 7); c.fill();
    c.strokeStyle = '#3f8a4a'; limb(c, 1.6, 54, 30, 56, 24, 60, 22); c.fillStyle = '#d8301f'; c.beginPath(); c.moveTo(49, 48); c.quadraticCurveTo(47, 30, 54, 29); c.quadraticCurveTo(61, 30, 59, 48); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(52, 37, 1, 4.6, 0.12, 0, 7); c.fill();
    [18, 36, 54, 72, 90].forEach((x, i) => { c.fillStyle = i % 2 ? '#d8b04a' : '#c23a44'; poly(c, x - 9.4, 55, x + 9.4, 55, x + 7, 63, x - 7, 63); c.fillStyle = 'rgba(255,255,255,.28)'; for (let k = -3; k < 4; k += 2) c.fillRect(x + k * 2, 55.4, 1.1, 7.2); c.fillStyle = ['#5a3222', '#3a2018', '#5a3222', '#efe2c8', '#3a2018'][i]; c.beginPath(); c.moveTo(x - 8.4, 55.4); c.quadraticCurveTo(x - 8, 43, x, 43); c.quadraticCurveTo(x + 8, 43, x + 8.4, 55.4); c.fill(); c.strokeStyle = i === 3 ? '#7a4a30' : '#e8c89a'; limb(c, 1, x - 5, 49, x - 1.6, 46, x + 1.4, 49.6, x + 5, 47); });
    c.fillStyle = 'rgba(214,230,246,.35)'; poly(c, 106, 28, 124, 28, 122, 66, 108, 66); c.fillStyle = IVORY; poly(c, 106.8, 36, 123.2, 36, 121.6, 65, 108.4, 65); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(109, 31, 1.6, 30);
  },
  fourrow(c) { // Spieleabend: Vier gewinnt unter der Lampe, die goldene Reihe steht
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2038'); g.addColorStop(1, '#4a3440'); c.fillStyle = g; c.fillRect(0, 0, W, H); blob(c, '#ffd98a', 66, 22, 60, 0.6); c.strokeStyle = '#0c1423'; limb(c, 1, 66, 0, 66, 4); c.fillStyle = '#c23a44'; poly(c, 60, 4, 72, 4, 80, 12, 52, 12); c.fillStyle = '#ffe9b0'; c.fillRect(52, 12, 28, 1.4);
    c.fillStyle = '#6a4230'; c.fillRect(0, 70, W, 14); c.fillStyle = GOLD; c.fillRect(0, 70, W, 0.8); c.fillStyle = '#1f4a86'; c.fillRect(30, 70, 6, 5); c.fillRect(96, 70, 6, 5); c.fillStyle = '#2f6fc0'; c.beginPath(); c.roundRect(32, 19, 68, 53, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(34, 20, 64, 1.6);
    const rows = ['.......', '...g...', '..gr...', '.grrg..', 'grrgrg.']; rows.forEach((q, r) => [...q].forEach((v, k) => { const x = 39.6 + k * 8.8, y = 27 + r * 9.4, win = v === 'g' && r + k === 4; c.fillStyle = '#152c52'; c.beginPath(); c.arc(x, y, 3.7, 0, 7); c.fill(); if (v !== '.') { c.fillStyle = v === 'g' ? '#ffd052' : '#d8402f'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } if (win) { c.strokeStyle = IVORY; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 4, 0, 7); c.stroke(); } }));
    for (const [x, m, col] of [[12, 1, '#8a3a38'], [120, -1, '#33604a']] as const) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 70, 14, 20, 0, Math.PI, 0); c.fill(); c.fillStyle = '#e0ac80'; c.beginPath(); c.arc(x, 43, 8, 0, 7); c.fill(); c.fillStyle = m > 0 ? '#4a2f22' : '#d8d2c4'; c.beginPath(); c.arc(x, 41.6, 8.6, Math.PI, 0); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x + m * 4.4, 44, 0.9, 0, 7); c.fill(); c.strokeStyle = '#7a3a2a'; c.lineWidth = 1; c.beginPath(); c.arc(x + m * 3.4, 46, 2.4, 0.3, 2.6); c.stroke(); }
  },
  stadium(c) { sky(c, ['#131a38', '#48406a', '#e2a066'], false); for (const [x, y, k] of [[26, 18, GOLD], [66, 13, '#ee5a3c'], [106, 21, '#7fd4ff']] as const) for (let i = 0; i < 14; i++) { const a = i * 0.449; c.strokeStyle = k; limb(c, 0.9, x + Math.cos(a) * 4, y + Math.sin(a) * 4, x + Math.cos(a) * 11, y + Math.sin(a) * 11 + 1); } c.fillStyle = INK; c.beginPath(); c.ellipse(66, 58, 56, 19, 0, 0, 7); c.fill(); c.fillRect(10, 58, 112, 16); c.beginPath(); c.ellipse(66, 74, 56, 9, 0, 0, 7); c.fill(); c.fillStyle = '#e2b56a'; c.beginPath(); c.ellipse(66, 56, 44, 12, 0, 0, 7); c.fill(); c.fillStyle = '#3f7f58'; c.beginPath(); c.ellipse(66, 58, 34, 8, 0, 0, 7); c.fill(); c.strokeStyle = IVORY; c.lineWidth = 0.7; c.beginPath(); c.ellipse(66, 58, 8, 2.4, 0, 0, 7); c.moveTo(66, 50); c.lineTo(66, 66); c.stroke(); c.fillStyle = GOLD; for (let i = 0; i < 11; i++) c.fillRect(17 + i * 9.6, 72 + 5 * Math.sin((i / 10) * Math.PI), 4, 5); },
  summit(c) { sky(c, ['#101a30', '#2c3c58', '#7d8a92'], false); blob(c, '#ffe7b0', 66, 30, 50, 0.35); c.strokeStyle = 'rgba(244,239,227,.35)'; c.lineWidth = 1; for (const r of [8, 16, 24]) { c.beginPath(); c.ellipse(66, 30, r, 24, 0, 0, 7); c.stroke(); } limb(c, 1, 42, 30, 90, 30); for (const [x, k, d] of [[16, '#ee5a3c', 1], [116, GOLD, -1]] as const) { c.strokeStyle = INK; limb(c, 1.8, x, 66, x, 12); c.fillStyle = k; poly(c, x, 13, x + 19 * d, 17, x + 16 * d, 24, x + 19 * d, 32, x, 29); } c.fillStyle = INK; for (const x of [34, 50, 82, 98]) { c.beginPath(); c.arc(x, 46, 5.2, 0, 7); c.fill(); poly(c, x - 9, 70, x - 8, 55, x - 3, 51.5, x + 3, 51.5, x + 8, 55, x + 9, 70); } c.fillStyle = '#5a3a2a'; c.beginPath(); c.ellipse(66, 71, 58, 8, 0, 0, 7); c.fill(); c.fillStyle = '#3a241c'; c.fillRect(8, 71, 116, 13); c.fillStyle = IVORY; for (const x of [34, 60, 74, 98]) poly(c, x - 5, 70, x + 4, 70, x + 6, 73, x - 6, 73); },
  dam(c) { sky(c, DAY, true, 26, 22, 11); c.fillStyle = '#4c6a63'; poly(c, 0, 84, 0, 26, 24, 34, 40, 84); poly(c, 132, 84, 132, 20, 108, 32, 92, 84); c.fillStyle = '#2d6f86'; c.fillRect(20, 34, 94, 6); c.fillStyle = '#b8bcbb'; poly(c, 22, 38, 110, 38, 96, 80, 36, 80); c.fillStyle = '#8e9698'; for (let i = 0; i < 5; i++) poly(c, 34 + i * 15, 38, 37 + i * 15, 38, 39 + i * 13.4, 80, 37 + i * 13.4, 80); c.fillStyle = 'rgba(244,250,252,.92)'; for (const x of [45, 60, 75]) poly(c, x, 56, x + 9, 56, x + 13, 84, x - 3, 84); for (let i = 0; i < 9; i++) blob(c, '#eef7f8', 34 + i * 8, 82, 9, 0.7); c.fillStyle = '#17324a'; c.fillRect(20, 35.6, 94, 2.6); },
  farm(c) { sky(c, ['#5c86a0', '#e3b878', '#f7dc9c'], true, 96, 36, 15); c.fillStyle = '#6f8a4c'; poly(c, 0, 84, 0, 50, 50, 44, 132, 52, 132, 84); c.fillStyle = '#d9a93f'; poly(c, 0, 84, 0, 62, 132, 54, 132, 84); c.strokeStyle = '#a87a28'; for (let i = -4; i <= 14; i++) limb(c, 1.1, 60 + (i - 5) * 5, 57, 60 + (i - 5) * 19, 86); c.fillStyle = '#9b3f30'; poly(c, 16, 60, 16, 42, 26, 32, 36, 42, 36, 59); c.fillStyle = IVORY; c.fillRect(22, 48, 8, 11); c.fillStyle = '#8b98a3'; c.fillRect(40, 34, 9, 25); c.beginPath(); c.arc(44.5, 34, 4.5, Math.PI, 0); c.fill(); at(c, 88, 66, 1, () => { c.fillStyle = INK; poly(c, -18, 2, -18, -9, -6, -9, -4, -19, 9, -19, 10, -8, 20, -6, 20, 2); for (const [x, r] of [[-11, 5], [11, 7.5]]) { c.beginPath(); c.arc(x, 3, r, 0, 7); c.fill(); } c.fillStyle = '#7fb2c9'; c.fillRect(-2, -16.5, 8, 7); }); },
  bush(c) { sky(c, ['#24406a', '#5c86a8', '#cfe0b0'], false, 104, 20, 10); c.fillStyle = '#4c7a4a'; c.beginPath(); c.moveTo(0, 62); c.quadraticCurveTo(40, 46, 80, 58); c.quadraticCurveTo(110, 66, 132, 52); c.lineTo(132, 84); c.lineTo(0, 84); c.fill();
    const bush = (x: number, y: number, m: number, f: string): void => { c.fillStyle = f; for (const [a, b, r] of [[-13, 2, 9], [-5, -6, 10], [6, -7, 10], [14, 1, 9], [0, 4, 12]]) { c.beginPath(); c.arc(x + a * m, y + b * m, r * m, 0, 7); c.fill(); } };
    bush(24, 50, 0.7, '#3d6a3f'); bush(108, 48, 0.75, '#3d6a3f'); c.fillStyle = '#56704a'; c.beginPath(); c.arc(66, 34, 13, Math.PI, 0); c.fill(); c.fillStyle = '#3d5136'; c.fillRect(50, 32, 32, 3.4); c.strokeStyle = '#7a5a3a'; c.lineWidth = 2; for (const [a, b] of [[58, 14], [72, 11], [79, 19]]) { c.beginPath(); c.moveTo(66, 26); c.lineTo(a, b); c.stroke(); c.fillStyle = '#6fae5c'; c.beginPath(); c.ellipse(a, b, 5, 3, a / 20, 0, 7); c.fill(); }
    bush(66, 52, 1.5, '#4f8f4c'); for (const q of [-1, 1]) { c.fillStyle = IVORY; c.beginPath(); c.ellipse(66 + q * 8, 44, 5.4, 6.4, 0, 0, 7); c.fill(); c.fillStyle = '#0c1423'; c.beginPath(); c.arc(68 + q * 8, 45, 2.6, 0, 7); c.fill(); } },
  spy(c) { sky(c, ['#0a1020', '#1c2a44', '#4a5a70'], true, 104, 24, 13); c.fillStyle = '#0e1930'; for (let i = 0; i < 10; i++) c.fillRect(i * 14, 34 + ((i * 11) % 5) * 5, 12, 60); c.fillStyle = 'rgba(240,200,95,.7)'; for (let i = 0; i < 26; i++) c.fillRect(3 + (i * 29) % 128, 46 + (i * 13) % 34, 2, 3);
    blob(c, '#ffd28a', 34, 40, 40, 0.35);
    c.fillStyle = '#6a5138'; poly(c, 22, 88, 26, 68, 46, 58, 78, 58, 98, 68, 103, 88); c.fillStyle = '#59432e'; poly(c, 62, 60, 98, 68, 103, 88, 62, 88); // Mantel
    c.fillStyle = '#e2b48f'; c.beginPath(); c.ellipse(62, 42, 13, 17, 0, 0, 7); c.fill(); c.fillStyle = '#c0906c'; c.beginPath(); c.ellipse(62, 42, 13, 17, 0, -1.57, 1.57); c.fill(); // Gesicht, eine Hälfte im Schatten
    c.fillStyle = 'rgba(16,20,34,.86)'; poly(c, 50.6, 24, 73.4, 24, 74.9, 39, 49.1, 39); c.fillStyle = IVORY; c.fillRect(54, 34.6, 5, 1.7); c.fillRect(66, 34.6, 5, 1.7); // Augen unter der Krempe
    c.strokeStyle = '#7c4a34'; limb(c, 1.1, 58, 51, 63, 51.6, 67, 50);
    c.fillStyle = '#86694a'; poly(c, 40, 62, 44, 44, 52, 52, 61, 66, 56, 74); c.fillStyle = '#735839'; poly(c, 84, 62, 80, 44, 72, 52, 63, 66, 68, 74); // hochgeschlagener Kragen
    c.fillStyle = '#ee5a3c'; poly(c, 60, 64, 64, 64, 66, 86, 58, 86);
    c.fillStyle = '#2b2a38'; poly(c, 44, 28, 47, 9, 56, 6, 62, 9, 69, 6, 77, 9, 80, 28); c.fillStyle = '#ee5a3c'; poly(c, 44.6, 22, 79.4, 22, 80, 27, 44, 27); c.fillStyle = '#1d1d2a'; c.beginPath(); c.ellipse(62, 28, 30, 5, -0.04, 0, 7); c.fill(); },
  polar(c) { sky(c, ['#23456e', '#7fa9c9', '#f3dcc0'], true, 100, 40, 12); c.fillStyle = '#b9cfe2'; poly(c, 0, 62, 22, 44, 40, 58, 58, 40, 84, 61, 104, 50, 132, 64, 160, 60, 160, 80, 0, 80); ground(c, 66, '#eef4fa'); c.fillStyle = INK; const walk = (x: number, k: number) => at(c, x, 82, k, () => { c.beginPath(); c.arc(1, -30, 5, 0, 7); c.fill(); poly(c, -7, -27, 6, -27, 7, -7, -8, -7); c.strokeStyle = INK; limb(c, 4, -3, -8, -9, 0); limb(c, 4, 3, -8, 8, 0); limb(c, 1.6, 10, -24, 15, 2); }); walk(74, 0.8); walk(54, 0.86); c.strokeStyle = INK; limb(c, 1.4, 30, 77, 50, 66); c.fillRect(8, 72, 24, 6); c.fillRect(4, 80, 32, 2.4); c.fillStyle = '#c8553d'; c.fillRect(11, 65, 18, 8); },
  polarFlag(c) { sky(c, ['#1d3a63', '#6f9cc2', '#f1d9bb'], true, 96, 42, 17); ground(c, 70, '#eef4fa'); c.fillStyle = INK; poly(c, 18, 76, 34, 52, 50, 76); c.fillStyle = '#e9b44c'; poly(c, 30, 76, 34, 62, 38, 76); c.fillStyle = INK; c.fillRect(74, 26, 2.6, 54); c.fillStyle = '#e9b44c'; poly(c, 76, 27, 104, 33, 76, 43); c.fillStyle = INK; at(c, 64, 82, 0.95, () => { c.beginPath(); c.arc(1, -30, 5, 0, 7); c.fill(); poly(c, -7, -27, 6, -27, 7, -7, -8, -7); c.strokeStyle = INK; limb(c, 4, -3, -8, -6, 0); limb(c, 4, 3, -8, 5, 0); limb(c, 3, 4, -23, 11, -34); }); },
  frost(c) { sky(c, ['#1b2a48', '#4d6a94', '#c9d8ea'], true, 104, 30, 13); ground(c, 66); c.fillStyle = '#dfe8f4'; c.beginPath(); c.moveTo(0, 74); c.quadraticCurveTo(40, 62, 80, 72); c.quadraticCurveTo(112, 80, 160, 68); c.lineTo(160, 200); c.lineTo(0, 200); c.fill(); c.fillStyle = INK; const walk = (x: number, k: number) => at(c, x, 82, k, () => { c.beginPath(); c.arc(1, -32, 5.4, 0, 7); c.fill(); poly(c, -7, -28, 5, -28, 8, -6, -9, -6); c.strokeStyle = INK; limb(c, 4, -4, -8, -8, 0); limb(c, 4, 3, -8, 7, 0); limb(c, 2, -9, -36, 9, -8); }); walk(24, 1); walk(50, 0.82); walk(74, 0.68); walk(95, 0.55); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 46; i++) { c.beginPath(); c.arc((i * 37) % 131, (i * 53) % 97, 0.6 + (i % 4) * 0.3, 0, 7); c.fill(); } },
  trek(c) { sky(c, ['#26304a', '#8a5a4c', '#e9b070'], true, 34, 48, 22); ground(c, 72); c.fillStyle = INK; const walk = (x: number, k: number, pack: boolean) => at(c, x, 76, k, () => { c.beginPath(); c.arc(0, -33, 4.6, 0, 7); c.fill(); poly(c, -6, -28, 5, -28, 6, -11, -7, -11); c.strokeStyle = INK; limb(c, 4, -3, -12, -8, 0); limb(c, 4, 2, -12, 7, 0); limb(c, 3, 3, -25, 10, -16); if (pack) { c.beginPath(); c.ellipse(-9, -22, 5.6, 8, 0.2, 0, 7); c.fill(); } else c.fillRect(7, -17, 9, 8); }); walk(16, 0.9, true); walk(36, 0.6, false); walk(56, 1, true); walk(78, 0.94, false); walk(97, 0.55, true); walk(116, 1, false); },
  // Machtproben: Schlagbaum zwischen zwei Heeren und eine Schachpartie um Einfluss
  standoff(c) { sky(c, DUSK, true, 66, 46, 25); ground(c, 74); at(c, 24, 76, 0.86, () => soldier(c, INK, 0.4, 1)); at(c, 108, 76, 0.86, () => soldier(c, INK, 1.4, 1), true); c.fillStyle = INK; c.fillRect(42, 54, 5, 24); c.fillRect(86, 54, 5, 24); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? IVORY : '#d9503a'; c.fillRect(45 + i * 7.2, 56, 7.3, 4.4); } c.strokeStyle = INK; limb(c, 1.4, 44, 56, 44, 18); limb(c, 1.4, 89, 56, 89, 18); c.fillStyle = '#d9503a'; poly(c, 44, 18, 28, 21, 31, 25, 28, 29, 44, 29); c.fillStyle = GOLD; poly(c, 89, 18, 105, 21, 102, 25, 105, 29, 89, 29); },
  // Jahreswechsel: Feuerwerk über der Stadt, vorn die Fahne
  newyear(c) { sky(c, ['#0a1226', '#16284a', '#3a4a72'], true, 66, 60, 25); for (let i = 0; i < 17; i++) { const h = 12 + ((i * 11) % 7) * 3.4; c.fillStyle = INK; c.fillRect(i * 8, 84 - h, 7.2, h); c.fillStyle = GOLD; for (let k = 0; k < 3; k++) if ((i * 5 + k * 3) % 4 < 2) c.fillRect(i * 8 + 1.6 + (k % 2) * 2.6, 87 - h + k * 4, 1.5, 1.9); } for (const [x, y, r, col] of [[26, 22, 15, '#f2d48a'], [104, 18, 17, '#e2705a'], [84, 36, 9, '#9fd4e6'], [46, 38, 8, IVORY]] as const) { c.strokeStyle = col; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, q = r * (i % 2 ? 0.72 : 1); limb(c, 1.1, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * q, y + Math.sin(a) * q); c.fillStyle = col; c.beginPath(); c.arc(x + Math.cos(a) * (q + 2), y + Math.sin(a) * (q + 2), 0.9, 0, 7); c.fill(); } } },
  // Umsturz: Morgenrot über dem Regierungspalast, neue Fahne auf der Kuppel, davor jubelnde Menge
  palace(c) { sky(c, ['#2a2350', '#a0506a', '#ffc27a'], false); blob(c, '#ffe2a8', 66, 58, 46, 0.8); for (const [x, y, k] of [[20, 16, GOLD], [112, 14, '#7fd4ff'], [98, 30, '#ee5a3c']] as const) for (let i = 0; i < 12; i++) { const a = i * 0.524; c.strokeStyle = k; limb(c, 0.9, x + Math.cos(a) * 3, y + Math.sin(a) * 3, x + Math.cos(a) * 9, y + Math.sin(a) * 9 + 1); } c.fillStyle = '#4a2f4e'; c.fillRect(24, 44, 84, 32); c.beginPath(); c.arc(66, 36, 13, Math.PI, 0); c.fill(); c.fillRect(51, 35, 30, 9); poly(c, 44, 44, 66, 34, 88, 44); c.fillStyle = '#e9c9a0'; for (let i = 0; i < 9; i++) c.fillRect(28 + i * 9, 48, 3.4, 24); c.fillRect(22, 44.5, 88, 2.4); c.strokeStyle = INK; limb(c, 1.2, 66, 24, 66, 5); c.fillStyle = '#5ec2a0'; poly(c, 66.6, 5, 82, 7, 79, 10.5, 82, 14, 66.6, 14); ground(c, 78); c.fillStyle = c.strokeStyle = INK; for (let i = 0; i < 15; i++) { const x = 4 + i * 9, y = 72 + ((i * 7) % 4) * 1.6; c.beginPath(); c.arc(x, y, 3.3, 0, 7); c.fill(); c.fillRect(x - 3.8, y + 3, 7.6, 20); if (i % 3 !== 1) { limb(c, 2, x - 3, y + 5, x - 6, y - 6); limb(c, 2, x + 3, y + 5, x + 6, y - 6); } if (i % 5 === 2) { limb(c, 1, x + 5, y + 2, x + 5, y - 17); c.fillStyle = i % 2 ? GOLD : '#5ec2a0'; poly(c, x + 5.4, y - 17, x + 15, y - 15, x + 13, y - 12.5, x + 15, y - 10, x + 5.4, y - 10); c.fillStyle = INK; } } },
  // Goldenes Zeitalter: Sonne mit Strahlen über einer blühenden Stadt, davor Kornfelder
  golden(c) { sky(c, ['#7a4a2c', '#d9963f', '#ffe3a0'], false); c.fillStyle = 'rgba(255,240,190,.34)'; for (let i = 0; i < 15; i++) { const a = Math.PI + (i + 0.25) * (Math.PI / 15), b = a + 0.1; poly(c, 66, 58, 66 + Math.cos(a) * 110, 58 + Math.sin(a) * 110, 66 + Math.cos(b) * 110, 58 + Math.sin(b) * 110); } blob(c, '#fff3cc', 66, 56, 44, 0.9); c.fillStyle = '#fff7dc'; c.beginPath(); c.arc(66, 58, 19, Math.PI, 0); c.fill(); c.fillStyle = '#5b3424'; for (let i = 0; i < 17; i++) { const h = 9 + ((i * 7) % 6) * 3 - (Math.abs(i - 8) < 3 ? 6 : 0); c.fillRect(i * 8, 62 - h, 7, h + 6); } poly(c, 60, 62, 62, 40, 66, 30, 70, 40, 72, 62); c.fillStyle = GOLD; c.beginPath(); c.arc(66, 29, 2.4, 0, 7); c.fill(); for (let i = 0; i < 26; i++) c.fillRect((i * 31) % 130, 54 + ((i * 5) % 11), 1.6, 2); c.fillStyle = '#c98a2c'; poly(c, 0, 92, 0, 66, 66, 62, 132, 66, 132, 92); c.strokeStyle = '#8f5c1c'; for (let i = -6; i <= 6; i++) limb(c, 1, 66 + i * 6, 63, 66 + i * 21, 92); c.fillStyle = '#fff3cc'; for (let i = 0; i < 9; i++) { const x = 14 + i * 13, y = 14 + ((i * 11) % 17); poly(c, x - 4, y - 1.6, x, y + 0.6, x + 4, y - 1.6, x, y - 0.4); } },
  // Lehnsherr: Krone vor der Kugel, zwei gesenkte Banner davor
  crown(c) { sky(c, ['#1a1230', '#4a2440', '#a84f36'], true, 66, 42, 28); ground(c, 74); c.fillStyle = GOLD; poly(c, 44, 60, 40, 30, 53, 43, 66, 22, 79, 43, 92, 30, 88, 60); c.fillStyle = '#b8862c'; c.fillRect(44, 60, 44, 7); c.fillStyle = GOLD; for (const [x, y] of [[40, 28], [66, 20], [92, 28]]) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } c.fillStyle = '#d9503a'; for (const x of [52, 66, 80]) poly(c, x, 60.6, x + 2.8, 63.5, x, 66.4, x - 2.8, 63.5); for (const k of [1, -1]) at(c, k > 0 ? 6 : 126, 80, 1, () => { c.strokeStyle = INK; limb(c, 1.8, 0, 0, 20, -44); c.fillStyle = k > 0 ? '#4f7fa8' : '#6f9a5e'; poly(c, 20, -44, 13, -28, 24, -14, 27, -19, 31, -14, 32, -34); }, k < 0); },
  // Kriegsziele: Lagekarte mit Angriffspfeilen und Nadel auf dem Ziel
  warplan(c) { sky(c, ['#0a1226', '#14233f', '#27395a'], true, 66, 20, 17); c.fillStyle = '#0a1120'; c.fillRect(0, 62, 132, 30); c.fillStyle = '#d8c8a2'; poly(c, 20, 30, 112, 30, 126, 78, 6, 78); c.fillStyle = '#8fae8a'; poly(c, 26, 36, 58, 34, 62, 48, 54, 60, 58, 73, 14, 73); c.fillStyle = '#c98f6c'; poly(c, 62, 34, 106, 34, 117, 73, 62, 73, 58, 60, 66, 48); c.strokeStyle = 'rgba(40,30,20,.35)'; for (let i = 1; i < 5; i++) limb(c, 0.6, 20 + i * 18.4, 30, 6 + i * 24, 78); for (const y of [44, 60]) limb(c, 0.6, 16, y, 118, y);
    c.strokeStyle = '#b3261e'; c.fillStyle = '#b3261e'; for (const [x, y, u, v] of [[34, 46, 78, 45], [32, 66, 76, 59]]) { limb(c, 4, x, y, u, v); const a = Math.atan2(v - y, u - x); at(c, u, v, 1, () => poly(c, -2, -6, 9, 0, -2, 6), false, a); } c.strokeStyle = INK; limb(c, 1.6, 98, 53, 98, 24); c.fillStyle = GOLD; poly(c, 98, 23, 118, 28, 98, 34); },
  // Kriegsbericht: Triumphbogen mit Marschkolonne oder Helm auf dem Gewehr
  triumph(c) { sky(c, DUSK, true, 66, 40, 27); ground(c, 76); c.fillStyle = INK; c.fillRect(36, 18, 60, 11); c.fillRect(40, 12, 52, 7); c.fillRect(40, 28, 52, 50); c.fillStyle = '#ffdfa8'; const gate = (x: number, w: number, top: number) => { c.beginPath(); c.moveTo(x - w, 78); c.lineTo(x - w, top + w); c.arc(x, top + w, w, Math.PI, 0); c.lineTo(x + w, 78); c.closePath(); c.fill(); }; gate(66, 10, 36); gate(47.5, 3.6, 48); gate(84.5, 3.6, 48); c.fillStyle = GOLD; c.fillRect(40, 29.5, 52, 1.6); for (const x of [44, 88]) { c.strokeStyle = INK; limb(c, 1.2, x, 12, x, 1); c.fillStyle = x < 60 ? '#d9503a' : GOLD; poly(c, x, 1, x + (x < 60 ? -13 : 13), 4, x, 8); } for (let i = 0; i < 6; i++) at(c, 8 + i * 23, 88, 0.52, () => soldier(c, INK, i * 1.1, 1)); for (let i = 0; i < 34; i++) { c.fillStyle = [GOLD, '#d9503a', IVORY, '#7fb6cf'][i % 4]; c.fillRect((i * 37) % 132, (i * 23) % 62, 1.8, 1.8); } },
  farewell(c) { sky(c, ['#0b1226', '#2c3458', '#c98a6a'], false); stars(c); c.strokeStyle = 'rgba(244,239,227,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(6, 58); c.quadraticCurveTo(36, 18, 78, 14); c.stroke(); c.fillStyle = 'rgba(255,170,90,.35)'; c.beginPath(); c.arc(80, 14, 7, 0, 7); c.fill(); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(80, 14, 2.6, 0, 7); c.fill(); ground(c, 68); c.strokeStyle = '#8b93a6'; limb(c, 1.6, 100, 70, 100, 20); c.fillStyle = GOLD; c.beginPath(); c.arc(100, 19, 1.8, 0, 7); c.fill(); c.fillStyle = IVORY; c.beginPath(); c.moveTo(100, 38); c.quadraticCurveTo(110, 36, 114, 42); c.lineTo(113, 55); c.quadraticCurveTo(107, 50, 100, 52); c.fill(); c.fillStyle = INK; for (const [x, k] of [[22, 0.9], [36, 1], [50, 0.92], [116, 0.9]] as const) at(c, x, 72, k, () => { c.beginPath(); c.arc(0, -21, 3, 0, 7); c.fill(); poly(c, -4.5, 0, -3.8, -17, 3.8, -17, 4.5, 0); }); for (const [x, y] of [[62, 74], [69, 72], [76, 74], [84, 73], [91, 75], [30, 77], [44, 77]]) { c.fillStyle = 'rgba(255,190,100,.4)'; c.beginPath(); c.arc(x, y - 4, 4.4, 0, 7); c.fill(); c.fillStyle = IVORY; c.fillRect(x - 1, y - 2, 2, 5); c.fillStyle = '#ffcf6b'; c.beginPath(); c.ellipse(x, y - 4, 1.1, 2, 0, 0, 7); c.fill(); } },
  fallen(c) { sky(c, ['#141a2c', '#3a3f58', '#8a6a5e'], true, 92, 40, 20); ground(c, 70); c.strokeStyle = INK; limb(c, 3, 58, 76, 58, 34); limb(c, 4.4, 58, 58, 58, 44); limb(c, 1.4, 55, 52, 48, 62); limb(c, 1.4, 48, 62, 56, 66); c.fillStyle = '#4f6257'; c.beginPath(); c.ellipse(58, 36, 12.5, 14, 0, Math.PI, 0); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(58, 36, 14.5, 2.6, 0, 0, 7); c.fill(); for (const x of [51, 63]) { c.fillStyle = INK; c.fillRect(x - 3, 69, 6, 8); c.fillRect(x - 3, 74, 10, 4); } for (const [x, k] of [[16, 0.9], [30, 0.6], [104, 0.8], [120, 1]] as const) at(c, x, 78, k, () => { c.fillStyle = INK; c.fillRect(-1.6, -20, 3.2, 20); c.fillRect(-7, -15, 14, 3); }); c.fillStyle = '#d9503a'; for (const [x, y] of [[74, 73], [79, 76], [40, 75]]) { c.beginPath(); c.arc(x, y, 1.9, 0, 7); c.fill(); } },
  // Weltereignisse: Kaperschiff unter schwarzer Flagge und Ärzte vor dem Krankenzelt
  pirate(c) { sky(c, ['#0b1628', '#21405a', '#7a8f86'], true, 88, 38, 24); c.fillStyle = '#0d1d30'; c.fillRect(0, 68, 132, 24); c.strokeStyle = 'rgba(200,225,230,.28)'; for (let i = 0; i < 9; i++) limb(c, 0.8, (i * 31) % 126, 73 + (i % 4) * 4, ((i * 31) % 126) + 12, 73 + (i % 4) * 4); at(c, 14, 22, 0.72, () => { c.fillStyle = INK; poly(c, 18, 58, 88, 58, 100, 52, 90, 72, 28, 72); c.fillRect(24, 50, 16, 9); c.strokeStyle = INK; for (const [x, y] of [[40, 8], [66, 16]]) limb(c, 1.8, x, 60, x, y); limb(c, 1.6, 90, 56, 110, 44); c.fillStyle = '#33475c'; for (const [x, y, w, h] of [[40, 32, 15, 20], [66, 24, 14, 14], [66, 41, 17, 13]]) { c.beginPath(); c.moveTo(x - w * 0.8, y); c.quadraticCurveTo(x + 3, y + 3, x + w * 0.8, y); c.quadraticCurveTo(x + w + 3, y + h * 0.6, x + w, y + h); c.quadraticCurveTo(x, y + h - 5, x - w, y + h); c.quadraticCurveTo(x - w * 0.7, y + h * 0.5, x - w * 0.8, y); c.fill(); } c.fillStyle = INK; poly(c, 40, 6, 12, 9, 15, 17, 12, 25, 40, 24); c.fillStyle = IVORY; c.beginPath(); c.arc(27, 13.5, 3.6, 0, 7); c.fill(); c.fillRect(25, 15.5, 4, 3); c.strokeStyle = IVORY; limb(c, 1.1, 21, 18.5, 33, 22); limb(c, 1.1, 33, 18.5, 21, 22); c.fillStyle = INK; c.fillRect(25.3, 12.6, 1.4, 1.6); c.fillRect(27.6, 12.6, 1.4, 1.6); }); },
  plague(c) { sky(c, ['#1a2436', '#4a5a5c', '#a8a07e'], true, 66, 36, 26); ground(c, 74); c.fillStyle = IVORY; poly(c, 18, 74, 30, 42, 66, 34, 102, 42, 114, 74); c.fillStyle = '#c9c2ae'; poly(c, 66, 34, 102, 42, 114, 74, 82, 74); c.fillStyle = INK; poly(c, 56, 74, 66, 48, 76, 74); c.fillStyle = '#d9503a'; c.fillRect(40, 50, 4.4, 14); c.fillRect(35.2, 54.8, 14, 4.4); c.strokeStyle = INK; limb(c, 1.4, 66, 35, 66, 18); c.fillStyle = GOLD; poly(c, 66, 18, 82, 21.5, 66, 26); for (const [x, k] of [[14, 1], [92, 1], [120, 0.9]] as const) at(c, x, 84, k, () => { c.fillStyle = INK; c.beginPath(); c.arc(0, -27, 4.2, 0, 7); c.fill(); poly(c, -6, 0, -5, -21, 5, -21, 6, 0); c.fillStyle = IVORY; c.fillRect(-4.2, -27, 8.4, 3.4); c.fillStyle = '#d9503a'; c.fillRect(-0.9, -18, 1.8, 5); c.fillRect(-2.5, -16.4, 5, 1.8); }); },
  // Verschwörung: Gestalten im Lampenschein um einen Kartentisch
  plot(c) {
    sky(c, ['#070b16', '#0d1526', '#18233a'], false);
    c.fillStyle = 'rgba(255,214,140,.16)'; poly(c, 62, 14, 70, 14, 112, 84, 20, 84); blob(c, '#ffd98a', 66, 20, 26, 0.7);
    c.strokeStyle = INK; limb(c, 1.4, 66, 0, 66, 10); c.fillStyle = '#2b3a55'; poly(c, 60, 10, 72, 10, 78, 18, 54, 18); c.fillStyle = '#ffe9b0'; c.fillRect(56, 18, 20, 2);
    const man = (x: number, y: number, k: number, hat: boolean, rim: number) => at(c, x, y, k, () => {
      c.fillStyle = '#c98f4a'; c.beginPath(); c.arc(rim * 1.3, -27, 6.4, 0, 7); c.fill(); poly(c, -13 + rim * 1.4, 0, -10 + rim * 1.4, -17, -3 + rim * 1.4, -21, 3 + rim * 1.4, -21, 10 + rim * 1.4, -17, 13 + rim * 1.4, 0);
      c.fillStyle = '#0a101d'; c.beginPath(); c.arc(0, -27, 6.2, 0, 7); c.fill(); poly(c, -13, 0, -10, -17, -3, -21, 3, -21, 10, -17, 13, 0); if (hat) { c.fillRect(-10, -31, 20, 2.4); poly(c, -6, -31, -5, -38, 5, -38, 6, -31); }
    });
    man(46, 60, 0.82, false, 1); man(86, 60, 0.82, true, -1); man(66, 57, 0.74, true, 0);
    c.fillStyle = '#5b4028'; poly(c, 28, 56, 104, 56, 118, 72, 14, 72); c.fillStyle = '#d8c8a2'; poly(c, 44, 58, 88, 58, 95, 69, 37, 69); c.fillStyle = '#8fae8a'; poly(c, 50, 60, 64, 59, 66, 64, 58, 67, 48, 66); c.fillStyle = '#c98f6c'; poly(c, 70, 60, 84, 60, 87, 66, 72, 67);
    c.strokeStyle = '#b3261e'; limb(c, 1.4, 58, 63, 76, 63); c.strokeStyle = '#dfe6ee'; limb(c, 1.6, 78, 64, 86, 55); c.strokeStyle = GOLD; limb(c, 2, 76.6, 62.4, 80, 65.4);
    c.fillStyle = '#2f2114'; c.fillRect(14, 72, 104, 4); man(18, 86, 1.02, true, 1); man(114, 86, 1.02, false, -1);
  },
  // Stunde der Not: Das Volk sammelt sich vor brennendem Horizont um die Fahne
  need(c) {
    sky(c, ['#150f1e', '#6e2a26', '#f08a3e'], false); blob(c, '#ffb35a', 66, 66, 60, 0.7);
    c.fillStyle = '#3a1c22'; for (let i = 0; i < 15; i++) { const h = 7 + ((i * 7) % 5) * 3; c.fillRect(i * 9, 66 - h, 8, 30); }
    for (const [x, r] of [[16, 9], [108, 11], [122, 7], [38, 6]]) { for (let k = 0; k < 5; k++) blob(c, '#1b1118', x + k * 3, 44 - k * 9, r + k * 2, 0.42); c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', x, 56, r, 0.9); blob(c, '#ffe7b0', x, 58, r * 0.45, 0.9); c.globalCompositeOperation = 'source-over'; }
    ground(c, 73); c.fillStyle = INK; poly(c, 34, 76, 52, 66, 80, 66, 98, 76); c.strokeStyle = INK; limb(c, 2.2, 66, 70, 66, 17);
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(67, 18); c.bezierCurveTo(78, 12, 88, 26, 102, 19); c.lineTo(100, 38); c.bezierCurveTo(88, 45, 78, 31, 67, 37); c.fill(); c.strokeStyle = 'rgba(12,20,35,.45)'; limb(c, 1.4, 84, 21, 84, 38);
    const one = (x: number, y: number, k: number, arm: number) => at(c, x, y, k, () => { c.fillStyle = INK; c.beginPath(); c.arc(0, -24, 4.4, 0, 7); c.fill(); poly(c, -6, -19, 6, -19, 5, 2, -5, 2); c.strokeStyle = INK; if (arm) limb(c, 2.6, arm * 5, -17, arm * 10, -31); });
    one(61, 70, 0.78, 0); one(73, 70, 0.7, 1); one(47, 74, 0.8, 1); one(87, 74, 0.8, -1); one(33, 78, 0.9, 1); one(100, 78, 0.9, 0); one(16, 84, 1.05, 1); one(117, 84, 1.05, -1); one(54, 86, 0.95, 0); one(78, 86, 0.95, 1);
  },
  // Affäre: Schlagzeile mit Blitzlicht
  headline(c) {
    sky(c, ['#0c1424', '#1d2a44', '#3b4b69'], false); c.globalCompositeOperation = 'lighter';
    for (const [x, y, r] of [[14, 20, 16], [118, 30, 20], [104, 10, 9]]) { blob(c, '#fff1cf', x, y, r, 0.75); blob(c, '#ffffff', x, y, r * 0.35, 1); }
    c.globalCompositeOperation = 'source-over'; c.fillStyle = INK;
    for (const [x, y] of [[14, 24], [118, 34]]) { c.fillRect(x - 9, y - 4, 18, 12); c.fillRect(x - 3, y - 8, 7, 5); c.beginPath(); c.arc(x, y + 2, 5, 0, 7); c.fill(); c.fillStyle = '#5d7ea0'; c.beginPath(); c.arc(x, y + 2, 2.8, 0, 7); c.fill(); c.fillStyle = INK; poly(c, x - 14, 84, x - 8, y + 6, x + 8, y + 6, x + 14, 84); }
    at(c, 66, 45, 1, () => {
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-32, -28, 70, 64); c.fillStyle = '#e9e2cf'; c.fillRect(-35, -31, 70, 66); c.fillStyle = '#cfc6ad'; poly(c, -35, 3, 35, 1, 35, 4, -35, 6);
      c.fillStyle = INK; c.fillRect(-30, -27, 60, 5); c.fillStyle = '#b3261e'; c.fillRect(-30, -19, 60, 5.5); c.fillRect(-30, -11.5, 41, 5.5);
      c.fillStyle = '#6d7787'; c.fillRect(-30, -3, 27, 27); c.fillStyle = '#2a3548'; c.beginPath(); c.arc(-16.5, 6, 5, 0, 7); c.fill(); poly(c, -26, 24, -24, 14, -16.5, 11.5, -9, 14, -7, 24); c.fillStyle = INK; c.fillRect(-23, 4, 13, 3.4);
      c.fillStyle = '#8d8776'; for (let i = 0; i < 8; i++) c.fillRect(2, -3 + i * 3.7, i % 4 === 3 ? 17 : 28, 1.6);
    }, false, -0.07);
  },
  // Große Schlacht: Panzer und Soldaten beider Seiten, dazwischen das Feuer
  clash(c) {
    sky(c, ['#120d1a', '#5e2426', '#ee7f3a'], true, 66, 46, 27); ground(c, 72);
    for (const [x, r] of [[24, 9], [104, 10]]) for (let k = 0; k < 5; k++) blob(c, '#1b1118', x + k * 3, 50 - k * 9, r + k * 2, 0.45);
    at(c, 82, 10, 0.42, () => jet(c, INK), false, 0.1); at(c, 52, 20, 0.32, () => jet(c, INK), true, -0.1);
    at(c, 24, 78, 0.72, () => tank(c, INK, RIM)); at(c, 108, 78, 0.72, () => tank(c, INK, RIM), true);
    c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', 66, 62, 25, 1); blob(c, '#ffe7b0', 66, 64, 12, 1); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#ffd98a'; for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, r = i % 2 ? 15 : 24; poly(c, 66 + Math.cos(a - 0.1) * 6, 68 + Math.sin(a - 0.1) * 6, 66 + Math.cos(a) * r, 68 + Math.sin(a) * r, 66 + Math.cos(a + 0.1) * 6, 68 + Math.sin(a + 0.1) * 6); }
    at(c, 48, 84, 0.62, () => soldier(c, INK, 0.6, 0)); at(c, 84, 84, 0.62, () => soldier(c, INK, 1.8, 0), true);
  },
  // Agent: Gestalt im Laternenlicht, hinten erleuchtete Fenster
  agent(c) {
    sky(c, ['#060a14', '#0f1a2e', '#24385a'], true, 26, 26, 13); c.fillStyle = '#0a1222'; c.fillRect(0, 30, 16, 60); c.fillRect(92, 14, 42, 70); c.fillStyle = '#101c33'; c.fillRect(16, 42, 22, 42);
    c.fillStyle = GOLD; for (let i = 0; i < 12; i++) if ((i * 7) % 5 < 2) c.fillRect(97 + (i % 4) * 9, 20 + Math.floor(i / 4) * 13, 4, 6);
    c.fillStyle = 'rgba(255,214,140,.18)'; poly(c, 84, 18, 90, 18, 116, 80, 48, 80); blob(c, '#ffd98a', 86, 18, 16, 0.95);
    ground(c, 77); c.strokeStyle = INK; limb(c, 2, 74, 80, 74, 14); limb(c, 2, 74, 14, 86, 14); c.fillStyle = INK; poly(c, 81, 14, 91, 14, 94, 19, 78, 19);
    c.fillStyle = 'rgba(0,0,0,.45)'; poly(c, 58, 78, 66, 78, 30, 84, 14, 84);
    at(c, 60, 79, 0.98, () => { for (const [d, col] of [[1.2, '#c98f4a'], [0, '#0a101d']] as const) { c.fillStyle = col; c.beginPath(); c.arc(d, -39, 4.6, 0, 7); c.fill(); c.fillRect(-8 + d, -43, 16, 1.9); poly(c, -4.6 + d, -43, -3.8 + d, -48.5, 3.8 + d, -48.5, 4.6 + d, -43); poly(c, -8 + d, -32, -3 + d, -35, 3 + d, -35, 8 + d, -32, 10 + d, -5, -10 + d, -5); c.fillRect(-5 + d, -6, 3.4, 6); c.fillRect(1.6 + d, -6, 3.4, 6); } c.fillStyle = '#3a2a1c'; c.fillRect(8, -15, 11, 8); c.strokeStyle = '#3a2a1c'; limb(c, 1.2, 11.5, -15, 11.5, -17.5); limb(c, 1.2, 11.5, -17.5, 15.5, -17.5); limb(c, 1.2, 15.5, -17.5, 15.5, -15); });
  },
  chess(c) { sky(c, ['#0f1830', '#3a3350', '#b06a48'], true, 66, 44, 27); for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { c.fillStyle = (i + k) % 2 ? '#22324c' : '#8d7c66'; const a = 6 + i * 13.4, y = 66 + k * 9, w = 13.4 + k * 1.5; poly(c, a - k * 5 + i * k * 1.2, y, a - k * 5 + i * k * 1.2 + w, y, a - (k + 1) * 5 + i * (k + 1) * 1.2 + w + 1.4, y + 9, a - (k + 1) * 5 + i * (k + 1) * 1.2, y + 9); }
    const piece = (x: number, y: number, k: number, col: string, king: boolean) => at(c, x, y, k, () => { c.fillStyle = col; poly(c, -11, 0, 11, 0, 9, -5, 6, -8, 4, king ? -34 : -20, -4, king ? -34 : -20, -6, -8, -9, -5); if (king) { poly(c, -8, -46, -5, -34, 5, -34, 8, -46, 0, -42); c.fillRect(-1.3, -54, 2.6, 11); c.fillRect(-4, -51, 8, 2.6); } else { c.beginPath(); c.arc(0, -25, 6.4, 0, 7); c.fill(); } });
    piece(36, 74, 1, INK, true); piece(16, 72, 0.8, INK, false); piece(98, 74, 1, IVORY, true); piece(118, 72, 0.8, IVORY, false); piece(66, 79, 0.9, GOLD, false); },

  // Technologien
  drone(c) { sky(c, NIGHT, true, 100, 40, 20); ground(c, 76); c.fillStyle = 'rgba(238,90,60,.28)'; poly(c, 92, 42, 104, 77, 122, 77); c.strokeStyle = 'rgba(255,130,95,.9)'; limb(c, 0.9, 92, 42, 113, 77);
    at(c, 60, 36, 1.18, () => {
      c.fillStyle = '#39465e'; poly(c, 2, -2, -4, -2, -26, -24, -21, -24); // hinterer Flügel
      c.fillStyle = '#9aa9bd'; poly(c, -30, -1.6, 6, -4.6, 18, -7, 29, -4.5, 32, 0, 28, 3.4, 8, 3.4, -30, 1.8);
      c.fillStyle = '#5d6c84'; poly(c, -30, 0.4, 31.6, 0.6, 28, 3.4, 8, 3.4, -30, 1.8);
      c.fillStyle = '#c3cedb'; poly(c, 8, 0, -2, 0, -20, 30, -14, 30); c.fillStyle = '#ee5a3c'; poly(c, -15.4, 22.6, -11, 25, -14, 30, -20, 30);
      c.fillStyle = '#9aa9bd'; poly(c, -22, -1, -29, -1, -38, -13, -33, -13); c.fillStyle = '#5d6c84'; poly(c, -22, 1, -29, 1, -37, 9, -32, 9);
      c.strokeStyle = 'rgba(244,239,227,.65)'; limb(c, 0.9, -31.5, -8, -31.5, 8);
      c.fillStyle = INK; c.beginPath(); c.arc(24, 5, 3.6, 0, 7); c.fill(); c.fillStyle = '#ff7a52'; c.beginPath(); c.arc(25.2, 5.8, 1.5, 0, 7); c.fill();
    }, false, -0.1); },
  exo(c) { sky(c, SPACE, false); blob(c, '#4fd0e0', 66, 40, 52, 0.55); ground(c, 78);
    const plate = '#5d728c', dark = '#2b3a50', glow = '#8ff0ff';
    for (const d of [-1, 1]) { // Beine und Arme: außen das Gestell, in den Gelenken Licht
      c.strokeStyle = dark; limb(c, 7, 66 + d * 6, 50, 66 + d * 11, 64, 66 + d * 10, 78); limb(c, 6.4, 66 + d * 15, 29, 66 + d * 25, 41, 66 + d * 21, 55);
      c.strokeStyle = plate; limb(c, 4, 66 + d * 10, 53, 66 + d * 13.6, 64, 66 + d * 12.6, 76); limb(c, 3.6, 66 + d * 17, 29, 66 + d * 27.4, 41, 66 + d * 23, 54);
      c.fillStyle = plate; c.beginPath(); c.ellipse(66 + d * 17, 27, 7.4, 6.4, d * 0.4, 0, 7); c.fill(); poly(c, 66 + d * 6, 80, 66 + d * 7, 74, 66 + d * 15, 74, 66 + d * 19, 80);
      c.fillStyle = dark; c.beginPath(); c.arc(66 + d * 21, 57, 4.4, 0, 7); c.fill();
      for (const [x, y] of [[26, 41], [12.4, 64], [17, 27]]) { blob(c, glow, 66 + d * x, y, 6, 0.8); c.fillStyle = glow; c.beginPath(); c.arc(66 + d * x, y, 1.9, 0, 7); c.fill(); }
    }
    c.fillStyle = plate; poly(c, 52, 24, 80, 24, 77, 40, 73, 52, 59, 52, 55, 40); c.fillStyle = '#7f95ae'; poly(c, 55, 26, 65, 26, 65, 38, 58, 38); poly(c, 77, 26, 67, 26, 67, 38, 74, 38); c.fillStyle = dark; c.fillRect(59, 42, 14, 7);
    blob(c, glow, 66, 33, 9, 0.9); c.fillStyle = glow; c.beginPath(); c.arc(66, 33, 2.8, 0, 7); c.fill();
    c.fillStyle = plate; c.beginPath(); c.ellipse(66, 14, 8.4, 9.4, 0, 0, 7); c.fill(); c.fillStyle = dark; c.fillRect(62, 21, 8, 4); c.fillStyle = glow; poly(c, 59.4, 12, 72.6, 12, 71, 17, 61, 17); },
  truck(c) { sky(c, DUSK, true, 98, 42, 20); ground(c, 72); const lorry = (x: number, y: number, k: number) => at(c, x, y, k, () => { c.fillStyle = INK; poly(c, -30, -6, -30, -27, -26, -31, 8, -31, 10, -27, 10, -6); poly(c, 12, -4, 12, -24, 24, -24, 30, -14, 34, -12, 34, -4); c.fillRect(-32, -7, 66, 4); c.fillStyle = '#e2b56a'; poly(c, 16, -14, 16, -21, 22, -21, 26, -14); c.fillStyle = INK; for (const q of [-21, -9, 24]) { c.beginPath(); c.arc(q, -1, 6, 0, 7); c.fill(); } c.fillStyle = RIM; for (const q of [-21, -9, 24]) { c.beginPath(); c.arc(q, -1, 2, 0, 7); c.fill(); } }); lorry(104, 70, 0.5); lorry(50, 75, 1.15); },
  combo(c) { sky(c, DUSK, true, 74, 46, 25); at(c, 86, 16, 0.55, () => jet(c, INK), false, -0.08); ground(c, 74); at(c, 86, 77, 0.8, () => tank(c, INK, RIM)); at(c, 16, 77, 0.75, () => soldier(c, INK, 0.9, 0)); at(c, 36, 77, 0.75, () => soldier(c, INK, 2.3, 0)); },
  rail(c) { sky(c, DAY, true, 28, 28, 13); c.fillStyle = '#5b7b68'; poly(c, 0, 62, 44, 44, 90, 56, 132, 40, 132, 84, 0, 84); c.fillStyle = '#26334b'; c.fillRect(0, 66, W, 4); for (let i = 0; i < 6; i++) c.fillRect(8 + i * 24, 70, 5, 14); c.fillStyle = IVORY; poly(c, 0, 48, 84, 48, 104, 53, 122, 63, 122, 66, 0, 66); c.fillStyle = '#17324a'; poly(c, 90, 52, 102, 55, 110, 59, 92, 59); for (let i = 0; i < 7; i++) c.fillRect(4 + i * 12, 53, 8, 5); c.fillStyle = '#ee5a3c'; c.fillRect(0, 61.5, 117, 1.8); },
  wind(c) { sky(c, DAY, true, 26, 30, 14); ground(c, 70, '#3b6a56'); c.fillStyle = IVORY; for (const [x, y, k, a] of [[100, 24, 1, 0.3], [66, 36, 0.72, 1.1], [44, 46, 0.5, 0.1]]) { poly(c, x - 1.8 * k, 76, x - 1 * k, y, x + 1 * k, y, x + 1.8 * k, 76); for (let i = 0; i < 3; i++) at(c, x, y, k, () => poly(c, -1.6, 0, -2.4, -8, 0, -30, 1.6, -8, 1.6, 0), false, a + i * 2.094); c.beginPath(); c.arc(x, y, 2.4 * k, 0, 7); c.fill(); } c.fillStyle = '#17324a'; for (let i = 0; i < 3; i++) poly(c, 6 + i * 20, 80, 10 + i * 20, 71, 26 + i * 20, 71, 22 + i * 20, 80); },
  fusion(c) { sky(c, SPACE, false); blob(c, '#b06cff', 66, 42, 54, 0.55); c.lineWidth = 9; c.strokeStyle = '#22364f'; c.beginPath(); c.ellipse(66, 42, 46, 20, 0, 0, 7); c.stroke(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; blob(c, i % 2 ? '#ff7ad0' : '#7fa8ff', 66 + Math.cos(a) * 46, 42 + Math.sin(a) * 20, 8, 0.8); } blob(c, '#fff0f8', 66, 42, 13, 0.7); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0a1526'; for (let i = 0; i < 10; i++) { const a = i * 0.628; at(c, 66 + Math.cos(a) * 46, 42 + Math.sin(a) * 20, 1, () => c.fillRect(-2, -10, 4, 20), false, a); } c.fillRect(0, 74, W, 10); },
  health(c) { sky(c, DAY, true, 26, 26, 12); ground(c, 74, '#274a4c'); c.fillStyle = IVORY; c.fillRect(34, 32, 70, 46); c.fillStyle = '#dfe6e6'; c.fillRect(84, 32, 20, 46); c.fillStyle = '#17324a'; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) if (x !== 2) c.fillRect(39 + x * 13, 44 + y * 10, 7, 5); c.fillStyle = '#ee5a3c'; c.fillRect(58, 14, 6, 22); c.fillRect(50, 22, 22, 6); c.fillStyle = '#7fb2c9'; c.fillRect(56, 64, 12, 14); at(c, 114, 77, 0.9, () => { c.fillStyle = IVORY; poly(c, -16, 0, -16, -15, 3, -15, 11, -7, 14, -6, 14, 0); c.fillStyle = '#ee5a3c'; c.fillRect(-16, -6, 30, 2); c.fillRect(-8, -12, 2.4, 6); c.fillRect(-10, -10, 6.4, 2.2); c.fillStyle = INK; for (const q of [-9, 8]) { c.beginPath(); c.arc(q, 1, 3.4, 0, 7); c.fill(); } }); },
  chip(c) { sky(c, SPACE, false); blob(c, '#4fd0e0', 66, 42, 50, 0.45); c.strokeStyle = '#4fd0e0'; for (let i = 0; i < 6; i++) { const q = 24 + i * 7.2; limb(c, 1.1, 88, q, 104, q); limb(c, 1.1, 104, q, 116, q + (i - 2.5) * 6); limb(c, 1.1, 44, q, 28, q); limb(c, 1.1, 28, q, 16, q + (i - 2.5) * 6); limb(c, 1.1, 48 + i * 7.2, 20, 48 + i * 7.2, 8); limb(c, 1.1, 48 + i * 7.2, 64, 48 + i * 7.2, 76); } c.fillStyle = GOLD; for (let i = 0; i < 6; i++) for (const [x, y] of [[116, 24 + i * 7.2 + (i - 2.5) * 6], [16, 24 + i * 7.2 + (i - 2.5) * 6]]) { c.beginPath(); c.arc(x, y, 1.9, 0, 7); c.fill(); } c.fillStyle = '#0a1526'; c.fillRect(44, 20, 44, 44); c.strokeStyle = '#7fd4ff'; c.lineWidth = 1.6; c.strokeRect(44, 20, 44, 44); c.strokeRect(54, 30, 24, 24); c.fillStyle = '#5fe0c8'; for (let i = 0; i < 9; i++) if (i !== 4) c.fillRect(57.5 + (i % 3) * 6.6, 33.5 + Math.floor(i / 3) * 6.6, 4, 4); c.fillStyle = GOLD; c.fillRect(64.1, 40.1, 4, 4); },
  brain(c) { sky(c, SPACE, false); blob(c, '#7fd4ff', 70, 38, 48, 0.4); c.fillStyle = '#0a1322'; poly(c, 44, 84, 46, 66, 34, 62, 36, 52, 30, 48, 37, 36, 38, 20, 54, 8, 78, 7, 96, 18, 100, 36, 92, 54, 90, 84); c.strokeStyle = '#7fd4ff'; const n: [number, number][] = [[52, 24], [66, 15], [82, 20], [90, 34], [76, 32], [60, 36], [48, 40], [70, 48], [84, 46]]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [0, 5], [1, 4], [4, 7], [7, 8], [3, 8], [5, 7], [0, 6]]) limb(c, 0.9, ...n[i], ...n[j]); for (const [i, [x, y]] of n.entries()) { c.fillStyle = i % 3 ? '#d5f1ff' : GOLD; c.beginPath(); c.arc(x, y, i % 3 ? 2 : 2.8, 0, 7); c.fill(); } },
  mast(c) { sky(c, DUSK, true, 34, 50, 20); ground(c, 74); c.strokeStyle = INK; limb(c, 2.2, 74, 76, 84, 12); limb(c, 2.2, 94, 76, 84, 12); for (let i = 0; i < 5; i++) { const y = 70 - i * 11, q = (y - 12) * 0.156; limb(c, 1.1, 84 - q, y, 84 + q * 0.8, y - 11); limb(c, 1.1, 84 + q, y, 84 - q * 0.8, y - 11); } limb(c, 1.4, 84, 12, 84, 4); for (const r of [12, 20, 28]) for (const a of [0, Math.PI]) { c.strokeStyle = `rgba(255,231,176,${1 - r / 36})`; c.lineWidth = 1.8; c.beginPath(); c.arc(84, 10, r, a - 0.55, a + 0.55); c.stroke(); } c.fillStyle = INK; for (const [x, h] of [[4, 18], [16, 28], [30, 14], [44, 22], [108, 26], [120, 16]]) c.fillRect(x, 76 - h, 11, h); c.fillStyle = GOLD; for (const [x, y] of [[20, 54], [20, 60], [7, 64], [48, 60], [112, 56], [112, 63]]) c.fillRect(x, y, 3, 3); },
  sub(c) { water(c, 0, '#2d6f86', '#04101a'); c.fillStyle = 'rgba(185,211,205,.14)'; for (const x of [20, 58, 96]) poly(c, x, 0, x + 13, 0, x - 8, 84, x - 34, 84); at(c, 66, 46, 1, () => { c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 48, 10, 0, 0, 7); c.fill(); poly(c, -4, -8, -1, -22, 16, -22, 18, -8); c.strokeStyle = INK; limb(c, 1.6, 8, -22, 8, -33); limb(c, 1.6, 8, -33, 13, -33); poly(c, -44, 0, -56, -12, -50, -12, -38, -3); poly(c, -44, 0, -56, 12, -50, 12, -38, 3); c.fillStyle = 'rgba(127,178,201,.5)'; poly(c, -30, -7, 26, -8, 38, -5, 26, -5.6, -30, -5); }); c.fillStyle = 'rgba(213,232,234,.55)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(8 - (i % 3) * 3 + i, 44 - i * 4, 1 + (i % 3) * 0.6, 0, 7); c.fill(); } c.fillStyle = '#04101a'; poly(c, 0, 84, 0, 76, 28, 70, 60, 78, 96, 68, 132, 76, 132, 84); },
  station(c) { sky(c, SPACE, false); stars(c); c.fillStyle = '#2d6f86'; c.beginPath(); c.arc(66, 176, 112, 0, 7); c.fill(); c.strokeStyle = '#8fd0dc'; c.lineWidth = 1.6; c.beginPath(); c.arc(66, 176, 113, 0, 7); c.stroke(); at(c, 66, 34, 1, () => { c.fillStyle = '#c4cfd8'; c.fillRect(-18, -4.6, 36, 9.2); c.fillRect(-5, -16, 10, 32); c.fillRect(-46, -1.2, 92, 2.4); c.fillStyle = '#8fa3b8'; c.fillRect(-9, -4.6, 2, 9.2); c.fillRect(8, -4.6, 2, 9.2); for (const x of [-46, -32, 24, 38]) for (const y of [-19, 3]) { c.fillStyle = GOLD; c.fillRect(x, y, 9, 16); c.strokeStyle = '#0c1423'; c.lineWidth = 0.6; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x, y + i * 4); c.lineTo(x + 9, y + i * 4); c.stroke(); } } }, false, -0.2); },
  moon(c) { sky(c, SPACE, false); stars(c); c.fillStyle = '#2d6f86'; c.beginPath(); c.arc(102, 22, 13, 0, 7); c.fill(); c.fillStyle = '#6f9a6c'; c.beginPath(); c.ellipse(98, 19, 6, 4, 0.5, 0, 7); c.fill(); c.fillStyle = '#a9b0b6'; c.beginPath(); c.moveTo(0, 84); for (let x = 0; x <= W; x += 4) c.lineTo(x, 62 + Math.sin(x * 0.05) * 3); c.lineTo(W, 84); c.fill(); c.fillStyle = '#878f97'; for (const [x, y, r] of [[16, 74, 9], [112, 76, 11], [92, 67, 4]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, 7); c.fill(); } for (const [x, r] of [[44, 17], [74, 11]]) { c.fillStyle = 'rgba(213,241,255,.85)'; c.beginPath(); c.arc(x, 66, r, Math.PI, 0); c.fill(); c.strokeStyle = '#17324a'; c.lineWidth = 1; for (const q of [0.35, 0.75]) { c.beginPath(); c.ellipse(x, 66, r * q, r, 0, Math.PI, 2 * Math.PI); c.stroke(); } c.fillStyle = GOLD; c.fillRect(x - 3, 59, 6, 7); } c.fillStyle = '#17324a'; c.fillRect(58, 62, 8, 4); c.fillStyle = IVORY; limb(c, 1.2, 22, 64, 22, 40); c.fillStyle = '#ee5a3c'; c.fillRect(22, 40, 13, 8); },
  robot(c) { sky(c, ['#101a30', '#2c3c58', '#8a6a4c'], false); blob(c, '#ffb050', 88, 58, 26, 0.6); c.fillStyle = INK; c.fillRect(0, 68, W, 16); c.strokeStyle = GOLD; for (const [x, d] of [[30, 1], [104, -1]] as const) { c.strokeStyle = '#d99a2e'; limb(c, 7, x, 66, x + 4 * d, 40); limb(c, 5.4, x + 4 * d, 40, x + 28 * d, 26); limb(c, 3.4, x + 28 * d, 26, x + 34 * d, 44); c.fillStyle = INK; for (const [q, y] of [[4, 40], [28, 26]]) { c.beginPath(); c.arc(x + q * d, y, 3.4, 0, 7); c.fill(); } c.fillRect(x - 9, 62, 18, 8); } c.fillStyle = '#8fa3b8'; poly(c, 48, 66, 50, 56, 58, 49, 78, 49, 86, 56, 90, 58, 90, 66); c.globalCompositeOperation = 'lighter'; blob(c, '#fff0c8', 66, 47, 8, 1); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#ffe7b0'; for (let i = 0; i < 7; i++) limb(c, 0.7, 66, 48, 66 + Math.cos(i * 0.9) * 13, 48 - Math.abs(Math.sin(i * 0.9)) * 12); },
};
const TECH_ART: Record<string, string> = {
  drill: 'barracks', mountain: 'mtn', artillery: 'art', mech: 'tank', logistics: 'truck', combined: 'combo', drones: 'drone', exo: 'exo', agrar: 'farm', industry: 'factory', rail: 'rail', trade: 'port', finance: 'gold',
  energy: 'wind', automation: 'robot', fusion: 'fusion', education: 'university', health: 'health', admin: 'summit', intel: 'spy', welfare: 'crowd', digital: 'chip', media: 'mast', ai: 'brain', navy: 'fleet', flight: 'air',
  missiles: 'missile', submarine: 'sub', satellite: 'telescope', nuclear: 'nuke', station: 'station', moonbase: 'moon',
  x_swarm: 'drone', x_shield: 'fort', x_ghost: 'spy', x_robots: 'robot', x_rail: 'art', x_market: 'gold', x_deep: 'sub', x_wire: 'fusion', x_print: 'factory', x_gravity: 'rail', x_genes: 'health', x_mind: 'brain', x_rain: 'farm', x_tongue: 'crowd', x_calm: 'mast', x_tune: 'robot', x_patent: 'gold', x_school: 'brain',
};
/** Motive für Großprojekte (proj_), Reichsziele (an_) und Staatskurse (c_). */
const PLAN_ART: Record<string, string> = {
  duty_1: 'tariff', duty_0: 'port', 'duty_-1': 'sail', tax_1: 'taxhigh', tax_0: 'taxmid', 'tax_-1': 'taxlow', draft_1: 'draftall', draft_0: 'draftreg', 'draft_-1': 'draftpro',
  proj_trade: 'port', proj_fortress: 'fort', proj_academy: 'barracks', proj_reform: 'summit', proj_levy: 'inf',
  an_realm: 'combo', an_rival: 'tank', an_sword: 'art', an_dictate: 'summit', an_lords: 'crown', an_league: 'expo', an_traders: 'canal', an_savants: 'university', an_works: 'factory', an_bastion: 'fort', an_haven: 'memorial', an_waves: 'fleet', an_marvel: 'skycity',
  m_modern: 'expo', m_equal: 'court', m_powder: 'art', m_future: 'station', m_cold: 'cold1',
  g_endless: 'memorial', g_domination: 'tank', g_continent: 'combo', g_prosperity: 'port', g_survival: 'fort', g_timeLimit: 'newyear', g_space: 'moon', g_wonders: 'skycity',
  ag_0: 'summit', ag_1: 'standoff', ag_2: 'art', sk_0: 'school', sk_1: 'chess', sk_2: 'crown',
  mo_sanction: 'fort', mo_aid: 'gold', mo_freetrade: 'port', mo_science: 'lab', mo_health: 'health', mo_disarm: 'memorial', mo_nonuke: 'nuke',
  op_steal: 'safe', op_sabotage: 'boom', op_unrest: 'crowd', op_smear: 'paper',
  ro_bulwark: 'fort', ro_depot: 'barracks', ro_market: 'port', ro_campus: 'lab', ro_meeting: 'summit',
  lf_trade: 'port', lf_defence: 'fort', lf_science: 'lab',
  er_power: 'combo', er_growth: 'gold', er_lore: 'lab', er_fame: 'summit', er_works: 'skycity',
  xa_appeal: 'mast', xa_cells: 'crowd', xa_arms: 'truck', xa_sabotage: 'boom',
  dg_land: 'combo', dg_gold: 'gold', dg_tech: 'lab', dg_battles: 'tank', dg_built: 'factory', dg_summits: 'summit',
  ch_lifeline: 'blockade', ch_alps: 'mtn', ch_exile: 'trek', ch_union: 'summit', ch_scholars: 'university', ch_danube: 'combo', ch_dwarf: 'gold', ch_broker: 'salon2', ch_empire: 'crown', ch_broke: 'broke', ch_merchant: 'tariff', ch_thaw: 'cold0', ch_fronts: 'loom', ch_ring: 'chess',
  r_0: 'farm', r_1: 'oil', r_2: 'mine', r_3: 'crystal',
  c_balance: 'summit', c_military: 'tank', c_trade: 'port', c_science: 'lab', c_welfare: 'health', c_expansion: 'combo', c_isolation: 'fort',
};
/** Manöver im Militärfenster. */
export const drillArt = (id: string): string => artHtml(({ quiet: 'quiet', show: 'loom', joint: 'joint' } as Record<string, string>)[id] ?? '');
/** Bild zu jedem laufenden Auftrag. */
const MISSION_ART: Record<string, string> = {
  tech: 'lab', build: 'factory', income: 'gold', army: 'barracks', stab: 'stadium', pacts: 'port', ally: 'shake', cells: 'tank', battles: 'clash', pocket: 'standoff', ops: 'warplan', treaty: 'letters', cities: 'triumph', general: 'marshal',
  spy: 'spy', votes: 'summit', wedge: 'split', mediate: 'memorial', forge: 'exo', convoy: 'sail', bubble: 'bourse', squeeze: 'tariff', wonder: 'expo', strait: 'canal', vassal: 'crown',
};
export const missionHtml = (id: string): string => artHtml(MISSION_ART[id] ?? '');
export const planHtml = (id: string): string => artHtml(PLAN_ART[id] ?? '');
export const techHtml = (id: string): string => artHtml(TECH_ART[id] ?? '');
/** Bild zum Thema einer Entscheidung oder Krise. */
function dragonScene(c: Ctx, what: 'egg' | 0 | 1 | 2 | 'fire' | 'water' | 'stone'): void {
  if (what === 'egg') {
    c.fillStyle = '#4a2f1c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#38220f'; for (let i = 1; i < 11; i++) limb(c, 1, i * 13, 0, i * 13, 68); blob(c, '#ffcf7a', 66, 44, 64, 0.65); c.fillStyle = '#2e1b0d'; c.fillRect(0, 68, W, 20);
    c.fillStyle = '#d8ae4a'; c.beginPath(); c.ellipse(66, 70, 40, 9, 0, 0, 7); c.fill(); at(c, 66, 68, 1.1, () => drakeEgg(c)); c.strokeStyle = '#f0cc6a'; for (let i = 0; i < 22; i++) limb(c, 1.1, 30 + i * 3.4, 74, 27 + i * 3.6 + ((i * 7) % 5), 64 + ((i * 5) % 6)); at(c, 112, 78, 0.95, () => person(c, '#2f5a4c', 1), true); at(c, 24, 77, 0.8, () => { c.fillStyle = '#f2eee2'; c.beginPath(); c.ellipse(0, -13, 12, 8, 0, 0, 7); c.fill(); c.strokeStyle = INK; limb(c, 2, -6, -7, -6, 0); limb(c, 2, 6, -7, 6, 0); c.fillStyle = INK; c.beginPath(); c.ellipse(13, -16, 4.6, 5.4, 0, 0, 7); c.fill(); }); return;
  }
  if (typeof what === 'number') {
    c.fillStyle = what === 0 ? '#5a2f3a' : what === 1 ? '#9ad4e6' : '#b8b0a0'; c.fillRect(0, 0, W, H); c.fillStyle = what === 0 ? '#3a1d24' : what === 1 ? '#6aa86a' : '#7a7266'; c.fillRect(0, 66, W, 22);
    if (what === 0) { c.fillStyle = '#8a7a72'; c.fillRect(78, 14, 48, 54); c.fillStyle = '#1c1014'; c.fillRect(87, 28, 30, 40); blob(c, '#ff9a3a', 102, 56, 26, 0.9); for (const [x, h] of [[94, 14], [102, 22], [110, 13]]) { c.fillStyle = '#ff7a2a'; poly(c, x - 6, 67, x, 67 - h, x + 6, 67); c.fillStyle = '#ffd84a'; poly(c, x - 3, 67, x, 67 - h * 0.55, x + 3, 67); } }
    else if (what === 1) { c.fillStyle = '#e8e2d2'; c.beginPath(); c.ellipse(98, 68, 32, 9, 0, 0, 7); c.fill(); c.fillStyle = '#3f9ad6'; c.beginPath(); c.ellipse(98, 66, 27, 6, 0, 0, 7); c.fill(); c.strokeStyle = '#d9f3f6'; for (const q of [-1, 1]) { c.lineWidth = 2; c.beginPath(); c.moveTo(98, 62); c.quadraticCurveTo(98 + q * 6, 24, 98 + q * 18, 60); c.stroke(); } }
    else { for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (!(r === 2 && k === 0) && !(r === 3 && k === 0)) { c.fillStyle = (r + k) % 2 ? '#8b8299' : '#9d95a8'; c.fillRect(80 + k * 14 - (r % 2) * 5, 14 + r * 13.4, 13, 12.4); } c.fillStyle = '#6d6478'; for (const [x, y] of [[74, 66], [82, 69], [68, 70]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } }
    at(c, 44, 74, 0.98, () => drake(c, null)); return;
  }
  sky(c, what === 'fire' ? ['#3a1430', '#a83a3a', '#f0a04a'] : what === 'water' ? ['#1c4a7e', '#5ab0d6', '#c9ecf0'] : ['#2f2a4a', '#6a5f8a', '#c9b8c9'], false);
  c.fillStyle = 'rgba(16,22,40,.8)'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 66); for (const [x, y] of [[18, 56], [34, 68], [60, 74], [90, 70], [112, 58], [132, 64]]) c.lineTo(x, y); c.lineTo(W, H); c.fill();
  at(c, 52, 80, 0.92, () => drake(c, what, true)); for (const x of [112, 122]) at(c, x, 84, 0.42, () => person(c, '#0a1222', 1), true);
}
/** Blip im Ganzen, etwa 30 hoch, Füße bei 0 */
function blipBody(c: Ctx): void {
  c.strokeStyle = '#2f8f7a'; for (const q of [-1, 1]) limb(c, 1.5, q * 3, -23, q * 6.4, -31); c.fillStyle = '#ffd45a'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 6.6, -32, 2.1, 0, 7); c.fill(); }
  c.fillStyle = '#3fae93'; c.beginPath(); c.ellipse(0, -6, 6.4, 7, 0, 0, 7); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 3.4, -0.4, 3, 1.7, 0, 0, 7); c.fill(); c.strokeStyle = '#3fae93'; limb(c, 2.4, q * 5, -8, q * 9.4, -5); }
  c.fillStyle = '#58cbb0'; c.beginPath(); c.ellipse(0, -18, 10.4, 8.6, 0, 0, 7); c.fill(); for (const q of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(q * 4.1, -18.6, 3.7, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(q * 3.8, -18.2, 2.1, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q * 3.8 + 0.8, -19, 0.7, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 0.9; c.beginPath(); c.arc(0, -14.6, 2.6, 0.3, 2.84); c.stroke();
}
/** Fliegende Untertasse um den Nullpunkt, etwa 60 breit */
function saucer(c: Ctx, lit = true): void {
  c.fillStyle = 'rgba(150,235,255,.75)'; c.beginPath(); c.ellipse(0, -5, 12, 12, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-4, -11, 2.4, 3.6, 0.5, 0, 7); c.fill();
  c.fillStyle = '#8d9db8'; c.beginPath(); c.ellipse(0, 0, 30, 7.4, 0, 0, 7); c.fill(); c.fillStyle = '#c3cfe0'; c.beginPath(); c.ellipse(0, -2, 27, 5, 0, 0, 7); c.fill(); c.fillStyle = '#5d6c88'; c.beginPath(); c.ellipse(0, 5, 14, 3.6, 0, 0, 7); c.fill();
  for (let i = -3; i <= 3; i++) { c.fillStyle = lit ? ['#ffd45a', '#ff7a5a', '#8ff0c0'][(i + 3) % 3] : '#47536b'; c.beginPath(); c.arc(i * 7.6, 1.6 - Math.abs(i) * 0.5, 1.7, 0, 7); c.fill(); }
}
function ufoNight(c: Ctx, how: 'crash' | 'seen' | 'bye' | 'back'): void {
  sky(c, how === 'back' ? ['#0a2a2c', '#1f6f5e', '#8fd0a0'] : ['#0b1030', '#2a2f6a', '#6a5a9a'], false); stars(c);
  c.fillStyle = '#16233c'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 62); c.quadraticCurveTo(W * 0.3, 50, W * 0.6, 60); c.quadraticCurveTo(W * 0.85, 67, W, 58); c.lineTo(W, H); c.fill();
  if (how === 'crash') {
    c.fillStyle = '#c99a3a'; c.fillRect(0, 54, W, H - 54); c.strokeStyle = '#e6c05a'; for (let i = 0; i < 46; i++) limb(c, 1.1, i * 3, 68, i * 3 + ((i * 7) % 5) - 2, 50 + ((i * 13) % 5)); c.fillStyle = '#5a3a1c'; c.beginPath(); c.ellipse(62, 58, 34, 6, 0, 0, 7); c.fill();
    for (let i = 0; i < 7; i++) blob(c, '#aeb6c8', 40 - i * 5, 40 - i * 7, 8 + i, 0.3); at(c, 58, 50, 0.95, () => saucer(c, false), false, -0.28); at(c, 100, 66, 0.92, () => blipBody(c));
  } else if (how === 'seen') {
    c.fillStyle = 'rgba(255,245,200,.24)'; poly(c, 10, 0, 40, 76, 78, 76); poly(c, 120, 0, 50, 76, 88, 76); at(c, 64, 72, 1, () => saucer(c)); at(c, 64, 60, 0.6, () => blipBody(c)); for (const x of [14, 26, 104, 116]) at(c, x, 86, 0.5, () => soldier(c, '#0a1222', 0, 0), x > 60);
  } else if (how === 'bye') {
    c.fillStyle = 'rgba(255,240,170,.3)'; poly(c, 52, 40, 76, 40, 94, 78, 34, 78); at(c, 64, 36, 1, () => saucer(c), false, 0.08); c.fillStyle = '#e8627a'; for (const [x, y, r] of [[30, 40, 3], [98, 36, 2.4], [90, 52, 1.8]]) { c.beginPath(); c.arc(x - r * 0.9, y, r, 0, 7); c.arc(x + r * 0.9, y, r, 0, 7); c.fill(); poly(c, x - r * 1.8, y + r * 0.5, x + r * 1.8, y + r * 0.5, x, y + r * 2.7); }
    for (const [x, q] of [[22, 0.62], [34, 0.5], [106, 0.62]] as const) at(c, x, 74, q, () => person(c, '#0a1222', 1));
  } else {
    c.fillStyle = 'rgba(130,255,220,.34)'; poly(c, 50, 38, 78, 38, 112, 70, 22, 70); at(c, 64, 36, 1.05, () => saucer(c)); at(c, 64, 34, 0.4, () => blipBody(c)); at(c, 34, 66, 0.26, () => tank(c, '#1c1626', 'rgba(130,255,220,.7)'), false, 0.2); at(c, 94, 65, 0.26, () => tank(c, '#1c1626', 'rgba(130,255,220,.7)'), true, -0.3);
  }
}
function ufoBarn(c: Ctx, what: string): void {
  const cold = what === 'snow', wet = what === 'storm';
  c.fillStyle = '#3a2418'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a190f'; for (let i = 1; i < 12; i++) limb(c, 1, i * 11, 0, i * 11, 70); c.fillStyle = '#23150c'; c.fillRect(0, 56, W, H - 56); c.save(); c.translate(0, 9); c.fillStyle = cold ? '#9fc0dd' : wet ? '#2f3d5a' : '#1c2a5a'; c.fillRect(8, 12, 26, 26); c.strokeStyle = '#6a442a'; limb(c, 2.4, 8, 12, 34, 12, 34, 38, 8, 38, 8, 12); limb(c, 1.4, 21, 12, 21, 38); limb(c, 1.4, 8, 25, 34, 25);
  c.fillStyle = '#fff'; if (cold) for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(10 + ((i * 17) % 23), 14 + ((i * 11) % 23), 1, 0, 7); c.fill(); } else if (wet) { c.fillStyle = '#ffe27a'; poly(c, 24, 13, 17, 26, 21, 26, 17, 37, 29, 23, 24, 23, 28, 13); } else for (const [x, y] of [[12, 17], [28, 20], [17, 31], [30, 33]]) { c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); } c.restore();
  blob(c, '#ffcf7a', 76, 26, 60, 0.5); c.fillStyle = INK; c.fillRect(75.4, 0, 1.2, 20); poly(c, 70, 25, 82, 25, 78, 20, 74, 20); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(76, 26, 2.6, 0, 7); c.fill();
  at(c, 82, 52, 1, () => saucer(c)); c.fillStyle = '#d8ae4a'; for (const x of [44, 114]) { c.beginPath(); c.ellipse(x, 63, 13, 6, 0, 0, 7); c.fill(); } at(c, 28, 66, 0.98, () => blipBody(c));
  c.save(); c.translate(0, what === 'home' ? 9 : what === 'agents' ? 10 : what === 'costume' ? -14 : -18); c.strokeStyle = '#dfe6f0'; c.fillStyle = '#dfe6f0';
  if (what === 'spoons') for (let i = 0; i < 4; i++) { const x = 46 + i * 5; limb(c, 1.4, x, 82, x + 2, 73); c.beginPath(); c.ellipse(x + 2.4, 70.6, 1.9, 2.8, 0.2, 0, 7); c.fill(); }
  else if (what === 'press') { c.fillStyle = INK; c.fillRect(104, 64, 17, 12); c.fillStyle = '#9fd8ff'; c.beginPath(); c.arc(112, 70, 4, 0, 7); c.fill(); blob(c, '#ffffff', 107, 61, 16, 0.9); }
  else if (what === 'school') { c.fillStyle = '#e0a02e'; c.beginPath(); c.roundRect(46, 68, 13, 14, 3); c.fill(); c.fillStyle = '#b3341f'; c.fillRect(48, 74, 9, 5); }
  else if (what === 'magnet') { c.lineWidth = 5; c.strokeStyle = '#d8402f'; c.beginPath(); c.arc(54, 72, 6, Math.PI, 0); c.stroke(); c.fillStyle = IVORY; c.fillRect(45.5, 73, 5, 5); c.fillRect(57.5, 73, 5, 5); }
  else if (what === 'home') { c.strokeStyle = 'rgba(255,212,90,.8)'; limb(c, 0.8, 12, 17, 28, 20, 30, 33, 17, 31, 12, 17); }
  else if (what === 'agents') { c.fillStyle = '#0b0f1c'; for (const x of [102, 114]) { c.beginPath(); c.arc(x, 32, 4, 0, 7); c.fill(); c.fillRect(x - 7, 27.4, 14, 1.8); c.fillRect(x - 4, 22, 8, 6); poly(c, x - 7, 48, x - 5, 36, x + 5, 36, x + 7, 48); } c.strokeStyle = '#6a442a'; limb(c, 2, 94, 14, 122, 14, 122, 48, 94, 48, 94, 14); }
  else if (what === 'costume') { c.fillStyle = '#7a4fb8'; poly(c, 21, 57, 35, 57, 28, 40); c.fillStyle = GOLD; c.beginPath(); c.arc(28, 40, 2, 0, 7); c.fill(); }
  else if (what === 'goat') { c.fillStyle = IVORY; c.beginPath(); c.ellipse(108, 72, 10, 6, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(97, 64, 4.4, 3.4, 0.4, 0, 7); c.fill(); c.strokeStyle = IVORY; for (const x of [101, 105, 112, 115]) limb(c, 1.8, x, 75, x, 83); limb(c, 1.6, 99, 62, 103, 55); c.fillStyle = INK; c.beginPath(); c.arc(96, 63.4, 0.8, 0, 7); c.fill(); }
  else if (what === 'rocket') { c.fillStyle = '#e2583c'; c.fillRect(49, 62, 6, 18); poly(c, 48, 62, 56, 62, 52, 54); c.strokeStyle = '#8a5a34'; limb(c, 1.4, 52, 80, 52, 86); }
  else if (what === 'radio') { c.fillStyle = '#5a3a22'; c.beginPath(); c.roundRect(44, 68, 19, 13, 2); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(50, 74.6, 3.4, 0, 7); c.fill(); c.strokeStyle = 'rgba(143,240,192,.8)'; for (const r of [6, 10, 14]) { c.lineWidth = 1.1; c.beginPath(); c.arc(54, 64, r, -2.2, -0.9); c.stroke(); } }
  c.restore();
}
const TOPIC: Record<string, string> = {
  order_open: 'worldmap', order_war: 'allies', order_pact: 'roundtable', order_gold: 'goldport',
  space0: 'launchpad', space1: 'orbit', space2: 'station', space3: 'moon', spacePad: 'launchpad', spaceWreck: 'farewell', firm: 'firm', firmBid: 'shake', firmSlump: 'crash', vote: 'ballot', convoy: 'sail', bubble: 'bourse', slump: 'crash', wedge: 'split',
  call: 'barracks', dry: 'broke', gavel: 'relic', cabal: 'roundtable', fall: 'split', jab_cow: 'farm', jab_team: 'stadium', jab_map: 'worldmap', jab_song: 'concert', jab_fish: 'port', jab_balloon: 'balloons', jab_statue: 'relic', jab_cake: 'market', jab_gnome: 'farm', jab_parrot: 'rooster', jab_stamp: 'stamp', jab_sign: 'lemonade', jab_pink: 'gallery', jab_duck: 'port', jab_pizza: 'market', jab_hole: 'farm', yoke: 'letters', fini_meet: 'youth', fini_quest: 'crowd', fini_job: 'medal', fini_l0: 'oven', fini_l1: 'vault', fini_l2: 'speaker', fini_l3: 'bikes', fini_l4: 'worldmap', fini_l5: 'haunted', fini_l6: 'lemonade', dgn_egg: 'dgnegg', dgn_feed0: 'dgnfeed0', dgn_feed1: 'dgnfeed1', dgn_feed2: 'dgnfeed2', dgn_fire: 'dgnfire', dgn_water: 'dgnwater', dgn_stone: 'dgnstone', ufo_crash: 'ufocrash', ufo_seen: 'ufoseen', ufo_bye: 'ufobye', ufo_late: 'ufobye', ufo_back: 'ufoback', ufo_spoons: 'ufospoons', ufo_press: 'ufopress', ufo_storm: 'ufostorm', ufo_school: 'ufoschool', ufo_magnet: 'ufomagnet', ufo_home: 'ufohome', ufo_agents: 'ufoagents', ufo_costume: 'ufocostume', ufo_goat: 'ufogoat', ufo_rocket: 'uforocket', ufo_snow: 'ufosnow', ufo_radio: 'uforadio', brk_list: 'townplan', brk_deal: 'salon2', brk_won: 'farm', clk_meet: 'timelab', clk_back: 'timelab', bar_signs: 'worldmap', bar_glue: 'bridge', bar_sheep: 'farm', bar_ghost: 'haunted', bar_beard: 'marshal', bar_laces: 'socks', bar_bugle: 'homecoming', bar_frogs: 'camp', jdg_0: 'farm', jdg_1: 'market', jdg_2: 'gallery', jdg_3: 'camp', jdg_4: 'concert', jdg_5: 'stadium', jdg_6: 'pumpkins', jdg_7: 'lighthouse', jdg_8: 'palace', jdg_9: 'funfair', jdg_10: 'gold', jdg_11: 'farm', jdg_12: 'mtn', jdg_13: 'bridge', jdg_14: 'frost', jdg_15: 'port', trk_soup: 'oven', trk_bus: 'trknightbus', trk_fog: 'trkfog', trk_balloon: 'trkgummi', trk_cake: 'cake', trk_alarm: 'trkalarm', trk_band: 'march', trk_moles: 'mine', trk_doves: 'trkdoves', trk_skates: 'trkskates', trk_soap: 'trksoap', trk_socks: 'trksocks', trk_tramp: 'trktramp', gaz_desk: 'paper', gaz_war: 'clash', gaz_peace: 'shake', gaz_pact: 'allies', gaz_bond: 'crown', gaz_free: 'crowd', gaz_marvel: 'expo', gaz_tech: 'lab', gaz_built: 'townplan', gaz_win: 'triumph', gaz_f0: 'tram', gaz_f1: 'funfair', gaz_f2: 'port', gaz_f3: 'bikes', gaz_f4: 'clocktower', gaz_f5: 'oven', gaz_f6: 'youth', gaz_f7: 'crowd', gaz_f8: 'socks', gaz_f9: 'concert', gaz_f10: 'elephant', gaz_f11: 'bathtub', gaz_f12: 'squirrel', gaz_f13: 'rooster', th_offer: 'relic', th_trail: 'worldmap', th_end: 'homecoming', th_gone: 'haunted', voy_offer: 'balloons', voy_stop: 'worldmap', voy_fest: 'funfair', voy_market: 'market', voy_brain: 'lab', voy_end: 'homecoming', wsp_bid: 'summit', wsp_train: 'stadium', wsp_end: 'trophy', wsp_tub: 'sail', wsp_pull: 'farm', wsp_cheese: 'market', wsp_stairs: 'skycity', wsp_boot: 'stadium', wsp_cycle: 'bikes', wsp_sack: 'sackrun', wsp_stilt: 'stiltrun', wsp_chair: 'chairrun', wsp_waiter: 'trayrun', ladder_top: 'trophy', ladder_ask: 'market', ladder_debt: 'funfair', liege_cook: 'market', liege_parade: 'allies', liege_stamp: 'letters', liege_birthday: 'funfair', liege_aunt: 'train', liege_flag: 'headline', liege_portrait: 'gallery', liege_medal: 'crown', liege_free: 'homecoming', liege_rise: 'speaker', warbond: 'broke', luck: 'telescope', giant: 'allies', giantLast: 'standoff', coup: 'barracks', coupNight: 'putsch', upset: 'riot', upsetWon: 'palace', golden: 'golden', polar: 'polar', polarFlag: 'polarFlag', ring: 'salon1', frost: 'frost', found: 'skycity', beach: 'fleet', road: 'train', wall: 'fort', base: 'barracks', strait: 'canal', tariff: 'tariff', stamp: 'stamp', smuggle: 'smuggle', blockade: 'blockade',
  cold0: 'cold0', cold1: 'cold1', cold2: 'cold2', summit0: 'salon0', summit1: 'salon1', summit2: 'salon2', patron: 'patron', woo: 'woo', invite: 'invite', agent: 'agent', clash: 'clash', plot: 'plot', need: 'need', cab_eco: 'officeEco', cab_war: 'officeWar', cab_dip: 'officeDip', cab_affair: 'headline',
  of_alliance: 'summit', of_peace: 'memorial', of_vassal: 'tank', of_tribute: 'gold', of_ultimatum: 'warplan', government: 'trek', sd_border: 'standoff', loom: 'loom', sd_market: 'port', sd_sphere: 'chess', yearend: 'newyear', we_pirates: 'pirate', we_plague: 'plague', af_won: 'triumph', af_lost: 'fallen', af_draw: 'memorial',
  fg_inf: 'inf', fg_art: 'art', fg_tank: 'tank', fg_fleet: 'fleet',
  harvest: 'farm', refugees: 'trek', festival: 'funfair', reform: 'draftreg', incident: 'inf', trade: 'shake', strike: 'picket', scandal: 'bribe', quake: 'quake', startup: 'garage', brain: 'university', oilfind: 'oil',
  olympics: 'torch', press: 'paper', veterans: 'homecoming', arms: 'missile', border: 'mtn', spyCaught: 'jail', fishing: 'trawler', dam: 'dam', student: 'exchange', hacker: 'hacker', robots: 'robot', reactor: 'reactor',
  satcrash: 'satfall', hero: 'medal', deserters: 'trek', peaceMarch: 'march', farm: 'farm', museum: 'relic', volunteers: 'barracks', lottery: 'lotto',
  signal: 'telescope', signalReal: 'telescope', signalOven: 'oven', signalLeak: 'headline', kingpin: 'kingpin', kingpinTrial: 'court', kingpinBook: 'headline', pill: 'pill', pillGood: 'university', pillSick: 'plague', pillProof: 'lab', cup: 'trophy', cupFinal: 'penalty', cupEmpty: 'stadium',
  orator: 'speaker', oratorCrowd: 'speaker', oratorMinister: 'summit', oratorMartyr: 'memorial', mine: 'shaft', mineRich: 'shaft', mineCollapse: 'quake', mineFirm: 'factory', exile: 'asylum', exilePlan: 'spy', exileCrown: 'crown', exileFail: 'spy', exileThanks: 'gold',
  lab: 'lab', labBreak: 'lab', labLeak: 'labspill', labTruth: 'headline', marshal: 'marshal', marshalCoup: 'tank', marshalMemoir: 'memoir', town: 'wall', townTunnel: 'wall', townUnion: 'market',
  frontHarvest: 'farm', trenchTown: 'wall', museumCrates: 'relic', grandpas: 'homecoming', radioSong: 'speaker', emptyVault: 'vault', fullVault: 'gold', nightRiots: 'riot', goldenYears: 'stadium', schoolbook: 'school', governor: 'chess', hotline: 'standoff', railLink: 'train', poorNeighbour: 'farm', portSale: 'port', smugglers: 'smuggle', laureate: 'laurel', smog: 'factory', manoeuvre: 'tank', falseAlarm: 'missile', fieldPost: 'letters', oldBarracks: 'barracks', hostSummit: 'summit', taxHaven: 'boxes', bridge: 'bridge', bridgeOpen: 'bridge', bridgeCracks: 'cracks', wreck: 'wreck', wreckGold: 'wreck', wreckClaim: 'claim', youth: 'youth', youthVote: 'youth', youthStrike: 'picket',
};

const cache = new Map<string, string>();
function paint(w: number, h: number, k: number, draw: (c: Ctx) => void): HTMLCanvasElement {
  const cv = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }), c = cv.getContext('2d')!;
  c.scale(k, k); c.lineCap = 'round'; draw(c);
  return cv;
}
/** solid: Bild ohne durchsichtige Stellen. Es wird als JPEG gepackt, der Rest als PNG; beides geht vier- bis fünfmal so schnell wie WebP. */
export function make(key: string, w: number, h: number, k: number, draw: (c: Ctx) => void, solid = false): string {
  return cache.get(key) ?? onSight(() => {
    const old = cache.get(key); // dasselbe Bild kann auf einer Seite mehrmals stehen
    if (old) return old;
    // kurze Blob-Adresse statt langer Daten-URL: Fenster bauen ihr HTML oft neu auf
    const [head, data] = paint(w, h, k, draw).toDataURL(solid ? 'image/jpeg' : 'image/png', 0.92).split(','), raw = atob(data), url = URL.createObjectURL(new Blob([Uint8Array.from(raw, (x) => x.charCodeAt(0))], { type: head.slice(5, head.indexOf(';')) }));
    cache.set(key, url);
    return url;
  }, () => {
    const old = cache.get(key), blank = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'/%3E#${encodeURIComponent(key)}`;
    if (old) return old;
    later(key, w, h, k, draw, (u) => { for (const e of document.images) if (e.getAttribute('src') === blank) e.src = u; }, solid);
    return blank;
  });
}
/** Dasselbe auf Vorrat: Das Packen (rund drei Viertel der Zeit) läuft im Browser neben dem Spiel her. */
function bake(key: string, w: number, h: number, k: number, draw: (c: Ctx) => void, done: () => void): void {
  if (cache.has(key)) return done();
  paint(w, h, k, draw).toBlob((b) => { if (b && !cache.has(key)) cache.set(key, URL.createObjectURL(b)); done(); }, 'image/jpeg', 0.92); // die Bilder füllen ihre Fläche ganz
}
/** Schon gemaltes Bild oder leer; `later` malt es kurz danach in kleinen Häppchen und meldet die Adresse. Stockt das Bild ohnehin, werden die Häppchen größer. */
export const ready = (key: string): string => cache.get(key) ?? '';
const queue = new Map<string, () => void>();
export function later(key: string, w: number, h: number, k: number, draw: (c: Ctx) => void, done: (url: string) => void, solid = true): void {
  if (cache.has(key) || queue.has(key)) return;
  queue.set(key, () => done(make(key, w, h, k, draw, solid))); if (queue.size > 1) return;
  let last = performance.now();
  const step = (): void => { const t0 = performance.now(), end = t0 + Math.min(120, (t0 - last) * 0.3); do { const [id, f] = queue.entries().next().value!; try { f(); } finally { queue.delete(id); } } while (queue.size && performance.now() < end); last = performance.now(); if (queue.size) setTimeout(step, 20); };
  setTimeout(step, 20);
}
/** Bild zu einer Gattung, Waffe oder einem Weltwunder; leer, wenn es keines gibt. */
/** Ausschnitt, wenn das Bild als Streifen erscheint: hält Köpfe und Hauptsache im Bild. */
const focus = (id: string): string => (FOCUS[id] === undefined ? '' : ` style="object-position:50% ${FOCUS[id]}%"`);
export const artHtml = (id: string): string => (ART[id] ? `<img class="art" alt="" decoding="sync"${focus(id)} src="${make(id, W, H, 2, ART[id], true)}">` : '');
let fresh: ((art: string, id: string, foe: number) => string) | null = null;
/** main.ts hängt hier die gemalten Karten ein (cardpic.ts): Zeichnungen aus dealart.ts mit den Flaggen der Partie */
export const drawFresh = (f: typeof fresh): void => { fresh = f; };
/** Gibt es ein Bild genau dieses Namens? Kacheln übersetzen keine Themenwörter wie `topicHtml`. */
export const hasArt = (id: string): boolean => id in ART;
/** Breites Bild über einer Entscheidung, sonst das gleichnamige Bild. pic: dieselbe Zeichnung wie im Film dazu, foe: Land darin */
export const topicHtml = (kind: string, pic?: string, foe = -1): string => (pic && fresh?.(TOPIC[kind] ?? kind, pic, foe)) || wideArt(TOPIC[kind] ?? kind);
/** Zeichner und Maße des Bildes zu einer Entscheidung, für die Zwischensequenz. */
export const topicArt = (kind: string): { w: number; h: number; draw: (c: Ctx) => void } | null => { const id = (TOPIC[kind] ?? '') in ART ? TOPIC[kind] : kind; return id in ART ? { w: W, h: H, draw: ART[id] } : null; };
/** Blickhöhe im flachen Streifen (0 oben, 100 unten) für Bilder, deren Hauptsache nicht in der Mitte liegt. */
const FOCUS: Record<string, number> = { desk: 92, garage: 66, market: 72, cracks: 62, labspill: 50, claim: 52, officeEco: 42, officeWar: 42, officeDip: 42, palace: 34, worldmap: 40, allies: 42, roundtable: 62, goldport: 60, sail: 80, bourse: 72, crash: 40, split: 48, march: 36, torch: 16, trophy: 30, marshal: 27, medal: 78, laurel: 34, shake: 80, homecoming: 49, speaker: 36, riot: 66, picket: 50, vault: 74, bribe: 40, lotto: 58, boxes: 34, relic: 44, youth: 62, taxlow: 92, taxmid: 92, taxhigh: 88, draftpro: 62, draftreg: 54, draftall: 62, kingpin: 32, penalty: 42, court: 24, pill: 45, oven: 58, woo: 46, invite: 80, missile: 14, mtn: 24, triumph: 32, headline: 22, crowd: 38, need: 40, agent: 43, plot: 50, fort: 42, barracks: 60, inf: 48, lab: 40,
  canal: 82, polar: 74, polarFlag: 70, frost: 68, farewell: 92, launchpad: 42, orbit: 45, firm: 62, ballot: 46, telescope: 40, stadium: 54, balloons: 34, concert: 40, townband: 36, gallery: 44, funfair: 48, parklion: 44, parkpenguin: 36, parkelephant: 42, lemonade: 50, easter: 60, sniffer: 54, confetti: 56, runway: 66, tracker: 54, pumpkins: 46, ark: 42, wildfire: 58, snowfight: 40, cavern: 58, pancakes: 54, curling: 74, beacon: 58, truce: 52, freight: 46, lighthouse: 52, socks: 46, mittens: 44, trknightbus: 44, trkfog: 46, trkgummi: 48, trkalarm: 42, trkdoves: 38, trkskates: 40, trksoap: 40, trksocks: 38, trktramp: 36, sackrun: 50, stiltrun: 40, chairrun: 50, trayrun: 40, quizshow: 60, zooark: 40, catscratch: 50, saucer: 34, elekick: 34, octoshow: 44, beedance: 40, midsnack: 44, ostriches: 40, gulp: 40, hatchlings: 40, dackelbridge: 36, strays: 42, icerow: 36, spacetaxi: 48, lampdragon: 30, chameleon: 34, turtles: 40, ghosthour: 32, cookiemonsters: 36, maskball: 38, witchpot: 34, frogchoir: 58, schoolyard: 46, icewalk: 50, whalecode: 50, arktrip: 46, cakedrop: 50, tubepost: 50, goatrun: 46, spooks: 50, laughter: 50, basket: 46, hamster: 60, doodle: 50, moongolf: 50, noodle: 54, outhouse: 48, sledrun: 52, icefishing: 50, airdrop: 34, ducklings: 56, maze: 62, cornmaze: 60, pong: 67, grannypong: 67, mosaic: 66, gridlock: 42, paddock: 47, orchard: 47, anagram: 42, abcsoup: 50, airtent: 45, towelwar: 50, harbourjam: 42, windowpic: 66, shipcat: 24, seagulls: 50, mattresses: 44, waterbomb: 50, spotlight: 40, burst: 46, heatwave: 38, rescuer: 44, foam: 50, hollow: 50, raccoon: 34, nightdesk: 44, shredder: 52, workshop: 48, tvstage: 38, temple: 44, scales: 54, squirrel: 42, olduxb: 58, icebreaker: 48, treasure: 50, townplan: 50, satfall: 50, exchange: 40, memoir: 46, asylum: 46, elephant: 42, bikes: 46, praline: 56, fourrow: 50, memorial: 24, spy: 34, oil: 44, chess: 38, university: 58, factory: 50, port: 62, standoff: 40, patron: 40, farm: 74, expo: 56, pirate: 70, jail: 42, bridge: 40, wreck: 56, shaft: 74, wall: 80, train: 56, letters: 68, hacker: 34, reactor: 64, school: 36, loom: 62, tariff: 62, stamp: 88, smuggle: 88, blockade: 78, cold0: 26, cold1: 48, cold2: 34, trawler: 54, merc: 34, nuke: 26, exo: 12, brain: 34, wind: 38, putsch: 52, crown: 26, health: 44, drone: 36, quake: 74, safe: 42, skycity: 50, seedvault: 40, summit: 52, air: 48, fusion: 50, airbase: 34, fallen: 38, clash: 68, rail: 74, truck: 60, moon: 66, trek: 57, tank: 70, mine: 24, dome: 75, joint: 42, plague: 60, camp: 54, mast: 58, fleet: 68 };
/** Dasselbe breite Bild nach Bildnamen, etwa für Weltwunder. */
export const wideArt = (id: string): string => (ART[id] ? `<img class="topic" alt="" decoding="sync" data-art="${id}"${focus(id)} src="${make(id + '+', W, H, 5, ART[id], true)}">` : '');
/** Zartes Bild am rechten Rand einer Fensterleiste. */
export const headArt = (id: string): string => (ART[id] ? `<i class="headart" style="background-image:url(${make(id + '+', W, H, 5, ART[id], true)})"></i>` : '');
/** Standbild einer großen Szene für Dialoge (Ergebnis, Niederlage). */
export const sceneHtml = (kind: SceneKind, t = 6.3): string => `<img class="scene" alt="" src="${make(`${kind}${t}`, 600, 230, 1.5, (c) => new Scene(kind, 600, 230, 1.5, 0.62, 0.74).draw(c, t), true)}">`;
/** Zeichnet die Bilder in ruhigen Momenten vor, erst die kleinen, dann die breiten: Kein Fenster und kein Ereignis hält das Spiel dafür an. */
export function warmArt(heads: readonly string[] = []): void {
  const jobs = [['', 2], ['+', 5]].flatMap(([tail, k]) => Object.keys(ART).filter((id) => tail || !(id in PLAY_ART)).map((id) => [id, id + tail, k as number] as const)); // Abenteuerbilder gibt es nur breit
  // Zuerst die Bilder der Länderwahl, dann die Köpfe der Fenster (heads): Sie werden als Erstes gebraucht
  const first = new Set(Object.keys(PLAN_ART).filter((k) => /^(m|g|ag|sk)_/.test(k)).map((k) => PLAN_ART[k]));
  const wide = new Set(heads.map((id) => id + '+')), rank = (key: string) => (first.has(key) ? 0 : wide.has(key) ? 1 : 2);
  jobs.sort((x, y) => rank(x[1]) - rank(y[1]));
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 120));
  const step = () => { const j = jobs.shift(); if (j) bake(j[1], W, H, j[2], ART[j[0]], () => idle(step)); };
  idle(step);
}
