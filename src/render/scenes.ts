// Gezeichnete Kriegsszenen für Startbildschirm und Fenster: Panzerschlacht, Seeschlacht, Luftangriff, Winterfront, Landung am Strand, Raketenabwehr, Wüstenkrieg, U-Boot-Jagd, gesperrte Meerenge, befestigte Grenze.
// Alles entsteht hier aus Pfaden und Verläufen, keine Bilddateien. Hinter jeder Szene steht die Weltkugel des Logos
// als Sonne oder Mond, mit dem Nullmeridian als goldener Linie durch das ganze Bild.

export const SCENES = ['land', 'sea', 'air', 'winter', 'beach', 'shield', 'desert', 'deep', 'drop', 'strait', 'fort'] as const; // Bühne des Startbildschirms
export type SceneKind = (typeof SCENES)[number] | 'dawn' | 'nuke' | 'parade' | 'defeat' | 'flood' | 'revolt' | 'vote' | 'launch' | 'moon' | 'city' | 'ice'; // ice: Expedition am Südpol; city: neue Stadt im Bau; launch: Raketenstart; moon: Mondlandung; vote: Wahlabend; flood: Klimakrise; revolt: Aufstände; dawn: Morgen nach dem Krieg, für Frieden; nuke: Atomschlag; parade: Sieg; defeat: Niederlage

interface Mood { sky: [number, string][]; disc: [string, string]; line: string; far: string; mid: string; near: string; haze: string; smoke: string }
const MOOD: Record<SceneKind, Mood> = {
  land: { sky: [[0, '#0c1830'], [0.4, '#2c3454'], [0.66, '#8d4a44'], [0.84, '#dd7f45'], [1, '#f3bd6b']], disc: ['#fbe6b4', '#ee9a4f'], line: 'rgba(120,44,30,.42)', far: '#7d4646', mid: '#3a2c3f', near: '#0c1423', haze: 'rgba(240,160,90,.34)', smoke: '#1d1a28' },
  sea: { sky: [[0, '#071521'], [0.45, '#12344a'], [0.78, '#3a7083'], [1, '#9dbfbd']], disc: ['#f6f1df', '#b9d3cd'], line: 'rgba(18,58,76,.36)', far: '#33606f', mid: '#17394a', near: '#06131d', haze: 'rgba(170,205,200,.26)', smoke: '#0e222e' },
  air: { sky: [[0, '#0d0f20'], [0.45, '#2b1e38'], [0.75, '#7a2f3a'], [1, '#d9603c']], disc: ['#f7d9a6', '#c95a3d'], line: 'rgba(70,16,30,.42)', far: '#612c3b', mid: '#2e1a2c', near: '#0b0c18', haze: 'rgba(225,96,58,.30)', smoke: '#1a1220' },
  winter: { sky: [[0, '#101a34'], [0.4, '#34466c'], [0.72, '#8291ae'], [1, '#e3cfcb']], disc: ['#fff6ea', '#e9b9ae'], line: 'rgba(86,72,104,.32)', far: '#7f8eab', mid: '#aebbd0', near: '#101a2c', haze: 'rgba(226,222,232,.40)', smoke: '#2b3650' },
  beach: { sky: [[0, '#0d1b26'], [0.42, '#26444c'], [0.74, '#7d8a72'], [1, '#e6c37c']], disc: ['#fbedbd', '#e2b566'], line: 'rgba(84,76,36,.36)', far: '#5d7168', mid: '#2c454c', near: '#0b1519', haze: 'rgba(230,206,140,.32)', smoke: '#15252b' },
  shield: { sky: [[0, '#070b1e'], [0.42, '#1b2552'], [0.74, '#4f4684'], [1, '#c58f9c']], disc: ['#f4ecf6', '#b79fce'], line: 'rgba(62,46,104,.36)', far: '#3b3a6c', mid: '#1e2148', near: '#080c1c', haze: 'rgba(150,120,176,.34)', smoke: '#2a2748' },
  desert: { sky: [[0, '#2a2c40'], [0.34, '#6d5560'], [0.68, '#c98f5c'], [1, '#f7d796']], disc: ['#fff5d2', '#f3c069'], line: 'rgba(134,84,34,.34)', far: '#c08a58', mid: '#8a5a3e', near: '#191521', haze: 'rgba(250,214,146,.46)', smoke: '#241c22' },
  deep: { sky: [[0, '#5fa3a6'], [0.16, '#2f7787'], [0.55, '#134a61'], [1, '#08263a']], disc: ['#d9efe2', '#6fb3b2'], line: 'rgba(14,72,88,.34)', far: '#0f3f54', mid: '#0a2c40', near: '#03121d', haze: 'rgba(60,140,150,.22)', smoke: '#1d5b6e' },
  drop: { sky: [[0, '#040f18'], [0.42, '#0b3140'], [0.76, '#2b7a70'], [1, '#bfe0b2']], disc: ['#f4f8e6', '#b4d9b8'], line: 'rgba(24,92,84,.32)', far: '#3c7a78', mid: '#143f49', near: '#05131b', haze: 'rgba(180,226,190,.30)', smoke: '#12343c' },
  strait: { sky: [[0, '#060a16'], [0.42, '#17243a'], [0.76, '#5f5a55'], [1, '#e2b56a']], disc: ['#fdf0c8', '#dfa95e'], line: 'rgba(110,74,34,.36)', far: '#4d5260', mid: '#1d2a3c', near: '#070d18', haze: 'rgba(240,196,120,.32)', smoke: '#141b2a' },
  fort: { sky: [[0, '#09130f'], [0.42, '#203329'], [0.76, '#6f7551'], [1, '#e0cd86']], disc: ['#f9f3cf', '#d3bd72'], line: 'rgba(84,88,40,.36)', far: '#56664f', mid: '#25372d', near: '#08110e', haze: 'rgba(224,214,150,.32)', smoke: '#15211b' },
  city: { sky: [[0, '#16284a'], [0.42, '#4a5f86'], [0.74, '#c08f86'], [1, '#f6cf98']], disc: ['#fff5d8', '#f4be78'], line: 'rgba(134,82,48,.34)', far: '#8d8196', mid: '#4b4f70', near: '#101a30', haze: 'rgba(255,214,160,.40)', smoke: '#d9c3b4' },
  flood: { sky: [[0, '#070d16'], [0.45, '#1b2c3a'], [0.78, '#47606a'], [1, '#90a5a2']], disc: ['#dfe6dc', '#8fa7a5'], line: 'rgba(24,50,60,.36)', far: '#3b525c', mid: '#1f333d', near: '#071119', haze: 'rgba(150,176,176,.30)', smoke: '#101b24' },
  revolt: { sky: [[0, '#120e20'], [0.45, '#3a2034'], [0.78, '#94402f'], [1, '#e98a45']], disc: ['#f9dca2', '#d8713f'], line: 'rgba(90,26,24,.40)', far: '#6e3436', mid: '#371f30', near: '#0e0b16', haze: 'rgba(240,130,70,.32)', smoke: '#1b1420' },
  nuke: { sky: [[0, '#120a14'], [0.45, '#43182a'], [0.78, '#a33a2c'], [1, '#f0a24e']], disc: ['#f6c98a', '#b8452f'], line: 'rgba(70,16,20,.42)', far: '#6a2a2c', mid: '#331722', near: '#0d0a12', haze: 'rgba(255,150,70,.42)', smoke: '#1c0f17' },
  parade: { sky: [[0, '#0b1a38'], [0.45, '#27406e'], [0.78, '#a5785a'], [1, '#f6cf86']], disc: ['#fff3cf', '#f0bc63'], line: 'rgba(120,80,30,.36)', far: '#5b5a72', mid: '#2b3350', near: '#0c1526', haze: 'rgba(255,214,140,.36)', smoke: '#22304e' },
  defeat: { sky: [[0, '#0d1218'], [0.45, '#262f38'], [0.78, '#4d5860'], [1, '#8a8d88']], disc: ['#c9c9c0', '#8f938f'], line: 'rgba(40,48,54,.36)', far: '#4a545b', mid: '#2a333a', near: '#0b1015', haze: 'rgba(170,178,178,.30)', smoke: '#12171c' },
  vote: { sky: [[0, '#070d22'], [0.42, '#18264e'], [0.76, '#4a4a78'], [1, '#c98f78']], disc: ['#fbf1d2', '#e3b277'], line: 'rgba(96,64,60,.34)', far: '#2c3358', mid: '#1a2242', near: '#080d1c', haze: 'rgba(236,176,120,.30)', smoke: '#1f2748' },
  launch: { sky: [[0, '#050a1c'], [0.42, '#14224a'], [0.76, '#5b4672'], [1, '#e79a62']], disc: ['#f8f0dc', '#d9b48c'], line: 'rgba(96,64,70,.32)', far: '#2a3258', mid: '#182243', near: '#070c1a', haze: 'rgba(255,168,96,.34)', smoke: '#1a2346' },
  moon: { sky: [[0, '#02040c'], [0.6, '#050a1a'], [1, '#0a1328']], disc: ['#cfeaf0', '#2f7fa6'], line: 'rgba(14,58,92,.34)', far: '#59616e', mid: '#8b929c', near: '#0a0e18', haze: 'rgba(150,180,210,.10)', smoke: '#050a1a' },
  ice: { sky: [[0, '#071226'], [0.4, '#143a5e'], [0.76, '#5fa3b8'], [1, '#f2dcb4']], disc: ['#fffaf0', '#f3d9a4'], line: 'rgba(120,104,70,.32)', far: '#8fb3c9', mid: '#b9d0de', near: '#0d1829', haze: 'rgba(255,240,214,.34)', smoke: '#16304c' },
  dawn: { sky: [[0, '#1c3a5c'], [0.45, '#5b87a0'], [0.78, '#e2c68f'], [1, '#f9e6b8']], disc: ['#fffbe9', '#f7d488'], line: 'rgba(120,96,50,.34)', far: '#8a9c8c', mid: '#4d6b62', near: '#14283a', haze: 'rgba(255,236,190,.42)', smoke: '#e9e2cf' },
};
const GOLD = '#e6b93f';
export type Ctx = CanvasRenderingContext2D;

export const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const poly = (c: Ctx, ...v: number[]) => { c.beginPath(); for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]); c.closePath(); c.fill(); };
export const limb = (c: Ctx, w: number, ...v: number[]) => { c.lineWidth = w; c.beginPath(); for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]); c.stroke(); };
export function at(c: Ctx, x: number, y: number, s: number, f: () => void, flip = false, rot = 0): void { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -s : s, s); f(); c.restore(); }

/** Weicher runder Fleck, einmal gerechnet und dann nur noch kopiert (Rauch, Feuerschein). */
const puffs = new Map<string, HTMLCanvasElement>();
function puff(color: string): HTMLCanvasElement {
  let p = puffs.get(color);
  if (!p) {
    p = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
    const c = p.getContext('2d')!, g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, color); g.addColorStop(0.45, color + 'a0'); g.addColorStop(1, color + '00');
    c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    puffs.set(color, p);
  }
  return p;
}
export function blob(c: Ctx, color: string, x: number, y: number, r: number, a: number): void { if (a <= 0.004) return; c.globalAlpha = a; c.drawImage(puff(color), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

// ---------- Silhouetten (Ursprung am Boden, Blick nach rechts) ----------

/** Kampfpanzer, etwa 125 breit und 40 hoch. */
export function tank(c: Ctx, body: string, light: string): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round';
  limb(c, 0.8, -20, -31, -27, -66); limb(c, 0.6, -14, -31, -17, -56);
  poly(c, -51, -15, -45, -22, 32, -23, 49, -18, 53, -12, 47, -7, -49, -7);
  poly(c, -24, -22, -21, -30, -12, -34, 14, -34, 28, -28, 27, -22);
  poly(c, -33, -23, -33, -30, -21, -31, -21, -23);
  poly(c, -8, -33, -7, -38, 4, -38, 5, -33); limb(c, 1.4, 0, -39, 14, -41);
  c.fillRect(24, -29.6, 56, 2.8); c.fillRect(44, -30.6, 13, 4.8); c.fillRect(77, -30.4, 5, 4.4);
  c.beginPath(); c.moveTo(-46, -12); c.lineTo(46, -12); c.quadraticCurveTo(56, -9, 45, 0); c.lineTo(-43, 0); c.quadraticCurveTo(-56, -7, -46, -12); c.fill();
  // Laufrollen und Kanten im Gegenlicht
  c.strokeStyle = light; c.lineWidth = 0.9;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-37 + i * 12.3, -4.8, 3.9, 0, 7); c.stroke(); }
  c.beginPath(); c.moveTo(-12, -34); c.lineTo(14, -34); c.lineTo(28, -28); c.moveTo(-45, -22); c.lineTo(-24, -22.4); c.moveTo(29, -23); c.lineTo(48, -18); c.stroke();
}

/** Soldat im Vorgehen, 60 hoch; step bewegt die Beine, pose 0 = Gewehr im Anschlag, 1 = kniend, 2 = Fahnenträger. */
export function soldier(c: Ctx, body: string, step: number, pose: number, wave = 0): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round'; c.lineJoin = 'round';
  c.save();
  if (pose === 1) {
    c.translate(0, 13);
    limb(c, 6.2, 0, -28, 11, -25, 10, -13, 15, -13); limb(c, 6.2, -1, -28, -2, -15, -14, -14);
  } else {
    const a = Math.sin(step), b = -a;
    const leg = (k: number) => { const kx = 2 + k * 9, fx = k * 13 - (k < 0 ? 3 : 0), fy = k < 0 ? -2 - 3 * -k : 0; limb(c, 6, 0, -28, kx, -15, fx, fy - 1); limb(c, 4, fx, fy - 1, fx + 5, fy - 0.8); };
    leg(b); leg(a);
    c.translate(0, -Math.abs(Math.cos(step)) * 1.2);
  }
  poly(c, -5.5, -26, 5, -26, 8.5, -45, 4, -49, -4, -48);
  c.beginPath(); c.roundRect(-13, -49, 9.5, 17, 2.5); c.fill(); c.beginPath(); c.roundRect(-12, -53, 8, 4.4, 2); c.fill();
  limb(c, 4, 3, -48, 5, -52);
  c.beginPath(); c.arc(6, -54, 4.1, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-0.6, -54.4); c.quadraticCurveTo(-0.6, -62, 6.4, -62); c.quadraticCurveTo(12.6, -61.4, 13, -56); c.lineTo(9, -56); c.lineTo(3, -53.4); c.closePath(); c.fill();
  if (pose === 2) {
    limb(c, 4, 4, -45, 12, -40, 14, -47); limb(c, 1.8, 10, -26, 19, -104);
    c.beginPath(); c.moveTo(19, -104);
    for (let i = 0; i <= 10; i++) c.lineTo(19 - i * 4.4 + 0.2 * i, -103 + i * 0.7 + Math.sin(wave + i * 0.75) * 0.32 * i);
    for (let i = 10; i >= 0; i--) c.lineTo(16.8 - i * 4.4 + 0.2 * i, -80 + i * 0.7 + Math.sin(wave + i * 0.75 - 0.3) * 0.32 * i);
    c.closePath(); c.fill();
  } else {
    limb(c, 4.2, 4, -46, 11, -39.5, 18, -45); limb(c, 4, 2, -45, 7, -38, 12, -43);
    poly(c, -1, -47, 9, -48, 9, -43.6, 0, -42); c.fillRect(8, -48.6, 17, 3.2); c.fillRect(25, -47.8, 10, 1.5);
    poly(c, 12, -45.5, 15.4, -45.5, 17, -38.4, 13.6, -38); c.fillRect(11, -51, 6, 1.8);
  }
  c.restore();
}

/** Feldhaubitze mit hochgestelltem Rohr. */
export function howitzer(c: Ctx, body: string, light: string, recoil: number): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round';
  limb(c, 4, 4, -14, -52, -1); limb(c, 3, 4, -12, -46, 0); limb(c, 4, -52, -5, -54, 1);
  c.save(); c.translate(2, -20); c.rotate(-0.62); c.fillRect(-20 - recoil, -3.4, 38, 7); c.fillRect(14 - recoil, -2.2, 68, 4.2); c.fillRect(78 - recoil, -3.8, 8, 7.4); c.restore();
  poly(c, 6, -8, 15, -10, 11, -37, 1, -34);
  c.beginPath(); c.arc(3, -10.5, 10.5, 0, 7); c.fill();
  c.strokeStyle = light; c.lineWidth = 1; c.beginPath(); c.arc(3, -10.5, 7.4, 0, 7); c.stroke(); c.beginPath(); c.arc(3, -10.5, 2, 0, 7); c.stroke();
}

/** Kriegsschiff, etwa 290 lang; turn 0..1 hebt die Rohre. */
export function warship(c: Ctx, body: string, light: string): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'butt';
  c.beginPath(); c.moveTo(-142, -19); c.lineTo(-60, -17); c.lineTo(60, -18); c.lineTo(150, -28); c.quadraticCurveTo(134, -10, 128, 6); c.lineTo(-134, 6); c.closePath(); c.fill();
  poly(c, -72, -17, -70, -29, 52, -29, 56, -18); poly(c, -8, -28, -4, -48, 30, -48, 38, -28); poly(c, 2, -47, 5, -61, 24, -61, 27, -47); c.fillRect(-1, -52, 32, 2.4);
  poly(c, -46, -28, -43, -51, -26, -53, -24, -28); poly(c, -20, -28, -18, -46, -11, -46, -10, -28);
  poly(c, 10, -60, 13, -96, 16, -96, 20, -60); c.fillRect(3, -82, 23, 1.8); c.fillRect(6, -72, 17, 1.8); c.fillRect(14, -108, 1.2, 14); c.beginPath(); c.ellipse(14.5, -88, 7, 2.6, 0, 0, 7); c.fill();
  limb(c, 1.4, -60, -28, -58, -72); c.fillRect(-66, -62, 15, 1.4);
  for (const [x, y, d] of [[82, -20, 1], [58, -29, 1], [-90, -18, -1]] as const) {
    poly(c, x - 13, y, x - 10, y - 11, x + 9, y - 11, x + 13, y);
    for (const k of [0, 3.4]) limb(c, 2, x + d * 6, y - 7 - k * 0.6, x + d * 37, y - 15 - k);
  }
  limb(c, 0.6, 15, -100, 146, -29); limb(c, 0.6, 15, -100, -140, -20);
  c.strokeStyle = light; c.lineWidth = 1; c.beginPath(); c.moveTo(-142, -19); c.lineTo(-72, -17.4); c.moveTo(56, -18.4); c.lineTo(150, -28); c.moveTo(-4, -48); c.lineTo(30, -48); c.moveTo(5, -61); c.lineTo(24, -61); c.stroke();
  c.fillStyle = light; for (let i = 0; i < 5; i++) c.fillRect(7 + i * 3.4, -57, 2, 2);
}

/** Bunker aus Beton mit Sehschlitz und Panzerkuppel, 250 breit. */
function pillbox(c: Ctx, body: string, light: string, recoil: number, fire: number): void {
  c.fillStyle = body; poly(c, -140, 10, -118, -58, 112, -58, 138, 10); poly(c, -96, -57, -78, -84, 66, -84, 86, -57);
  c.beginPath(); c.arc(-26, -84, 34, Math.PI, 0); c.fill(); c.strokeStyle = body; c.lineCap = 'butt'; limb(c, 9, -8, -98, 92 - recoil, -116); limb(c, 13, 74 - recoil, -113, 96 - recoil, -117);
  c.fillStyle = `rgba(255,190,96,${0.7 + 0.3 * fire})`; c.fillRect(-78, -44, 150, 9); c.fillStyle = body; for (const x of [-44, -6, 32]) c.fillRect(x, -46, 5, 13);
  c.strokeStyle = light; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-118, -58); c.lineTo(-97, -58); c.moveTo(-78, -84); c.lineTo(66, -84); c.lineTo(86, -58); c.lineTo(112, -58); c.lineTo(136, 6); c.moveTo(-58, -92); c.quadraticCurveTo(-46, -118, -22, -118); c.stroke();
  c.fillStyle = body; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-134 + i * 13 + (i % 2) * 4, -2 - (i % 3) * 8, 12, 6, 0, 0, 7); c.fill(); }
}
/** Frachter mit Containern, 260 lang. */
function freighter(c: Ctx, body: string, light: string): void {
  c.fillStyle = body; c.beginPath(); c.moveTo(-126, -22); c.lineTo(118, -22); c.lineTo(136, -31); c.quadraticCurveTo(126, -8, 116, 6); c.lineTo(-118, 6); c.closePath(); c.fill();
  poly(c, -118, -22, -118, -62, -112, -68, -86, -68, -86, -22); c.fillRect(-106, -84, 9, 17); c.fillRect(-122, -58, 42, 3); c.fillRect(-93, -88, 1.4, 21);
  for (let i = 0; i < 9; i++) { const n = 2 + Math.floor(hash(i * 3.7 + 2) * 3); for (let k = 0; k < n; k++) c.fillRect(-78 + i * 21, -32.5 - k * 10.5, 19.4, 9.6); }
  c.fillRect(120, -46, 1.6, 18);
  c.fillStyle = light; for (let i = 0; i < 5; i++) c.fillRect(-114 + i * 5.4, -63, 3, 2.6);
  c.strokeStyle = light; c.lineWidth = 1; c.beginPath(); c.moveTo(-126, -22); c.lineTo(118, -22); c.lineTo(136, -31); c.stroke();
}
/** Leuchtturm, 118 hoch. */
function beacon(c: Ctx, body: string, light: string, glow: number): void {
  c.fillStyle = body; poly(c, -24, 0, -22, -9, 22, -9, 24, 0); poly(c, -15, -8, -9, -88, 9, -88, 15, -8); c.fillRect(-14, -91, 28, 4); poly(c, -9, -105, 0, -116, 9, -105); c.fillRect(-1, -124, 2, 10);
  c.fillStyle = light; c.globalAlpha = 0.5; poly(c, -13.2, -32, -11.9, -48, 11.9, -48, 13.2, -32); poly(c, -10.8, -64, -9.8, -78, 9.8, -78, 10.8, -64); c.globalAlpha = 1;
  c.fillStyle = `rgba(255,232,168,${0.7 + 0.3 * glow})`; c.fillRect(-6.5, -105, 13, 14); c.fillStyle = body; for (const x of [-2.6, 1.6]) c.fillRect(x, -105, 1, 14); poly(c, 24, 0, 24, -16, 38, -24, 52, -16, 52, 0); c.fillStyle = '#ffd98c'; c.fillRect(34, -13, 5, 6);
}

/** Kampfjet von der Seite, leicht von unten, 90 lang. */
export function jet(c: Ctx, body: string): void {
  c.fillStyle = body;
  c.beginPath(); c.moveTo(52, 0.6); c.quadraticCurveTo(34, -4.6, 22, -5); c.quadraticCurveTo(13, -10.5, 3, -6); c.lineTo(-24, -5.4); c.lineTo(-38, -20); c.lineTo(-45, -20); c.lineTo(-39, -4.6); c.lineTo(-46, -3); c.lineTo(-46, 2.4); c.lineTo(6, 5); c.quadraticCurveTo(34, 4.4, 52, 0.6); c.fill();
  poly(c, 14, 1, -20, 16, -29, 16, -16, 1); poly(c, -30, 0, -46, 8, -52, 8, -44, 0); c.fillRect(-14, 6, 17, 2);
}

/** Hubschrauber, 80 lang; spin 0..1 lässt den Rotor flimmern. */
function heli(c: Ctx, body: string, spin: number): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round';
  c.beginPath(); c.moveTo(27, 1); c.quadraticCurveTo(24, -9, 11, -11); c.lineTo(-11, -11); c.quadraticCurveTo(-18, -6, -30, -5); c.lineTo(-56, -8); c.lineTo(-61, -20); c.lineTo(-65, -20); c.lineTo(-62, -3); c.lineTo(-24, 3); c.quadraticCurveTo(-8, 10, 12, 8); c.quadraticCurveTo(25, 7, 27, 1); c.fill();
  c.fillRect(-3, -17, 4, 7); poly(c, -4, 3, 8, 3, 8, 7, -12, 7); limb(c, 1.4, -10, 13, 16, 13); limb(c, 1.2, -4, 8, -6, 13); limb(c, 1.2, 9, 8, 11, 13);
  const w = 46 * (0.35 + 0.65 * Math.abs(Math.cos(spin * 6.28)));
  c.globalAlpha *= 0.85; limb(c, 1.6, -1 - w, -17.5, -1 + w, -17.5); c.beginPath(); c.arc(-63, -14, 6, 0, 7); c.lineWidth = 0.8; c.stroke();
}

/** Raketenwerfer auf Lastwagen, etwa 120 lang; die Rohre zeigen nach rechts oben. */
function launcher(c: Ctx, body: string, light: string): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'butt';
  poly(c, -58, -20, 58, -20, 58, -11, -58, -11); poly(c, 28, -20, 28, -45, 47, -45, 57, -31, 58, -20);
  for (const x of [-42, -20, 40]) { c.beginPath(); c.arc(x, -8, 8.4, 0, 7); c.fill(); }
  poly(c, -40, -20, -30, -34, -14, -34, -6, -20);
  c.save(); c.translate(-26, -34); c.rotate(-0.62); c.fillRect(-22, -13, 66, 17);
  c.strokeStyle = light; c.lineWidth = 0.9; for (const y of [-9, -4.6, -0.2]) { c.beginPath(); c.moveTo(-20, y); c.lineTo(43, y); c.stroke(); } c.restore();
  c.beginPath(); c.moveTo(28, -45); c.lineTo(47, -45); c.lineTo(57, -31); c.stroke();
  for (const x of [-42, -20, 40]) { c.beginPath(); c.arc(x, -8, 4.6, 0, 7); c.stroke(); }
}

/** Verschneite Tanne, 100 hoch. */
function fir(c: Ctx, body: string, snow: string): void {
  c.fillStyle = body; c.fillRect(-2.5, -14, 5, 15);
  for (const [y, b, t] of [[-10, 27, -46], [-34, 21, -70], [-58, 14, -100]]) { c.fillStyle = body; poly(c, -b, y, 0, t, b, y, b * 0.4, y - 4, 0, y + 1, -b * 0.45, y - 4); c.fillStyle = snow; poly(c, 0, t, b, y, b * 0.62, y - 5, b * 0.24, y - 13); }
}

/** Landungsboot von der Seite, 130 lang, Bugklappe rechts; open 0..1 senkt die Klappe. */
function landingCraft(c: Ctx, body: string, light: string, open: number): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'butt';
  poly(c, -64, -30, 48, -30, 58, -2, 50, 8, -58, 8); poly(c, -60, -30, -58, -52, -34, -52, -32, -30); limb(c, 1.4, -47, -52, -47, -82);
  c.save(); c.translate(56, -2); c.rotate(open * 1.75); c.fillRect(-3, -36, 5, 38); c.restore();
  c.strokeStyle = light; c.lineWidth = 1; c.beginPath(); c.moveTo(-64, -30); c.lineTo(48, -30); c.moveTo(-58, -52); c.lineTo(-34, -52); c.stroke();
}

/** Triumphbogen, 190 breit und 170 hoch, mit offenem Durchgang. */
function arch(c: Ctx, body: string, light: string): void {
  c.fillStyle = body; c.beginPath();
  c.moveTo(-95, 0); c.lineTo(-95, -170); c.lineTo(95, -170); c.lineTo(95, 0); c.lineTo(32, 0); c.lineTo(32, -74); c.arc(0, -74, 32, 0, Math.PI, true); c.lineTo(-32, 0); c.closePath();
  for (const d of [-1, 1]) { c.moveTo(d * 63 + 11, 0); c.lineTo(d * 63 + 11, -44); c.arc(d * 63, -44, 11, 0, Math.PI, true); c.lineTo(d * 63 - 11, 0); c.closePath(); }
  c.fill('evenodd'); c.fillRect(-101, -176, 202, 8); c.fillRect(-100, -132, 200, 5);
  c.strokeStyle = light; c.lineWidth = 1.2;
  for (const y of [-168, -132, -122]) { c.beginPath(); c.moveTo(-95, y); c.lineTo(95, y); c.stroke(); }
  c.beginPath(); c.arc(0, -74, 36, 0, Math.PI, true); c.stroke();
  for (const x of [-88, -42, 42, 88]) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x, -118); c.stroke(); }
  // Viergespann als kleine Figurengruppe auf dem Dach
  c.fillStyle = body; for (const x of [-22, -8, 6, 20]) { poly(c, x - 5, -176, x - 5, -188, x + 4, -188, x + 7, -197, x + 11, -194, x + 7, -184, x + 6, -176); } poly(c, -38, -176, -36, -204, -29, -204, -27, -176); c.beginPath(); c.arc(-32.5, -208, 4, 0, 7); c.fill();
}

/** Lange Siegesfahne an einem Mast, 120 hoch. */
function banner(c: Ctx, body: string, cloth: string, stripe: string, wave: number): void {
  c.strokeStyle = body; c.lineCap = 'round'; limb(c, 2.6, 0, 0, 0, -122); c.fillStyle = GOLD; c.beginPath(); c.arc(0, -124, 3.4, 0, 7); c.fill();
  for (const [col, a, b] of [[cloth, 0, 1], [stripe, 0.4, 0.6]] as const) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i <= 10; i++) c.lineTo(2 + i * 5.4, -118 + 34 * a + Math.sin(wave - i * 0.6) * 0.42 * i);
    for (let i = 10; i >= 0; i--) c.lineTo(2 + i * 5.4, -118 + 34 * b + Math.sin(wave - i * 0.6) * 0.42 * i);
    c.closePath(); c.fill();
  }
}

/** Panzersperre aus drei Trägern. */
export function hedgehog(c: Ctx, body: string): void { c.strokeStyle = body; c.lineCap = 'butt'; limb(c, 5, -20, 2, 18, -36); limb(c, 5, 20, 2, -17, -37); limb(c, 5, -25, -12, 25, -21); }

/** Zerschossene Häuserzeile von x0 bis x1; Fenster als Löcher in den Himmel oder mit Glut. */
export function ruins(c: Ctx, x0: number, x1: number, y: number, unit: number, seed: number, body: string, glow: string): void {
  for (let x = x0, i = seed; x < x1; i++) {
    const w = (26 + 44 * hash(i)) * unit, h = (36 + 105 * hash(i + 0.5) ** 1.6) * unit, n = 5;
    c.fillStyle = body; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h);
    // gebrochene Oberkante
    if (hash(i * 3.1) > 0.35) for (let k = 1; k <= n; k++) { const d = h * 0.4 * hash(i * 7 + k) * (hash(i * 5) > 0.5 ? k / n : 1 - k / n); c.lineTo(x + (w * (k - 0.5)) / n, y - h + d); c.lineTo(x + (w * k) / n, y - h + d * 0.8); }
    else c.lineTo(x + w, y - h);
    c.lineTo(x + w, y); c.closePath(); c.fill();
    if (hash(i * 2.3) > 0.72) c.fillRect(x + w * 0.4, y - h - 24 * unit, 1.6 * unit, 26 * unit);
    c.fillStyle = glow;
    const step = 9 * unit;
    for (let yy = y - h * 0.62; yy < y - 8 * unit; yy += step * 1.25) for (let xx = x + step * 0.6; xx < x + w - step * 0.7; xx += step) if (hash(xx * 0.31 + yy * 0.77 + i) > 0.74) { c.globalAlpha = 0.25 + 0.6 * hash(xx + yy); c.fillRect(xx, yy, 3.4 * unit, 5 * unit); }
    c.globalAlpha = 1;
    x += w + (hash(i * 9.7) > 0.7 ? 14 * unit * hash(i) : -1);
  }
}

function ridge(c: Ctx, w: number, h: number, y: number, amp: number, seed: number, color: string): void {
  c.fillStyle = color; c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, ridgeY(x, y, amp, seed));
  c.lineTo(w, h); c.closePath(); c.fill();
}
const ridgeY = (x: number, y: number, amp: number, seed: number) => y - amp * (0.5 * Math.sin(x * 0.0061 + seed) + 0.28 * Math.sin(x * 0.0147 + seed * 2.3) + 0.09 * Math.sin(x * 0.051 + seed * 5) + 0.05 * Math.sin(x * 0.13 + seed));

/** Dünenkamm: zum Licht hin hell, im Windschatten dunkel. Die Schattenseite fällt von jedem Gipfel nach links ab. */
function dunes(c: Ctx, w: number, h: number, y: number, amp: number, seed: number, light: string, shade: string): void {
  const top = (x: number) => duneY(x, y, amp, seed);
  c.fillStyle = light; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 6) c.lineTo(x, top(x)); c.lineTo(w, h); c.closePath(); c.fill();
  const step = amp * DUNE_LONG, g = c.createLinearGradient(0, y - amp, 0, y + amp * 2.6); g.addColorStop(0, shade); g.addColorStop(1, shade + '00'); c.fillStyle = g;
  for (let i = Math.floor(-seed) - 1; i * step < w + step * 2; i++) {
    const peak = (i + seed) * step; // Gipfel nach duneY
    c.beginPath(); for (let k = 0; k <= 16; k++) { const x = peak - step * DUNE_STEEP * (1 - k / 16); c.lineTo(x, top(x)); }
    c.quadraticCurveTo(peak + amp * 0.5, y + amp * 0.5, peak - amp * 0.9, y + amp * 2.6); c.lineTo(peak - step * DUNE_STEEP - amp * 1.2, y + amp * 2.6); c.closePath(); c.fill();
  }
}
const DUNE_LONG = 11; // Länge einer Düne im Verhältnis zur Höhe
const DUNE_STEEP = 0.34; // Anteil der steilen Seite an einer Düne
function duneY(x: number, y: number, amp: number, seed: number): number {
  const step = amp * DUNE_LONG, v = x / step - seed, k = v - Math.floor(v), n = Math.floor(v), a = (i: number) => 0.55 + 0.45 * hash(i + seed * 10);
  // vom Gipfel n sanft hinunter, dann steil hinauf zum Gipfel n + 1
  const flat = 1 - DUNE_STEEP, q = k < flat ? a(n) * (0.5 + 0.5 * Math.cos((k / flat) * Math.PI)) : a(n + 1) * ((k - flat) / DUNE_STEEP) ** 1.5;
  return y - amp * q;
}

/** Tafelberg mit steilen Flanken, hinten im Dunst. */
function mesa(c: Ctx, x: number, y: number, w: number, h: number, seed: number, color: string): void {
  c.fillStyle = color; c.beginPath(); c.moveTo(x - w * 0.72, y); c.lineTo(x - w * 0.5, y - h * 0.42);
  for (let i = 0; i <= 8; i++) c.lineTo(x + w * (-0.42 + 0.84 * (i / 8)), y - h * (0.9 + 0.1 * hash(i + seed)));
  c.lineTo(x + w * 0.5, y - h * 0.42); c.lineTo(x + w * 0.72, y); c.closePath(); c.fill();
}

/** Zivilist, 60 hoch, ein Arm oben; wave -1..1 bewegt ihn. */
export function person(c: Ctx, body: string, wave: number): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round';
  limb(c, 6, -3, -26, -4.5, -1); limb(c, 6, 3, -26, 5, -1); poly(c, -7, -24, 7, -24, 8.5, -46, 4, -49, -4, -49, -8.5, -46);
  c.beginPath(); c.arc(0, -55, 5, 0, 7); c.fill();
  limb(c, 4, 7, -45, 11, -55, 12 + wave * 2.5, -66); limb(c, 4, -7, -45, -11, -36, -8, -28);
}

/** Schneeberge eines Fjords zwischen den Bildanteilen a und b. */
function peaks(c: Ctx, f: Frame, a: number, b: number, height: number, seed: number, rock: string, snow: string): void {
  const n = Math.max(3, Math.round(((b - a) * f.w) / (150 * f.u))), step = ((b - a) * f.w) / n;
  for (let i = 0; i <= n; i++) {
    const x = a * f.w + i * step, H = height * f.u * (0.55 + 0.45 * hash(i * 3.1 + seed)), W = step * (1.0 + 0.3 * hash(i + seed)), y = f.gy, k = 0.36 + 0.14 * hash(i * 1.7 + seed), q = W * k;
    c.fillStyle = rock; poly(c, x - W, y, x, y - H, x + W, y);
    c.fillStyle = 'rgba(4,20,28,.28)'; poly(c, x, y - H, x + W, y, x + W * 0.16, y, x - W * 0.06, y - H * 0.5);
    c.fillStyle = snow; poly(c, x, y - H, x - q, y - H * (1 - k), x - q * 0.5, y - H * (1 - k * 0.72), x - q * 0.16, y - H * (0.94 - k), x + q * 0.24, y - H * (1 - k * 0.7), x + q * 0.6, y - H * (1 - k * 1.02), x + q * 0.7, y - H * (1 - k * 0.7));
  }
}

/** Transportflugzeug von der Seite, 300 lang, Nase rechts; die Heckklappe steht offen. */
function transport(c: Ctx, body: string, light: string, spin: number): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round';
  c.beginPath(); c.moveTo(150, 4); c.quadraticCurveTo(146, -14, 118, -22); c.lineTo(-60, -24); c.lineTo(-138, -30); c.lineTo(-146, -22); c.lineTo(-70, 16); c.quadraticCurveTo(40, 26, 120, 20); c.quadraticCurveTo(150, 16, 150, 4); c.fill();
  poly(c, -140, -26, -168, -86, -138, -86, -98, -26); poly(c, -150, -34, -186, -42, -128, -44, -110, -30); limb(c, 5, -72, 16, -104, 30);
  poly(c, -10, -26, 66, -28, 18, 58, -20, 58); for (const [x, y] of [[44, 4], [26, 36]] as const) { c.beginPath(); c.ellipse(x + 8, y, 24, 7, 0, 0, 7); c.fill(); c.globalAlpha = 0.34; c.beginPath(); c.ellipse(x + 34, y, 3, 25 * (0.8 + 0.2 * Math.abs(Math.sin(spin))), 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = light; limb(c, 2.4, -56, -23, 114, -21); c.fillStyle = light; poly(c, 124, -14, 138, -9, 134, -4, 120, -7); for (const x of [-52, -30, 78, 98]) c.fillRect(x, -8, 6, 6); limb(c, 1.6, 64, -25, 18, 56);
}

/** Fallschirmjäger: Schirm 120 breit, Ursprung am Scheitel. */
function chute(c: Ctx, body: string, a: string, b: string): void {
  c.strokeStyle = body; for (const x of [-56, -30, 0, 30, 56]) limb(c, 0.9, x, 30 - Math.abs(x) * 0.02, 0, 108);
  for (let i = 0; i < 6; i++) { const x0 = -60 + i * 20, x1 = x0 + 20, y = (x: number) => 32 - 5 * Math.cos((x / 60) * 1.2); c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(x0 * 1.02, -26 + Math.abs(x0) * 0.24, x0, y(x0)); c.quadraticCurveTo((x0 + x1) / 2, 21, x1, y(x1)); c.quadraticCurveTo(x1 * 1.02, -26 + Math.abs(x1) * 0.24, 0, -30); c.fill(); }
  c.fillStyle = body; c.strokeStyle = body; c.beginPath(); c.arc(0, 112, 6, 0, 7); c.fill(); poly(c, -7, 118, 7, 118, 6, 140, -6, 140); c.fillRect(-11, 119, 6, 17); limb(c, 4, 6, 121, 9, 108); limb(c, 4, -6, 121, -8, 108); limb(c, 5, -3, 139, -6, 152, -3, 163); limb(c, 5, 3, 139, 7, 151, 5, 163);
}

/** Parlament mit Glaskuppel, 640 breit, Ursprung unten in der Mitte. */
export function parliament(c: Ctx, body: string, light: string): void {
  const lit = '#ffd88a';
  c.fillStyle = body; c.fillRect(-320, -92, 640, 92); c.fillRect(-330, -98, 660, 8);
  for (const d of [-1, 1]) { c.fillRect(d * 294 - 34, -138, 68, 138); c.fillRect(d * 294 - 38, -144, 76, 8); c.strokeStyle = body; limb(c, 3, d * 294, -144, d * 294, -204); }
  // Kuppel: Rippen vor warmem Licht, darin der Meridian
  const g = c.createRadialGradient(0, -150, 8, 0, -150, 96); g.addColorStop(0, '#fff3cc'); g.addColorStop(0.55, '#f2bd68'); g.addColorStop(1, '#8a6a72');
  c.fillStyle = body; c.fillRect(-92, -132, 184, 40); c.fillStyle = g; c.beginPath(); c.ellipse(0, -132, 80, 92, 0, Math.PI, 0); c.fill();
  c.strokeStyle = body; c.lineWidth = 4; for (const k of [0.36, 0.72, 1]) { c.beginPath(); c.ellipse(0, -132, 80 * k, 92, 0, Math.PI, 0); c.stroke(); }
  limb(c, 4, 0, -132, 0, -224); c.lineWidth = 3; for (const y of [30, 60]) { const q = 80 * Math.sqrt(1 - (y / 92) ** 2); limb(c, 3, -q, -132 - y, q, -132 - y); }
  c.fillStyle = body; c.fillRect(-14, -232, 28, 10); limb(c, 3, 0, -230, 0, -262);
  // Säulenhalle mit Giebel
  c.fillStyle = body; c.fillRect(-112, -112, 224, 112); poly(c, -124, -110, 124, -110, 0, -150); c.fillStyle = light; poly(c, -92, -114, 92, -114, 0, -142);
  c.fillStyle = lit; c.globalAlpha = 0.9; c.fillRect(-96, -88, 192, 84); c.globalAlpha = 1; c.fillStyle = body; for (let i = 0; i < 7; i++) c.fillRect(-101 + i * 32, -92, 10, 92);
  c.fillStyle = light; for (let i = 0; i < 4; i++) c.fillRect(-124 - i * 8, -14 + i * 4, 248 + i * 16, 3);
  c.fillStyle = lit; for (const d of [-1, 1]) { for (let i = 0; i < 6; i++) for (const y of [-78, -40]) { c.globalAlpha = 0.45 + 0.5 * hash(i * 3 + y + d); c.fillRect(d * (138 + i * 21) - 5, y, 10, 22); } c.globalAlpha = 0.9; c.fillRect(d * 294 - 7, -118, 14, 26); } c.globalAlpha = 1;
}

/** U-Boot von der Seite, 320 lang, Bug rechts, Ursprung in der Mitte; spin dreht die Schraube. */
function uboat(c: Ctx, body: string, light: string, spin: number): void {
  c.fillStyle = body; c.strokeStyle = body; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-158, 0); c.quadraticCurveTo(-120, -19, -60, -21); c.lineTo(110, -21); c.quadraticCurveTo(158, -19, 162, 0); c.quadraticCurveTo(156, 18, 108, 20); c.lineTo(-70, 20); c.quadraticCurveTo(-124, 15, -158, 0); c.fill();
  c.beginPath(); c.moveTo(-8, -20); c.lineTo(0, -52); c.lineTo(46, -52); c.quadraticCurveTo(56, -40, 60, -20); c.closePath(); c.fill();
  limb(c, 3, 14, -50, 14, -84); limb(c, 2.4, 14, -84, 20, -84); limb(c, 2.2, 28, -50, 28, -72); poly(c, 6, -42, -10, -39, -10, -35, 8, -36);
  poly(c, -146, -4, -158, -34, -138, -34, -122, -10); poly(c, -146, 4, -158, 30, -138, 30, -122, 10); poly(c, 112, -3, 104, 3, 126, 5, 130, 0);
  const q = 17 * Math.abs(Math.cos(spin)); c.beginPath(); c.ellipse(-164, 0, 3, Math.max(3, q), 0, 0, 7); c.fill();
  c.strokeStyle = light; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-120, -14); c.quadraticCurveTo(-90, -20, -60, -21); c.lineTo(-8, -21); c.moveTo(60, -21); c.lineTo(110, -21); c.quadraticCurveTo(148, -20, 158, -9); c.moveTo(0, -52); c.lineTo(46, -52); c.stroke();
  c.fillStyle = light; for (let i = 0; i < 11; i++) c.fillRect(-52 + i * 14, 12, 7, 1.6);
}

/** Bohrturm, 120 hoch. */
function derrick(c: Ctx, body: string): void {
  c.strokeStyle = body; c.lineCap = 'butt'; limb(c, 3, -19, 0, -4, -118); limb(c, 3, 19, 0, 4, -118);
  for (let i = 0; i < 6; i++) { const a = 19 - i * 2.6, b = 19 - (i + 1) * 2.6, y = -i * 20; limb(c, 1.5, -a, y, b, y - 20); limb(c, 1.5, a, y, -b, y - 20); limb(c, 1.5, -b, y - 20, b, y - 20); }
  c.fillStyle = body; c.fillRect(-7, -123, 14, 6);
}

// ---------- Aufbau ----------

export interface Frame { w: number; h: number; u: number; gy: number; cx: number; cy: number; r: number }
/** Maße: u = Einheit der Silhouetten, gy = Boden, (cx, cy, r) = Weltkugel. focus verschiebt die Kugel (0 links, 1 rechts). */
function frame(w: number, h: number, focus: number, ground: number): Frame {
  const u = Math.max(0.55, Math.min(w / 1250, h / 700)), gy = h * ground, r = Math.min(h * 0.34, w * 0.42, gy / 1.9); // die Kugel samt Meridian bleibt im Bild
  return { w, h, u, gy, cx: w * focus, cy: gy - r * 0.52, r };
}

function backdrop(c: Ctx, f: Frame, kind: SceneKind): void {
  const m = MOOD[kind], { w, h, gy, cx, cy, r } = f;
  const sky = c.createLinearGradient(0, 0, 0, gy);
  for (const [p, col] of m.sky) sky.addColorStop(p, col);
  c.fillStyle = sky; c.fillRect(0, 0, w, h);
  // Wolkenbänke
  for (let i = 0; i < 46; i++) { const y = gy * (0.12 + 0.72 * hash(i + 3)); c.save(); c.translate(w * hash(i * 1.7), y); c.scale(4.6, 0.42); blob(c, i % 3 ? m.smoke : m.sky[m.sky.length - 1][1], 0, 0, (30 + 70 * hash(i * 2.9)) * f.u, 0.10 + 0.13 * hash(i * 4.1)); c.restore(); }
  blob(c, m.disc[1], cx, cy, r * 2.5, 0.5);
  const d = c.createLinearGradient(0, cy - r, 0, cy + r);
  d.addColorStop(0, m.disc[0]); d.addColorStop(1, m.disc[1]);
  c.fillStyle = d; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  // Gradnetz der Kugel
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.strokeStyle = m.line; c.lineWidth = Math.max(1, r * 0.007);
  for (const k of [0.36, 0.71]) { c.beginPath(); c.ellipse(cx, cy, r * k, r, 0, 0, 7); c.stroke(); }
  for (const k of [-0.75, -0.48, -0.2, 0.09, 0.38]) { const y = cy + r * k; c.beginPath(); c.moveTo(cx - r, y); c.lineTo(cx + r, y); c.stroke(); }
  c.restore();
  c.strokeStyle = m.disc[0]; c.globalAlpha = 0.85; c.lineWidth = Math.max(1.5, r * 0.012); c.beginPath(); c.arc(cx, cy, r * 1.045, 0, 7); c.stroke(); c.globalAlpha = 1;
}

/** Der goldene Meridian: vom oberen Bildrand bis zum Horizont. */
function meridian(c: Ctx, f: Frame): void {
  const top = f.cy - f.r * 1.3, w = Math.max(2.5, f.r * 0.024);
  c.fillStyle = GOLD; c.fillRect(f.cx - w / 2, top, w, f.gy - top);
  c.beginPath(); c.arc(f.cx, top, w * 1.75, 0, 7); c.fill();
}

/** Rauchsäule, die mit dem Wind abzieht. */
function plume(c: Ctx, color: string, x: number, y: number, s: number, t: number, seed: number, a = 0.5): void {
  for (let i = 0; i < 16; i++) { const k = (i / 16 + t * 0.035 + hash(seed)) % 1; blob(c, color, x + (k * k * 170 + Math.sin(i * 2.1 + seed) * 12 * k) * s, y - k * 250 * s, (10 + 62 * k) * s, a * Math.min(1, k * 7) * (1 - k)); }
}

/** Feuerschein eines Einschlags am Horizont, alle paar Sekunden. */
function bursts(c: Ctx, f: Frame, t: number, n: number, y: (x: number) => number, size: number, seed: number): void {
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const p = 3.2 + 3 * hash(i + seed), v = t / p + hash(i * 3 + seed), k = v % 1, x = f.w * hash(Math.floor(v) * 1.37 + i * 5.1 + seed);
    if (k > 0.32) continue;
    const q = k / 0.32, yy = y(x);
    blob(c, '#ff7a35', x, yy, size * (0.7 + q) * f.u, 0.85 * (1 - q) ** 1.5); blob(c, '#ffe7b0', x, yy, size * 0.42 * (0.4 + q) * f.u, 1 - q);
  }
  c.globalCompositeOperation = 'source-over';
}

/** Mündungsfeuer: 1 im Augenblick des Schusses, fällt schnell ab. */
const shot = (t: number, period: number, off: number) => { const k = ((t + off) % period) / 0.42; return k < 1 ? 1 - k : 0; };
function muzzle(c: Ctx, x: number, y: number, s: number, a: number, dir: number, smoke: string, since: number): void {
  if (since < 3.4) { const k = since / 3.4; for (let i = 0; i < 4; i++) blob(c, smoke, x + (dir * (12 + i * 11) * Math.min(1, k * 5) + k * 26) * s, y - (k * 34 + i * 3) * s, (8 + 26 * k + i * 3) * s, 0.42 * (1 - k)); }
  if (a <= 0) return;
  c.globalCompositeOperation = 'lighter';
  blob(c, '#ff7a35', x + dir * 14 * s, y, 48 * s, a * 0.75);
  c.fillStyle = `rgba(255,232,180,${a})`;
  poly(c, x, y - 2 * s, x + dir * 20 * s, y - 9 * s, x + dir * 17 * s, y - 3 * s, x + dir * 40 * s, y, x + dir * 17 * s, y + 3 * s, x + dir * 20 * s, y + 9 * s, x, y + 2 * s);
  c.globalCompositeOperation = 'source-over';
}

function embers(c: Ctx, f: Frame, t: number, n: number): void {
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const k = (t * (0.03 + 0.05 * hash(i)) + hash(i * 3.3)) % 1, x = (hash(i * 7.7) * 1.2 - 0.1) * f.w + Math.sin(t * 0.7 + i) * 18 + k * 90, y = f.h * (1.02 - k * 0.85), s = (0.8 + 1.7 * hash(i * 2.2)) * Math.max(0.8, f.u);
    c.fillStyle = `rgba(255,${140 + 90 * hash(i)},70,${0.85 * (1 - k) * (0.5 + 0.5 * Math.sin(t * 5 + i * 9))})`; c.fillRect(x, y, s, s);
  }
  c.globalCompositeOperation = 'source-over';
}

/** Eine Szene mit fertig gerechnetem Hintergrund; draw() malt den Augenblick t (Sekunden). */
/** Startturm mit Gitterstreben, etwa 330 hoch, Ursprung am Boden. */
function gantry(c: Ctx, body: string, lamp: number): void {
  c.strokeStyle = body; c.fillStyle = body; c.fillRect(-26, -330, 5, 330); c.fillRect(21, -330, 5, 330);
  for (let y = 0; y < 330; y += 30) { limb(c, 2.4, -24, -y, 24, -y - 30); limb(c, 2.4, 24, -y, -24, -y - 30); c.fillRect(-26, -y - 31, 52, 2.6); }
  poly(c, -8, -330, 0, -392, 8, -330); for (const y of [-300, -196, -92]) c.fillRect(-84, y, 62, 7);
  if (lamp > 0) { c.fillStyle = '#ff6a4a'; c.globalAlpha = lamp; c.beginPath(); c.arc(0, -392, 4.5, 0, 7); c.fill(); c.globalAlpha = 1; }
}
/** Trägerrakete mit zwei Boostern, etwa 260 hoch, Ursprung an den Düsen. */
function rocket(c: Ctx, white: string, shade: string, trim: string): void {
  for (const d of [-1, 1]) { c.fillStyle = shade; poly(c, d * 17, 0, d * 34, 0, d * 34, -108, d * 25.5, -132, d * 17, -108); c.fillStyle = trim; c.fillRect(Math.min(d * 17, d * 34), -92, 17, 7); }
  c.fillStyle = white; c.fillRect(-18, -196, 36, 196); c.beginPath(); c.moveTo(-18, -196); c.quadraticCurveTo(-16, -238, 0, -258); c.quadraticCurveTo(16, -238, 18, -196); c.fill();
  c.fillStyle = shade; c.beginPath(); c.moveTo(7, 0); c.lineTo(18, 0); c.lineTo(18, -196); c.quadraticCurveTo(16, -238, 0, -258); c.quadraticCurveTo(7, -232, 7, -196); c.fill();
  c.fillStyle = trim; c.fillRect(-18, -170, 36, 8); c.fillRect(-18, -58, 36, 14); c.fillStyle = '#1a2346'; c.beginPath(); c.arc(-3, -204, 5.5, 0, 7); c.fill(); poly(c, -14, 0, 14, 0, 19, 9, -19, 9);
}
/** Mondfähre auf vier Beinen, etwa 150 hoch. */
function lander(c: Ctx): void {
  c.strokeStyle = '#c9a240'; for (const d of [-1, 1]) { limb(c, 4, d * 40, -52, d * 78, -4); limb(c, 2.6, d * 44, -26, d * 62, -24); c.fillStyle = '#c9a240'; c.fillRect(d * 78 - 12, -5, 24, 5); }
  c.fillStyle = GOLD; poly(c, -50, -30, 50, -30, 50, -66, -50, -66); c.fillStyle = '#a9822c'; poly(c, 14, -30, 50, -30, 50, -66, 26, -66); c.fillStyle = '#f7dc8b'; for (const x of [-40, -18, 4]) poly(c, x, -34, x + 8, -62, x + 13, -62, x + 7, -34);
  c.fillStyle = '#e7e9ea'; poly(c, -34, -66, 34, -66, 42, -92, 30, -128, -28, -128, -42, -92); c.fillStyle = '#a8b0ba'; poly(c, 10, -66, 34, -66, 42, -92, 30, -128, 12, -128);
  c.fillStyle = '#16233f'; poly(c, -30, -98, -10, -98, -14, -116, -25, -116); c.fillRect(-12, -88, 20, 22); c.strokeStyle = '#e7e9ea'; limb(c, 2.4, 14, -128, 22, -152); c.beginPath(); c.arc(24, -156, 11, 0.5, 3.6); c.stroke();
  c.strokeStyle = '#d9dde0'; limb(c, 2, -8, -64, -20, -2); limb(c, 2, 6, -64, -6, -2); for (let i = 1; i < 6; i++) limb(c, 1.8, -8 - i * 2, -64 + i * 10.4, 6 - i * 2, -64 + i * 10.4);
}
/** Mensch im Raumanzug, etwa 66 hoch. pose 1: grüßt. */
function astronaut(c: Ctx, step: number, pose = 0): void {
  const a = Math.sin(step) * 5; c.lineCap = 'round'; c.fillStyle = '#9aa3af'; c.fillRect(-15, -50, 9, 25);
  c.strokeStyle = '#c3cad2'; limb(c, 9, 3, -24, 5 + a, -5); c.strokeStyle = '#eef0ee'; limb(c, 9, -3, -24, -5 - a, -5); c.fillStyle = '#eef0ee'; poly(c, -9, -22, 9, -22, 10, -46, -9, -46);
  limb(c, 7, 7, -42, ...(pose ? [17, -50, 11, -62] : [15, -33, 20, -26 + a * 0.4]) as [number, number, number, number]); c.strokeStyle = '#c3cad2'; limb(c, 7, -6, -42, -13, -30, -9 - a, -21);
  c.fillStyle = '#eef0ee'; c.beginPath(); c.arc(1, -56, 11, 0, 7); c.fill(); c.fillStyle = '#d59a2c'; c.beginPath(); c.ellipse(5, -56, 6.6, 7.4, 0, 0, 7); c.fill(); c.fillStyle = '#ffe7a6'; c.beginPath(); c.ellipse(7, -59, 2, 2.6, 0, 0, 7); c.fill(); c.fillStyle = '#d9503a'; c.fillRect(-1, -42, 7, 4);
}
/** Polarforscher in Parka, vornübergebeugt, mit Stock. */
function explorer(c: Ctx, body: string, p: number): void {
  const a = Math.sin(p), q = Math.sin(p + Math.PI); c.strokeStyle = c.fillStyle = body; c.lineCap = 'round';
  limb(c, 9, -2, -34, a * 11, -17); limb(c, 8, a * 11, -17, a * 15 - 3, 0); limb(c, 9, -2, -34, q * 11, -17); limb(c, 8, q * 11, -17, q * 15 - 3, 0);
  c.beginPath(); c.moveTo(-15, -28); c.quadraticCurveTo(-15, -58, 0, -66); c.quadraticCurveTo(16, -62, 13, -28); c.closePath(); c.fill();
  c.beginPath(); c.arc(9, -72, 10.5, 0, 7); c.fill(); c.strokeStyle = '#dfe9ef'; c.lineWidth = 2.6; c.beginPath(); c.arc(10, -72, 9, -1.1, 1.3); c.stroke();
  c.strokeStyle = body; limb(c, 7, 4, -56, 19, -42 + a * 3); limb(c, 2.4, 20, -52, 27 + a * 5, 0);
}
const starfield = (c: Ctx, w: number, h: number, u: number, n: number) => { c.fillStyle = '#f4efe3'; for (let i = 0; i < n; i++) { c.globalAlpha = 0.25 + 0.7 * hash(i * 3.3); c.beginPath(); c.arc(w * hash(i * 1.37 + 5), h * hash(i * 2.71 + 9), (0.6 + 1.5 * hash(i * 5.1) ** 4) * Math.max(0.7, u), 0, 7); c.fill(); } c.globalAlpha = 1; };

export class Scene {
  private back = document.createElement('canvas');
  private f: Frame;
  constructor(readonly kind: SceneKind, w: number, h: number, scale: number, focus = 0.64, ground = 0.8) {
    this.f = frame(w, h, focus, ground);
    this.back.width = Math.round(w * scale); this.back.height = Math.round(h * scale);
    const c = this.back.getContext('2d')!, f = this.f, m = MOOD[kind];
    c.scale(scale, scale);
    backdrop(c, f, kind);
    if (kind === 'land') {
      ridge(c, w, h, f.gy - 34 * f.u, 46 * f.u, 1.2, m.far);
      ruins(c, -20, w * 0.36, f.gy + 6, f.u * 0.8, 3, m.mid, '#f0a050');
      ruins(c, w * 0.86, w + 20, f.gy + 6, f.u * 0.95, 41, m.mid, '#f0a050');
    } else if (kind === 'dawn') {
      ridge(c, w, h, f.gy - 30 * f.u, 60 * f.u, 2.1, m.far); ridge(c, w, h, f.gy + 4 * f.u, 34 * f.u, 4.4, m.mid);
    } else if (kind === 'winter') {
      ridge(c, w, h, f.gy - 44 * f.u, 70 * f.u, 3.3, m.far);
      ruins(c, w * 0.8, w + 20, f.gy + 4, f.u * 0.7, 23, '#6c7a98', '#ffc98a');
      for (let i = 0; i < 46; i++) { const x = w * hash(i * 1.9 + 4); at(c, x, ridgeY(x, f.gy + 10 * f.u, 18 * f.u, 5.2) + 3 * f.u, (0.34 + 0.4 * hash(i * 3.1)) * f.u, () => fir(c, '#4a5a78', '#c2cddd')); }
    } else if (kind === 'beach') {
      ridge(c, w, h, f.gy - 6 * f.u, 26 * f.u, 0.2, m.far);
    } else if (kind === 'parade') {
      ruins(c, -20, w * 0.3, f.gy, f.u * 0.5, 12, m.far, '#ffd88a'); ruins(c, w * 0.94, w + 20, f.gy, f.u * 0.5, 31, m.far, '#ffd88a');
    } else if (kind === 'city') {
      ridge(c, w, h, f.gy - 34 * f.u, 48 * f.u, 2.9, m.far);
      for (let i = 0; i < 26; i++) { const q = w * (i / 25), H = (26 + 74 * hash(i * 3.7)) * f.u * (0.5 + Math.abs(i / 25 - 0.5)); c.fillStyle = '#6d6a86'; c.fillRect(q - 15 * f.u, f.gy - 4 * f.u - H, (20 + 16 * hash(i)) * f.u, H + 20 * f.u); }
      c.fillStyle = m.mid; c.fillRect(0, f.gy + 6 * f.u, w, h);
    } else if (kind === 'fort') {
      ridge(c, w, h, f.gy - 30 * f.u, 44 * f.u, 4.1, m.far);
    } else if (kind === 'strait') {
      ridge(c, w, h, f.gy - 4 * f.u, 34 * f.u, 2.7, m.far);
      const g = c.createLinearGradient(0, f.gy, 0, h); g.addColorStop(0, '#b98f5e'); g.addColorStop(0.16, '#4f5563'); g.addColorStop(0.6, '#15233a'); g.addColorStop(1, '#070e1b'); c.fillStyle = g; c.fillRect(0, f.gy, w, h);
      // Lichtbahn der Sonne auf dem Wasser
      for (let i = 0; i < 70; i++) { const k = hash(i * 1.7), y = f.gy + (4 + 120 * k) * f.u, v = (14 + 46 * hash(i * 2.9)) * f.u; c.globalAlpha = 0.5 * (1 - k) + 0.06; c.fillStyle = m.disc[0]; c.fillRect(f.cx + (hash(i * 4.3) - 0.5) * f.r * (1.1 + k) - v / 2, y, v, 1.6 * f.u); } c.globalAlpha = 1;
    } else if (kind === 'drop') {
      peaks(c, f, -0.02, 0.5, 210, 3, m.far, '#d6ece0'); peaks(c, f, 0.72, 1.06, 180, 8, m.far, '#d6ece0');
      const g = c.createLinearGradient(0, f.gy - 6 * f.u, 0, h); g.addColorStop(0, '#8cc7ab'); g.addColorStop(0.25, '#2d6f70'); g.addColorStop(1, '#0a2832'); c.fillStyle = g; c.fillRect(0, f.gy - 6 * f.u, w, h);
    } else if (kind === 'launch') {
      ridge(c, w, h, f.gy - 14 * f.u, 22 * f.u, 2.2, m.far); ruins(c, -20, w * 0.2, f.gy + 4, f.u * 0.45, 27, m.mid, '#ffd88a'); c.fillStyle = m.mid; c.fillRect(0, f.gy, w, h);
      const z = Math.min(f.u, f.gy / 470); at(c, f.cx + 104 * z, f.gy + 6 * f.u, 1.12 * z, () => gantry(c, m.mid, 0));
    } else if (kind === 'moon') {
      const { cx, cy, r } = f; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.arc(cx, cy, r * 1.07, 0, 7, true); c.clip(); starfield(c, w, f.gy, f.u, 190); c.restore();
      // Kontinente, Wolken und Nachtseite der Erde
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.fillStyle = 'rgba(112,158,104,.85)';
      for (const v of [[-0.5, -0.62, 0.1, -0.7, 0.3, -0.42, 0.02, -0.3, -0.12, -0.12, -0.42, -0.2, -0.66, -0.36], [-0.34, -0.02, 0.12, -0.08, 0.36, 0.14, 0.16, 0.5, 0, 0.72, -0.14, 0.4, -0.38, 0.18], [0.44, -0.5, 0.86, -0.4, 0.92, 0, 0.62, 0.1, 0.42, -0.2]]) { c.beginPath(); const n = v.length / 2; for (let i = 0; i <= n; i++) { const a = i % n, b = (i + 1) % n, x = cx + r * (v[a * 2] + v[b * 2]) / 2, y = cy + r * (v[a * 2 + 1] + v[b * 2 + 1]) / 2; if (i) c.quadraticCurveTo(cx + r * v[a * 2], cy + r * v[a * 2 + 1], x, y); else c.moveTo(x, y); } c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 9; i++) { const y = cy + r * (hash(i * 2.3) * 1.7 - 0.85), x = cx + r * (hash(i * 4.1) * 1.4 - 0.9); c.lineWidth = r * (0.03 + 0.04 * hash(i)); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * 0.2, y - r * 0.08, x + r * (0.35 + 0.3 * hash(i * 7)), y + r * 0.03); c.stroke(); }
      const g = c.createRadialGradient(cx - r * 0.5, cy - r * 0.35, r * 0.6, cx - r * 0.35, cy - r * 0.2, r * 1.5); g.addColorStop(0, 'rgba(2,6,18,0)'); g.addColorStop(1, 'rgba(2,6,18,.92)'); c.fillStyle = g; c.fillRect(cx - r, cy - r, r * 2, r * 2); c.restore();
      meridian(c, f); ridge(c, w, h, f.gy - 26 * f.u, 44 * f.u, 1.7, m.far);
    } else if (kind === 'ice') {
      peaks(c, f, -0.02, 0.44, 150, 6, '#5d86a3', '#e4eef4'); peaks(c, f, 0.8, 1.08, 130, 12, '#5d86a3', '#e4eef4'); ridge(c, w, h, f.gy - 8 * f.u, 14 * f.u, 2.3, m.far);
    } else if (kind === 'vote') {
      ruins(c, -20, w * 0.34, f.gy, f.u * 0.55, 19, m.far, '#ffd88a'); ruins(c, w * 0.95, w + 20, f.gy, f.u * 0.55, 44, m.far, '#ffd88a');
      at(c, f.cx, f.gy + 2, f.r / 235, () => parliament(c, m.mid, '#39406e')); c.fillStyle = m.mid; c.fillRect(0, f.gy, w, h);
    } else if (kind === 'defeat') {
      ridge(c, w, h, f.gy - 26 * f.u, 40 * f.u, 0.8, m.far);
      ruins(c, -20, w * 0.4, f.gy + 4, f.u * 0.75, 63, m.mid, '#5d6a70'); ruins(c, w * 0.82, w + 20, f.gy + 4, f.u * 0.85, 9, m.mid, '#5d6a70');
    } else if (kind === 'nuke') {
      ruins(c, -20, w + 20, f.gy, f.u * 0.62, 57, m.far, '#ffc070');
    } else if (kind === 'flood') {
      ruins(c, -20, w + 20, f.gy + 10 * f.u, f.u * 0.8, 33, m.far, '#ffe2a0');
    } else if (kind === 'revolt') {
      ruins(c, -20, w * 0.44, f.gy, f.u * 0.9, 61, m.far, '#ffb868'); ruins(c, w * 0.86, w + 20, f.gy, f.u * 0.9, 14, m.far, '#ffb868'); c.fillStyle = m.far; c.fillRect(0, f.gy - 1, w, h);
    } else if (kind === 'desert') {
      mesa(c, w * 0.05, f.gy + 6 * f.u, 190 * f.u, 96 * f.u, 3, '#b98560'); mesa(c, w * 0.27, f.gy + 6 * f.u, 110 * f.u, 62 * f.u, 8, '#c49468'); mesa(c, w * 0.93, f.gy + 6 * f.u, 230 * f.u, 120 * f.u, 5, '#b07a58');
      dunes(c, w, h, f.gy + 4 * f.u, 34 * f.u, 1.4, '#cf9a62', '#a3704c');
    } else if (kind === 'shield') {
      ruins(c, -20, w + 20, f.gy, f.u * 0.7, 88, m.far, '#ffd890'); c.fillStyle = m.far; c.fillRect(0, f.gy - 1, w, h); ruins(c, -30, w + 20, f.gy + 24 * f.u, f.u * 1.05, 26, m.mid, '#ffcf7a');
      c.fillStyle = m.mid; c.fillRect(0, f.gy + 23 * f.u, w, h);
    } else if (kind === 'air') {
      ruins(c, -20, w + 20, f.gy, f.u * 0.72, 71, m.far, '#ffb060');
      ruins(c, -40, w + 20, f.gy + 26 * f.u, f.u * 1.12, 17, m.mid, '#ff9a4a');
      c.fillStyle = m.mid; c.fillRect(0, f.gy + 25 * f.u, w, h);
    }
    const z = c.createLinearGradient(0, f.gy - 130 * f.u, 0, f.gy + 40 * f.u);
    z.addColorStop(0, m.haze.replace(/[\d.]+\)$/, '0)')); z.addColorStop(0.8, m.haze); z.addColorStop(1, m.haze.replace(/[\d.]+\)$/, '0)'));
    c.fillStyle = z; c.fillRect(0, f.gy - 130 * f.u, w, 170 * f.u);
  }

  draw(c: Ctx, t: number, alpha = 1): void {
    const { f } = this;
    c.save(); c.globalAlpha = alpha; c.drawImage(this.back, 0, 0, f.w, f.h); c.restore();
    c.save(); c.lineCap = 'round';
    if (this.kind === 'land') this.land(c, t); else if (this.kind === 'sea') this.sea(c, t); else if (this.kind === 'air') this.air(c, t); else if (this.kind === 'winter') this.winter(c, t); else if (this.kind === 'beach') this.beach(c, t); else if (this.kind === 'nuke') this.nuke(c, t); else if (this.kind === 'parade') this.parade(c, t); else if (this.kind === 'vote') this.vote(c, t); else if (this.kind === 'launch') this.launch(c, t); else if (this.kind === 'moon') this.moon(c, t); else if (this.kind === 'ice') this.ice(c, t); else if (this.kind === 'drop') this.drop(c, t); else if (this.kind === 'strait') this.strait(c, t); else if (this.kind === 'fort') this.fort(c, t); else if (this.kind === 'city') this.city(c, t); else if (this.kind === 'defeat') this.defeat(c, t); else if (this.kind === 'shield') this.shield(c, t); else if (this.kind === 'desert') this.desert(c, t); else if (this.kind === 'deep') this.deep(c, t); else if (this.kind === 'flood') this.flood(c, t); else if (this.kind === 'revolt') this.revolt(c, t); else this.dawn(c, t);
    c.restore();
  }

  private land(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.land;
    bursts(c, f, t, 4, () => gy - 26 * u, 70, 5);
    meridian(c, f);
    for (const [x, s, q] of [[0.09, 1, 1], [0.33, 0.8, 7], [0.93, 1.25, 4]]) plume(c, m.smoke, w * x, gy - 30 * u, s * u * 1.2, t, q, 0.55);
    // Hubschrauber vor der Sonne
    for (let i = 0; i < 3; i++) { const x = ((t * 15 + i * 105 * u + 420 * u) % (w + 500 * u)) - 200 * u, y = gy - (385 - i * 30) * u + Math.sin(t * 0.8 + i) * 5 * u; at(c, x, y, (0.78 - i * 0.1) * u, () => heli(c, '#2a2238', t * 3 + i * 0.3), false, 0.07); }
    // hintere Panzer auf dem Kamm
    const y1 = gy + 16 * u, A = 20 * u;
    for (const [px, s, off] of [[0.44, 0.62, 1.4], [0.83, 0.7, 3.9]]) { const x = w * px + t * 1.6 * u, y = ridgeY(x, y1, A, 2.6) - 1 * u; muzzle(c, x + 82 * s * u, y - 28 * s * u, 0.6 * u, shot(t, 7.5, off), 1, m.smoke, (t + off) % 7.5); at(c, x, y, s * u, () => tank(c, m.mid, 'rgba(255,190,120,.35)')); }
    ridge(c, w, h, y1, A, 2.6, m.mid);
    // Kamm im Vordergrund: Trupp mit Fahne vor der Weltkugel, großer Panzer, Geschütz
    const y2 = gy + 62 * u, B = 26 * u, body = m.near, light = 'rgba(255,196,128,.55)';
    const g = (x: number) => ridgeY(x, y2, B, 0.4);
    const step = t * 2.6;
    const squad: [number, number, number][] = [[-150, 0, 0.3], [-98, 0, 1.9], [-42, 2, 0.8], [18, 0, 2.7], [74, 0, 4.4], [122, 1, 0]];
    for (const [dx, pose, ph] of squad) { const x = f.cx + dx * u * 1.15; if (x > w + 40) continue; at(c, x, g(x) + 2 * u, 1.22 * u, () => soldier(c, body, step + ph, pose, t * 5)); if (pose === 1) { const a = (t % 5) < 1.4 ? shot(t, 0.23, 0) : 0; muzzle(c, x + 43 * u, g(x) - 40 * u, 0.24 * u, a, 1, m.smoke, 9); } }
    const tx = Math.min(w * 0.88, f.cx + 320 * u), ta = shot(t, 9, 6), back = ta * 5 * u;
    if (tx - f.cx > 190 * u) { muzzle(c, tx + 136 * u, g(tx) - 46 * u, 1.5 * u, ta, 1, m.smoke, (t + 6) % 9); at(c, tx - back, g(tx) + 4 * u, 1.72 * u, () => tank(c, body, light)); }
    const hx = f.cx - 330 * u, ha = shot(t, 6.4, 2);
    if (hx > 0) { at(c, hx, g(hx) + 4 * u, 1.5 * u, () => howitzer(c, body, light, ha * 9)); muzzle(c, hx + 116 * u, g(hx) - 101 * u, 1.1 * u, ha, 1, m.smoke, (t + 2) % 6.4); }
    ridge(c, w, h, y2, B, 0.4, body);
    for (const px of [0.05, 0.24, 0.58, 0.97]) at(c, w * px, h - 8 * u, 1.35 * u, () => hedgehog(c, '#060b15'));
    wire(c, f, h - 26 * u);
    embers(c, f, t, 46);
  }

  private dawn(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.dawn, y2 = gy + 58 * u, g = (x: number) => ridgeY(x, y2, 30 * u, 0.9);
    meridian(c, f);
    // Vogelzug
    c.strokeStyle = '#2b4257';
    for (let i = 0; i < 9; i++) { const x = ((t * 16 + i * 31 * u) % (w + 300 * u)) - 40 * u, y = gy - (330 - Math.abs(i - 4) * 15) * u, q = 9 * u * (0.55 + 0.45 * Math.sin(t * 6 + i)); limb(c, 1.8 * u, x - 9 * u, y - q * 0.7, x, y, x + 9 * u, y - q * 0.7); }
    at(c, f.cx - 26 * u, g(f.cx - 26 * u) + 3 * u, 1.7 * u, () => soldier(c, m.near, 0.35, 2, t * 4));
    at(c, f.cx - 150 * u, g(f.cx - 150 * u) + 3 * u, 1.3 * u, () => soldier(c, m.near, 0.4, 0));
    at(c, f.cx + 210 * u, g(f.cx + 210 * u) + 5 * u, 1.35 * u, () => tank(c, m.near, 'rgba(255,240,200,.6)'), true);
    ridge(c, w, h, y2, 30 * u, 0.9, m.near);
    // Mohn im Vordergrund
    for (let i = 0; i < 40; i++) { const x = w * hash(i * 1.3), y = h - (6 + 40 * hash(i * 2.7)) * u, s = Math.sin(t * 1.2 + i) * 2 * u; c.strokeStyle = '#0d1c2a'; limb(c, 1.3 * u, x, h, x + s, y); c.fillStyle = '#d6452f'; c.beginPath(); c.ellipse(x + s, y, 4.4 * u, 3.2 * u, 0, 0, 7); c.fill(); }
  }

  private winter(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.winter, light = 'rgba(236,240,250,.5)';
    bursts(c, f, t, 3, () => gy - 30 * u, 62, 19);
    meridian(c, f);
    for (const [x, s, q] of [[0.14, 0.9, 3], [0.88, 1.2, 9]]) plume(c, m.smoke, w * x, gy - 26 * u, s * u * 1.2, t, q, 0.5);
    ridge(c, w, h, gy + 12 * u, 18 * u, 5.2, m.mid);
    // Panzerkolonne im Schnee
    for (let i = 0; i < 4; i++) { const x = ((t * 6 + i * 190 * u) % (w + 300 * u)) - 120 * u, y = ridgeY(x, gy + 30 * u, 12 * u, 1.7) + 4 * u; blob(c, '#eef2f8', x - 56 * u, y - 4 * u, 24 * u, 0.6); at(c, x, y, 0.62 * u, () => tank(c, '#34425e', light)); }
    ridge(c, w, h, gy + 32 * u, 12 * u, 1.7, '#cbd5e3');
    // Raketenwerfer feuern Salven über das Bild
    const y2 = gy + 66 * u, B = 22 * u, g = (x: number) => ridgeY(x, y2, B, 2.2), per = 11;
    for (const [px, off] of [[f.cx - 330 * u, 5.2], [f.cx + 270 * u, 0]]) {
      if (px < 0 || px > w) continue;
      const q = (t + off) % per, x0 = px + 11 * u, y0 = g(px) - 94 * u;
      if (q < 5) for (let i = 0; i < 6; i++) blob(c, '#dfe5ee', px - (70 + i * 26 * Math.min(1, q) + q * 8) * u, g(px) - (8 + i * 5 * Math.min(1, q)) * u, (22 + q * 13 + i * 3) * u, 0.5 * (1 - q / 5));
      for (let i = 0; i < 8; i++) {
        const k = q - i * 0.28; if (k < 0 || k > 2.6) continue;
        const pos = (v: number) => [x0 + v * 360 * u, y0 - (v * 262 - v * v * 40) * u] as const, [x, y] = pos(k);
        for (let j = 1; j < 12; j++) { const v = k - j * 0.055; if (v > 0) { const [a, b] = pos(v); blob(c, '#e8ebf2', a, b, (3 + j * 1.1) * u, 0.42 * (1 - j / 12) * (1 - k / 2.6)); } }
        c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a45', x, y, 17 * u, 0.9 * (1 - k / 3)); blob(c, '#fff0c8', x, y, 6 * u, 1 - k / 3); if (k < 0.2) blob(c, '#ff9a50', x0, y0, 80 * u, 0.7 * (1 - k / 0.2)); c.globalCompositeOperation = 'source-over';
      }
      at(c, px, g(px) + 4 * u, 1.55 * u, () => launcher(c, m.near, light));
    }
    for (const [dx, pose, ph] of [[-128, 0, 0.3], [-72, 1, 0], [-18, 0, 1.8], [40, 2, 0.9], [104, 0, 2.6]]) { const x = f.cx + dx * u; if (x > 0 && x < w) at(c, x, g(x) + 4 * u, 1.2 * u, () => soldier(c, m.near, ph + t * 1.8, pose, t * 5)); }
    ridge(c, w, h, y2, B, 2.2, '#e6ebf2');
    const s = c.createLinearGradient(0, y2, 0, Math.min(h, y2 + 210 * u)); s.addColorStop(0, 'rgba(40,58,96,0)'); s.addColorStop(1, 'rgba(18,30,54,.93)'); c.fillStyle = s; c.fillRect(0, y2, w, h - y2);
    for (const [px, k] of [[0.03, 2.1], [0.1, 1.6], [0.9, 1.9], [0.98, 2.4]]) at(c, w * px, h + 6 * u, k * u, () => fir(c, '#0d1728', '#a9b8cf'));
    // Schneetreiben in drei Tiefen
    c.fillStyle = '#fff';
    for (let i = 0; i < 230; i++) { const d = 0.4 + 1.1 * hash(i * 1.3), x = (hash(i * 7.1) * (w + 80) + t * 34 * d + Math.sin(t * 0.8 + i) * 12) % (w + 40) - 20, y = (hash(i * 3.7) * h + t * 46 * d * Math.max(0.8, u)) % h, r = d * 1.5 * Math.max(0.8, u); c.globalAlpha = 0.3 + 0.35 * d; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }

  private nuke(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy, cx } = f, m = MOOD.nuke, x = cx, z = f.r / 235, top = gy - 300 * z, rise = 1 + 0.03 * Math.sin(t * 0.3);
    meridian(c, f);
    c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', x, gy - 120 * z, 420 * z, 0.45 + 0.05 * Math.sin(t * 2)); c.globalCompositeOperation = 'source-over';
    // Stiel: aufsteigender Rauch, unten breit, in der Mitte schmal
    for (let i = 0; i < 44; i++) { const k = (i / 44 + t * 0.03) % 1, q = 30 + 70 * (1 - k) ** 3 + 26 * k ** 4, side = Math.sin(i * 2.4 + t * 0.15); blob(c, i % 3 ? '#5a2024' : '#e0672f', x + side * q * 0.5 * z, gy - k * 280 * z, q * z, i % 3 ? 0.62 : 0.4); }
    // Staubring am Boden
    for (let i = 0; i < 30; i++) { const a = i / 30 - 0.5; blob(c, i % 2 ? '#7a3027' : '#3a1820', x + a * 620 * z + Math.sin(t * 0.3 + i) * 8 * z, gy + (4 - 12 * hash(i)) * z, (34 + 26 * hash(i * 3)) * z, 0.55); }
    // Hut: dunkle Ballen außen, Glut von unten
    for (let i = 0; i < 60; i++) {
      const a = i * 2.39996 + t * 0.03, d = Math.sqrt(i / 60), px = x + Math.cos(a) * d * 190 * z * rise, py = top + Math.sin(a) * d * 74 * z - (1 - d) * 40 * z, low = Math.sin(a) * d;
      blob(c, low > 0.25 ? '#f08a3c' : i % 4 === 0 ? '#a8432c' : '#43181f', px, py, (62 - 18 * d) * z * rise, low > 0.25 ? 0.5 : 0.8);
    }
    c.globalCompositeOperation = 'lighter'; blob(c, '#ffb45a', x, top + 62 * z, 130 * z, 0.6); blob(c, '#fff0c8', x, gy - 18 * z, 90 * z, 0.5 + 0.1 * Math.sin(t * 5)); c.globalCompositeOperation = 'source-over';
    // Ringwolke um den Stiel
    c.strokeStyle = 'rgba(255,226,190,.42)'; c.lineWidth = 7 * z; c.beginPath(); c.ellipse(x, gy - 176 * z, 128 * z, 15 * z, 0, 0, 7); c.stroke();
    ruins(c, -40, w + 20, gy + 30 * u, u * 0.95, 88, m.mid, '#ff9a4a');
    c.fillStyle = m.mid; c.fillRect(0, gy + 29 * u, w, h);
    const g = (v: number) => ridgeY(v, gy + 66 * u, 18 * u, 1.1);
    for (const [dx, pose] of [[-300, 0], [-346, 1], [250, 0]]) { const px = cx + dx * u; if (px > 0 && px < w) at(c, px, g(px) + 3 * u, 1.2 * u, () => soldier(c, m.near, 0.4, pose), dx < 0 ? false : true); }
    ridge(c, w, h, gy + 66 * u, 18 * u, 1.1, m.near);
    embers(c, f, t, 90);
  }

  private parade(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.parade, z = f.r / 235;
    // Lichtsäulen hinter dem Bogen
    c.globalCompositeOperation = 'lighter';
    for (const [dx, a0] of [[-260, -0.3], [-150, -0.12], [150, 0.12], [260, 0.3]]) { const L = h * 1.1; c.save(); c.translate(f.cx + dx * u, gy); c.rotate(a0 + Math.sin(t * 0.25 + dx) * 0.08); const g = c.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, 'rgba(255,232,180,.24)'); g.addColorStop(1, 'rgba(255,232,180,0)'); c.fillStyle = g; poly(c, -4 * u, 0, 4 * u, 0, 58 * u, -L, -58 * u, -L); c.restore(); }
    c.globalCompositeOperation = 'source-over';
    meridian(c, f);
    // Feuerwerk
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const p = 3.4 + hash(i) * 1.6, v = t / p + hash(i * 3), k = v % 1, n = Math.floor(v) * 2.7 + i * 5.3, x = w * (0.08 + 0.86 * hash(n)), y = gy * (0.14 + 0.4 * hash(n + 0.6)), R = (60 + 60 * hash(n + 1)) * u * (1 - (1 - k) ** 3), col = ['#ffd36b', '#f4efe3', '#ff8a5c'][Math.floor(hash(n + 2) * 3)];
      if (k < 0.12) blob(c, '#fff0c8', x, y, 34 * u, 0.8 * (1 - k / 0.12));
      for (let j = 0; j < 26; j++) { const a = (j / 26) * 6.283, q = 0.65 + 0.35 * hash(j + n), px = x + Math.cos(a) * R * q, py = y + Math.sin(a) * R * q + k * k * 34 * u; blob(c, col, px, py, (7 - 4 * k) * u, (1 - k) * 0.95); blob(c, col, x + (px - x) * 0.82, y + (py - y) * 0.82, 4 * u, (1 - k) * 0.5); }
    }
    c.globalCompositeOperation = 'source-over';
    // Staffel mit goldenen und weißen Rauchfahnen
    const X = ((t * 62) % (w + 1500 * u)) - 200 * u;
    for (let i = 0; i < 5; i++) { const x = X - Math.abs(i - 2) * 58 * u, y = gy - (392 - (i - 2) * 25) * u, tr = c.createLinearGradient(x - 520 * u, 0, x - 34 * u, 0), col = i % 2 ? '244,239,227' : '230,185,63'; tr.addColorStop(0, `rgba(${col},0)`); tr.addColorStop(1, `rgba(${col},.75)`); c.fillStyle = tr; c.fillRect(x - 520 * u, y - 2.6 * u, 486 * u, 5.2 * u); at(c, x, y, 0.66 * u, () => jet(c, '#101c34')); }
    at(c, f.cx, gy + 24 * u, 1.42 * z, () => arch(c, m.mid, 'rgba(255,222,160,.55)'));
    c.fillStyle = m.near; c.fillRect(0, gy + 22 * u, w, h - gy);
    const road = c.createLinearGradient(0, gy + 22 * u, 0, Math.min(h, gy + 190 * u)); road.addColorStop(0, '#8a6b50'); road.addColorStop(0.35, '#3a3a50'); road.addColorStop(1, m.near); c.fillStyle = road; c.fillRect(0, gy + 22 * u, w, h - gy);
    for (let i = 0; i < 9; i++) { const x = f.cx + (i - 4) * 172 * z; if (i !== 4 && x > -60 * u && x < w + 20) at(c, x, gy + 40 * u, 1.3 * z, () => banner(c, m.near, i % 2 ? '#2b4a80' : '#e9e0c6', GOLD, t * 3 + i)); }
    // Marschkolonne und Panzer
    const step = t * 3.4, span = 74 * u, off = (t * 26 * u) % span, y2 = gy + 86 * u;
    for (let x = -span + off, i = Math.floor((t * 26 * u) / span); x < w + span; x += span) { const n = Math.round((x - off) / span) - i, v = ((n % 9) + 9) % 9; if (v < 6) for (const d of [0, 1]) at(c, x + d * 30 * u, y2 - d * 9 * u, 1.14 * u, () => soldier(c, m.near, step, v === 2 && !d ? 2 : 0, t * 5)); else if (v === 7) at(c, x, y2, 1.4 * u, () => tank(c, m.near, 'rgba(255,214,140,.6)')); }
    c.fillStyle = m.near; c.fillRect(0, y2, w, 2.4 * u);
    // Konfetti
    for (let i = 0; i < 110; i++) { const d = 0.5 + hash(i * 1.3), x = (hash(i * 7.1) * w + Math.sin(t * 1.1 + i) * 22 * u + t * 9 * d) % w, y = (hash(i * 3.7) * h + t * 34 * d * Math.max(0.7, u)) % h; c.fillStyle = [GOLD, '#f4efe3', '#d2553f'][i % 3]; c.globalAlpha = 0.75; c.save(); c.translate(x, y); c.rotate(t * 2 * d + i); c.fillRect(-2.6 * d * u, -1.4 * d * u, 5.2 * d * u, 2.8 * d * u * Math.abs(Math.sin(t * 3 + i)) + 0.6); c.restore(); }
    c.globalAlpha = 1;
  }

  private drop(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.drop;
    // Polarlicht: wehende Vorhänge
    c.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) for (let i = 0; i < 64; i++) {
      const k = i / 63, x = w * (k * 1.1 - 0.05), y = gy * (0.34 + b * 0.09) + Math.sin(k * 7 + t * 0.22 + b * 1.9) * 34 * u + Math.sin(k * 17 - t * 0.31 + b) * 12 * u, L = (120 + 80 * Math.sin(k * 11 + b * 2 + t * 0.4)) * u, a = 0.12 * (0.45 + 0.55 * Math.sin(k * 9 - t * 0.5 + b * 2.4) ** 2);
      const g = c.createLinearGradient(0, y - L, 0, y + 14 * u); g.addColorStop(0, 'rgba(90,120,200,0)'); g.addColorStop(0.7, `rgba(96,232,176,${a})`); g.addColorStop(1, 'rgba(150,255,200,0)'); c.fillStyle = g; c.fillRect(x, y - L, (w * 1.1) / 63, L + 14 * u);
    }
    for (let i = 0; i < 60; i++) { const y = gy * 0.42 * hash(i * 4.3); c.fillStyle = `rgba(240,250,235,${0.3 + 0.4 * Math.sin(t * 1.3 + i) ** 2})`; c.fillRect(w * hash(i * 2.9), y, 1.6 * u + 0.4, 1.6 * u + 0.4); }
    c.globalCompositeOperation = 'source-over';
    meridian(c, f);
    // Spiegelung auf dem Fjord
    for (let i = 0; i < 26; i++) { const k = i / 26, y = gy + (h - gy) * k * k * 0.9 + 3 * u, L = f.r * (0.9 - 0.5 * k) * (0.5 + 0.5 * hash(i * 3.3)); c.fillStyle = `rgba(226,246,214,${0.34 * (1 - k)})`; c.fillRect(f.cx - L / 2 + Math.sin(t * 1.1 + i * 1.7) * 10 * u, y, L, (1.2 + 2 * k) * u); }
    // Leuchtspur der Flugabwehr vom Ufer
    for (let i = 0; i < 3; i++) { const x = w * [0.12, 0.4, 0.94][i], T = (t + i * 1.7) % 4.6; if (T > 1.8) continue; const a = -1.9 + i * 0.35 + Math.sin(t * 0.7 + i) * 0.12; c.strokeStyle = '#ffd98a'; for (let j = 0; j < 7; j++) { const q = (T * 0.9 - j * 0.11) * gy; if (q < 0) continue; c.globalAlpha = Math.max(0, 1 - q / (gy * 0.9)); limb(c, 2 * u, x + Math.cos(a) * q, gy + Math.sin(a) * q, x + Math.cos(a) * (q + 15 * u), gy + Math.sin(a) * (q + 15 * u)); } c.globalAlpha = 1; }
    // Staffel, fliegt langsam nach rechts
    for (const [i, x0, y0, s] of [[0, 0.16, 0.16, 0.86], [1, 0.52, 0.1, 0.6], [2, 0.86, 0.2, 0.46]] as const) {
      const W = w + 420 * u, x = ((w * x0 + t * (13 - i * 3) * u + 210 * u) % W) - 210 * u; at(c, x, h * y0 + Math.sin(t * 0.6 + i * 2) * 4 * u, s * u, () => transport(c, i ? '#113741' : '#0a2630', 'rgba(200,244,214,.55)', t * 30 + i));
    }
    // Springer: hinten klein und blass, vorn groß
    const n = Math.max(9, Math.round(w / (92 * u)));
    for (let i = 0; i < n; i++) {
      const z = i / n, s = (0.24 + 0.62 * z * z) * u, fall = 0.017 + 0.02 * z, k = (hash(i * 5.7) + t * fall) % 1, x = w * ((hash(i * 3.7 + 1) + 0.03 * t * z * 0.2) % 1), y = h * 0.12 + k * (gy - h * 0.08);
      c.globalAlpha = Math.min(1, k * 9) * (0.6 + 0.4 * z) * Math.min(1, (1 - k) * 9);
      at(c, x + Math.sin(t * 0.7 + i) * 8 * s, y, s, () => chute(c, z > 0.55 ? m.near : '#163f48', z > 0.55 ? '#e9efdc' : '#a9cfc0', z > 0.55 ? '#c9d6bf' : '#8db9ac'), false, Math.sin(t * 0.9 + i * 2.1) * 0.13);
    }
    c.globalAlpha = 1;
    // Ufer im Vordergrund: gelandeter Trupp mit Fahne, Tannen
    const y2 = gy + 78 * u, B = 24 * u, g = (x: number) => ridgeY(x, y2, B, 3.7), step = t * 2.4;
    for (let i = 0; i < 16; i++) { const x = i < 9 ? w * 0.3 * hash(i * 2.3 + 2) - 10 * u : w * (0.9 + 0.12 * hash(i * 2.3)); at(c, x, g(x) + 6 * u, (0.8 + 0.7 * hash(i * 3.9)) * u, () => fir(c, '#071a22', '#31595a')); }
    for (const [dx, pose, ph] of [[-190, 0, 0.4], [-130, 1, 0], [-70, 0, 2.2], [0, 2, 1], [66, 0, 3.4], [128, 0, 5]] as const) { const x = f.cx + dx * u; at(c, x, g(x) + 3 * u, 1.24 * u, () => soldier(c, m.near, step + ph, pose, t * 4)); }
    ridge(c, w, h, y2, B, 3.7, m.near);
    c.strokeStyle = 'rgba(190,232,206,.5)'; c.lineWidth = 2 * u; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, g(x)); c.stroke();
  }

  /** Die Rakete steigt langsam über dem Startplatz, davor die Zuschauer. */
  private launch(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.launch, x = f.cx, z = Math.min(u, gy / 470), up = (96 + 70 * (1 - Math.exp(-t / 9))) * z + Math.sin(t * 1.3) * 2 * z, y = gy - up, s = 0.98 * z, fl = 0.9 + 0.1 * Math.sin(t * 41) + 0.06 * Math.sin(t * 67);
    blob(c, '#ff6a4a', x + 104 * z, gy - 433 * z, 16 * z, 0.4 + 0.4 * Math.sin(t * 3));
    c.globalCompositeOperation = 'lighter'; blob(c, '#ff9a4a', x, gy - 10 * u, 420 * u * fl, 0.42); blob(c, '#ffd9a0', x, y + 40 * u, 170 * u * fl, 0.6); c.globalCompositeOperation = 'source-over';
    // Rauchwalzen zu beiden Seiten
    for (let i = 0; i < 54; i++) { const k = (hash(i * 2.7) + t * (0.07 + 0.05 * hash(i))) % 1, d = i % 2 ? 1 : -1, e = 1 - (1 - k) ** 2; blob(c, k < 0.3 ? '#ffd2a0' : k < 0.6 ? '#d8b4a8' : '#8d86a6', x + d * (14 + 390 * e * (0.5 + 0.5 * hash(i * 3.9))) * u, gy + 8 * u - (90 * k * hash(i * 5.3) + 8) * u, (24 + 78 * k) * u, 0.62 * Math.min(1, k * 8) * (1 - k)); }
    // Feuerstrahl
    for (const [dx, W, L] of [[-25, 9, 0.8], [25, 9, 0.8], [0, 15, 1]] as const) { const len = up * L * fl; for (const [q, col] of [[1, '#ff9440'], [0.66, '#ffd06a'], [0.34, '#fffbe6']] as const) { const g = c.createLinearGradient(0, y, 0, y + len * (0.5 + q * 0.5)); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.moveTo(x + (dx - W * q * 0.7) * z, y); c.quadraticCurveTo(x + (dx - W * q * 1.9) * z, y + len * 0.4, x + dx * z, y + len * (0.5 + q * 0.5)); c.quadraticCurveTo(x + (dx + W * q * 1.9) * z, y + len * 0.4, x + (dx + W * q * 0.7) * z, y); c.fill(); } }
    at(c, x, y, s, () => rocket(c, '#f4efe3', '#b9b3ba', '#d9503a'));
    // Zuschauer
    for (let r = 0; r < 2; r++) {
      const k = (0.66 + r * 0.44) * u, by = gy + (52 + r * 44) * u, gap = 34 * k, body = r ? m.near : '#101935', N = Math.ceil(w / gap) + 2;
      for (let i = 0; i < N; i++) { if (hash(i * 4.3 + r) < 0.16) continue; at(c, (i + 0.6 * hash(i * 3.7 + r * 11) - 0.8) * gap, by - Math.max(0, Math.sin(t * 3.6 + hash(i * 1.9 + r) * 6.3)) * 2 * k, k, () => person(c, body, Math.sin(t * 4 + i * 1.3)), hash(i * 2.7 + r) > 0.5); }
      c.fillStyle = body; c.fillRect(0, by - 3 * k, w, r ? h : 46 * u);
    }
    c.fillStyle = 'rgba(255,190,130,.35)'; c.fillRect(0, gy + 49 * u, w, 1.6 * u);
  }

  /** Mondfähre, Fahne und zwei Raumfahrer unter der Erde. */
  /** Befestigte Grenze: Suchscheinwerfer, Höckerlinie, Minenfeld, Bunker und Graben; am Horizont rücken Panzer an. */
  private fort(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.fort, light = 'rgba(236,224,160,.55)', slim = w < h;
    // Scheinwerfer hinter dem Kamm
    c.globalCompositeOperation = 'lighter';
    for (const [px, q, sp] of [[0.1, -0.2, 0.31], [0.4, 0.34, 0.23], [0.95, -0.42, 0.27]]) { const a = q + Math.sin(t * sp + q * 9) * 0.34, L = gy * 1.25, x = w * px, y = gy - 6 * u, X = x + Math.sin(a) * L, Y = y - Math.cos(a) * L, g = c.createLinearGradient(x, y, X, Y), W = 62 * u; g.addColorStop(0, 'rgba(240,234,180,.34)'); g.addColorStop(1, 'rgba(240,234,180,0)'); c.fillStyle = g; poly(c, x - 5 * u, y, X - Math.cos(a) * W, Y - Math.sin(a) * W, X + Math.cos(a) * W, Y + Math.sin(a) * W, x + 5 * u, y); }
    c.globalCompositeOperation = 'source-over';
    bursts(c, f, t, 4, () => gy - 22 * u, 66, 33); meridian(c, f);
    for (const [x, s, q] of [[0.7, 0.9, 2], [0.96, 1.1, 6]]) plume(c, m.smoke, w * x, gy - 24 * u, s * u * 1.2, t, q, 0.5);
    // anrückende Panzer, einer brennt
    const y1 = gy + 12 * u, A = 16 * u;
    for (const [dx, s, off] of [[70, 0.5, 1], [205, 0.58, 4], [330, 0.5, 6.4]]) { const x = f.cx + dx * u - ((t * 2.2) % 26) * u * 0.4, y = ridgeY(x, y1, A, 1.1) + 2 * u, k = shot(t, 7, off); if (x < w + 60 * u) { muzzle(c, x - 82 * s * u, y - 28 * s * u, 0.55 * u, k, -1, m.smoke, (t + off) % 7); at(c, x, y, s * u, () => tank(c, m.mid, light), true); } }
    ridge(c, w, h, y1, A, 1.1, m.mid);
    // Höckerlinie in zwei Reihen, davor Minenschilder
    const y2 = gy + 44 * u, g2 = (x: number) => ridgeY(x, y2, 12 * u, 3.4);
    ridge(c, w, h, y2, 12 * u, 3.4, '#16251d');
    for (const [off, dy, k, col] of [[0, 2, 0.8, '#3c4a3d'], [27, 15, 1, '#4b5a48']] as const) for (let i = 0; i * 54 * u < w + 60 * u; i++) { const x = (i * 54 + off) * u, y = g2(x) + dy * u; c.fillStyle = col; poly(c, x - 17 * k * u, y + 5 * u, x - 4 * k * u, y - 25 * k * u, x + 5 * k * u, y - 25 * k * u, x + 17 * k * u, y + 5 * u); c.fillStyle = 'rgba(236,224,160,.30)'; poly(c, x + 5 * k * u, y - 25 * k * u, x + 17 * k * u, y + 5 * u, x + 10 * k * u, y + 5 * u, x + 1 * k * u, y - 25 * k * u); }
    // Kamm im Vordergrund mit Bunker, Geschütz und Trupp im Graben
    const y3 = gy + 86 * u, B = 18 * u, g = (x: number) => ridgeY(x, y3, B, 0.7), body = m.near;
    for (const dx of slim ? [30, 170] : [-40, 130, 300]) { const x = f.cx + dx * u, y = g(x); c.fillStyle = '#050b09'; c.fillRect(x - 1.6 * u, y - 44 * u, 3.2 * u, 48 * u); c.fillStyle = GOLD; poly(c, x - 19 * u, y - 38 * u, x, y - 72 * u, x + 19 * u, y - 38 * u); c.fillStyle = '#10160f'; c.fillRect(x - 1.8 * u, y - 61 * u, 3.6 * u, 12 * u); c.fillRect(x - 1.8 * u, y - 46 * u, 3.6 * u, 3.6 * u); }
    const bx = slim ? w * 0.2 : Math.max(150 * u, f.cx - 372 * u), bs = slim ? 1 : 1.5, k = shot(t, 6, 1.5); muzzle(c, bx + 100 * bs * u, g(bx) - 114 * bs * u, 1.3 * u, k, 1, m.smoke, (t + 1.5) % 6); at(c, bx, g(bx) + 6 * u, bs * u, () => pillbox(c, body, light, k * 12, k));
    for (const [dx, pose, ph] of [[-196, 1, 0], [-140, 0, 0.35], [215, 1, 0], [262, 1, 0]] as const) { const x = f.cx + dx * u; if (x < bx + 150 * bs * u || x > w + 30 * u) continue; at(c, x, g(x) + 14 * u, 1.3 * u, () => soldier(c, body, ph, pose, t)); if (pose === 1) { const a = ((t + dx * 0.01) % 4) < 1.2 ? shot(t, 0.24, dx * 0.03) : 0; muzzle(c, x + 46 * u, g(x) - 31 * u, 0.24 * u, a, 1, m.smoke, 9); } }
    ridge(c, w, h, y3, B, 0.7, body);
    wire(c, f, Math.max(gy + 118 * u, h - 24 * u)); embers(c, f, t, 26);
  }

  /** Neue Stadt im Bau: Rohbauten mit Kränen, fertige Häuser mit erleuchteten Fenstern, vorn Arbeiter und ein Lastwagen. */
  private city(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.city, slim = w < h, z = Math.min(u, gy / 560), base = gy + 26 * u;
    meridian(c, f);
    // Haus: fertig mit Fenstern oder Rohbau, dessen obere Stockwerke noch offen sind
    const house = (x: number, wide: number, floors: number, done: number, body: string, seed: number) => {
      const W = wide * z, F = 24 * z, X = x - W / 2;
      c.fillStyle = body; c.fillRect(X, base - F * done, W, F * done + 40 * u);
      for (let i = done; i < floors; i++) { const y = base - F * (i + 1); c.fillRect(X, y, W, 4.4 * z); for (let k = 0; k <= 4; k++) c.fillRect(X + (W - 4 * z) * (k / 4), y, 4 * z, F); }
      if (done < floors) { c.lineWidth = 2 * z; c.strokeStyle = body; for (let k = 0; k <= 4; k++) { const q = X + (W - 4 * z) * (k / 4) + 2 * z; limb(c, 2 * z, q, base - F * floors, q, base - F * floors - (9 + 7 * hash(k + seed)) * z); } }
      else { c.fillRect(X + W * 0.24, base - F * floors - 9 * z, W * 0.3, 10 * z); c.fillRect(X + W * 0.68, base - F * floors - 26 * z, 2.4 * z, 27 * z); }
      for (let i = 0; i < done; i++) for (let k = 0; k < Math.floor(wide / 15); k++) { const v = hash(i * 7.1 + k * 3.3 + seed); c.fillStyle = v > 0.52 ? '#f8d48a' : 'rgba(16,24,46,.55)'; c.globalAlpha = v > 0.52 ? 0.72 + 0.28 * Math.sin(t * 0.6 + v * 40) ** 2 : 1; c.fillRect(X + (6 + k * 15) * z, base - F * (i + 1) + 7 * z, 8.6 * z, 10 * z); }
      c.globalAlpha = 1; c.fillStyle = 'rgba(255,222,170,.30)'; c.fillRect(x < f.cx ? X + W - 2.4 * z : X, base - F * done, 2.4 * z, F * done);
    };
    /** Turmdrehkran; er dreht sich, von der Seite gesehen wird der Ausleger kürzer und länger. */
    const crane = (x: number, H: number, reach: number, q: number, body: string) => {
      const y = base - H * z, a = Math.sin(t * 0.21 + q) * 1.25, L = Math.cos(a) * reach * z * (q % 2 ? -1 : 1), B = -L * 0.32; c.strokeStyle = body; c.fillStyle = body;
      const T = 7 * z; c.lineWidth = 2.2 * z; c.beginPath(); for (let i = 0; i * 18 < H; i++) { const s = i % 2 ? 1 : -1; c.moveTo(x - T * s, base - i * 18 * z); c.lineTo(x + T * s, base - Math.min(H, (i + 1) * 18) * z); } c.moveTo(x - T, base + 20 * u); c.lineTo(x - T, y); c.moveTo(x + T, base + 20 * u); c.lineTo(x + T, y); c.stroke();
      limb(c, 4 * z, x + B, y, x + L, y); limb(c, 2.2 * z, x, y - 12 * z, x + L * 0.94, y - 12 * z); limb(c, 1.6 * z, x, y - 36 * z, x + L * 0.8, y - 11 * z); limb(c, 1.6 * z, x, y - 36 * z, x + B, y); limb(c, 5 * z, x, y, x, y - 36 * z);
      c.lineWidth = 1.5 * z; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(x + L * 0.94 * (i / 9), y - 12 * z); c.lineTo(x + L * 0.94 * ((i + 0.5) / 9), y); c.lineTo(x + L * 0.94 * ((i + 1) / 9), y - 12 * z); } c.stroke();
      c.fillRect(x + B - 8 * z, y - 2 * z, 16 * z, 17 * z); c.fillRect(x - 9 * z, y - 1 * z, 18 * z, 17 * z); c.fillStyle = '#f8d48a'; c.fillRect(x - 5 * z, y + 3 * z, 10 * z, 7 * z);
      // Katze mit Seil und Träger
      const k = 0.62 + 0.26 * Math.sin(t * 0.16 + q * 2), hx = x + L * k, hy = y + (60 + 46 * Math.sin(t * 0.27 + q * 1.7)) * z, sw = Math.sin(t * 0.9 + q) * 3 * z; c.strokeStyle = body; limb(c, 1.5 * z, hx, y, hx + sw, hy); limb(c, 1.5 * z, hx + sw, hy, hx + sw - 22 * z, hy + 15 * z); limb(c, 1.5 * z, hx + sw, hy, hx + sw + 22 * z, hy + 15 * z); c.fillStyle = body; c.fillRect(hx + sw - 29 * z, hy + 14 * z, 58 * z, 6 * z);
      const on = Math.sin(t * 2.2 + q) > 0.2; if (on) { c.fillStyle = '#ff7a5c'; c.beginPath(); c.arc(x, y - 39 * z, 3.4 * z, 0, 7); c.fill(); blob(c, '#ff7a5c', x, y - 39 * z, 16 * z, 0.5); }
    };
    const X = (d: number) => f.cx + d * z * (slim ? 0.72 : 1);
    crane(X(-60), 330, 230, 1, '#5a5a78');
    house(X(-318), 96, 9, 9, '#3d4263', 4); house(X(292), 104, 8, 8, '#3d4263', 9); house(X(410), 88, 11, 6, '#434867', 17); house(X(-430), 90, 6, 6, '#434867', 21);
    house(X(-170), 118, 10, 5, '#262d4b', 31); house(X(168), 126, 12, 8, '#262d4b', 40); house(X(6), 112, 6, 2, '#262d4b', 52);
    crane(X(96), 396, 250, 4, '#1b2340');
    // Schweißfunken auf dem Rohbau
    for (const [d, fl, q] of [[-140, 8, 0], [140, 11, 2.6]]) { const on = Math.sin(t * 1.1 + q * 3) > 0.1 && Math.sin(t * 31 + q) > -0.4, x = X(d), y = base - fl * 24 * z; if (!on) continue; blob(c, '#d8f0ff', x, y, 30 * z, 0.75); for (let i = 0; i < 9; i++) { const k = (t * 1.9 + hash(i + q)) % 1, a = (hash(i * 3 + q) - 0.5) * 1.8; c.fillStyle = `rgba(255,226,150,${1 - k})`; c.fillRect(x + Math.sin(a) * 60 * k * z, y + (k * k * 74 - 14 * k) * z, 2.6 * z, 2.6 * z); } }
    for (const [d, s, q] of [[-250, 0.8, 3], [230, 0.7, 8]]) plume(c, m.smoke, X(d), base - 6 * u, s * z, t, q, 0.22);
    // Vordergrund: Baustraße mit Lastwagen, Bauzaun, Arbeiter mit Plan und Fahne am Grundstein
    const y3 = gy + 74 * u, B = 12 * u, g = (x: number) => ridgeY(x, y3, B, 1.6), run = ((t * 34 * u) % (w + 420 * u)) - 210 * u;
    c.fillStyle = '#1c2541'; c.fillRect(0, base + 12 * u, w, h);
    at(c, run, y3 - 8 * u, 1.05 * u, () => { c.fillStyle = '#0c1529'; poly(c, -92, -50, 22, -50, 30, -16, -86, -16); c.fillRect(-90, -18, 178, 9); poly(c, 34, -16, 34, -56, 66, -56, 86, -34, 88, -16); c.fillStyle = '#f8d48a'; poly(c, 44, -36, 44, -50, 63, -50, 75, -36); c.fillStyle = '#8b6f58'; poly(c, -88, -50, -60, -66, -18, -61, 18, -50); c.fillStyle = '#0c1529'; for (const q of [-64, -34, 58]) { c.beginPath(); c.arc(q, -8, 13, 0, 7); c.fill(); } c.fillStyle = '#8f9ab4'; for (const q of [-64, -34, 58]) { c.beginPath(); c.arc(q, -8, 4.6, 0, 7); c.fill(); } });
    ridge(c, w, h, y3, B, 1.6, m.near);
    for (let i = 0; i * 62 * u < w + 60 * u; i++) { const x = i * 62 * u, y = g(x) + 3 * u; if (Math.abs(x - f.cx - 8 * u) < 210 * u * (slim ? 0.8 : 1)) continue; c.fillStyle = '#0a1222'; c.fillRect(x - 2 * u, y - 36 * u, 4 * u, 40 * u); for (const [q, col] of [[30, '#d95f43'], [19, '#efe3cc']] as const) { c.fillStyle = col; c.fillRect(x + 2 * u, y - q * u, 58 * u, 8 * u); } }
    at(c, X(-16), g(X(-16)) + 10 * u, 1.35 * u, () => banner(c, m.near, '#efe3cc', GOLD, t * 1.6));
    for (const [d, wave, k] of [[-150, Math.sin(t * 2.4), 1.5], [-104, 0.2, 1.42], [92, -0.4, 1.46], [140, Math.sin(t * 1.7 + 2), 1.5]]) { const x = X(d); at(c, x, g(x) + 10 * u, k * u, () => person(c, m.near, wave)); c.fillStyle = GOLD; c.beginPath(); c.ellipse(x, g(x) + 10 * u - 56 * k * u, 7.4 * k * u, 6 * k * u, 0, Math.PI, 0); c.fill(); }
    embers(c, f, t, 8);
  }

  /** Gesperrte Meerenge: zwei Felsen, dazwischen eine Kette aus Bojen, davor wartende Frachter, dahinter die Kriegsflotte. */
  private strait(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.strait, light = 'rgba(255,220,150,.55)', slim = w < h, lx = w * (slim ? 0.16 : h < 320 ? 0.2 : 0.345), rx = w * (slim ? 0.98 : 0.93), z = Math.min(u, gy / 560);
    bursts(c, f, t, 2, () => gy - 14 * u, 54, 27);
    meridian(c, f);
    // Frachter liegen fest
    for (const [px, s, q] of [[f.cx - 215 * u, 0.62, 1], [f.cx + 60 * u, 0.5, 4], [f.cx - 20 * u, 0.86, 7]]) { const y = gy + (s * 52 - 14) * u + Math.sin(t * 0.7 + q) * 1.6 * u; at(c, px, y, s * u, () => freighter(c, s > 0.8 ? '#223046' : '#3d4556', light), q === 4, Math.sin(t * 0.55 + q) * 0.006); }
    waves(c, f, t * 0.7, gy + 32 * u, 3 * u, 'rgba(28,42,62,.62)', 1);
    // Lichtkegel des Leuchtturms: dreht sich, von der Seite gesehen wird er kürzer und länger
    const top = gy - 196 * z, s1 = 1.15 * z, ly = top - 98 * s1, turn = t * 0.55, len = Math.cos(turn), glow = Math.max(0, 1 - Math.abs(Math.sin(turn)) * 1.4);
    c.globalCompositeOperation = 'lighter';
    for (const d of [1, -1]) { const L = d * len * w * 0.95, a = 0.1 + 0.16 * Math.abs(len), g = c.createLinearGradient(lx, 0, lx + (L || 1), 0); g.addColorStop(0, `rgba(255,232,170,${a * 1.7})`); g.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = g; poly(c, lx, ly - 4 * u, lx + L, ly - 46 * u, lx + L, ly + 74 * u, lx, ly + 4 * u); }
    c.globalCompositeOperation = 'source-over'; blob(c, '#ffe9b0', lx, ly, (46 + 90 * glow) * z, 0.4 + 0.4 * glow);
    // Felsen links mit Leuchtturm, rechts mit Festung
    const cliff = (x: number, d: number, high: number, seed: number) => { c.fillStyle = m.near; c.beginPath(); c.moveTo(x - d * w * 0.5, h); c.lineTo(x - d * w * 0.5, gy - high * 0.8); for (let i = 0; i <= 6; i++) c.lineTo(x - d * (150 - i * 32) * u, gy - high * (i > 1 && i < 6 ? 1 : 0.94) + (hash(i + seed) - 0.5) * 7 * u); for (let i = 0; i <= 7; i++) { const k = i / 7; c.lineTo(x + d * (52 + k * 74 + hash(i * 2 + seed) * 22) * u, gy - high * 0.9 + k * (high * 0.9 + 74 * u)); } c.lineTo(x + d * 190 * u, h); c.closePath(); c.fill(); };
    cliff(lx, 1, 196 * z, 3); at(c, lx, top + 6 * u, s1, () => beacon(c, m.near, '#d8c9a4', glow));
    const fy = gy - 128 * u; cliff(rx, -1, 128 * u, 11);
    c.fillStyle = m.near; for (const [dx, bw, bh] of [[-34, 58, 40], [-52, 26, 62], [18, 80, 30]]) { c.fillRect(rx + dx * u, fy - bh * u, bw * u, (bh + 12) * u); for (let k = 0; k * 11 < bw; k++) c.fillRect(rx + (dx + k * 11) * u, fy - (bh + 6) * u, 6 * u, 8 * u); }
    const ga = shot(t, 8, 3); muzzle(c, rx - 116 * u, fy - 22 * u, 0.9 * u, ga, -1, m.smoke, (t + 3) % 8); c.strokeStyle = m.near; limb(c, 6 * u, rx - 40 * u + ga * 6 * u, fy - 14 * u, rx - 112 * u + ga * 6 * u, fy - 21 * u);
    // Sperrkette mit blinkenden Bojen
    const x1 = lx + 118 * u, x2 = rx - 118 * u, y1 = gy + 50 * u, n = Math.max(6, Math.round((x2 - x1) / (52 * u))), spot = (k: number): [number, number] => [x1 + (x2 - x1) * k, y1 + Math.sin(k * Math.PI) * 26 * u + Math.sin(t * 1.3 + k * 19) * 2.4 * u];
    c.strokeStyle = '#060b15'; c.lineWidth = 4.2 * u; c.beginPath(); for (let i = 0; i < n; i++) { const [ax, ay] = spot(i / n), [bx, by] = spot((i + 1) / n); if (!i) c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 13 * u, bx, by); } c.stroke();
    for (let i = 0; i <= n; i++) { const [x, y] = spot(i / n), on = Math.max(0, Math.sin(t * 2.6 - i * 0.7)); c.fillStyle = '#a93a2e'; c.beginPath(); c.arc(x, y, 9 * u, 0, 7); c.fill(); c.fillStyle = '#e9dcc0'; c.fillRect(x - 8.4 * u, y - 1.6 * u, 16.8 * u, 3 * u); c.fillStyle = '#0a101c'; c.fillRect(x - 1 * u, y - 17 * u, 2 * u, 9 * u); c.fillStyle = '#ff7a5c'; c.beginPath(); c.arc(x, y - 18 * u, 2.6 * u, 0, 7); c.fill(); blob(c, '#ff5a3c', x, y - 18 * u, 30 * u, 0.75 * on); }
    waves(c, f, t, gy + 84 * u, 5 * u, '#101c2f', 2);
    // Kriegsschiff bewacht die Durchfahrt
    const sx = f.cx + (slim ? -30 : 24) * u + Math.sin(t * 0.09) * 50 * u; at(c, sx, gy + 104 * u + Math.sin(t * 0.8) * 2.4 * u, 1.28 * u, () => warship(c, '#0a1220', light), true, Math.sin(t * 0.6) * 0.007);
    waves(c, f, t * 1.15, gy + 108 * u, 7 * u, m.near, 3);
    embers(c, f, t, 16);
  }

  private moon(c: Ctx, t: number): void {
    const { f } = this, { w, h, gy } = f, u = Math.min(f.u, gy / 470), m = MOOD.moon, y1 = gy + 22 * u, B = 15 * u, g = (x: number) => ridgeY(x, y1, B, 0.9);
    ridge(c, w, h, y1, B, 0.9, '#8d949e');
    const sh = c.createLinearGradient(0, y1, 0, h); sh.addColorStop(0, 'rgba(12,18,32,0)'); sh.addColorStop(1, 'rgba(12,18,32,.72)'); c.fillStyle = sh; c.fillRect(0, y1, w, h);
    for (let i = 0; i < 16; i++) { const q = hash(i * 2.9), x = w * hash(i * 1.7 + 3), y = gy + (52 + 170 * q) * u, r = (12 + 46 * q) * u; c.fillStyle = 'rgba(40,48,64,.55)'; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(226,231,236,.5)'; c.lineWidth = 1.8 * u; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0.2, 2.9); c.stroke(); }
    const lx = f.cx + 128 * u, fx = f.cx - 64 * u, ax = fx - 74 * u, bx = f.cx - 260 * u, hop = Math.abs(Math.sin(t * 1.1)) * 13 * u;
    c.fillStyle = 'rgba(10,15,28,.55)'; for (const [x, W] of [[lx + 44 * u, 150], [fx + 26 * u, 54], [ax + 18 * u, 34], [bx + 18 * u, 32 - hop / u]] as const) { c.beginPath(); c.ellipse(x, g(x) + 14 * u, W * u, 6 * u, 0, 0, 7); c.fill(); }
    at(c, lx, g(lx) + 13 * u, 1.36 * u, () => lander(c));
    at(c, fx, g(fx) + 13 * u, 1.05 * u, () => banner(c, '#d9dde0', '#f4efe3', GOLD, 0.6 + Math.sin(t * 0.5) * 0.15)); // ohne Wind steht die Fahne still
    at(c, ax, g(ax) + 13 * u, 1.3 * u, () => astronaut(c, 0.4, 1)); at(c, bx, g(bx) + 13 * u - hop, 1.12 * u, () => astronaut(c, t * 1.1));
    // Fußspuren
    c.fillStyle = 'rgba(38,46,62,.6)'; for (let i = 0; i < 17; i++) { const x = bx + (lx - 60 * u - bx) * (i / 16); c.beginPath(); c.ellipse(x, g(x) + (22 + (i % 2) * 7) * u, 5 * u, 1.9 * u, 0.1, 0, 7); c.fill(); }
    // Gesteinsbrocken vorn
    for (const [q, z] of [[0.03, 1.2], [0.2, 0.6], [0.93, 1.5], [0.8, 0.5]]) at(c, w * q, h + 6 * u, z * u, () => { c.fillStyle = m.near; poly(c, -80, 0, -58, -44, -14, -62, 34, -48, 72, 0); c.fillStyle = 'rgba(200,214,226,.24)'; poly(c, -58, -44, -14, -62, 34, -48, -8, -46); });
  }

  /** Expedition am Südpol: Zelt, Fahne am Pol und ein Zug, der seinen Schlitten durch den Schnee zieht. */
  private ice(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.ice, y1 = gy + 30 * u, B = 16 * u, g = (x: number) => ridgeY(x, y1, B, 3.4);
    // Polarlicht: Vorhänge aus schmalen Streifen
    c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) for (let i = 0; i < 90; i++) {
      const q = i / 90, x = w * q, y = gy * (0.16 + 0.12 * k) + Math.sin(q * 7 + t * 0.16 + k * 2.1) * 34 * u + Math.sin(q * 17 - t * 0.1) * 12 * u, H = (90 + 70 * hash(i * 1.3 + k)) * u, a = 0.2 * Math.max(0, Math.sin(q * 5.2 + t * 0.09 + k * 1.7)) * (0.6 + 0.4 * Math.sin(t * 0.7 + i * 0.6));
      if (a < 0.01) continue;
      const z = c.createLinearGradient(0, y, 0, y + H); z.addColorStop(0, `rgba(120,220,190,0)`); z.addColorStop(0.7, `rgba(${k ? '110,170,230' : '110,230,180'},${a.toFixed(3)})`); z.addColorStop(1, 'rgba(110,230,180,0)'); c.fillStyle = z; c.fillRect(x, y, w / 90 + 1, H);
    }
    c.globalCompositeOperation = 'source-over';
    meridian(c, f);
    ridge(c, w, h, gy + 8 * u, 12 * u, 1.1, m.mid);
    // Zelt mit Licht darin
    const tx = f.cx + 168 * u, ty = g(tx) + 6 * u, glow = 0.75 + 0.12 * Math.sin(t * 2.1);
    ridge(c, w, h, y1, B, 3.4, '#e3edf3');
    c.fillStyle = 'rgba(40,72,104,.30)'; for (const [x, W] of [[tx - 20 * u, 96], [f.cx - 20 * u, 50]] as const) { c.beginPath(); c.ellipse(x, g(x) + 9 * u, W * u, 7 * u, 0, 0, 7); c.fill(); }
    at(c, tx, ty, 1.15 * u, () => { c.fillStyle = m.near; poly(c, -72, 0, -8, -84, 6, -84, 70, 0); c.fillStyle = `rgba(255,190,92,${glow})`; poly(c, -40, 0, -4, -62, 22, 0); c.fillStyle = m.near; poly(c, -8, 0, -4, -62, 2, 0); c.strokeStyle = m.near; limb(c, 2.4, -72, 0, -96, 6); limb(c, 2.4, 70, 0, 94, 6); limb(c, 3, -1, -80, -1, -98); });
    // Fahne am Pol
    const px = f.cx; at(c, px, g(px) + 6 * u, 1.35 * u, () => banner(c, m.near, '#f4efe3', GOLD, t * 2.2));
    // Der Zug kommt von links: drei am Seil, dahinter der Schlitten
    const walk = f.cx - 92 * u + Math.sin(t * 0.12) * 14 * u, step = t * 2.4;
    for (let i = 0; i < 26; i++) { const x = walk - (250 + i * 26) * u; if (x < -10) break; c.fillStyle = 'rgba(70,104,136,.45)'; c.beginPath(); c.ellipse(x, g(x) + (12 + (i % 2) * 6) * u, 7 * u, 2 * u, 0, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(13,24,41,.85)'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(walk, g(walk) - 46 * u); c.quadraticCurveTo(walk - 90 * u, g(walk) - 30 * u, walk - 196 * u, g(walk - 196 * u) - 12 * u); c.stroke();
    [0, 62, 124].forEach((d, i) => { const x = walk - d * u; at(c, x, g(x) + 6 * u, (1.12 - i * 0.03) * u, () => explorer(c, m.near, step + i * 1.9)); });
    const sx = walk - 232 * u; at(c, sx, g(sx) + 6 * u, 1.1 * u, () => { c.strokeStyle = m.near; c.fillStyle = m.near; limb(c, 4, -46, -3, 40, -3); limb(c, 4, 40, -3, 52, -14); for (const x of [-34, 0, 30]) limb(c, 3, x, -3, x, -14); c.fillRect(-42, -34, 76, 20); c.fillStyle = '#8a4b32'; c.fillRect(-36, -50, 34, 16); c.fillStyle = GOLD; c.fillRect(4, -46, 24, 12); });
    // Schatten nach vorn, Windgangeln und Schneefahnen
    const s = c.createLinearGradient(0, y1, 0, h); s.addColorStop(0, 'rgba(60,100,138,0)'); s.addColorStop(1, 'rgba(14,30,54,.88)'); c.fillStyle = s; c.fillRect(0, y1, w, h - y1);
    c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const q = hash(i * 2.7), x = w * hash(i * 1.9 + 5), y = y1 + (26 + 150 * q) * u; c.strokeStyle = `rgba(236,244,250,${0.12 + 0.2 * (1 - q)})`; c.lineWidth = (1.4 + 2 * q) * u; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40 * u, y - 5 * u, x + (70 + 60 * q) * u, y + 2 * u); c.stroke(); }
    c.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { const d = 0.4 + hash(i * 1.3), x = (hash(i * 7.1) * (w + 80) + t * 95 * d) % (w + 40) - 20, y = gy + (hash(i * 3.7) * 190 - 60 + Math.sin(t * 1.6 + i) * 5) * u; c.globalAlpha = 0.16 + 0.3 * d; c.beginPath(); c.ellipse(x, y, 3.4 * d * u, 1 * d * u, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  private vote(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.vote, z = f.r / 235;
    c.strokeStyle = GOLD; c.fillStyle = GOLD;
    // Scheinwerfer hinter dem Parlament
    c.globalCompositeOperation = 'lighter';
    for (const [d, q] of [[-1, 0], [1, 2.1]] as const) { const x = f.cx + d * 250 * z, a = d * 0.34 + Math.sin(t * 0.35 + q) * 0.2, L = gy * 1.05; const g = c.createLinearGradient(x, gy - 140 * z, x + Math.sin(a) * L, gy - Math.cos(a) * L); g.addColorStop(0, 'rgba(255,232,180,.30)'); g.addColorStop(1, 'rgba(255,232,180,0)'); c.fillStyle = g; poly(c, x - 4 * z, gy - 146 * z, x + 4 * z, gy - 146 * z, x + Math.sin(a + 0.07) * L, gy - Math.cos(a + 0.07) * L, x + Math.sin(a - 0.07) * L, gy - Math.cos(a - 0.07) * L); }
    // Feuerwerk
    for (let i = 0; i < 6; i++) {
      const T = 2.9 + 1.3 * hash(i * 2.3), v = t / T + hash(i * 5.7), n = Math.floor(v), k = v - n, x = w * (0.05 + 0.9 * hash(n * 1.7 + i * 9.1)), y = gy * (0.14 + 0.3 * hash(n * 2.9 + i * 3.3)), col = ['#ffd36b', '#f4efe3', '#7fc4e6'][(n + i) % 3];
      if (k < 0.22) { const q = k / 0.22; c.strokeStyle = col; c.globalAlpha = 0.7; limb(c, 1.6 * u, x, gy + (y - gy) * q, x, gy + (y - gy) * Math.max(0, q - 0.12)); c.globalAlpha = 1; continue; }
      const q = (k - 0.22) / 0.78, e = 1 - (1 - q) ** 3, R = (70 + 50 * hash(i + n)) * u;
      if (q < 0.18) blob(c, col, x, y, R * 1.3, 0.7 * (1 - q / 0.18));
      c.strokeStyle = col; c.globalAlpha = (1 - q) ** 1.4;
      for (let j = 0; j < 22; j++) { const a = (j / 22) * 6.283 + i, r = R * (j % 2 ? 1 : 0.62), dx = Math.cos(a) * r, dy = Math.sin(a) * r, fall = 46 * u * q * q; limb(c, 1.7 * u, x + dx * e * 0.8, y + dy * e * 0.8 + fall * 0.8, x + dx * e, y + dy * e + fall); }
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'source-over';
    // Fahnen auf den Ecktürmen und der Kuppel
    for (const [x, y, s] of [[-294, -140, 0.55], [294, -140, 0.55], [0, -224, 0.42]] as const) at(c, f.cx + x * z, gy + y * z, s * z, () => banner(c, m.mid, '#f4efe3', GOLD, t * 3 + x));
    // Menge in drei Reihen, vorn die größten; dazwischen Fähnchen und Schilder mit Haken
    for (let r = 0; r < 3; r++) {
      const s = (0.62 + r * 0.3) * u, y = gy + (20 + r * 46) * u, gap = 25 * s, body = r === 2 ? m.near : r ? '#10172f' : '#151d3a', N = Math.ceil(w / gap) + 2;
      for (let i = 0; i < N; i++) {
        const x = (i + 0.6 * hash(i * 3.7 + r * 11) - 0.8) * gap, jump = Math.max(0, Math.sin(t * 4.2 + hash(i * 1.9 + r) * 6.3)) * 4 * s, q = hash(i * 5.3 + r * 7);
        if (q > 0.93 && r) at(c, x, y - 40 * s, s * 0.8, () => banner(c, body, i % 2 ? '#f4efe3' : '#35608c', i % 2 ? '#35608c' : GOLD, t * 4 + i));
        else if (q < 0.05 && r) at(c, x, y - jump - 60 * s, s, () => { c.strokeStyle = body; limb(c, 3, 0, 30, 0, -22); c.fillStyle = '#f4efe3'; c.fillRect(-20, -52, 40, 32); c.strokeStyle = '#27466a'; limb(c, 5, -9, -37, -2, -29, 11, -45); });
        at(c, x, y - jump, s, () => person(c, body, Math.sin(t * 5 + i * 1.3)), hash(i * 2.7 + r) > 0.5);
      }
      c.fillStyle = body; c.fillRect(0, y - 3 * s, w, r === 2 ? h : 46 * u);
    }
    // Konfetti
    for (let i = 0; i < 90; i++) { const k = (t * (0.05 + 0.05 * hash(i)) + hash(i * 3.1)) % 1, x = w * hash(i * 7.9) + Math.sin(t * 1.4 + i) * 16 * u, s = (2.4 + 2.6 * hash(i * 2.2)) * u; c.save(); c.translate(x, k * h); c.rotate(t * 2 + i); c.scale(1, Math.cos(t * 5 + i * 2)); c.fillStyle = [GOLD, '#f4efe3', '#7fc4e6', '#e9a05c'][i % 4]; c.globalAlpha = 0.85; c.fillRect(-s, -s * 0.6, s * 2, s * 1.2); c.restore(); }
  }

  private defeat(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.defeat, light = 'rgba(190,198,198,.4)', y2 = gy + 58 * u, g = (x: number) => ridgeY(x, y2, 24 * u, 3.1);
    meridian(c, f);
    for (const [x, s, q] of [[0.1, 1.1, 2], [0.9, 1.3, 7]]) plume(c, m.smoke, w * x, gy - 30 * u, s * u * 1.3, t, q, 0.55);
    ridge(c, w, h, gy + 16 * u, 16 * u, 4.1, m.mid);
    // Krähen
    c.strokeStyle = '#12181d'; for (let i = 0; i < 7; i++) { const a = t * 0.3 + i * 0.9, x = f.cx + Math.cos(a) * (150 + i * 22) * u, y = gy - (250 + 40 * Math.sin(a * 1.3 + i)) * u, q = 8 * u * Math.sin(t * 5 + i * 2); limb(c, 2.4 * u, x - 11 * u, y - q, x, y, x + 11 * u, y - q); }
    // zerstörter Panzer mit gesenktem Rohr
    const tx = Math.min(w * 0.84, f.cx + 210 * u);
    blob(c, '#ff7a35', tx - 6 * u, g(tx) - 54 * u, 40 * u, 0.45 + 0.12 * Math.sin(t * 7)); plume(c, m.smoke, tx - 8 * u, g(tx) - 50 * u, 1.25 * u, t, 5, 0.75);
    at(c, tx, g(tx) + 8 * u, 1.7 * u, () => tank(c, m.near, light), true, 0.13);
    // Gewehre mit Helm als Feldgräber, dahinter die gesenkte Fahne
    for (const [dx, s] of [[-250, 0.95], [-185, 1.1], [-112, 1], [-44, 1.15], [30, 0.95]]) { const x = f.cx + dx * u; if (x < 10) continue; at(c, x, g(x) + 5 * u, s * 1.35 * u, () => { c.fillStyle = m.near; c.strokeStyle = m.near; limb(c, 2.6, 0, 0, 1.5, -40); poly(c, -2.6, -30, 4, -30, 4.6, -43, -1.6, -43); c.beginPath(); c.moveTo(-9, -41); c.quadraticCurveTo(-8, -52, 2, -52); c.quadraticCurveTo(12, -51, 12, -41); c.closePath(); c.fill(); poly(c, -13, 2, -6, -5, 9, -5, 15, 2); }, false, (hash(dx) - 0.5) * 0.16); }
    const fx = f.cx + 96 * u; at(c, fx, g(fx) + 4 * u, 1.35 * u, () => { c.fillStyle = m.near; c.strokeStyle = m.near; limb(c, 2.4, 0, 0, 14, -84); c.beginPath(); c.moveTo(14, -84); for (let i = 0; i <= 8; i++) c.lineTo(14 - i * 1.7 + Math.sin(t * 1.6 + i) * 0.9, -84 + i * 5.6); c.lineTo(20, -46); c.lineTo(15, -56); c.closePath(); c.fill(); });
    ridge(c, w, h, y2, 24 * u, 3.1, m.near);
    for (const px of [0.05, 0.55, 0.96]) at(c, w * px, h - 6 * u, 1.35 * u, () => hedgehog(c, '#05090c'));
    wire(c, f, h - 22 * u);
    // Regen
    c.strokeStyle = 'rgba(200,212,216,.26)'; c.lineWidth = 1.1; c.beginPath();
    for (let i = 0; i < 170; i++) { const d = 0.6 + 0.8 * hash(i * 1.7), x = (hash(i * 7.3) * (w + 120) + 4000 - t * 120 * d) % (w + 120) - 20, y = (hash(i * 2.9) * h + t * 620 * d) % (h + 30) - 30, L = 20 * d * Math.max(0.7, u); c.moveTo(x, y); c.lineTo(x - L * 0.2, y + L); } c.stroke();
  }

  private beach(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.beach, light = 'rgba(250,228,170,.5)';
    bursts(c, f, t, 3, () => gy - 14 * u, 66, 44);
    meridian(c, f);
    const water = c.createLinearGradient(0, gy, 0, h); water.addColorStop(0, '#b0b48a'); water.addColorStop(0.3, '#6f8f86'); water.addColorStop(1, '#2b4d53');
    c.fillStyle = water; c.fillRect(0, gy, w, h - gy);
    for (let i = 0; i < 50; i++) { const k = hash(i), y = gy + k * k * 60 * u, s = (24 + 100 * k) * u * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 3)); c.fillStyle = `rgba(252,232,180,${0.36 * (1 - k)})`; c.fillRect(f.cx + (hash(i * 3.7) - 0.5) * f.r * (0.8 + k) - s / 2, y, s, 1.6 * u); }
    // Flotte am Horizont gibt Feuerschutz
    for (const [px, s, off] of [[0.12, 0.5, 1], [0.46, 0.42, 3.6], [0.9, 0.56, 5.2]]) {
      const x = w * px, y = gy + 5 * u, a = shot(t, 6.8, off); at(c, x, y, s * u, () => warship(c, m.mid, 'rgba(240,224,170,.3)')); muzzle(c, x + 120 * s * u, y - 37 * s * u, s * u, a, 1, m.smoke, (t + off) % 6.8);
    }
    for (let i = 0; i < 4; i++) at(c, ((t * 40 + i * 120 * u) % (w + 800 * u)) - 260 * u, gy - (380 - Math.abs(i - 1) * 32) * u, 0.6 * u, () => jet(c, '#132a30'), false, 0.02);
    waves(c, f, t, gy + 24 * u, 4 * u, '#7b968a', 1);
    for (const [px, s, off] of [[0.3, 0.6, 0], [0.72, 0.66, 2], [0.96, 0.6, 4]]) { const x = w * px + Math.sin(t * 0.2 + off) * 16 * u, y = gy + 32 * u + Math.sin(t * 1.1 + off) * 2 * u; at(c, x, y, s * u, () => landingCraft(c, '#2b474c', 'rgba(240,224,170,.35)', 0), false, Math.sin(t * 0.9 + off) * 0.03); blob(c, '#e9eee0', x + 38 * s * u, y + 4 * u, 20 * s * u, 0.45); }
    waves(c, f, t, gy + 42 * u, 5 * u, '#5f8179', 2);
    // Wassersäulen von Einschlägen
    for (let i = 0; i < 3; i++) { const v = t / (4.7 + i) + i * 0.37, k = (v % 1) * 3; if (k > 1) continue; const x = w * (0.1 + 0.8 * hash(Math.floor(v) * 2.3 + i * 5)), hh = Math.sin(k * Math.PI) * (110 + 30 * i) * u; for (let j = 0; j < 9; j++) blob(c, '#eef0e2', x + (hash(j + i) - 0.5) * 16 * u * (j / 4), gy + (44 - (hh / u) * (j / 9)) * u, (15 - j) * u, 0.55 * (1 - k * 0.5)); }
    // Boote mit offener Klappe, der Trupp watet an Land
    const y2 = gy + 74 * u, sand = '#b3a271', g = (x: number) => ridgeY(x, gy + 104 * u, 16 * u, 0.7);
    for (const [bx, off] of [[f.cx - 470 * u, 0], [f.cx - 70 * u, 1.7]]) {
      const by = y2 + Math.sin(t * 1.2 + off) * 2.4 * u;
      if (bx > -120 * u) { at(c, bx, by, 1.6 * u, () => landingCraft(c, m.near, light, 1), false, Math.sin(t + off) * 0.015); }
      for (let i = 0; i < 4; i++) { const k = ((t * 0.045 + i / 4 + off * 0.3) % 1), x = bx + (84 + k * 230) * u, y = by + 14 * u + (g(x) + 4 * u - by - 14 * u) * k; c.globalAlpha = Math.min(1, k * 8, (1 - k) * 8); if (x > 0 && x < w) at(c, x, y, 1.12 * u, () => soldier(c, m.near, t * 3.4 + i * 1.7, 0)); c.globalAlpha = 1; }
    }
    waves(c, f, t, gy + 86 * u, 3.4 * u, 'rgba(84,118,110,.94)', 3);
    // Brandungssaum und Strand
    c.strokeStyle = 'rgba(236,238,220,.55)'; c.lineWidth = 3 * u; c.beginPath(); for (let x = 0; x <= w + 10; x += 10) c.lineTo(x, g(x) - (5 + 4 * Math.sin(t * 0.9 + x * 0.006)) * u); c.stroke();
    ridge(c, w, h, gy + 104 * u, 16 * u, 0.7, sand);
    const dusk = c.createLinearGradient(0, gy + 100 * u, 0, Math.min(h, gy + 270 * u)); dusk.addColorStop(0, 'rgba(24,34,32,0)'); dusk.addColorStop(1, 'rgba(12,20,24,.95)'); c.fillStyle = dusk; c.fillRect(0, gy + 100 * u, w, h);
    for (const [px, s] of [[0.06, 1.2], [0.17, 0.9], [0.4, 1], [0.76, 0.9], [0.96, 1.5]]) { const x = w * px; at(c, x, g(x) + 6 * u, s * u, () => hedgehog(c, m.near)); }
    for (const [dx, pose] of [[262, 2], [336, 1]]) { const x = f.cx + dx * u; if (x > 40 && x < w - 20) { const a = pose === 1 && (t + dx) % 4 < 1.2 ? shot(t, 0.23, dx) : 0; at(c, x, g(x) + 10 * u, 1.3 * u, () => soldier(c, m.near, 0.5, pose, t * 5)); if (a) muzzle(c, x + 46 * u, g(x) - 34 * u, 0.4 * u, a, 1, m.smoke, 9); } }
    wire(c, f, h - 18 * u);
    embers(c, f, t, 26);
  }

  private sea(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.sea;
    bursts(c, f, t, 3, () => gy - 8 * u, 60, 12);
    meridian(c, f);
    const water = c.createLinearGradient(0, gy, 0, h); water.addColorStop(0, '#4f8290'); water.addColorStop(0.18, '#1f4c5e'); water.addColorStop(1, '#04101a');
    c.fillStyle = water; c.fillRect(0, gy, w, h - gy);
    // Glanzbahn unter dem Mond
    for (let i = 0; i < 70; i++) { const k = hash(i), y = gy + k * k * (h - gy), s = (26 + 120 * k) * u * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 3)); c.fillStyle = `rgba(240,238,215,${0.34 * (1 - k)})`; c.fillRect(f.cx + (hash(i * 3.7) - 0.5) * f.r * (0.7 + 1.1 * k) - s / 2, y, s, Math.max(1, 1.8 * u)); }
    const ship = (px: number, y: number, s: number, flip: boolean, body: string, per: number, off: number, light: string) => {
      const x = w * px + (flip ? -1 : 1) * t * 1.4 * u, roll = Math.sin(t * 0.7 + off) * 0.012, by = y + Math.sin(t * 0.9 + off) * 2 * u, a = shot(t, per, off), since = (t + off) % per, d = flip ? -1 : 1;
      plume(c, m.smoke, x - d * 34 * s * u, by - 50 * s * u, s * u * 0.62, t, off, 0.42);
      at(c, x, by, s * u, () => warship(c, body, light), flip, roll);
      muzzle(c, x + d * 120 * s * u, by - 37 * s * u, s * u, a, d, m.smoke, since); muzzle(c, x + d * 96 * s * u, by - 46 * s * u, s * u, a, d, m.smoke, since);
      // Spiegelung des Feuers
      if (a > 0) { c.globalCompositeOperation = 'lighter'; c.save(); c.translate(x + d * 120 * s * u, by + 16 * s * u); c.scale(0.8, 0.28); blob(c, '#ff7a35', 0, 0, 110 * s * u, a * 0.5); c.restore(); c.globalCompositeOperation = 'source-over'; }
    };
    ship(0.9, gy + 5 * u, 0.5, true, m.far, 6, 2.2, 'rgba(230,235,215,.35)');
    ship(0.36, gy + 8 * u, 0.6, false, m.mid, 7.4, 4.8, 'rgba(230,235,215,.35)');
    for (let i = 0; i < 3; i++) at(c, ((t * 46 + i * 130 * u) % (w + 900 * u)) - 300 * u, gy - (395 - i * 34) * u, 0.62 * u, () => jet(c, '#0d2836'), false, -0.05);
    waves(c, f, t, gy + 34 * u, 5 * u, '#17394a', 1);
    ship(Math.min(0.66, 0.5 + f.cx / w * 0.28), gy + 74 * u, 1.75, false, m.near, 8.5, 5.4, 'rgba(236,238,220,.55)');
    // Wassersäulen von Einschlägen
    for (let i = 0; i < 3; i++) { const p = 5.3 + i, v = t / p + i * 0.4, k = (v % 1) * 3.2; if (k > 1) continue; const x = w * (0.15 + 0.75 * hash(Math.floor(v) + i * 9)), y = gy + (30 + 36 * i) * u, hh = Math.sin(k * Math.PI) * (90 + 40 * i) * u; for (let j = 0; j < 7; j++) blob(c, '#d5e6e2', x + (j % 2 ? 1 : -1) * j * 2 * u, y - (hh * j) / 7, (13 - j) * u * (1 + k * 0.5), 0.5 * (1 - k * 0.6)); }
    waves(c, f, t, gy + 88 * u, 8 * u, '#0b2433', 2); waves(c, f, t, gy + 122 * u, 11 * u, '#061723', 3);
  }

  /** Raketenabwehr: Einfallende Raketen werden hoch über der Stadt von Abfangraketen getroffen. */
  private shield(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.shield, y2 = gy + 74 * u;
    meridian(c, f);
    const base = [f.cx - 262 * u, f.cx + 176 * u].filter((x) => x > 30 && x < w - 20), guns = base.length ? base : [f.cx];
    const fired = guns.map(() => 9);
    for (let i = 0; i < 7; i++) {
      const p = 5.2 + 2.4 * hash(i * 2.7), v = t / p + hash(i * 4.1), k = v % 1, n = Math.floor(v) * 2.3 + i * 6.1;
      const mx = w * (0.16 + 0.8 * hash(n)), my = gy - (235 + 250 * hash(n + 0.6)) * u, gi = i % guns.length, gx = guns[gi] + 16 * u, y0 = y2 - 86 * u, hit = 0.52;
      const sx = mx - (190 + 150 * hash(n + 0.2)) * u, sy = my - 420 * u; // Anflug von links oben
      const fade = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
      // Bahn der einfallenden Rakete
      const a = Math.min(1, k / hit), ax = sx + (mx - sx) * a, ay = sy + (my - sy) * a, tail = Math.max(0, a - 0.55), g = c.createLinearGradient(sx + (mx - sx) * tail, sy + (my - sy) * tail, ax, ay);
      g.addColorStop(0, 'rgba(255,120,80,0)'); g.addColorStop(1, `rgba(255,150,105,${0.75 * fade})`); c.strokeStyle = g; limb(c, 2.4 * u, sx + (mx - sx) * tail, sy + (my - sy) * tail, ax, ay);
      if (k < hit) { c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a45', ax, ay, 16 * u, 0.95); c.globalCompositeOperation = 'source-over'; }
      // Abfangrakete: steigt steil und dreht dann auf den Treffpunkt ein
      const lift = 0.16;
      if (k > lift) {
        const b = Math.min(1, (k - lift) / (hit - lift)), bend = (q: number): [number, number] => { const o = 1 - q, qx = gx + 46 * u, qy = y0 - (y0 - my) * 0.72; return [o * o * gx + 2 * o * q * qx + q * q * mx, o * o * y0 + 2 * o * q * qy + q * q * my]; };
        fired[gi] = Math.min(fired[gi], (k - lift) * p);
        c.lineCap = 'butt'; for (let j = 0; j < 18; j++) { const q0 = (b * j) / 18, q1 = (b * (j + 1)) / 18; c.strokeStyle = m.mid; c.globalAlpha = 0.34 * (j / 18) * fade; limb(c, 6.5 * u, ...bend(q0), ...bend(q1)); } c.globalAlpha = 1; // dunkler Rauch, damit die Spur auch vor der hellen Kugel steht
        for (let j = 0; j < 18; j++) { const q0 = (b * j) / 18, q1 = (b * (j + 1)) / 18; c.strokeStyle = `rgba(226,226,255,${(0.1 + 0.6 * (j / 18)) * fade})`; limb(c, (1.4 + 2.6 * (1 - j / 18)) * u, ...bend(q0), ...bend(q1)); }
        if (b < 1) { const [bx, by] = bend(b); c.globalCompositeOperation = 'lighter'; blob(c, '#ff9a4a', bx, by, 15 * u, 0.9); c.globalCompositeOperation = 'source-over'; const [px, py] = bend(Math.max(0, b - 0.03)), d = Math.hypot(bx - px, by - py) || 1; c.strokeStyle = m.near; limb(c, 3.4 * u, bx, by, bx + ((bx - px) / d) * 13 * u, by + ((by - py) / d) * 13 * u); }
      }
      // Treffer: Lichtblitz, Ring und fallende Trümmer
      if (k >= hit) {
        const q = (k - hit) / (1 - hit), z = Math.min(1, q * 3);
        blob(c, m.smoke, mx + q * 16 * u, my, (22 + 34 * q) * u, 0.6 * (1 - q));
        c.globalCompositeOperation = 'lighter'; blob(c, '#ffb45a', mx, my, (46 + 60 * z) * u, 0.95 * (1 - z)); blob(c, '#fff4d8', mx, my, (24 + 26 * z) * u, 1 - z); c.globalCompositeOperation = 'source-over';
        if (z < 1) { c.strokeStyle = `rgba(255,232,190,${0.8 * (1 - z)})`; c.lineWidth = 2 * u; c.beginPath(); c.arc(mx, my, (14 + 62 * z) * u, 0, 7); c.stroke(); }
        for (let j = 0; j < 7; j++) { const an = j * 0.9 + n, d = (18 + 34 * hash(j + n)) * q * 1.6 * u; c.fillStyle = `rgba(255,${150 + 80 * hash(j)},90,${1 - q})`; c.fillRect(mx + Math.cos(an) * d, my + Math.sin(an) * d * 0.6 + q * q * 120 * u, 2.6 * u, 2.6 * u); }
      }
    }
    for (const [x, s, q] of [[0.1, 0.9, 3], [0.9, 1.1, 8]]) plume(c, m.smoke, w * x, gy - 20 * u, s * u, t, q, 0.45);
    // Stellung im Vordergrund: Werfer, Radar und Bedienung
    ridge(c, w, h, y2 + 6 * u, 10 * u, 6.2, m.near);
    guns.forEach((x, i) => { const q = fired[i]; if (q < 2.6) for (let j = 0; j < 5; j++) blob(c, '#8b86b0', x + (j - 2) * 24 * u - q * 9 * u, y2 - 14 * u - q * 8 * u, (18 + 20 * q) * u, 0.42 * (1 - q / 2.6)); if (q < 0.5) { c.globalCompositeOperation = 'lighter'; blob(c, '#ff9a4a', x + 14 * u, y2 - 78 * u, 74 * u, 0.9 * (1 - q * 2)); blob(c, '#ffe7b0', x + 14 * u, y2 - 78 * u, 28 * u, 1 - q * 2); c.globalCompositeOperation = 'source-over'; } at(c, x, y2 + 6 * u, 1.35 * u, () => launcher(c, m.near, 'rgba(196,186,255,.5)')); });
    const rx = f.cx - 60 * u, turn = Math.cos(t * 0.9);
    at(c, rx, y2 + 6 * u, 1.3 * u, () => { c.fillStyle = m.near; c.strokeStyle = m.near; limb(c, 4, -13, 0, 0, -34, 13, 0); limb(c, 5, 0, 0, 0, -44); c.save(); c.translate(0, -56); c.scale(0.25 + 0.75 * Math.abs(turn), 1); c.fillRect(-27, -17, 54, 33); c.strokeStyle = 'rgba(196,186,255,.5)'; c.lineWidth = 0.9; c.strokeRect(-25, -15, 50, 29); for (let j = 1; j < 5; j++) limb(c, 0.7, -25 + j * 10, -15, -25 + j * 10, 14); c.restore(); });
    for (const [dx, pose, wave] of [[-128, 0, 0], [22, 2, t * 4], [62, 0, 0]]) { const x = f.cx + dx * u; if (x > 0 && x < w) at(c, x, y2 + 7 * u, 1.15 * u, () => soldier(c, m.near, 0.6, pose, wave), dx < 0); }
    c.lineCap = 'round';
    embers(c, f, t, 26);
  }

  /** Wüstenkrieg: Panzer jagen durch die Dünen, am Horizont brennen Ölquellen. */
  private desert(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.desert, light = 'rgba(255,226,160,.6)';
    meridian(c, f);
    // Brennende Ölquellen
    for (const [px, s, q] of [[0.31, 0.8, 2], [0.42, 0.5, 6], [0.9, 1, 9]]) {
      const x = w * px, y = gy + 6 * u, top = y - 118 * s * u;
      plume(c, m.smoke, x, top - 26 * s * u, s * u * 1.5, t, q, 0.72);
      at(c, x, y, s * u, () => derrick(c, '#4b3432'));
      c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', x, top - 14 * s * u, 74 * s * u, 0.5 + 0.08 * Math.sin(t * 7 + q));
      for (let i = 0; i < 9; i++) { const k = (t * 1.3 + i / 9 + hash(q)) % 1; blob(c, i % 2 ? '#ff8a35' : '#ffd890', x + (k * k * 26 + Math.sin(t * 6 + i * 2) * 4 * k) * s * u, top - k * 66 * s * u, (17 - 11 * k) * s * u, 0.85 * (1 - k)); }
      c.globalCompositeOperation = 'source-over';
    }
    // zwei Jets im Tiefflug
    for (let i = 0; i < 2; i++) { const x = ((t * 58 + i * 150 * u) % (w + 1000 * u)) - 200 * u, y = gy - (330 - i * 46) * u; at(c, x, y, (0.9 - i * 0.12) * u, () => jet(c, '#2b2230'), false, 0.02); }
    // Panzerkeil in der Ferne, jeder zieht eine Staubfahne hinter sich her
    const y1 = gy + 30 * u, A = 20 * u, dust = '#e9c288';
    const trail = (x: number, y: number, s: number, seed: number) => { for (let i = 0; i < 13; i++) { const k = (i / 13 + t * 0.32 + seed) % 1; blob(c, dust, x - (44 + k * 190) * s, y - (3 + 34 * k + 6 * Math.sin(i * 2.3)) * s, (11 + 38 * k) * s, 0.55 * (1 - k) * Math.min(1, k * 9)); } };
    for (let i = 0; i < 4; i++) { const x = ((t * 13 * u + i * 235 * u + 160 * u) % (w + 460 * u)) - 140 * u, s = (0.6 + 0.05 * (i % 2)) * u, y = duneY(x, y1, A, 0.35) + 3 * u, a = shot(t, 7.6, i * 2.1); trail(x, y, s, i * 0.37); muzzle(c, x + 82 * s, y - 28 * s, s, a, 1, m.smoke, (t + i * 2.1) % 7.6); at(c, x, y, s, () => tank(c, '#4d3638', 'rgba(255,220,150,.4)')); }
    dunes(c, w, h, y1, A, 0.35, '#d8a567', '#8f5f43');
    // vorderer Kamm: ein großer Panzer nimmt die Düne, daneben der Spähtrupp
    const y2 = gy + 82 * u, B = 30 * u, g = (x: number) => duneY(x, y2, B, 0.62), tilt = (x: number) => Math.min(0.03, Math.atan2(g(x + 60 * u) - g(x - 60 * u), 120 * u));
    for (const [px, s, off] of [[f.cx + 250 * u, 1.7, 1.2], [f.cx - 400 * u, 1.45, 5]]) {
      if (px < 60 * u || px > w - 30 * u) continue;
      const x = px + Math.sin(t * 0.25 + off) * 14 * u, r = tilt(x), a = shot(t, 8.4, off), y = Math.min(g(x), g(x + 50 * u) + 4 * u) + 4 * u, S = s * u, mx = x + (Math.cos(r) * 82 + Math.sin(r) * 28) * S, my = y + (Math.sin(r) * 82 - Math.cos(r) * 28) * S;
      trail(x, y, S, off); muzzle(c, mx, my, 1.4 * u, a, 1, m.smoke, (t + off) % 8.4); at(c, x - a * 5 * u, y, S, () => tank(c, m.near, light), false, r);
    }
    for (const [dx, pose, ph] of [[-190, 0, 0.3], [-136, 0, 1.9], [-76, 2, 0.8], [-14, 0, 2.7], [48, 1, 0]]) { const x = f.cx + dx * u; if (x < 20 || x > w - 20) continue; const a = pose === 1 && t % 5 < 1.4 ? shot(t, 0.23, 0) : 0; at(c, x, g(x) + 3 * u, 1.22 * u, () => soldier(c, m.near, ph + t * 2.2, pose, t * 6)); if (a) muzzle(c, x + 43 * u, g(x) - 40 * u, 0.3 * u, a, 1, m.smoke, 9); }
    dunes(c, w, h, y2, B, 0.62, '#c08850', '#6d4437');
    const dusk = c.createLinearGradient(0, y2, 0, Math.min(h, y2 + 190 * u)); dusk.addColorStop(0, 'rgba(25,21,33,0)'); dusk.addColorStop(1, 'rgba(20,17,29,.95)'); c.fillStyle = dusk; c.fillRect(0, y2 - B, w, h);
    // Flugsand
    c.strokeStyle = 'rgba(255,232,180,.30)'; c.lineWidth = Math.max(1, 1.3 * u); c.beginPath();
    for (let i = 0; i < 80; i++) { const d = 0.6 + hash(i * 1.7), x = (hash(i * 7.3) * (w + 200) + t * 210 * d) % (w + 200) - 100, y = gy + (hash(i * 2.9) * 170 - 20) * u + Math.sin(t * 1.4 + i) * 5 * u; c.moveTo(x, y); c.lineTo(x - 30 * d * u, y + 1.5 * u); }
    c.stroke();
    embers(c, f, t, 22);
  }

  /** U-Boot-Jagd: unter Wasser, die Kugel scheint durch die Oberfläche, von oben fallen Wasserbomben. */
  private deep(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.deep, top = Math.max(26 * u, f.cy - f.r * 1.62);
    // Lichtbahnen aus der Oberfläche
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const x = f.cx + (i - 4) * 120 * u + Math.sin(t * 0.3 + i * 2) * 26 * u, L = h * 0.95, d = (i - 4) * 58 * u, g = c.createLinearGradient(0, top, 0, top + L); g.addColorStop(0, `rgba(190,240,225,${0.13 + 0.05 * Math.sin(t * 0.7 + i)})`); g.addColorStop(1, 'rgba(190,240,225,0)'); c.fillStyle = g; poly(c, x - 14 * u, top, x + 14 * u, top, x + d + 64 * u, top + L, x + d - 40 * u, top + L); }
    c.globalCompositeOperation = 'source-over';
    meridian(c, f);
    // Oberfläche von unten mit den Rümpfen der Jäger
    for (const [px, s, d] of [[0.3, 0.62, 1], [0.86, 0.86, 1.4]]) { const x = w * px + t * 2.4 * d * u, y = top + 3 * u; c.fillStyle = m.near; c.beginPath(); c.moveTo(x - 140 * s * u, y - 5 * u); c.lineTo(x + 150 * s * u, y - 5 * u); c.quadraticCurveTo(x + 112 * s * u, y + 24 * s * u, x + 70 * s * u, y + 25 * s * u); c.lineTo(x - 112 * s * u, y + 22 * s * u); c.closePath(); c.fill(); for (let i = 0; i < 9; i++) blob(c, '#d9efe2', x - (140 + i * 22) * s * u, y + (4 + 5 * Math.sin(t * 5 + i)) * u, (13 - i * 0.7) * s * u, 0.42 - i * 0.04); }
    c.fillStyle = 'rgba(214,240,228,.42)'; c.beginPath(); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, top + (3 * Math.sin((x / u) * 0.03 + t * 1.2) + 2 * Math.sin((x / u) * 0.071 - t)) * u); for (let x = w + 12; x >= -12; x -= 12) c.lineTo(x, top - 5 * u + 3 * Math.sin((x / u) * 0.03 + t * 1.2) * u); c.closePath(); c.fill();
    // Wasserbomben sinken und zünden
    for (let i = 0; i < 6; i++) {
      const p = 6 + 2 * hash(i), v = t / p + hash(i * 3.3), k = v % 1, n = Math.floor(v) * 1.9 + i * 4.7, x = w * (0.16 + 0.8 * hash(n)), y1 = top + (gy - top) * (0.35 + 0.42 * hash(n + 0.5)), hit = 0.62;
      if (k < hit) { const y = top + 20 * u + (y1 - top - 20 * u) * (k / hit); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) * 0.5); c.fillStyle = m.near; c.beginPath(); c.roundRect(-6 * u, -8 * u, 12 * u, 16 * u, 3 * u); c.fill(); c.restore(); for (let j = 1; j < 7; j++) blob(c, '#d9efe2', x + Math.sin(j * 2 + t * 3) * 3 * u, y - j * 13 * u, (2 + j * 0.5) * u, 0.5 - j * 0.06); }
      else { const q = (k - hit) / (1 - hit); c.globalCompositeOperation = 'lighter'; blob(c, '#ffd890', x, y1, (30 + 70 * q) * u, 0.9 * Math.max(0, 1 - q * 3)); blob(c, '#7fd0cf', x, y1, (40 + 120 * q) * u, 0.55 * (1 - q)); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(220,245,236,${0.6 * Math.max(0, 1 - q * 1.6)})`; c.lineWidth = 2.4 * u; c.beginPath(); c.arc(x, y1, (16 + 130 * q) * u, 0, 7); c.stroke(); for (let j = 0; j < 14; j++) { const a = j * 2.4, d = (14 + 50 * hash(j + n)) * Math.min(1, q * 3) * u; blob(c, '#e6f5ee', x + Math.cos(a) * d, y1 + Math.sin(a) * d * 0.8 - q * q * 120 * u, (3 + 7 * hash(j * 2)) * u, 0.6 * (1 - q)); } }
    }
    // zweites Boot in der Ferne, Meeresgrund mit Wrack
    at(c, w * 0.2 + ((t * 5 * u) % (w * 1.2)), gy - 110 * u, 0.52 * u, () => uboat(c, m.far, 'rgba(170,225,215,.35)', t * 5));
    ridge(c, w, h, gy + 34 * u, 34 * u, 2.7, m.far);
    at(c, Math.max(120 * u, f.cx - 470 * u), gy + 34 * u, 0.95 * u, () => warship(c, m.mid, 'rgba(120,180,180,.22)'), false, 0.17);
    ridge(c, w, h, gy + 62 * u, 26 * u, 5.1, m.mid);
    // das eigene Boot im Vordergrund mit laufendem Torpedo
    const bx = f.cx - 30 * u + Math.sin(t * 0.2) * 24 * u, by = gy - 22 * u + Math.sin(t * 0.6) * 5 * u, s = 1.3 * u;
    c.globalCompositeOperation = 'lighter'; const lamp = c.createLinearGradient(bx + 200 * u, 0, bx + 640 * u, 0); lamp.addColorStop(0, 'rgba(230,246,214,.34)'); lamp.addColorStop(1, 'rgba(230,246,214,0)'); c.fillStyle = lamp; poly(c, bx + 200 * u, by - 3 * u, bx + 640 * u, by - 70 * u, bx + 640 * u, by + 96 * u, bx + 200 * u, by + 5 * u); c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 16; i++) { const k = (i / 16 + t * 0.4) % 1; blob(c, '#d9efe2', bx - (212 + k * 190) * u, by + Math.sin(i * 2.4 + t) * 12 * k * u - k * 16 * u, (3 + 8 * k) * u, 0.42 * (1 - k)); }
    at(c, bx, by, s, () => uboat(c, m.near, 'rgba(200,240,226,.6)', t * 7), false, Math.sin(t * 0.5) * 0.012);
    const tq = (t % 7) / 7, tx = bx + (210 + tq * tq * 900) * u; if (tx < w + 90 * u) { for (let j = 0; j < 18 && tx - (16 + j * 15) * u > bx + 214 * u; j++) blob(c, '#e6f5ee', tx - (16 + j * 15) * u, by + 6 * u + Math.sin(j * 1.7 + t * 6) * 2.6 * u, (3 + j * 0.5) * u, (0.6 - j * 0.032) * Math.min(1, tq * 12)); c.fillStyle = m.near; c.beginPath(); c.roundRect(tx - 20 * u, by + 2 * u, 44 * u, 7.5 * u, 3.6 * u); c.fill(); poly(c, tx - 18 * u, by + 5 * u, tx - 28 * u, by - 2 * u, tx - 28 * u, by + 13 * u); }
    // Tang und Blasen vorn
    ridge(c, w, h, gy + 104 * u, 22 * u, 0.6, m.near);
    for (let i = 0; i < 26; i++) { const x = w * hash(i * 1.9), y = ridgeY(x, gy + 104 * u, 22 * u, 0.6) + 4 * u, L = (34 + 56 * hash(i * 3.1)) * u; c.strokeStyle = m.near; c.lineWidth = 4.4 * u; c.beginPath(); for (let j = 0; j <= 6; j++) c.lineTo(x + Math.sin(t * 0.9 + i + j * 0.7) * j * 2.6 * u, y - (L * j) / 6); c.stroke(); }
    c.strokeStyle = 'rgba(220,245,236,.42)'; for (let i = 0; i < 46; i++) { const k = (hash(i * 3.3) + t * (0.03 + 0.05 * hash(i))) % 1, x = w * hash(i * 7.7) + Math.sin(t + i) * 8 * u; c.lineWidth = u; c.beginPath(); c.arc(x, h - k * (h - top), (1.4 + 3.6 * hash(i * 2.1)) * u, 0, 7); c.stroke(); }
  }

  /** Klimakrise: Das Meer steht in den Straßen, Blitze über der Stadt, Menschen auf dem Dach und im Boot. */
  private flood(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.flood;
    // Blitz: kurz hell, der Weg wechselt bei jedem Schlag
    const v = t / 4.3, k = (v % 1) * 4.3, n = Math.floor(v), a = k < 0.12 ? 1 : k < 0.2 ? 0.25 : k < 0.5 ? 0.8 * (1 - (k - 0.2) / 0.3) : 0;
    if (a > 0) {
      let x = w * (0.2 + 0.7 * hash(n * 1.9)), y = 0; const path = [x, y]; while (y < gy - 60 * u) { x += (hash(y + n) - 0.5) * 70 * u; y += (24 + 34 * hash(x)) * u; path.push(x, y); }
      c.globalCompositeOperation = 'lighter'; blob(c, '#9fc0d8', path[0], gy * 0.3, 420 * u, 0.4 * a); c.strokeStyle = `rgba(214,232,246,${a})`; limb(c, 3 * u, ...path); c.globalCompositeOperation = 'source-over';
    }
    meridian(c, f);
    waves(c, f, t, gy + 6 * u, 5 * u, '#45626c', 1);
    ruins(c, -30, w * 0.34, gy + 40 * u, u * 1.15, 26, m.mid, '#ffd890'); ruins(c, w * 0.84, w + 20, gy + 40 * u, u * 1.2, 47, m.mid, '#ffd890');
    waves(c, f, t, gy + 26 * u, 7 * u, '#2c4753', 2);
    // Dach mit Wartenden und Notfeuer
    const rx = f.cx + 170 * u, ry = gy + 34 * u; c.fillStyle = m.near; poly(c, rx - 96 * u, ry + 40 * u, rx - 60 * u, ry - 18 * u, rx + 74 * u, ry - 18 * u, rx + 108 * u, ry + 40 * u); c.fillRect(rx + 34 * u, ry - 46 * u, 17 * u, 34 * u);
    for (const [dx, s, ph] of [[-38, 0.95, 0], [-8, 1.05, 2], [22, 0.7, 4]]) at(c, rx + dx * u, ry - 17 * u, s * u, () => person(c, m.near, Math.sin(t * 5 + ph)));
    c.globalCompositeOperation = 'lighter'; blob(c, '#ff5a3a', rx - 58 * u, ry - 70 * u, (30 + 5 * Math.sin(t * 11)) * u, 0.85); blob(c, '#ffe0c0', rx - 58 * u, ry - 70 * u, 8 * u, 1); c.globalCompositeOperation = 'source-over';
    // Rettungsboot
    const bx = f.cx - 130 * u + Math.sin(t * 0.3) * 26 * u, by = gy + 62 * u + Math.sin(t * 1.3) * 4 * u;
    at(c, bx, by, 1.25 * u, () => { for (const [x, s, q] of [[-34, 0.8, 0], [-10, 0.9, 1], [14, 0.62, 3], [38, 0.95, 5]]) at(c, x, -4, s, () => person(c, m.near, q === 5 ? Math.sin(t * 5) : -1)); c.fillStyle = m.near; c.beginPath(); c.moveTo(-66, -16); c.lineTo(70, -18); c.quadraticCurveTo(58, 8, 44, 10); c.lineTo(-52, 10); c.closePath(); c.fill(); c.strokeStyle = 'rgba(224,232,224,.5)'; limb(c, 1.2, -66, -16, 70, -18); }, false, Math.sin(t * 1.1) * 0.05);
    waves(c, f, t, gy + 68 * u, 10 * u, '#152a35', 2); waves(c, f, t, gy + 104 * u, 13 * u, m.near, 3);
    c.strokeStyle = 'rgba(200,216,222,.30)'; c.lineWidth = 1.2; c.beginPath();
    for (let i = 0; i < 200; i++) { const d = 0.6 + 0.8 * hash(i * 1.7), x = (hash(i * 7.3) * (w + 160) + 9000 - t * 260 * d) % (w + 160) - 20, y = ((hash(i * 2.9) * h + t * 700 * d) % (h + 30)) - 30, L = 24 * d * Math.max(0.7, u); c.moveTo(x, y); c.lineTo(x - L * 0.38, y + L); } c.stroke();
  }

  /** Aufstände: Die Menge zieht mit Fackeln und Fahnen durch die Straßen, dahinter brennt es. */
  private revolt(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.revolt;
    bursts(c, f, t, 2, () => gy - 20 * u, 70, 23);
    meridian(c, f);
    for (const [x, s, q] of [[0.12, 1, 2], [0.36, 0.7, 7], [0.93, 1.2, 4]]) { c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', w * x, gy - 24 * u, 60 * s * u, 0.5 + 0.1 * Math.sin(t * 6 + q)); c.globalCompositeOperation = 'source-over'; plume(c, m.smoke, w * x, gy - 34 * u, s * u * 1.3, t, q, 0.6); }
    // zwei Reihen Menschen, hinten klein und blass, vorn groß und dunkel
    for (const [y, s, body, n, sp] of [[gy + 34 * u, 0.8, m.mid, 3, 7], [gy + 84 * u, 1.4, m.near, 11, 12]] as const) {
      const gap = 31 * s * u, off = (t * sp * u) % gap, base = Math.floor((t * sp * u) / gap);
      for (let i = -2; i * gap < w + gap * 2; i++) {
        const q = i - base, r = hash(q * 1.7 + n), x = i * gap + off + (r - 0.5) * 12 * u, z = s * (0.88 + 0.24 * hash(q * 3.3 + n)) * u, bob = Math.abs(Math.sin(t * 3 + q * 1.9)) * 3 * u, yy = y - bob;
        at(c, x, yy, z, () => person(c, body, Math.sin(t * 4 + q * 2)));
        if (r > 0.8) { // Fahne
          c.strokeStyle = body; limb(c, 2 * z, x + 11 * z, yy - 20 * z, x + 17 * z, yy - 118 * z); c.fillStyle = q % 2 ? '#a83a2c' : body; c.beginPath();
          for (let j = 0; j <= 9; j++) c.lineTo(x + (17 - j * 6) * z, yy - (118 - Math.sin(t * 5 + q + j * 0.7) * 0.5 * j) * z); for (let j = 9; j >= 0; j--) c.lineTo(x + (16 - j * 6) * z, yy - (86 - Math.sin(t * 5 + q + j * 0.7 - 0.3) * 0.5 * j) * z); c.closePath(); c.fill();
        } else if (r > 0.55) { // Fackel
          c.strokeStyle = body; limb(c, 2.6 * z, x + 12 * z, yy - 52 * z, x + 16 * z, yy - 82 * z);
          c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', x + 16 * z, yy - 90 * z, 30 * z, 0.6 + 0.12 * Math.sin(t * 9 + q)); for (let j = 0; j < 4; j++) { const p = (t * 1.7 + j / 4 + r) % 1; blob(c, '#ffd890', x + (16 - p * 7) * z, yy - (84 + p * 20) * z, (7 - 5 * p) * z, 0.9 * (1 - p)); } c.globalCompositeOperation = 'source-over';
        } else if (r < 0.14) { c.fillStyle = body; c.fillRect(x - 8 * z, yy - 104 * z, 40 * z, 24 * z); c.fillRect(x + 11 * z, yy - 82 * z, 2.4 * z, 42 * z); c.fillStyle = 'rgba(255,206,140,.5)'; c.fillRect(x - 3 * z, yy - 98 * z, 30 * z, 2.4 * z); c.fillRect(x - 3 * z, yy - 91 * z, 21 * z, 2.4 * z); }
      }
      c.fillStyle = body; c.fillRect(0, y - 3 * u, w, h);
    }
    embers(c, f, t, 70);
  }

  private air(c: Ctx, t: number): void {
    const { f } = this, { w, h, u, gy } = f, m = MOOD.air;
    meridian(c, f);
    // Suchscheinwerfer
    c.globalCompositeOperation = 'lighter';
    for (const [px, a0, sp] of [[0.12, 0.42, 0.21], [0.42, -0.2, 0.17], [0.74, 0.12, 0.25], [0.97, -0.5, 0.19]]) {
      const a = a0 + Math.sin(t * sp + px * 9) * 0.36, L = h * 1.15; c.save(); c.translate(w * px, gy); c.rotate(a);
      const g = c.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, 'rgba(255,236,196,.26)'); g.addColorStop(1, 'rgba(255,236,196,0)'); c.fillStyle = g; poly(c, -4 * u, 0, 4 * u, 0, 74 * u, -L, -74 * u, -L); c.restore();
    }
    // Leuchtspur der Flugabwehr
    for (let i = 0; i < 9; i++) { const p = 2.2 + hash(i) * 1.6, k = ((t / p + hash(i * 5)) % 1) * 1.6; if (k > 1) continue; const x0 = w * (0.06 + 0.9 * hash(i * 2 + 1)), dx = (hash(i * 7) - 0.5) * 420 * u, hh = (330 + 200 * hash(i * 3)) * u; for (let j = 0; j < 7; j++) { const q = k - j * 0.035; if (q < 0) continue; c.strokeStyle = `rgba(255,210,120,${0.8 * (1 - q)})`; limb(c, 1.7 * u, x0 + dx * q, gy - hh * (q * 1.7 - q * q * 0.7), x0 + dx * (q + 0.014), gy - hh * ((q + 0.014) * 1.7 - (q + 0.014) ** 2 * 0.7)); } }
    c.globalCompositeOperation = 'source-over';
    // Sprengwolken am Himmel
    for (let i = 0; i < 9; i++) { const p = 4.5 + hash(i) * 3, v = t / p + hash(i * 3), k = v % 1, n = Math.floor(v) * 3.1 + i * 7.3, x = w * (0.2 + 0.8 * hash(n)), y = gy - (240 + 270 * hash(n + 0.4)) * u; blob(c, '#120d18', x + k * 18 * u, y, (12 + 22 * k) * u, 0.75 * (1 - k)); if (k < 0.09) { c.globalCompositeOperation = 'lighter'; blob(c, '#ffb050', x, y, 34 * u, 1 - k / 0.09); c.globalCompositeOperation = 'source-over'; } }
    // Staffel im Anflug mit Bomben
    for (let i = 0; i < 5; i++) {
      const row = i ? Math.ceil(i / 2) : 0, side = i % 2 ? -1 : 1, x = ((t * 34) % (w + 760 * u)) - 80 * u + w * 0.2 - row * 116 * u, y = gy - 372 * u + side * row * 36 * u + Math.sin(t * 0.9 + i) * 3 * u, s = (i ? 0.95 : 1.2) * u, X = ((x + 380 * u) % (w + 760 * u)) - 380 * u;
      c.globalCompositeOperation = 'lighter'; blob(c, '#ff8a45', X - 50 * s, y, 15 * s, 0.8 + 0.2 * Math.sin(t * 30 + i)); c.globalCompositeOperation = 'source-over';
      const tr = c.createLinearGradient(X - 330 * s, 0, X - 50 * s, 0); tr.addColorStop(0, 'rgba(255,205,160,0)'); tr.addColorStop(1, 'rgba(255,205,160,.4)'); c.fillStyle = tr; c.fillRect(X - 330 * s, y - 0.8 * s, 280 * s, 2 * s);
      at(c, X, y, s, () => jet(c, '#120e1e'), false, 0.03);
      if (i < 3) for (let j = 0; j < 4; j++) { const k = (t * 0.42 + j * 0.25 + i * 0.1) % 1, bx = X + 10 * u - k * 26 * u, by = y + (14 + k * k * 210) * u; c.fillStyle = '#120e1e'; c.globalAlpha = 1 - k; c.save(); c.translate(bx, by); c.rotate(0.35 + k); c.beginPath(); c.ellipse(0, 0, 6 * u, 1.9 * u, 0, 0, 7); c.fill(); c.restore(); c.globalAlpha = 1; }
    }
    bursts(c, f, t, 6, () => gy + 2 * u, 105, 31);
    for (const [x, s, q] of [[0.16, 1.2, 2], [0.5, 0.9, 8], [0.7, 1.1, 5], [0.95, 1.4, 11]]) plume(c, m.smoke, w * x, gy - 24 * u, s * u * 1.15, t, q, 0.6);
    // Geschützstellung auf dem Dach im Vordergrund
    const y2 = gy + 72 * u;
    c.fillStyle = m.near; c.fillRect(0, y2, w, h - y2);
    for (let i = 0; i < 26; i++) { const x = (w * i) / 25; c.fillRect(x, y2 - 9 * u * hash(i * 1.9), (w / 25) * 0.8, 12 * u); }
    for (const [dx, off] of [[-180, 0], [150, 0.13]]) { const x = f.cx + dx * u; if (x > w) continue; at(c, x, y2 + 2 * u, 1.45 * u, () => { howitzer(c, m.near, 'rgba(255,170,110,.5)', shot(t, 0.62, off) * 6); }); if (t % 6 < 3.6) muzzle(c, x + 112 * u, y2 - 99 * u, 0.7 * u, shot(t, 0.62, off), 1, m.smoke, 9); }
    for (const [dx, pose] of [[-60, 1], [30, 0], [-262, 0]]) { const x = f.cx + dx * u; if (x > 0 && x < w) at(c, x, y2 + 2 * u, 1.2 * u, () => soldier(c, m.near, 0.7, pose)); }
    embers(c, f, t, 70);
  }
}

function waves(c: Ctx, f: Frame, t: number, y: number, amp: number, color: string, n: number): void {
  c.fillStyle = color; c.beginPath(); c.moveTo(0, f.h);
  for (let x = 0; x <= f.w + 10; x += 10) c.lineTo(x, y + amp * (0.6 * Math.sin((x / f.u) * 0.017 + t * (0.7 + n * 0.12) + n * 2) + 0.4 * Math.sin((x / f.u) * 0.041 - t * 0.9 + n)));
  c.lineTo(f.w, f.h); c.closePath(); c.fill();
}

function wire(c: Ctx, f: Frame, y: number): void {
  c.strokeStyle = '#060b15'; const u = f.u;
  for (let x = 20 * u, i = 0; x < f.w; x += 118 * u, i++) limb(c, 4 * u, x, f.h, x + (hash(i) - 0.5) * 14 * u, y - 14 * u);
  for (const k of [0, 11]) { c.lineWidth = 1.3 * u; c.beginPath(); for (let x = 0; x <= f.w; x += 6) c.lineTo(x, y + k * u + Math.sin((x / u) * 0.0265) * 4 * u); c.stroke(); for (let x = 14 * u; x < f.w; x += 27 * u) { const yy = y + k * u + Math.sin((x / u) * 0.0265) * 4 * u; limb(c, 1.2 * u, x - 3 * u, yy - 3 * u, x + 3 * u, yy + 3 * u); limb(c, 1.2 * u, x + 3 * u, yy - 3 * u, x - 3 * u, yy + 3 * u); } }
}

/** Bühne des Startbildschirms: wechselt alle 16 Sekunden weich zur nächsten Szene. */
export class Stage {
  readonly canvas = Object.assign(document.createElement('canvas'), { className: 'stage' });
  private scenes = new Map<SceneKind, Scene>();
  private raf = 0;
  private last = 0;
  private t0 = 0;
  private size = '';
  private kinds = ((n) => [...SCENES.slice(n), ...SCENES.slice(0, n)])(Math.floor(Math.random() * SCENES.length)); // jeder Start beginnt mit einer anderen Szene
  private still = matchMedia('(prefers-reduced-motion: reduce)');

  start(): void {
    if (this.raf) return;
    this.t0 ||= performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      if (now - this.last < 30) return; // rund 30 Bilder je Sekunde genügen und schonen den Akku
      this.last = now;
      this.paint(this.still.matches ? 6.1 : (now - this.t0) / 1000 + 6);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop(): void { cancelAnimationFrame(this.raf); this.raf = 0; this.scenes.clear(); this.size = ''; this.kind = ''; }
  /** Welche Szene gerade läuft, für den Klang dazu. */
  kind: SceneKind | '' = '';

  private get(kind: SceneKind, w: number, h: number, k: number): Scene {
    let s = this.scenes.get(kind);
    if (!s) { const tall = h > w; this.scenes.set(kind, (s = new Scene(kind, w, h, k, tall ? 0.5 : 0.66, tall ? (w > 640 ? 0.4 : 0.33) : 0.78))); }
    return s;
  }

  paint(t: number): void {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, k = Math.min(1.5, window.devicePixelRatio || 1);
    if (!w || !h) return;
    if (this.size !== `${w}x${h}`) { this.size = `${w}x${h}`; this.scenes.clear(); this.canvas.width = Math.round(w * k); this.canvas.height = Math.round(h * k); }
    const c = this.canvas.getContext('2d')!, span = 16, i = Math.floor(t / span), q = t % span;
    c.setTransform(k, 0, 0, k, 0, 0);
    this.kind = this.kinds[i % this.kinds.length];
    this.get(this.kind, w, h, k).draw(c, t);
    // Blende über Schwarzblau zwischen den Szenen
    const fade = Math.max(0, 1 - q / 0.9, 1 - (span - q) / 0.9);
    if (fade > 0 && !this.still.matches) { c.fillStyle = `rgba(7,14,26,${fade})`; c.fillRect(0, 0, w, h); }
  }
}
