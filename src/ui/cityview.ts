// Stadtansicht im Städtefenster: wächst mit Einwohnern und Bauten, gleiche Stadt sieht immer gleich aus.

import { bornName } from '../sim';
import { at, blob, jet, limb, poly, soldier, tank, type Ctx } from '../render/scenes';
import type { BuildingId, City } from '../sim';
import { landmarkOn } from '../render/landmarks';
import { make } from './art';

const W = 680, H = 132, G = 112, INK = '#0c1423', GOLD = '#e6b93f', IVORY = '#f4efe3';
/** Himmel oben, Mitte, Horizont; ferne Häuser; nahe Häuser. */
const MOODS = [
  ['#2c3454', '#a9583f', '#f3bd6b', '#7d4a42', '#1d2436'],
  ['#2f5f80', '#86adb4', '#f2e2b6', '#6d93a0', '#203a52'],
  ['#12344a', '#3a7083', '#b9d3cd', '#4c7f8c', '#14304a'],
  ['#0d0f20', '#4a2c48', '#d9705c', '#53304a', '#161b2e'],
] as const;

const WINTER = ['#1b2745', '#7d8cab', '#efd9d2', '#8a99b6', '#1f2c47'] as const;
/** snow: Winter mit Schnee auf Dächern und Boden; fire: frisch gefallene Stadt mit Bränden; siege: Feind vor den Toren. */
export interface CityLook { snow?: boolean; fire?: boolean; siege?: boolean }

export function cityView(c: City, coastal: boolean, name: string, look: CityLook = {}): string {
  const lv = (b: BuildingId) => c.b[b] ?? 0;
  const key = `stadt${c.cell}:${Math.round(Math.sqrt(c.pop) / 6)}:${coastal}:${(['factory', 'barracks', 'fort', 'university', 'port', 'airbase'] as const).map(lv).join('')}${c.job ? 'b' : ''}${c.expo !== undefined ? 'x' : ''}${look.snow ? 's' : ''}${look.fire ? 'f' : ''}${look.siege ? 'b!' : ''}`;
  return `<img class="cityview" alt="${name}" src="${make(key, W, H, 2, (g) => draw(g, c, coastal, lv, look), true)}">`;
}

/** Kleines Bild der Innenstadt für die Städteliste. */
export function cityThumb(c: City, coastal: boolean, look: CityLook = {}): string {
  const lv = (b: BuildingId) => c.b[b] ?? 0;
  const key = `klein${c.cell}:${Math.round(Math.sqrt(c.pop) / 6)}:${coastal}:${lv('factory')}${lv('university')}${lv('fort')}${look.snow ? 's' : ''}`;
  return `<img class="art" alt="" decoding="sync" src="${make(key, 190, 110, 1.4, (g) => { g.translate(-235, -10); draw(g, c, coastal, lv, look); }, true)}">`;
}

function draw(g: Ctx, city: City, coastal: boolean, lv: (b: BuildingId) => number, { snow, fire, siege }: CityLook): void {
  const r = (i: number) => Math.abs(Math.sin((city.cell % 9973) * 0.71 + i * 12.9898) * 43758.5453) % 1;
  const [top, mid, low, far, near] = snow ? WINTER : MOODS[Math.floor(r(1) * MOODS.length)], big = Math.min(1, Math.sqrt(city.pop / 12000));
  const sky = g.createLinearGradient(0, 0, 0, G);
  sky.addColorStop(0, top); sky.addColorStop(0.62, mid); sky.addColorStop(1, low);
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const sx = 250 + r(2) * 220, sr = 40;
  blob(g, '#ffe7b0', sx, 78, 110, 0.5);
  g.fillStyle = 'rgba(255,240,205,.9)'; g.beginPath(); g.arc(sx, 78, sr, 0, 7); g.fill();
  g.strokeStyle = 'rgba(110,60,30,.25)'; g.lineWidth = 1; g.beginPath(); g.ellipse(sx, 78, sr * 0.45, sr, 0, 0, 7); g.moveTo(sx, 38); g.lineTo(sx, 118); g.stroke();
  // ferne Häuserzeile, dichter und höher mit der Einwohnerzahl
  g.fillStyle = far;
  for (let x = 0, i = 0; x < W; i++) {
    const w = 9 + r(i + 20) * 14, mitte = 1 - Math.abs(x / W - 0.5) * 1.5;
    g.fillRect(x, G - 8 - (12 + 40 * big) * mitte * (0.35 + r(i + 60) * 0.65), w - 1, 80);
    x += w;
  }
  if (fire) for (let i = 0; i < 4; i++) { // Brände hinter den Häusern, der Rauch zieht nach rechts
    const x = 190 + i * 88 + r(i + 300) * 40;
    blob(g, '#ff7a35', x, G - 14, 46, 0.75); blob(g, '#ffd08a', x, G - 10, 20, 0.8);
    for (let k = 0; k < 12; k++) blob(g, '#1a1620', x + k * k * 0.9, G - 26 - k * 9, 9 + k * 3.4, 0.5 * (1 - k / 14));
  }
  const SNOW = '#e6ecf4';
  // Boden, bei Hafenstädten rechts Wasser
  const shore = coastal ? 520 : W + 40;
  g.fillStyle = INK; g.fillRect(0, G, shore, H);
  if (coastal) {
    const sea = g.createLinearGradient(0, G - 2, 0, H); sea.addColorStop(0, '#3a7083'); sea.addColorStop(1, '#0a1f2e');
    g.fillStyle = sea; g.fillRect(shore - 14, G - 2, W, H);
    g.strokeStyle = 'rgba(244,239,227,.35)'; for (let i = 0; i < 14; i++) limb(g, 1, shore + r(i + 90) * 160, G + 3 + (i % 5) * 3.4, shore + r(i + 90) * 160 + 14, G + 3 + (i % 5) * 3.4);
    g.fillStyle = INK; poly(g, shore - 30, H, shore - 30, G, shore - 6, G, shore + 4, H);
  }
  // Schnee bis an die Kante, an der Küste bleibt die Kaimauer als dunkler Streifen frei
  if (snow) { const ice = g.createLinearGradient(0, G, 0, H); ice.addColorStop(0, SNOW); ice.addColorStop(1, '#7f8fae'); g.fillStyle = ice; poly(g, 0, H, 0, G, coastal ? shore - 9 : shore, G, coastal ? shore - 3 : shore, H); }
  const hill = bornName(city) === 'Kapstadt'; // der Tafelberg steht hinter der Stadt
  if (hill) { g.fillStyle = '#5d6f6a'; poly(g, 150, G, 214, G - 44, 238, G - 82, 424, G - 82, 448, G - 44, 514, G); g.fillStyle = 'rgba(255,240,205,.14)'; poly(g, 238, G - 82, 424, G - 82, 430, G - 73, 232, G - 73); }
  // Innenstadt mit erleuchteten Fenstern
  const n = 5 + Math.round(big * 11), x0 = 330 - n * 8.5;
  for (let i = 0; i < n; i++) {
    const w = 13 + r(i + 120) * 6, mitte = 1 - Math.abs((i + 0.5) / n - 0.5) * 1.3, h = (18 + 66 * big * (0.35 + 0.65 * r(i + 150))) * (0.45 + 0.55 * mitte), x = x0 + i * 17, y = G - h;
    g.fillStyle = near; g.fillRect(x, y, w, h);
    if (h > 58) limb((g.strokeStyle = near, g), 1.6, x + w / 2, y, x + w / 2, y - 12); else if (r(i + 170) > 0.6) poly(g, x, y, x + w, y, x + w, y - 5);
    if (snow) { g.fillStyle = SNOW; g.fillRect(x - 0.6, y - 1.6, w + 1.2, 2.6); }
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, y, 2, h);
    for (let wy = y + 5, k = 0; wy < G - 6; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 4, k++) if (r(i * 31 + k) > (fire ? 0.8 : 0.45)) { g.fillStyle = r(i * 17 + k) > 0.8 ? IVORY : GOLD; g.globalAlpha = 0.85; g.fillRect(wx, wy, 2, 3); g.globalAlpha = 1; }
  }
  g.fillStyle = near; // Vororte
  for (let i = 0; i < 26; i++) { const x = r(i + 200) * (shore - 40), h = 6 + r(i + 230) * 7; if (x > x0 - 14 && x < x0 + n * 17) continue; g.fillRect(x, G - h, 14, h); g.fillStyle = snow ? SNOW : near; poly(g, x - 2, G - h, x + 7, G - h - 6, x + 16, G - h); g.fillStyle = near; }

  if (!hill) landmarkOn(g, city.de, 330, G + 1, 3.4);

  const fort = lv('fort'), bar = lv('barracks'), fac = lv('factory'), uni = lv('university'), port = lv('port'), air = lv('airbase');
  if (air) { // Rollfeld, Kontrollturm, startende Jets
    g.fillStyle = INK; poly(g, 26, G + 2, 29, G - 42, 39, G - 42, 42, G + 2); poly(g, 22, G - 41, 18, G - 55, 50, G - 55, 46, G - 41);
    g.fillStyle = '#7fb2c9'; poly(g, 23, G - 45, 21, G - 52, 47, G - 52, 45, G - 45);
    for (let i = 0; i < air; i++) at(g, 172 + i * 50, 24 + (i % 2) * 13, 0.55, () => jet(g, INK), false, -0.22);
  }
  if (bar) { // Zelte, Fahne, Wachen
    for (let i = 0; i < bar; i++) { g.fillStyle = i % 2 ? '#26334b' : '#30405c'; poly(g, 58 + i * 25, G + 2, 71 + i * 25, G - 17, 84 + i * 25, G + 2); g.fillStyle = INK; poly(g, 68 + i * 25, G + 2, 71 + i * 25, G - 9, 74 + i * 25, G + 2); }
    limb((g.strokeStyle = INK, g), 1.6, 56, G, 56, G - 40); g.fillStyle = '#ee5a3c'; poly(g, 57, G - 40, 76, G - 37, 72, G - 33, 76, G - 28, 57, G - 29);
    for (let i = 0; i < bar; i++) at(g, 140 + i * 13, G + 9, 0.52, () => soldier(g, INK, 0, 0));
  }
  if (fac) { // Hallen und Schornsteine mit Rauch
    for (let i = 0; i < fac; i++) {
      const x = 176 + i * 15; g.fillStyle = INK; poly(g, x, G, x + 1.5, G - 52 + i * 6, x + 7.5, G - 52 + i * 6, x + 9, G);
      g.fillStyle = '#ee5a3c'; g.fillRect(x + 1.4, G - 47 + i * 6, 6.2, 3);
      for (let k = 0; k < 7; k++) blob(g, '#2a2430', x + 5 + k * 6, G - 58 + i * 6 - k * 4, 6 + k * 2, 0.34);
    }
    g.fillStyle = INK; const e = 170 + fac * 22; g.beginPath(); g.moveTo(170, G); g.lineTo(170, G - 14);
    for (let x = 170; x < e; x += 13) { g.lineTo(x + 13, G - 23); g.lineTo(x + 13, G - 14); } g.lineTo(e + 6, G); g.fill();
    g.fillStyle = GOLD; for (let x = 175; x < e - 4; x += 9) g.fillRect(x, G - 9, 5, 5);
  }
  if (uni) { // Kuppelbau mit Säulen, Seitenflügel je Stufe
    const x = 462, w = 22 + uni * 7;
    g.fillStyle = '#17324a'; g.fillRect(x - w, G - 20, w * 2, 22); g.beginPath(); g.ellipse(x, G - 31, 15, 16, 0, Math.PI, 0); g.fill(); g.fillRect(x - 16, G - 32, 32, 8); poly(g, x - 24, G - 20, x, G - 29, x + 24, G - 20);
    limb((g.strokeStyle = '#17324a', g), 1.8, x, G - 46, x, G - 55);
    g.fillStyle = IVORY; for (let k = -w + 4; k < w - 3; k += 7) g.fillRect(x + k, G - 17, 3, 16); g.fillRect(x - w, G - 20, w * 2, 2); g.fillRect(x - w - 2, G - 1, w * 2 + 4, 2.4);
  }
  if (city.expo !== undefined) { // Turm und Riesenrad der Weltausstellung
    g.fillStyle = '#17324a'; poly(g, 104, G + 2, 116, G - 34, 119, G - 80, 121, G - 80, 124, G - 34, 136, G + 2, 129, G + 2, 120, G - 18, 111, G + 2);
    g.fillRect(110, G - 36, 20, 3); g.fillRect(114, G - 60, 12, 2.4); g.fillStyle = GOLD; g.beginPath(); g.arc(120, G - 84, 4.4, 0, 7); g.fill();
    g.strokeStyle = IVORY; g.lineWidth = 1.4; g.beginPath(); g.arc(156, G - 21, 17, 0, 7); g.stroke();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = 156 + Math.cos(a) * 17, y = G - 21 + Math.sin(a) * 17; limb(g, 0.7, 156, G - 21, x, y); g.fillStyle = ['#ee5a3c', GOLD, '#7fb2c9', '#8fd3a2'][k % 4]; g.fillRect(x - 2, y - 1, 4, 4); }
    limb(g, 1.6, 156, G - 21, 148, G + 1); limb(g, 1.6, 156, G - 21, 164, G + 1);
  }
  if (port) { // Kai, Kräne und ein Frachter
    for (let i = 0; i < port; i++) { const x = 520 + i * 24; g.fillStyle = INK; g.strokeStyle = INK; g.fillRect(x - 12, G - 2, 34, 24); limb(g, 2.4, x, G, x, G - 40); limb(g, 2.4, x + 12, G, x + 12, G - 40); limb(g, 2.4, x - 14, G - 40, x + 34, G - 40); limb(g, 1.2, x + 6, G - 52, x - 12, G - 40); limb(g, 1.2, x + 6, G - 52, x + 32, G - 40); limb(g, 1.8, x + 6, G - 52, x + 6, G - 40); limb(g, 1, x + 28, G - 40, x + 28, G - 27); g.fillStyle = '#ee5a3c'; g.fillRect(x + 24, G - 27, 9, 6); }
    at(g, 632, G + 8, 1.05, () => { g.fillStyle = INK; poly(g, -34, -6, 30, -6, 23, 7, -30, 7); g.fillRect(-32, -20, 9, 15); for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { g.fillStyle = ['#ee5a3c', GOLD, '#7fb2c9', IVORY, '#8fd3a2'][(i + k * 2) % 5]; g.fillRect(-20 + i * 9, -13 - k * 7, 8.2, 6.4); } });
  }
  if (fort) { // Mauer mit Türmen vor der Stadt, höher mit jeder Stufe
    const y = G + 9 - fort * 3, a = 232, b = coastal ? 490 : 520; g.fillStyle = '#3b3a45';
    g.fillRect(a, y, b - a, H - y); for (let x = a; x < b - 3; x += 9) g.fillRect(x, y - 4, 5.4, 5);
    for (const x of [a - 8, (a + b) / 2 - 11, b - 14]) { g.fillStyle = '#4a4853'; g.fillRect(x, y - 8 - fort * 2, 22, H); for (let k = 0; k < 3; k++) g.fillRect(x - 1 + k * 8.6, y - 12 - fort * 2, 6, 5); g.fillStyle = GOLD; g.fillRect(x + 9.5, y - 2, 3, 6); }
  }
  if (city.job) { // Baustelle: gelber Kran
    g.strokeStyle = GOLD; limb(g, 2, 412, G, 412, G - 74); limb(g, 2, 392, G - 70, 452, G - 70); limb(g, 1, 412, G - 82, 446, G - 70); limb(g, 1, 412, G - 82, 396, G - 70); limb(g, 2, 412, G - 74, 412, G - 82); limb(g, 0.8, 440, G - 70, 440, G - 48); g.fillStyle = GOLD; g.fillRect(435, G - 48, 10, 6);
  }
  if (siege) { // Feuerschein am Horizont, Panzer und Trupps rücken von beiden Seiten an (am Meer nur von links)
    g.globalCompositeOperation = 'lighter'; for (const [x, a] of [[176, 0.6], [214, 0.35], [coastal ? 236 : 500, 0.5]]) { blob(g, '#ff7a35', x, G - 6, 44, a); blob(g, '#ffe0a0', x, G - 5, 15, a); } g.globalCompositeOperation = 'source-over';
    for (const x of [176, coastal ? 236 : 500]) for (let k = 0; k < 9; k++) blob(g, '#1a1620', x + k * k * 0.8, G - 14 - k * 9, 7 + k * 2.6, 0.42 * (1 - k / 11));
    g.fillStyle = '#070b14'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, G + 1); for (let x = 0; x <= shore - 20; x += 14) g.lineTo(x, G + 7 + 2.5 * Math.sin(x * 0.05) + 5 * (1 - Math.abs(x / W - 0.5) * 2)); g.lineTo(shore - 14, H); g.fill();
    const rim = 'rgba(255,176,110,.75)', foe = '#070b14';
    for (const [x, k] of [[196, 0.52], [140, 0.44], [80, 0.4]]) at(g, x, G + 14, k, () => tank(g, foe, rim));
    if (!coastal) for (const [x, k] of [[478, 0.52], [540, 0.44], [604, 0.4]]) at(g, x, G + 14, k, () => tank(g, foe, rim), true);
    for (const [x, pose] of [[248, 1], [262, 0], [168, 0]]) at(g, x, G + 15, 0.5, () => soldier(g, foe, x, pose));
    if (!coastal) for (const [x, pose] of [[430, 1], [416, 0], [510, 0]]) at(g, x, G + 15, 0.5, () => soldier(g, foe, x, pose), true);
  }
  if (snow) { g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { g.globalAlpha = 0.35 + 0.5 * r(i + 400); g.beginPath(); g.arc(r(i + 500) * W, r(i + 600) * H, 0.6 + r(i + 700) * 0.9, 0, 7); g.fill(); } g.globalAlpha = 1; }
}
