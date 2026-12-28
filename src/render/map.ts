// Kartendarstellung mit PixiJS: Landfläche als Shader (siehe terrain.ts), darüber Städte, Namen,
// Truppen als taktische Zeichen wie auf einer Lagekarte und die Gefechte.

import { DIPLO_CB, HEAT_CB, MINE_CB, type DiploKey, type RGB } from './palette';
import { cityMark } from './citymark';
import { tableTop } from './table';
import { LANDS, SEAS } from './placenames';
import { conquests } from './conquests';
import { CLOTH } from './cloth';
import { FAUNA_ZOOM, faunaLayer, type FaunaKind } from './fauna';
import { FLORA_ZOOM, floraLayer } from './flora';
import { Application, Container, Graphics, RenderTexture, Sprite, Text, Texture } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { cellDistance } from '../sim/grid';
import { bornName, mightOf, METEOR_WORK, meteorOn, stormCell, stormOn, stormSize, pirateHere, pirateHome, piratePal, grumHere, grumPal, alienHere, brokerLand, dragonHere, NONE, alliesOf, roadOpen, polarCoast, type Wall, STRAITS, STRAIT_IDS, hasStraits, isShut, isYoung, foundStage, straitOwner, ARMY_SIZE, ROLE_RANGE, cityAt, roleActive, type Army, type City, type FirmKind, type GameState, type StrikeKind, atWar } from '../sim';
import { RETREAT_MORALE } from '../sim/balance';
import { countryName } from '../ui/names';
import { brandHtml } from '../ui/brand';
import { TerrainLayer } from './terrain';
import { cellSpot, seaSide } from './inlets';
import { NUKE_RADIUS } from '../sim/strikes';
import type { Sight } from '../ui/ambience';
import { CloudLayer } from './clouds';
import { drawShower, flashes, showers, SKIES } from './weather';
import { drawScar, scarAlpha, type Scar } from './scars';
import { FROM, bridges, drawRivers, riverLines, type River } from './rivers';
import { Crowd, drawTroops, wayOf } from './troops';
import { RIVER_NAMES } from '../data/rivers';
import { LAKE_NAMES } from '../data/lakes';
import { crossings, drawLakes, frozen, iceKey, inLake, lakeShapes, nightAt, type Lake } from './lakes';
import { TRAFFIC_ZOOM, drawTraffic } from './traffic';
import { PEAKS, PEAK_NAME_ZOOM, PEAK_ZOOM, drawPeak, peakAt } from './peaks';
import { BERGS, SEA_ZOOM, WHALES, drawBerg, drawWhale, seaAt } from './sealife';
import { airways, drawAirways, type Airway } from './airways';
import { drawTrenches } from './trenches';
import { drawHomeland, outlines } from './homeland';
import { cloth } from './flagcloth';
import { LAUNCH_TIME, crafts, drawLaunch, drawOrbit, type Launch } from './orbit';
import { RAISE_TIME, blastTime, drawRaise, drawStrike, type Blast } from './strikes';
import { drawCaravan } from './caravan';
import { drawBase } from './basemark';
import { drawWorks } from './wallmark';
import { drawStrait } from './straitmark';
import { BURN_DAYS, hurtNow, type Hurt, type HurtKind } from './ruins';
import { holdSpan } from './span';
import { drawBuildSite, drawCityscape, drawDeposit, roadNet, type Road } from './cityscape';
import { SeaLanes, drawLanes } from './sealanes';
import { gfxBare, gfxLevel } from './quality';

export const CELL = 8; // Weltkoordinaten pro Zelle
/** Kartenansichten, in der Reihenfolge der Taste L. */
export const MAP_MODES = ['political', 'diplomacy', 'might', 'terrain', 'resources', 'stability', 'tech', 'leagues'] as const;
export type MapMode = (typeof MAP_MODES)[number];
export const RELIEF_COLORS: RGB[] = [[122, 146, 96], [128, 116, 106], [208, 182, 128], [54, 106, 72], [184, 198, 202]]; // Ebene, Gebirge, Wüste, Dschungel, Tundra
export const RES_COLORS: RGB[] = [[242, 201, 76], [40, 40, 48], [196, 98, 66], [156, 110, 224]]; // Nahrung, Öl, Eisen, Seltene Erden
/** Zeichen eines Vorkommens. Jeder Rohstoff hat eine eigene Form, damit man ihn nicht nur an der Farbe erkennt: Kreis, Tropfen, Quadrat, Raute (wie `.gem` in style.css). */
export const RES_DROP = [0, -1.35, 0.42, -0.62, 0.8, 0.05, 0.86, 0.45, 0.6, 0.86, 0, 1.05, -0.6, 0.86, -0.86, 0.45, -0.8, 0.05, -0.42, -0.62];
function resourceSign(g: Graphics, r: number, x: number, y: number, q: number): Graphics {
  if (r === 0) return g.circle(x, y, q * 0.84);
  if (r === 1) return g.poly(RES_DROP.map((v, i) => (i % 2 ? y : x) + v * q));
  if (r === 2) return g.rect(x - q * 0.76, y - q * 0.76, q * 1.52, q * 1.52);
  return g.poly([x, y - q, x + q, y, x, y + q, x - q, y]);
}
const HEAT_NORMAL: RGB[] = [[180, 90, 80], [208, 186, 126], [100, 150, 118]]; // niedrig, mittel, hoch
export const HEAT: RGB[] = [...HEAT_NORMAL];
const LAND_REST = [400, 66, 50]; // so lange bleibt das Gelände je Grafikstufe stehen, wenn sich nur Wellen und Wolken bewegen; in der einfachen Stufe ziehen nur noch flache Wellen
const LAND_SCALE = 0.7; // Auflösung der Landfläche in der mittleren und einfachen Grafikstufe; Schrift und Zeichen bleiben scharf
const CITY_ZOOM = 0.42; // ab hier erscheinen Städte
const CITY_NAME_ZOOM = 1;
const SKYLINE_ZOOM = 1.7; // ab hier Stadtbilder statt Punkte
const HOME_SKYLINE = 0.7; // im eigenen Land schon früher, damit auch ein Riese wie die USA lebendig aussieht
const ROAD_ZOOM = 0.9;
const MAX_CITY_NAMES = 70;
const ZOOM_STEP = Math.log(1.12); // so weit darf der Zoom laufen, bevor Zeichen in Bildschirmgröße neu gezeichnet werden
/** Kleinste gezeigte Stadt (Tsd. Einwohner) je nach Zoom. */
const minCityPop = (scale: number) => (scale < 0.7 ? 4000 : scale < 1.1 ? 1500 : 0);
/** Radius des Armeezeichens in Weltkoordinaten: fast gleich groß auf dem Bildschirm, unabhängig vom Zoom. */
/** Auf großen Bildschirmen wachsen Truppenschilder und Städtenamen mit der Bedienung mit. */
let mapUi = 1;
export const setMapUi = (k: number): void => { mapUi = Math.max(1, Math.min(1.5, k)); };
export const armyRadius = (men: number, scale: number) => mapUi * ((2.4 + 7 * Math.min(1.25, Math.sqrt(scale))) / scale) * (0.75 + 0.35 * Math.min(1.6, Math.sqrt(men / 20000)));
const FONT = 'Barlow Semi Condensed, sans-serif';
const MAP_FONT = 'Marcellus, "Barlow Semi Condensed", Georgia, serif'; // Namen auf der Karte
const INK = 0x0b1624, IVORY = 0xf4efe3, GOLD = 0xe6b93f, FIRE = 0xee4a2c;
const MIN_LABEL_PX = 8.5; // kleinere Namen sind nicht lesbar und bleiben weg
const MAX_LABEL_PX = 40;
// größte Schrift der Ländernamen auf dem Bildschirm

/** Zeichenfläche, die oft neu gemalt wird. Kleine Flächen packt Pixi sonst mit anderen zusammen und stellt dann bei jeder Änderung die Zeichenliste der ganzen Karte neu auf. */
// Pixi 8 hält auch unverpackte Flächen für verpackt und baut trotzdem neu auf: calmPipe behebt das für diese Flächen.
const lively = (): Graphics => { const g = new Graphics(); g.context.batchMode = 'no-batch'; return g; };
type GraphicsPipe = { validateRenderable(g: Graphics): boolean; _contextSystem?: { updateGpuContext(c: unknown): unknown } };
function calmPipe(renderer: { name: string; uid: number; renderPipes: unknown }): void {
  const pipe = (renderer.renderPipes as { graphics?: GraphicsPipe }).graphics, sys = pipe?._contextSystem;
  if (!pipe || !sys || renderer.name === 'canvas') return;
  const check = pipe.validateRenderable.bind(pipe);
  pipe.validateRenderable = (g) => {
    // Schon einmal eingereiht und nie verpackt: Nur die Form neu hochladen, die Liste bleibt gültig
    if (g.context.batchMode !== 'no-batch' || !(g as unknown as { _gpuData: Record<number, unknown> })._gpuData?.[renderer.uid]) return check(g);
    sys.updateGpuContext(g.context);
    return false;
  };
}
const POINT_TIME = 5000; // so lange umkreist der Ring einen gezeigten Ort
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const CLAMP = { direction: 'all', underflow: 'center' } as const;
const labelLook = new WeakMap<Text, string>(); // zuletzt gesetzter Schriftstil
const mineLabel = new WeakMap<Text, boolean>(); // Beschriftung des Spielerlandes
const inLeague = new WeakMap<Text, boolean>(); // in der Bündnisansicht liegt der Name auf einer hellen Bündnisfarbe
const HOME_CELLS = 5; // bis zu dieser Breite kann das eigene Land unter seinem Namen verschwinden
const labelSize = new WeakMap<Text, number>(); // Schriftgröße in Weltkoordinaten

/** Große Landung: Ziel als goldenes Fadenkreuz, Scheinangriff als gestrichelter roter Ring, der dritte Strand blass. */
function drawBeaches(g: Graphics, s: GameState, u: number): void {
  const b = s.beach!, W = s.W;
  b.spots.forEach((spot, i) => {
    if (b.ids && i !== b.at && i !== b.feint) return;
    const x = ((spot.cell % W) + 0.5) * CELL, y = (Math.floor(spot.cell / W) + 0.5) * CELL, r = 13 * u;
    if (i === b.feint) {
      for (const [color, width] of [[INK, 5], [0xe0604c, 2.6]] as const) { for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r).arc(x, y, r, a, a + 0.45); } g.stroke({ color, width: width * u }); }
    } else {
      const col = i === b.at ? GOLD : IVORY, alpha = i === b.at ? 1 : 0.75;
      for (const [color, width] of [[INK, 5], [col, 2.6]] as const) {
        g.circle(x, y, r);
        if (i === b.at) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.moveTo(x + dx * r * 0.55, y + dy * r * 0.55).lineTo(x + dx * r * 1.5, y + dy * r * 1.5);
        g.stroke({ color, width: width * u, alpha });
      }
    }
    // Punkte zählen die Strände wie im Fenster
    for (let k = 0; k <= i; k++) g.circle(x + (k - i / 2) * 6 * u, y, 2.2 * u).fill({ color: IVORY }).stroke({ color: INK, width: u });
  });
}

/** Große Handelsroute: Bogen von Hauptstadt zu Hauptstadt. Gold ist offen, Rot unterbrochen, gestrichelt geplant. */
/** Expedition zum Südpol: zwei Spuren über das Eis, am Ziel eine Fahne. */
function drawPolar(g: Graphics, s: GameState, u: number): void {
  const x = s.polar!, { col, row } = polarCoast(s), top = (row + 0.5) * CELL, end = (s.H - 1.5) * CELL, px = (col + 0.5) * CELL, wide = 46 * CELL;
  for (const [side, v, color] of [[1, x.foeAt, 0x5f9cc9], [-1, x.at, GOLD]] as const) {
    const pt = (k: number): [number, number] => [px + side * wide * (1 - k) ** 1.4 + side * 9 * u * k, top + (end - top) * (0.05 + 0.95 * k ** 0.8)];
    for (let k = 0; k < 40; k += 2) g.moveTo(...pt(k / 40)).lineTo(...pt((k + 1) / 40));
    g.stroke({ color: INK, width: 2 * u, alpha: 0.55 });
    if (v > 0) { g.moveTo(...pt(0)); for (let k = 1; k <= 30; k++) g.lineTo(...pt((k / 30) * (v / 100))); g.stroke({ color: INK, width: 4.6 * u, cap: 'round', alpha: 0.55 }); g.moveTo(...pt(0)); for (let k = 1; k <= 30; k++) g.lineTo(...pt((k / 30) * (v / 100))); g.stroke({ color, width: 2.6 * u, cap: 'round' }); }
    // Lager am Weg und das Team mit Schlitten; ist der Wettlauf vorbei, bleiben nur die Spuren
    for (const k of [0.2, 0.4, 0.6, 0.8]) if (k * 100 < v - 5) { const [X, Y] = pt(k); g.poly([X - 7 * u, Y + 4 * u, X, Y - 7 * u, X + 7 * u, Y + 4 * u]).fill(color).stroke({ color: INK, width: 1.6 * u, join: 'round' }).poly([X - 1.8 * u, Y + 4 * u, X, Y - 1.5 * u, X + 1.8 * u, Y + 4 * u]).fill(INK); }
    if (x.phase !== 'way') continue;
    const [a, b] = pt(v / 100), d = -side; // Laufrichtung zur Mitte
    g.ellipse(a - d * 8 * u, b + 2 * u, 27 * u, 4 * u).fill({ color: INK, alpha: 0.22 });
    for (const [w, c] of [[4.6, INK], [1.8, color]] as const) for (const q of [0, 10]) { const X = a - d * q * u; g.moveTo(X, b - 7 * u).lineTo(X - 2.6 * u, b + u).moveTo(X, b - 7 * u).lineTo(X + 2.6 * u, b + u).moveTo(X, b - 7 * u).lineTo(X + d * 1.4 * u, b - 14 * u).stroke({ color: c, width: w * u, cap: 'round' }); }
    for (const q of [0, 10]) g.circle(a + d * (1.8 - q) * u, b - 17.4 * u, 3.4 * u).fill(color).stroke({ color: INK, width: 1.3 * u });
    g.moveTo(a - d * 12 * u, b - 9 * u).lineTo(a - d * 20 * u, b - 3 * u).stroke({ color: INK, width: 1.2 * u });
    const l = a - d * 27 * u; g.rect(l - 6.5 * u, b - 9 * u, 13 * u, 6 * u).fill(IVORY).stroke({ color: INK, width: 1.5 * u }).moveTo(l - 9 * u, b).lineTo(l + 9 * u, b).moveTo(l - 5 * u, b).lineTo(l - 5 * u, b - 3 * u).moveTo(l + 5 * u, b).lineTo(l + 5 * u, b - 3 * u).stroke({ color: INK, width: 1.7 * u, cap: 'round' });
  }
  const flagC = x.first === undefined ? IVORY : x.first ? GOLD : 0x2f6690, r = 1.5 * u;
  g.ellipse(px + 5 * u, end, 14 * u, 3.4 * u).fill({ color: INK, alpha: 0.22 });
  if (x.pick === 'station') { // Forschungsstation auf Stelzen mit Kuppel
    for (const q of [10, 20, 30, 40]) g.moveTo(px + q * u, end).lineTo(px + q * u, end - 7 * u); g.stroke({ color: INK, width: 1.8 * u });
    g.roundRect(px + 6 * u, end - 18 * u, 38 * u, 11 * u, 3 * u).fill(0xc9503a).stroke({ color: INK, width: 1.6 * u }); for (const q of [11, 18, 25, 32]) g.rect(px + q * u, end - 14.5 * u, 4 * u, 3.6 * u).fill(0xffe3a0);
    g.circle(px + 49 * u, end - 6 * u, 8 * u).fill(IVORY).stroke({ color: INK, width: 1.6 * u });
  } else if (x.pick === 'mine') { // Bohrturm
    for (const q of [0.2, 0.5, 0.8]) g.moveTo(px + (12 + 9 * q) * u, end - 30 * q * u).lineTo(px + (30 - 9 * q) * u, end - 30 * q * u);
    g.moveTo(px + 12 * u, end).lineTo(px + 21 * u, end - 30 * u).lineTo(px + 30 * u, end).stroke({ color: INK, width: 2.2 * u, join: 'round' }); g.rect(px + 30 * u, end - 10 * u, 15 * u, 10 * u).fill(GOLD).stroke({ color: INK, width: 1.6 * u });
  } else if (x.pick === 'treaty') { // Kreis aus Fahnen für alle Länder
    for (const [q, c] of [[14, 0x8fb7d6], [24, 0x7ec89a], [34, IVORY], [44, 0xc9503a]] as const) g.moveTo(px + q * u, end).lineTo(px + q * u, end - 17 * u).stroke({ color: INK, width: 1.7 * u }).rect(px + q * u, end - 17 * u, 8 * u, 5.4 * u).fill(c).stroke({ color: INK, width: 1.2 * u });
  }
  g.moveTo(px, end).lineTo(px, end - 27 * u).stroke({ color: INK, width: 2.6 * u }).poly([px, end - 27 * u, px + 17 * u, end - 22 * u, px, end - 16 * u]).fill(flagC).stroke({ color: INK, width: r }).circle(px, end - 29 * u, 2.8 * u).fill(GOLD).stroke({ color: INK, width: u });
}
/** Wie weit Tante Trude auf ihrer Strecke ist, in Sechsteln: So wird die Karte unterwegs nur selten neu gezeichnet. */
interface Trip { path?: number[]; at?: number; to?: number; from?: number; next: number; card?: string }
const voyagePart = (s: GameState, v: Trip): number => { return v.to === undefined ? 0 : Math.min(5, Math.floor((6 * (s.day - v.from!)) / Math.max(1, v.next - v.from!))); };
/** Kommissar Waldi auf der Spur: Dackelkopf mit Detektivmütze */
function drawWaldi(g: Graphics, x: number, y: number, u: number): void {
  for (const q of [-1, 1]) g.ellipse(x + q * 8 * u, y + 2 * u, 3.4 * u, 7 * u).fill(0x6e3d1e).stroke({ color: INK, width: 1.4 * u });
  g.circle(x, y, 8 * u).fill(0xa8652f).stroke({ color: INK, width: 1.6 * u }).ellipse(x, y + 4.6 * u, 4.6 * u, 3.6 * u).fill(0xe0b07a).circle(x, y + 3 * u, 1.8 * u).fill(INK);
  for (const q of [-1, 1]) g.circle(x + q * 3 * u, y - 1.4 * u, 1.2 * u).fill(INK);
  g.moveTo(x - 9 * u, y - 5 * u).lineTo(x + 9 * u, y - 5 * u).lineTo(x + 5.5 * u, y - 12 * u).lineTo(x - 5.5 * u, y - 12 * u).closePath().fill(0x3f5a4a).stroke({ color: INK, width: 1.5 * u });
}
/** Ziffern 1 bis 4 als Striche, in einem Feld von 4 mal 8 */
const DIGITS: readonly (readonly [number, number][])[] = [[[-1.6, -2.4], [0.4, -4], [0.4, 4]], [[-2, -2.6], [-0.8, -4], [1, -4], [2, -2.6], [1.8, -1], [-2, 4], [2.2, 4]], [[-2, -4], [2, -4], [-0.2, -0.8], [1.6, -0.2], [2.1, 1.8], [0.8, 3.8], [-2, 3.4]], [[1.2, 4], [1.2, -4], [-2.4, 1.8], [2.6, 1.8]]];
/** Mögliche Verstecke der Diebin: auf jeder Stadt ein Schild mit derselben Nummer wie auf der Karte zur Spur */
const drawHides = (g: Graphics, s: GameState, u: number): void => drawPins(g, s, u, s.thief!.opts!.map((i) => s.cities![i].cell));
/** Der eigene Drache: sitzt neben der Hauptstadt, fliegt bei einem Angriff zum Ziel und zurück, zieht beim Volksfest Kreise */
function drawDragon(g: Graphics, s: GameState, u: number): void {
  const d = s.dragon!, W = s.W, at = (c: number): [number, number] => [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL], [cx, cy] = at(s.countries[s.player].capital), j = d.job, m = u * (d.kind ? 1.65 : 1.15);
  let x = cx + 34 * u, y = cy + 6 * u, f = 1; const fly = !!j;
  if (j?.act === 'raid') { let [tx, ty] = at(j.cell); if (tx - cx > (W * CELL) / 2) tx -= W * CELL; else if (cx - tx > (W * CELL) / 2) tx += W * CELL; const k = Math.min(1, (s.day - j.from + 1) / Math.max(1, j.until - j.from)); f = tx < cx ? -1 : 1; x = cx + (tx - cx) * k; y = cy + (ty - cy) * k - 26 * u; }
  else if (j?.act === 'show') { const a = (s.day - j.from) * 1.26; x = cx + Math.cos(a) * 38 * u; y = cy + Math.sin(a) * 20 * u - 14 * u; f = Math.sin(a) > 0 ? -1 : 1; }
  else if (j) { g.circle(cx, cy, 30 * u).stroke({ color: GOLD, width: 2.4 * u, alpha: 0.85 }); x += 8 * u; y -= 8 * u; }
  const col = d.kind === 'fire' ? 0xe0523a : d.kind === 'water' ? 0x3f9ad6 : d.kind === 'stone' ? 0x8b8299 : 0x6cc07a, wing = d.kind === 'fire' ? 0xff9b4a : d.kind === 'water' ? 0x7fd6e6 : d.kind === 'stone' ? 0xb9a7cf : 0xa5dca0, p = (a: number, b: number): [number, number] => [x + f * a * m, y + b * m], ink = { color: INK, width: 1.3 * m, join: 'round' as const };
  if (fly) g.ellipse(x, y + 17 * m, 10 * m, 2.6 * m).fill({ color: INK, alpha: 0.25 });
  g.poly([...p(-6, 2), ...p(-17, 5), ...p(-15, -1), ...p(-4, -3)]).fill(col).stroke(ink);
  g.poly([...p(-1, -2), ...p(-6, fly ? -17 : -12), ...p(-15, fly ? -14 : -13), ...p(-12, -8), ...p(-13, -4), ...p(-7, -3)]).fill(wing).stroke(ink);
  g.ellipse(x, y, 8 * m, 6 * m).fill(col).stroke(ink); const [hx, hy] = p(9, -7); g.circle(hx, hy, 5.6 * m).fill(col).stroke(ink); const [sx, sy] = p(13.4, -5.4); g.ellipse(sx, sy, 3.6 * m, 2.8 * m).fill(col).stroke(ink); const [ex, ey] = p(9.6, -8.6); g.circle(ex, ey, 2 * m).fill(IVORY).circle(ex + 0.5 * f * m, ey, 1.1 * m).fill(INK);
  if (fly && j!.act === 'raid') g.poly([...p(17, -5.6), ...p(29, -10), ...p(26, -5), ...p(32, -2), ...p(24, -1)]).fill(d.kind === 'water' ? 0x7fd6f6 : d.kind === 'stone' ? 0xb9b1c4 : 0xffb03a);
}
/** Der Zeppelin des Basars schwebt über der eigenen Hauptstadt; verkaufte Wunderdinge funkeln in ihrer Stadt */
function drawBazaar(g: Graphics, s: GameState, u: number): void {
  const b = s.bazaar!, at = (c: number): [number, number] => [((c % s.W) + 0.5) * CELL, (Math.floor(c / s.W) + 0.5) * CELL], ink = { color: INK, width: 1.4 * u, join: 'round' as const };
  for (const a of b.arts ?? []) { const [x, y] = at(a.cell), X = x + 13 * u, Y = y - 13 * u, p: number[] = []; for (let i = 0; i < 8; i++) { const r = (i % 2 ? 2.4 : 6.4) * u; p.push(X + Math.sin(i * 0.785) * r, Y - Math.cos(i * 0.785) * r); } g.poly(p).fill(s.owner[a.cell] === s.player ? GOLD : 0xe88aa6).stroke(ink); }
  if (!b.lot) return;
  const [cx, cy] = at(s.countries[s.player].capital), x = cx - 4 * u, y = cy - 40 * u;
  g.ellipse(cx, cy, 13 * u, 3.4 * u).fill({ color: INK, alpha: 0.22 }); g.poly([x + 17 * u, y, x + 27 * u, y - 9 * u, x + 26 * u, y, x + 27 * u, y + 9 * u]).fill(0xe0523a).stroke(ink);
  g.ellipse(x, y, 22 * u, 10 * u).fill(0x9a58ac).stroke(ink).ellipse(x - 2 * u, y, 8 * u, 10 * u).stroke({ color: GOLD, width: 1.6 * u }); g.roundRect(x - 8 * u, y + 11 * u, 16 * u, 6 * u, 2 * u).fill(0x8a5a30).stroke(ink); g.rect(x - 4 * u, y + 12.4 * u, 2.6 * u, 2.6 * u).fill(GOLD).rect(x + 1.4 * u, y + 12.4 * u, 2.6 * u, 2.6 * u).fill(GOLD);
}
/** Wirbelsturm: vorhergesagter Weg, der Bereich, in dem Heere und Flotten feststecken, und ein brummiger Wirbel in der Mitte */
function drawStorm(g: Graphics, s: GameState, u: number): void {
  const r = s.storm!, W = s.W, at = (c: number): [number, number] => [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL], [x, y] = at(stormCell(s)), R = stormSize(s) * CELL, m = Math.max(u * 1.25, R / 26), ink = { color: INK, width: 1.4 * m };
  for (let i = r.at! + 3; i < r.path!.length; i += 3) { let [px, py] = at(r.path![i]); if (px - x > (W * CELL) / 2) px -= W * CELL; else if (x - px > (W * CELL) / 2) px += W * CELL; g.circle(px, py, 2.2 * u).fill({ color: IVORY, alpha: 0.85 }).stroke({ color: INK, width: 0.8 * u, alpha: 0.6 }); }
  g.circle(x, y, R).fill({ color: 0xdfe8f4, alpha: 0.2 }).stroke({ color: 0xdfe8f4, width: 1.6 * u, alpha: 0.7 });
  for (let k = 0; k < 3; k++) { const a0 = r.at! * 0.9 + (k * Math.PI * 2) / 3; for (let i = 0; i <= 9; i++) { const q = 9 * m + ((R * 0.9 - 9 * m) * i) / 9, a = a0 + i * 0.24, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke({ color: 0xf4f8ff, width: 3.2 * u, alpha: 0.75, cap: 'round', join: 'round' }); }
  g.circle(x, y, 10 * m).fill(0xdfe7f0).stroke(ink).circle(x, y, 7.4 * m).fill(0xc3cfde);
  for (const q of [-1, 1]) g.circle(x + q * 3.4 * m, y, 2.4 * m).fill(0xffffff).circle(x + q * 3 * m, y + 0.4 * m, 1.1 * m).fill(INK).moveTo(x + q * 6 * m, y - 4.6 * m).lineTo(x + q * 1.4 * m, y - 2.8 * m).stroke({ color: INK, width: 1.4 * m, cap: 'round' });
  g.moveTo(x - 2.6 * m, y + 5.2 * m).quadraticCurveTo(x, y + 2.8 * m, x + 2.6 * m, y + 5.2 * m).stroke({ color: INK, width: 1.3 * m, cap: 'round' });
}
/** Ein Stern im Meer: leuchtet, hüpft auf den Wellen und zeigt als Ring, wie weit er schon geborgen ist */
function drawMeteor(g: Graphics, s: GameState, u: number): void {
  const r = s.meteor!, c = r.cell!, x = ((c % s.W) + 0.5) * CELL, y = (Math.floor(c / s.W) + 0.5) * CELL, m = 1.5 * u, done = Math.min(1, Math.max(0, ...r.work!.map((w) => w[1])) / METEOR_WORK), pts: number[] = [];
  g.circle(x, y, 24 * m).fill({ color: 0xffdf80, alpha: 0.16 }).circle(x, y, 16 * m).fill({ color: 0xffdf80, alpha: 0.26 });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.2; g.moveTo(x + Math.cos(a) * 16 * m, y + Math.sin(a) * 16 * m).lineTo(x + Math.cos(a) * 21 * m, y + Math.sin(a) * 21 * m).stroke({ color: 0xfff0b8, width: 1.6 * m, alpha: 0.8, cap: 'round' }); }
  if (done > 0) g.moveTo(x, y - 14 * m).arc(x, y, 14 * m, -Math.PI / 2, -Math.PI / 2 + done * Math.PI * 2).stroke({ color: 0x6fd08a, width: 2.6 * m, cap: 'round' });
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = (i % 2 ? 5.2 : 10) * m; pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.poly(pts).fill(0xffd34d).stroke({ color: INK, width: 1.5 * m, join: 'round' });
  for (const q of [-1, 1]) g.circle(x + q * 2 * m, y - 0.4 * m, 0.95 * m).fill(INK);
  g.moveTo(x - 1.6 * m, y + 2.2 * m).quadraticCurveTo(x, y + 3.8 * m, x + 1.6 * m, y + 2.2 * m).stroke({ color: INK, width: 0.9 * m, cap: 'round' });
  g.moveTo(x - 13 * m, y + 9 * m).quadraticCurveTo(x - 6.5 * m, y + 5.6 * m, x, y + 9 * m).quadraticCurveTo(x + 6.5 * m, y + 12.4 * m, x + 13 * m, y + 9 * m).stroke({ color: 0xbfe2f4, width: 2 * m, cap: 'round' });
}
/** Käpt’n Karamells Schiff: Kielwasser, gestreifte Segel und Keksflagge. Solange das Rätsel offen ist, stehen an den drei Häfen Fragezeichen. */
function drawPirate(g: Graphics, s: GameState, u: number): void {
  const r = s.pirate!, at = (c: number): [number, number] => [((c % s.W) + 0.5) * CELL, (Math.floor(c / s.W) + 0.5) * CELL], cell = r.cell ?? pirateHome(s); if (cell < 0) return;
  const [x, y] = at(cell), m = u * (r.cell === undefined ? 0.95 : 1.35), ink = { color: INK, width: 1.3 * m, join: 'round' as const };
  if (r.opts && !r.sail && r.card !== 'won') for (const o of r.opts) {
    const [px, py] = at(s.cities![o].cell), on = r.trap === o;
    g.circle(px, py, 12 * u).stroke({ color: on ? 0x6fd08a : 0xf0a23f, width: 2.4 * u }); g.circle(px, py - 22 * u, 8 * u).fill(on ? 0x6fd08a : 0xf0a23f).stroke({ color: INK, width: 1.3 * u });
    if (on) g.moveTo(px - 3.4 * u, py - 22 * u).lineTo(px - 0.8 * u, py - 19.4 * u).lineTo(px + 3.8 * u, py - 25 * u).stroke({ color: INK, width: 2 * u, cap: 'round', join: 'round' });
    else g.moveTo(px - 2.6 * u, py - 24.4 * u).bezierCurveTo(px - 2 * u, py - 28 * u, px + 3.4 * u, py - 27.4 * u, px + 2.8 * u, py - 24 * u).quadraticCurveTo(px + 2.4 * u, py - 22.4 * u, px, py - 21 * u).stroke({ color: INK, width: 1.8 * u, cap: 'round' }).circle(px, py - 18 * u, 1.2 * u).fill(INK);
  }
  if (s.pirate!.hunt) g.circle(x, y, 21 * m).stroke({ color: 0xe8583f, width: 1.8 * m, alpha: 0.85 });
  g.ellipse(x, y + 9 * m, 17 * m, 4 * m).fill({ color: 0xe8f6ff, alpha: 0.45 });
  g.moveTo(x - 2 * m, y + 2 * m).lineTo(x - 2 * m, y - 20 * m).moveTo(x + 7 * m, y + 2 * m).lineTo(x + 7 * m, y - 13 * m).stroke({ color: INK, width: 1.8 * m });
  g.poly([x - 9 * m, y - 14 * m, x + 4 * m, y - 14 * m, x + 6 * m, y - 1.6 * m, x - 8 * m, y - 1.6 * m]).fill(0xfff1d6).stroke(ink); for (const q of [-6, -1, 4]) g.moveTo(x + (q - 0.6) * m, y - 13.4 * m).lineTo(x + q * m, y - 2.2 * m).stroke({ color: 0xd98a3a, width: 2.2 * m });
  g.poly([x + 5 * m, y - 10 * m, x + 11 * m, y - 10 * m, x + 13 * m, y - 1.6 * m, x + 7 * m, y - 1.6 * m]).fill(0xfff1d6).stroke(ink);
  g.poly([x - 2 * m, y - 21 * m, x + 8 * m, y - 19.6 * m, x + 7 * m, y - 15.4 * m, x - 2 * m, y - 15.6 * m]).fill(INK).circle(x + 2.6 * m, y - 18.2 * m, 1.8 * m).fill(0xd98a3a);
  g.poly([x - 14 * m, y, x + 16 * m, y - 1.6 * m, x + 11 * m, y + 9 * m, x - 10 * m, y + 9 * m]).fill(0x9a5a2e).stroke(ink); for (const q of [-7, -1, 5]) g.circle(x + q * m, y + 4 * m, 1.4 * m).fill(0xffd75e);
}
/** Grummel, der laufende Berg: gepunkteter Weg zur nächsten Stadt, rote Backen, solange er wütend ist; als Freund schläft er neben der Hauptstadt */
function drawGrum(g: Graphics, s: GameState, u: number): void {
  const r = s.grum!, W = s.W, wake = r.cell !== undefined, at = (c: number): [number, number] => [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL], [px, py] = at(wake ? r.cell! : s.countries[s.player].capital), x = wake ? px : px - 36 * u, y = wake ? py : py + 8 * u, m = u * (wake ? 1.7 : 1.15), ink = { color: INK, width: 1.4 * m, join: 'round' as const };
  if (wake && r.rest === undefined) {
    let [tx, ty] = at(s.cities![r.to!].cell); if (tx - x > (W * CELL) / 2) tx -= W * CELL; else if (x - tx > (W * CELL) / 2) tx += W * CELL;
    const n = Math.max(2, Math.floor(Math.hypot(tx - x, ty - y) / (9 * u)));
    for (let i = 1; i < n; i++) g.circle(x + ((tx - x) * i) / n, y + ((ty - y) * i) / n, 2 * u).fill({ color: IVORY, alpha: 0.9 });
    g.circle(tx, ty, 13 * u).stroke({ color: 0xe8583f, width: 2.4 * u });
  }
  g.ellipse(x, y + 10 * m, 16 * m, 4 * m).fill({ color: INK, alpha: 0.28 });
  if (wake) for (const q of [-1, 1]) g.roundRect(x + q * 6 * m - 3 * m, y + 5 * m, 6 * m, 6 * m, 2 * m).fill(0x7a7488).stroke(ink);
  g.moveTo(x - 14 * m, y + 7 * m).quadraticCurveTo(x - 12 * m, y - 7 * m, x - 5 * m, y - 13 * m).quadraticCurveTo(x, y - 18 * m, x + 5 * m, y - 13 * m).quadraticCurveTo(x + 12 * m, y - 7 * m, x + 14 * m, y + 7 * m).closePath().fill(0x7fae62).stroke(ink);
  g.poly([x - 5.6 * m, y - 12 * m, x, y - 16.4 * m, x + 5.6 * m, y - 12 * m, x + 3 * m, y - 9.6 * m, x, y - 11.6 * m, x - 3 * m, y - 9.6 * m]).fill(0xf7f4ff);
  for (const q of [-1, 1]) {
    g.circle(x + q * 10 * m, y + 0.5 * m, 2.4 * m).fill(0x4c7d49);
    if (!wake) { g.moveTo(x + q * 4 * m - 2.4 * m, y - 3 * m).quadraticCurveTo(x + q * 4 * m, y - 0.4 * m, x + q * 4 * m + 2.4 * m, y - 3 * m).stroke({ color: INK, width: 1.3 * m }); continue; }
    g.circle(x + q * 4 * m, y - 3 * m, 2.9 * m).fill(IVORY).circle(x + q * 3.6 * m, y - 2.6 * m, 1.4 * m).fill(INK);
    if (r.mad! > 45) g.moveTo(x + q * 7.4 * m, y - 8 * m).lineTo(x + q * 1.6 * m, y - 5.6 * m).stroke({ color: INK, width: 1.6 * m }).circle(x + q * 7.6 * m, y + 1.4 * m, 1.7 * m).fill({ color: 0xe8583f, alpha: 0.75 });
  }
  if (wake && r.mad! > 45) g.moveTo(x - 3 * m, y + 4 * m).quadraticCurveTo(x, y + 0.6 * m, x + 3 * m, y + 4 * m).stroke({ color: INK, width: 1.4 * m }); else g.moveTo(x - 3 * m, y + 1.6 * m).quadraticCurveTo(x, y + 4.6 * m, x + 3 * m, y + 1.6 * m).stroke({ color: INK, width: 1.4 * m });
}
/** Blips Raumschiff an der Absturzstelle */
function drawUfo(g: Graphics, s: GameState, u: number): void {
  const c = s.alien!.cell!, x = ((c % s.W) + 0.5) * CELL, y = (Math.floor(c / s.W) + 0.5) * CELL;
  g.circle(x, y, 17 * u).fill({ color: 0x8ff0c0, alpha: 0.22 }).circle(x, y, 11 * u).fill({ color: 0x8ff0c0, alpha: 0.25 });
  g.ellipse(x, y - 3 * u, 5 * u, 5.4 * u).fill(0x9feaff).stroke({ color: INK, width: 1.4 * u }).ellipse(x, y, 13 * u, 4.4 * u).fill(0xc3cfe0).stroke({ color: INK, width: 1.6 * u });
  for (const q of [-1, 0, 1]) g.circle(x + q * 6 * u, y + 0.8 * u, 1.3 * u).fill(q ? 0xff7a5a : GOLD);
}
/** Grundstücke der Maklerin: goldene Felder mit derselben Nummer wie auf der Karte */
function drawPlots(g: Graphics, s: GameState, u: number): void {
  const b = s.broker!, list = b.card === 'list' ? b.list! : [b.pick!], land = list.map((n) => brokerLand(s, n));
  for (const l of land) {
    // Abgesteckt wie auf einem Lageplan: zarte Fläche, ringsum eine klare Linie. Ecken sind gebrochen, sonst sähe man das Raster
    const own = new Set(l), x0 = (c: number) => (c % s.W) * CELL, y0 = (c: number) => Math.floor(c / s.W) * CELL, q = CELL * 0.45;
    for (const c of l) g.rect(x0(c), y0(c), CELL, CELL);
    if (l.length) g.fill({ color: GOLD, alpha: 0.3 });
    const line = (): void => { for (const c of l) {
      const x = x0(c), y = y0(c), z = x + CELL, w = y + CELL, up = !own.has(c - s.W), down = !own.has(c + s.W), left = !own.has(c - 1), right = !own.has(c + 1);
      const a = left && up ? q : 0, b = right && up ? q : 0, d = right && down ? q : 0, e = left && down ? q : 0;
      if (up) g.moveTo(x + a, y).lineTo(z - b, y);
      if (b) g.lineTo(z, y + b);
      if (right) g.moveTo(z, y + b).lineTo(z, w - d);
      if (d) g.lineTo(z - d, w);
      if (down) g.moveTo(z - d, w).lineTo(x + e, w);
      if (e) g.lineTo(x, w - e);
      if (left) g.moveTo(x, w - e).lineTo(x, y + a);
      if (a) g.lineTo(x + a, y);
    } };
    if (!l.length) continue;
    line(); g.stroke({ color: INK, width: 3.4 * u, alpha: 0.7, cap: 'round' });
    line(); g.stroke({ color: GOLD, width: 1.8 * u, cap: 'round' });
  }
  drawPins(g, s, u, land.map((l) => l[0] ?? -1), list.map((n) => (b.list ?? list).indexOf(n)));
}
function drawPins(g: Graphics, s: GameState, u: number, cells: readonly number[], nums?: readonly number[]): void {
  cells.forEach((c, k) => {
    if (c < 0) return;
    const n = nums?.[k] ?? k, x = ((c % s.W) + 0.5) * CELL, y = (Math.floor(c / s.W) + 0.5) * CELL - 14 * u;
    g.moveTo(x - 4 * u, y + 7 * u).lineTo(x, y + 14 * u).lineTo(x + 4 * u, y + 7 * u).closePath().fill(IVORY).circle(x, y, 9.5 * u).fill(IVORY).stroke({ color: INK, width: 1.8 * u });
    DIGITS[n].forEach(([a, b], k) => (k ? g.lineTo(x + a * u, y + b * u) : g.moveTo(x + a * u, y + b * u)));
    g.stroke({ color: 0xb3341f, width: 2 * u, cap: 'round', join: 'round' });
  });
}
/** Weltreise: goldene Bögen von Stadt zu Stadt, gestrichelt die laufende Strecke, darauf ein kleiner Ballon. Bögen gehen den kurzen Weg um die Welt. */
function drawVoyage(g: Graphics, s: GameState, u: number, v: Trip, dog = false): void {
  const W = s.W, wide = W * CELL, pt = (i: number): [number, number] => { const c = s.cities![i].cell; return [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL]; };
  let ball = pt(v.at!);
  const legs = v.path!.slice(1).map((b, i): [number, number, boolean] => [v.path![i], b, true]);
  if (v.to !== undefined) legs.push([v.at!, v.to, false]);
  for (const [a, b, done] of legs) {
    const [x1, y1] = pt(a), [x0, y2] = pt(b), x2 = x0 - x1 > wide / 2 ? x0 - wide : x1 - x0 > wide / 2 ? x0 + wide : x0, lift = Math.min(60 * CELL, Math.abs(x2 - x1) * 0.18), n = Math.max(10, Math.min(60, Math.round(Math.hypot(x2 - x1, y2 - y1) / (8 * u))));
    const at = (k: number): [number, number] => { const q = k / n, r = 1 - q; return [(r * x1 + q * x2 + wide) % wide, r * y1 + q * y2 - 4 * q * r * lift]; };
    for (const [color, w] of [[INK, 4.4], [done ? GOLD : IVORY, 2.2]] as const) {
      for (let k = 0; k < n; k++) { if (!done && k % 2) continue; const p = at(k), q = at(k + 1); if (Math.abs(p[0] - q[0]) < wide / 2) g.moveTo(...p).lineTo(...q); }
      g.stroke({ color, width: w * u, alpha: done ? 0.75 : 0.9, cap: 'round' });
    }
    if (!done) ball = at(Math.round((voyagePart(s, v) / 6) * n));
  }
  for (const i of new Set(v.path!)) { const [x, y] = pt(i); g.circle(x, y, 4.6 * u).fill(GOLD).stroke({ color: INK, width: 1.6 * u }); }
  if (v.card === 'end') return;
  const [x, y] = ball, top = y - 24 * u;
  if (dog) { drawWaldi(g, x, y - 12 * u, u); return; }
  g.moveTo(x - 6 * u, top + 6 * u).lineTo(x - 3 * u, y - 7 * u).moveTo(x + 6 * u, top + 6 * u).lineTo(x + 3 * u, y - 7 * u).stroke({ color: INK, width: 1.2 * u });
  g.circle(x, top, 10 * u).fill(0xc9503a).stroke({ color: INK, width: 1.8 * u }).ellipse(x, top, 4 * u, 10 * u).fill(IVORY).stroke({ color: INK, width: u });
  g.roundRect(x - 4 * u, y - 8 * u, 8 * u, 6 * u, 1.5 * u).fill(GOLD).stroke({ color: INK, width: 1.5 * u });
}
function drawRoute(g: Graphics, s: GameState, u: number): void {
  const r = s.road!, open = roadOpen(s), W = s.W, at = (c: number): [number, number] => { const k = s.countries[c].capital; return [((k % W) + 0.5) * CELL, (Math.floor(k / W) + 0.5) * CELL]; };
  let from = at(s.player);
  r.path.forEach((c, i) => {
    const to = at(c), dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1, bend = (i % 2 ? -1 : 1) * 0.12;
    if (Math.abs(dx) < (W * CELL) / 2) {
      const mx = (from[0] + to[0]) / 2 - dy * bend, my = (from[1] + to[1]) / 2 + dx * bend, n = Math.max(8, Math.min(60, Math.round(len / (7 * u)))), color = i < open ? GOLD : i < r.built ? 0xe0604c : IVORY;
      const pt = (k: number): [number, number] => { const q = k / n, a = 1 - q; return [a * a * from[0] + 2 * a * q * mx + q * q * to[0], a * a * from[1] + 2 * a * q * my + q * q * to[1]]; };
      for (const [col, width] of [[INK, 5.5], [color, 2.8]] as const) {
        for (let k = 0; k < n; k++) if (i < r.built || k % 2 === 0) g.moveTo(...pt(k)).lineTo(...pt(k + 1));
        g.stroke({ color: col, width: width * u, alpha: i < r.built ? 0.95 : 0.6, cap: 'round' });
      }
    }
    from = to;
  });
  r.path.forEach((c, i) => { const [x, y] = at(c), goal = i === r.path.length - 1; g.circle(x, y, (goal ? 8 : 5.5) * u).stroke({ color: INK, width: 4 * u }).circle(x, y, (goal ? 8 : 5.5) * u).stroke({ color: i < open ? GOLD : IVORY, width: 2 * u }); });
}

/** Grenzbefestigung: Linie entlang der befestigten Zellen mit einem Bunker auf jeder zweiten, blass im Bau. */
function drawWall(g: Graphics, s: GameState, w: Wall, u: number): void {
  const W = s.W, own = new Set(w.cells.filter((c) => s.owner[c] === s.player)), alpha = w.works.length ? 1 : 0.45, at = (c: number): [number, number] => [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL];
  for (const [color, width] of [[INK, 5], [GOLD, 2.2]] as const) {
    for (const c of own) {
      const [x, y] = at(c), right = own.has(c + 1), down = own.has(c + W);
      if (right) g.moveTo(x, y).lineTo(x + CELL, y);
      if (down) g.moveTo(x, y).lineTo(x, y + CELL);
      if (own.has(c + W + 1) && !right && !down) g.moveTo(x, y).lineTo(x + CELL, y + CELL);
      if (own.has(c + W - 1) && !down && !own.has(c - 1)) g.moveTo(x, y).lineTo(x - CELL, y + CELL);
    }
    g.stroke({ color, width: width * u, alpha });
  }
  for (const c of own) if (((c % W) + Math.floor(c / W) * 2) % 3 === 0) { const [x, y] = at(c), q = 3.4 * u; g.rect(x - q, y - q, 2 * q, 2 * q).fill({ color: INK, alpha }).stroke({ color: GOLD, width: 1.6 * u, alpha }); }
}

export class MapView {
  app = new Application();
  viewport!: Viewport;
  private land!: TerrainLayer;
  private seaLabels = new Container();
  private brandBox = new Container(); // Logos eigener Firmen an Sitz und Filialen
  private brandKey = '';
  private landLabels = new Container(); // Landschaften, nur auf der Geländekarte
  private seaLang = '';
  private fxG = lively();
  private fights: { x: number; y: number; big: boolean; sea: boolean }[] = [];
  private fires = new Map<number, number>(); // Zelle einer Stadt → Tag, an dem der Brand erlischt
  private fireOf: GameState['cities'];
  private armyG = lively();
  private selG = lively();
  private markG = lively();
  private orbitG = lively();
  private launches: Launch[] = [];
  private badges = new Container();
  private badgePool: Text[] = [];
  private marks: Blast[] = [];
  private frameG = new Graphics();
  private frameZoom = 0;
  private table: Container | null = null; // Lineal, Zirkel und Kaffee neben der Karte, nur zu sehen, wenn sie den Schirm nicht füllt
  private roads: Road[] | null = null;
  private riverG = new Graphics();
  private lakeG = lively();
  private lakeDue = false;
  private scarG = new Graphics();
  private scars: Scar[] = [];
  private scarKey = '';
  private lakes: Lake[] | null = null;
  private lakeSeason = 9;
  private lakeIce = '';
  private lakeNight = 0;
  private lakeTime = 0;
  private ferries: Map<number, ReturnType<typeof crossings>> | null = null;
  private rivers: River[] | null = null;
  private riverNames = new Container();
  private riverLang = '';
  private bridges: [number, number, number, number][] | null = null;
  private riverDraw = 0;
  private riverScale = 0;
  private riverBox = { x: 0, y: 0, width: 0, height: 0 };
  private roadG = new Graphics();
  private trafficG = lively();
  private caravanG = lively();
  private roadKey = '';
  private seaLanes = new SeaLanes(CELL);
  private laneG = lively();
  /** Nacht mit Stadtlichtern auf der politischen Karte (Einstellung). */
  night = true;
  private calm = matchMedia('(prefers-reduced-motion: reduce)');
  private low = false;
  private bare = false; // einfache Zeichnung auch ohne das, was still auf der Karte steht
  private cityG = new Graphics();
  /** Nahe Stadtbilder: je Stadt eine fertige Form, die beim Schieben und Zoomen nur verschoben und vergrößert wird. */
  private townRoot = new Container({ sortableChildren: true });
  private towns = new Map<number, { g: Graphics; key: string }>();
  /** Neue Stadtbilder entstehen nach und nach, je Bild nur ein paar, damit das Hineinzoomen nicht stockt. */
  private townTodo = new Map<number, () => void>();
  private lifeG = lively();
  private skyG = lively();
  private clouds!: CloudLayer;
  private airG = lively();
  private air: Airway[] = [];
  private airKey = '';
  private flora: ReturnType<typeof floraLayer> | null = null;
  private fauna: ReturnType<typeof faunaLayer> | null = null;
  private strolled = 0;
  private peakG = new Graphics();
  private peakNames = new Container();
  private cityLabels = new Container();
  private cityPool: Text[] = [];
  private cityX: number[] = [];
  private cityY: number[] = []; // gewöhnlicher Platz jedes Städtenamens, unter dem Punkt
  private cityKey = '';
  private cityNameKey = '';
  private ringG = lively();
  private homelandG = new Graphics(); // Umriss der besetzten Heimat im Exil
  private homelandKey = ''; private homelandDay = -1; private homeland: [number, number][][] = [];
  private rings: { cell: number; r: number }[] = [];
  private ringScale = -1;
  private labels = new Container();
  private labelPool: Text[] = [];
  private homeG = new Graphics(); // Ring um ein eigenes Land, das kleiner ist als sein Name
  private home: { tx: Text; x: number; y: number; w: number } | null = null;
  private drawnOwner = -1;
  private drawnWar = -1;
  private drawnSel = -2;
  private drawnPlayer = -2;
  private armyKey = '';
  private drawnLabels = -1;
  private labelAlive = -1; // Anzahl lebender Länder beim letzten Beschriften
  private labelZoom = -1;
  private labelDark = false;
  private labelsScaledFor = -2;
  selectedCountry = -1;
  /** Kartenansicht: Länderfarben, Verhältnis zum Spieler, Gelände, Rohstoffe, Stabilität oder Technik. */
  mode: MapMode = 'political';
  private drawnMode = '';
  private drawnDiplo = -1;
  private worldW = 0;
  private frontG = new Graphics();
  private frontKey = '';
  private frontAt = 0;
  private cityAt = 0;
  private armyAt = 0;
  private armyLook = '';

  async init(host: HTMLElement, s: GameState): Promise<void> {
    await this.app.init({ resizeTo: host, background: '#0a1422', antialias: true, preference: 'webgl', resolution: this.resolution(), autoDensity: true });
    host.appendChild(this.app.canvas);
    cloth(''); // Flaggen laden, bevor die erste Stadt fällt
    const worldW = s.W * CELL, worldH = s.H * CELL;
    this.worldW = s.W;
    this.viewport = new Viewport({ screenWidth: host.clientWidth, screenHeight: host.clientHeight, worldWidth: worldW, worldHeight: worldH, events: this.app.renderer.events });
    this.app.stage.addChild(this.viewport);
    calmPipe(this.app.renderer);
    this.viewport.interactiveChildren = false; // auf der Karte hört nur sie selbst zu; sonst prüft Pixi bei jeder Mausbewegung jede gezeichnete Form
    this.viewport.drag({ mouseButtons: 'left-middle' }).pinch().wheel().decelerate()
      .clamp(CLAMP);
    this.zoomRange(false);
    this.app.renderer.on('resize', (w: number, h: number) => {
      // Handy gedreht oder Fenster breiter: Die Mitte bleibt die Mitte. Fährt nur die Adressleiste weg, bleibt die Karte liegen
      const { center, screenWidth } = this.viewport, { x, y } = center;
      this.viewport.resize(w, h, worldW, worldH);
      if (w !== screenWidth) this.viewport.moveCenter(x, y);
    });

    this.land = new TerrainLayer(s, CELL, this.app.renderer.name === 'canvas');
    this.clouds = new CloudLayer(this.land.noise, CELL);
    this.clouds.view.renderable = this.app.renderer.name !== 'canvas';
    this.seaLabels.alpha = 0.5;
    if (this.app.renderer.name === 'canvas') this.viewport.addChild(this.land.mesh);
    else { this.landRoot.addChild(this.land.mesh); this.app.stage.addChildAt(this.landView, 0); }
    this.viewport.addChild(this.riverG, this.lakeG, this.scarG, this.frameG, this.seaLabels, this.lifeG, this.laneG, this.roadG, this.trafficG, this.clouds.view, this.riverNames, this.homelandG, this.frontG, this.peakG, this.peakNames, this.townRoot, this.cityG, this.caravanG, this.ringG, this.skyG, this.labels, this.cityLabels, this.armyG, this.selG, this.badges, this.fxG, this.airG, this.markG, this.orbitG);
    this.viewport.addChildAt(this.landLabels, this.viewport.getChildIndex(this.frontG));
    this.viewport.addChildAt(this.brandBox, this.viewport.getChildIndex(this.armyG));
    this.applyQuality();
    this.viewport.fit(true, worldW * 0.86, worldH * 0.6);
    this.viewport.moveCenter(worldW * 0.52, worldH * 0.36);
  }

  // Die Landfläche ist der teuerste Teil des Bildes. Sie wird in ein eigenes Bild gezeichnet und wiederverwendet, solange die Karte steht:
  // Wolken, Wellen und Nacht ziehen so langsam, dass 15 bis 20 neue Stände je Sekunde genügen.
  private landRoot = new Container();
  private landView = new Sprite(Texture.EMPTY);
  private landTex: RenderTexture | null = null;
  private landKey = '';
  private landAt = 0;
  private drawLand(now: number): void {
    const { renderer, screen } = this.app, v = this.viewport;
    if (renderer.name === 'canvas') return;
    const level = gfxLevel(), res = renderer.resolution * (level === 2 ? 1 : LAND_SCALE), w = Math.max(1, Math.ceil(screen.width)), h = Math.max(1, Math.ceil(screen.height));
    const key = `${v.x}|${v.y}|${v.scale.x}|${w}|${h}|${res}|${this.land.version}`;
    if (key === this.landKey && (this.calm.matches || now - this.landAt < LAND_REST[level])) return;
    this.landKey = key; this.landAt = now;
    // Bei neuer Fenstergröße ein neues Bild: Nach `resize` behielte das Sprite die alte Größe, und das Gelände läge gestaucht unter Namen und Truppen
    if (!this.landTex || this.landTex.width !== w || this.landTex.height !== h || this.landTex.source.resolution !== res) {
      const old = this.landTex;
      this.landView.texture = this.landTex = RenderTexture.create({ width: w, height: h, resolution: res, scaleMode: 'linear' });
      old?.destroy(true);
    }
    this.land.mesh.position.set(v.x, v.y); this.land.mesh.scale.set(v.scale.x, v.scale.y);
    renderer.render({ container: this.landRoot, target: this.landTex, clear: true, clearColor: [0, 0, 0, 0] });
  }

  private resolution(): number { return Math.min(gfxLevel() === 2 ? 2 : 1, window.devicePixelRatio || 1); }
  /** Grafikstufe übernehmen (Auflösung, einfacher Shader, weniger Beiwerk). */
  applyQuality(): void {
    const res = this.resolution();
    if (this.app.renderer.resolution !== res) this.app.renderer.resize(this.app.screen.width, this.app.screen.height, res);
    this.low = gfxLevel() === 0; this.bare = gfxBare();
    this.land.simple = this.low;
    this.roadKey = this.cityKey = '-';
  }

  /** Länderwahl am Rechner: Die Karte bleibt rechts neben dem Fenster und unter der Kopfleiste, damit kein Land verdeckt ist. */
  private inset: { left: number; top: number; right?: number } | undefined; // right: so viel verdeckt ein Fenster am rechten Rand (Zuschauen)
  setInset(q: { left: number; top: number; right?: number } | undefined): void {
    if (!q !== !this.inset) { if (q) this.viewport.plugins.remove('clamp'); else this.viewport.clamp(CLAMP); this.zoomRange(!!q); }
    this.inset = q;
  }
  /** Bei der Länderwahl darf die Karte kleiner werden, damit am Tablet die ganze Welt neben das Fenster passt. */
  private zoomRange(all: boolean): void {
    const v = this.viewport;
    v.clampZoom({ minScale: Math.min(v.screenWidth / v.worldWidth, all ? 0.06 : 0.12), maxScale: 6 });
  }
  private holdInset(): void {
    const v = this.viewport, q = this.inset;
    if (!q) return;
    v.position.set(holdSpan(v.x, v.worldWidth * v.scale.x, q.left, v.screenWidth - (q.right ?? 0)), holdSpan(v.y, v.worldHeight * v.scale.y, q.top, v.screenHeight));
  }

  /** Übersicht für die Länderwahl; hochkant füllt die Karte die Höhe, statt als schmaler Streifen zu enden. */
  showWorld(): void {
    const { screenWidth, screenHeight: h, worldWidth: W, worldHeight: H } = this.viewport, q = this.inset, w = screenWidth - (q?.right ?? 0);
    if (q) {
      this.viewport.setZoom(Math.min((w - q.left) / W, (h - q.top) / H) * 0.96, true);
      this.viewport.position.set((q.left + w) / 2 - W * 0.52 * this.viewport.scale.x, (q.top + h) / 2 - H * 0.42 * this.viewport.scale.y); // passt sie nicht ganz hinein, liegt Europa in der Mitte
      this.holdInset();
      return;
    }
    this.viewport.setZoom(Math.max(w / W, h > w ? h / H : 0), true);
    this.viewport.moveCenter(W * 0.52, h > w ? H * 0.5 : H * 0.42);
  }

  /** Bei der Länderwahl stehen noch keine Truppen auf der Karte. */
  hideArmies = false;

  /** Zellindex unter einer Bildschirmposition. */
  cellAt(s: GameState, sx: number, sy: number): number {
    const p = this.viewport.toWorld(sx, sy);
    const x = Math.floor(p.x / CELL), y = Math.floor(p.y / CELL);
    if (x < 0 || y < 0 || x >= s.W || y >= s.H) return -1;
    return y * s.W + x;
  }

  /** busy: Ein Spieltag wird gerade gerechnet. Dann zählt weiter der letzte fertige Tag, sonst würde alles mehrmals je Tag neu gezeichnet. */
  update(s: GameState, selectedArmies: Set<number>, busy = false, full = false): void {
    this.holdInset();
    if (!busy) this.at = { day: s.day, owner: s.ownerVersion, war: s.warVersion, armies: s.armies.length };
    const { at } = this, now = performance.now();
    this.stepZoom(now);
    this.redrawn = full;
    const diploDue = this.timed() ? Math.floor(at.day / 10) !== this.drawnDiplo : this.drawnMode !== this.mode;
    if (this.drawnOwner !== at.owner || this.drawnWar !== at.war || diploDue || this.drawnMode !== this.mode) this.drawTerritory(s);
    if (!busy) {
      let alive = 0;
      for (const c of s.countries) if (c.alive) alive++;
      if (Math.abs(s.day - this.drawnLabels) >= 10 || this.drawnLabels < 0 || alive !== this.labelAlive) {
        // Beim ersten Mal sofort, danach nebenher über einige Bilder verteilt
        const first = this.drawnLabels < 0;
        this.labelAlive = alive; this.drawnLabels = s.day;
        this.labelJob = this.labelParts(s);
        if (first) { for (const _ of this.labelJob) { /* am Stück */ } this.labelJob = null; }
      }
    }
    if (this.labelJob && !this.redrawn) {
      const until = performance.now() + 3;
      while (this.labelJob && performance.now() < until) if (this.labelJob.next().done) this.labelJob = null;
    }
    const time = this.calm.matches ? 0 : (now / 1000) % 9000;
    this.land.time = time; this.land.day = at.day; this.land.towns(s); this.land.night = this.night;
    // Schiffe, Wagen, Wetter und Rauch bewegen sich langsam: gut 30-mal je Sekunde genügt, abwechselnd auf die Bilder verteilt
    const near = this.due(0, now), far = (!near || now - this.turns[1] > 40) && this.due(1, now); // bei wenigen Bildern je Sekunde beides zugleich
    if (near) this.drawSeaLanes(s);
    if (far) this.drawTraffic(s);
    this.drawFrame(s);
    this.drawSeaNames();
    this.scaleLabels();
    this.drawFlora(s);
    this.drawRivers();
    this.drawScars(s);
    this.drawRiverNames();
    if (near) { this.drawSeaLife(); this.drawAir(s); }
    if (far) { this.drawPeaks(s); this.drawWeather(s); }
    this.drawRoads(s);
    this.drawFront(s);
    this.drawLostHome(s);
    this.drawCities(s);
    if (this.townTodo.size) this.buildTowns(full);
    this.drawBrands(s);
    this.drawRings();
    this.drawArmies(s, selectedArmies);
    this.drawFights(s);
    this.drawMarks(s);
    this.drawSpace(s);
    this.drawLand(now);
  }

  private at = { day: 0, owner: -1, war: -1, armies: 0 };
  private redrawn = false; // in diesem Bild wurde schon eine große Ebene neu gezeichnet
  private turns = [0, 0];
  private due(i: number, now: number): boolean {
    if (now - this.turns[i] < 24) return false;
    this.turns[i] = now;
    return true;
  }

  /**
   * Zoomstufe für Ebenen, deren Zeichen am Bildschirm gleich groß bleiben. Beim Zoomen wachsen sie kurz mit der Karte mit
   * und werden erst nach einem spürbaren Schritt oder am Ende der Bewegung neu gezeichnet, nicht in jedem Bild.
   */
  private zoom = 0;
  private zoomSeen = 0;
  private zoomSince = 0;
  private stepZoom(now: number): void {
    const z = this.viewport.scale.x;
    if (z !== this.zoomSeen) { this.zoomSeen = z; this.zoomSince = now; }
    if (z !== this.zoom && (!this.zoom || Math.abs(Math.log(z / this.zoom)) > ZOOM_STEP || now - this.zoomSince > 80)) this.zoom = z;
  }
  /** Länge in Weltkoordinaten, die sich während des Zoomens nicht mit jedem Bild ändert. */
  private steady(v: number): number { return (v * this.viewport.scale.x) / this.zoom; }
  /** Darf eine große Ebene jetzt neu zeichnen? Höchstens eine je Bild und nicht öfter als alle `gap` Millisekunden, es sei denn, es eilt. */
  private slot(last: number, gap: number, urgent = false): boolean {
    if (!urgent && (this.redrawn || performance.now() - last < gap)) return false;
    this.redrawn = true;
    return true;
  }

  /** Ansichten, deren Farben sich mit der Zeit ändern (alle 10 Tage neu). */
  private timed(): boolean { return this.mode === 'diplomacy' || this.mode === 'stability' || this.mode === 'tech' || this.mode === 'leagues' || this.mode === 'might'; }

  /** Fernschlag: Flugbahn vom Startort, dann der Einschlag. shot: kurz vor dem Ziel abgefangen. */
  markBlast(cell: number, kind: StrikeKind, from = -1, shot = false): void {
    const W = this.worldW, [x, y] = center(cell, W);
    let fx = x, fy = y;
    if (from >= 0) { [fx, fy] = center(from, W); if (Math.abs(fx - x) > (W * CELL) / 2) fx += fx < x ? W * CELL : -W * CELL; }
    const flight = from >= 0 && from !== cell ? (kind === 'air' ? 1100 : 1400) : 0;
    this.marks.push({ x, y, fx, fy, flight, t: performance.now(), kind, shot });
    this.onBlast?.(kind, flight, shot);
  }

  /** Nach dem Einschlag bleibt der Boden gezeichnet. flown: Der Flug war auf der Karte zu sehen. */
  scar(s: GameState, cell: number, kind: StrikeKind, flown: boolean): void {
    const [x, y] = center(cell, s.W);
    if (this.scarOf !== s.cities) { this.scars = []; this.scarOf = s.cities; }
    this.scars = this.scars.filter((q) => scarAlpha(q, s.day) > 0 && (q.x !== x || q.y !== y || q.kind !== kind));
    this.scars.push({ x, y, kind, since: s.day, shown: performance.now() + (flown ? 1500 : 0) });
    if (kind !== 'nuke') this.hurt(s, cell, kind, flown);
    else for (const c of s.cities ?? []) { // die Bombe trifft jede Stadt im Umkreis
      const [a, b] = center(c.cell, s.W);
      if (Math.hypot(a - x, b - y) <= NUKE_RADIUS * CELL) this.hurt(s, c.cell, kind, flown);
    }
  }
  private scarOf: GameState['cities'];
  private drawScars(s: GameState): void {
    const now = performance.now(), on = this.scarOf === s.cities && this.scars.length > 0 && (this.mode === 'political' || this.mode === 'terrain') && this.viewport.scale.x > 0.6;
    const list = on ? this.scars.filter((q) => q.shown <= now && scarAlpha(q, s.day) > 0) : [], key = list.length ? `${Math.floor(s.day / 5)}|${list.length}|${list[list.length - 1].x}` : '';
    if (key === this.scarKey) return;
    this.scarKey = key;
    this.scarG.clear();
    const land = (x: number, y: number) => s.terrain[Math.floor(y / CELL) * s.W + ((Math.floor(x / CELL) + s.W) % s.W)] > 0 && !this.onLake(s, x / CELL, y / CELL);
    for (const q of list) drawScar(this.scarG, q, s.day, CELL, NUKE_RADIUS, land);
  }

  /** Raketenstart an der Hauptstadt. */
  markLaunch(cell: number, fail = false): void { const [x, y] = center(cell, this.worldW); this.launches.push({ x, y, t: performance.now(), fail }); }

  /** Starts, Satelliten und Raumstationen aus dem Wettlauf ins All. */
  private drawSpace(s: GameState): void {
    const g = this.orbitG, now = performance.now(), scale = this.viewport.scale.x;
    this.launches = this.launches.filter((m) => now - m.t < LAUNCH_TIME);
    const list = s.space && !this.low && !this.hideArmies ? crafts(s.space.at, s.space.foe < 0 ? 0 : s.space.foeAt) : [];
    if (!list.length && !this.launches.length && !g.visible) return;
    g.clear(); g.visible = list.length + this.launches.length > 0;
    if (list.length) drawOrbit(g, list, this.calm.matches ? 12 : now / 1000, this.worldW * CELL, s.H * CELL, Math.min(1.5, 0.85 + scale * 0.2) / scale);
    for (const m of this.launches) drawLaunch(g, m, this.calm.matches ? 2400 : now - m.t, 1 / scale, Math.min(1.5, 0.8 + scale * 0.3));
  }

  /** Handelswege über See mit fahrenden Frachtern. */
  private drawSeaLanes(s: GameState): void {
    const scale = this.viewport.scale.x, on = !!s.trades?.length && !this.hideArmies && !this.low && scale > 0.2 && this.mode !== 'terrain';
    this.laneG.clear();
    if (!on) return;
    this.seaLanes.update(s);
    drawLanes(this.laneG, this.seaLanes.lanes, 1 / scale, this.calm.matches ? 40 : performance.now() / 1000, this.viewport.getVisibleBounds(), this.worldW * CELL);
  }

  /** Kartenrahmen mit Gradteilung wie auf einer gedruckten Weltkarte. */
  private drawFrame(s: GameState): void {
    const scale = this.viewport.scale.x, b = this.viewport.getVisibleBounds(), beside = b.x < 0 || b.y < 0 || b.x + b.width > s.W * CELL || b.y + b.height > s.H * CELL;
    if (beside && !this.table) this.viewport.addChildAt(this.table = tableTop(s.W * CELL, s.H * CELL), 0);
    if (this.table) this.table.visible = beside;
    if (scale === this.frameZoom) return;
    this.frameZoom = scale;
    const g = this.frameG, W = s.W * CELL, H = s.H * CELL, u = 1 / scale, d = 7 * u;
    g.clear();
    if (scale > 1.2) return; // aus der Nähe ist der Rand nie zu sehen
    for (let i = 0; i < 48; i++) {
      const fill = { color: i % 2 ? IVORY : 0x33475f, alpha: 0.75 };
      g.rect((i * W) / 48, -d, W / 48, d * 0.55).fill(fill).rect((i * W) / 48, H + d * 0.45, W / 48, d * 0.55).fill(fill);
      if (i < 24) g.rect(-d, (i * H) / 24, d * 0.55, H / 24).fill(fill).rect(W + d * 0.45, (i * H) / 24, d * 0.55, H / 24).fill(fill);
    }
    g.rect(0, 0, W, H).stroke({ color: GOLD, width: 1.2 * u, alpha: 0.7 });
  }

  /** Flüsse nur neu zeichnen, wenn sich Zoom oder Ausschnitt spürbar geändert haben. */
  private drawRivers(): void {
    this.riverG.visible = !this.bare; this.riverG.alpha = this.mode === 'political' || this.mode === 'terrain' ? 1 : 0.5;
    this.lakeG.alpha = this.mode === 'political' || this.mode === 'terrain' ? 1 : 0.75;
    const v = this.viewport, scale = v.scale.x, vb = v.getVisibleBounds(), box = this.riverBox;
    const inside = vb.x >= box.x && vb.y >= box.y && vb.x + vb.width <= box.x + box.width && vb.y + vb.height <= box.y + box.height;
    const season = Math.round(this.land.season * 25) / 25; // Seen frieren nach und nach zu
    // Von fern wandert die Nacht über die Seen wie über das Land, alle anderthalb Sekunden ein kleiner Schritt
    const night = this.dusk(scale), time = (performance.now() / 1000) % 9000;
    const lakes = () => { this.lakeTime = time; drawLakes(this.lakeG, (this.lakes ??= lakeShapes(CELL)), scale, this.riverBox, CELL, season, night, time); };
    if (inside && Math.abs(Math.log(scale / (this.riverScale || 1e-9))) < 0.12) {
      // Eine neue Jahreszeit ändert nur die Seen, und auch die nur, wenn dort Eis kommt oder geht
      const ice = season === this.lakeSeason ? this.lakeIce : iceKey((this.lakes ??= lakeShapes(CELL)), box, CELL, season);
      this.lakeSeason = season; // die Dämmerung hängt am Zoom: höchstens alle 0,4 Sekunden nachziehen, nicht in jedem Bild
      if (this.lakeDue || ice !== this.lakeIce || Math.abs(time - this.lakeTime) > (night === this.lakeNight ? (night > 0 ? 1.5 : Infinity) : 0.4)) { this.lakeNight = night; this.lakeIce = ice; this.lakeDue = false; lakes(); }
      return;
    }
    this.lakeNight = night;
    this.lakeSeason = season;
    this.riverScale = scale; this.riverDraw++;
    this.riverBox = { x: vb.x - vb.width * 0.3, y: vb.y - vb.height * 0.3, width: vb.width * 1.6, height: vb.height * 1.6 };
    this.lakeIce = iceKey((this.lakes ??= lakeShapes(CELL)), this.riverBox, CELL, season);
    // Beim Zoomen kommen Seen und Straßen je ein Bild nach den Flüssen dran, damit nicht alles auf einmal anfällt
    if (inside) this.redrawn = this.lakeDue = true; else lakes();
    if (!this.bare) drawRivers(this.riverG, (this.rivers ??= riverLines(CELL)), scale, this.riverBox);
  }

  /** Flussnamen, entlang des Laufs geneigt. Texte entstehen erst, wenn sie zum ersten Mal im Bild sind. */
  private drawRiverNames(): void {
    const v = this.viewport, scale = v.scale.x, box = this.riverNames;
    box.visible = !this.bare && (this.mode === 'political' || this.mode === 'terrain') && scale >= 1.5;
    if (!box.visible) return;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de', vb = v.getVisibleBounds();
    if (this.riverLang !== lang) { this.riverLang = lang; box.removeChildren().forEach((c) => c.destroy()); for (let i = 0; i < RIVER_NAMES.length + LAKE_NAMES.length; i++) box.addChild(new Container()); }
    const lakes = (this.lakes ??= lakeShapes(CELL));
    RIVER_NAMES.forEach(([rank, x, y, turn, de, en], i) => {
      const c = box.children[i], px = x * CELL, py = y * CELL, from = rank <= 3 ? 1.5 : rank <= 5 ? 2 : 2.6;
      c.visible = scale >= from && px > vb.x - 60 && px < vb.x + vb.width + 60 && py > vb.y - 60 && py < vb.y + vb.height + 60;
      if (c.visible && inLake(lakes, px, py)) c.visible = false; // im See steht dessen eigener Name
      if (!c.visible) return;
      if (!c.children.length) {
        const tx = new Text({ text: lang === 'en' ? en : de, style: { fontFamily: MAP_FONT, fontStyle: 'italic', fontSize: 28, fill: 0x1d5a78, letterSpacing: 2.5, stroke: { color: 0xf4efe3, width: 5, join: 'round', alpha: 0.55 } } });
        tx.anchor.set(0.5, 1.12);
        c.addChild(tx); c.position.set(px, py); c.rotation = turn;
      }
      c.scale.set((0.46 * Math.min(1.35, 0.8 + 0.12 * scale)) / scale);
      c.alpha = Math.min(1, (scale - from) / 0.4 + 0.2);
    });
    // Seenamen stehen im Wasser und erscheinen, sobald sie hineinpassen
    LAKE_NAMES.forEach(([x, y, turn, long, de, en], i) => {
      const c = box.children[RIVER_NAMES.length + i], px = x * CELL, py = y * CELL, name = lang === 'en' ? en : de, size = 0.42 * Math.min(1.35, 0.8 + 0.12 * scale);
      const fits = (long * CELL * scale) / (name.length * 15.5 * size);
      c.visible = fits > 1 && px > vb.x - 60 && px < vb.x + vb.width + 60 && py > vb.y - 60 && py < vb.y + vb.height + 60;
      if (!c.visible) return;
      if (!c.children.length) {
        const tx = new Text({ text: name, style: { fontFamily: MAP_FONT, fontStyle: 'italic', fontSize: 28, fill: 0xffffff, letterSpacing: 2.5 } });
        tx.anchor.set(0.5);
        c.addChild(tx); c.position.set(px, py); c.rotation = turn;
      }
      c.scale.set(size / scale);
      c.children[0].tint = frozen(90 - (y * 360) / 900, this.lakeSeason) > 0.5 ? 0x24506a : 0xd5e8ee; // auf Eis dunkel
      c.alpha = Math.min(0.9, (fits - 1) / 0.25 + 0.2);
    });
  }

  /** Linienflüge zwischen großen Städten; alle zehn Tage neu geplant, weil Kriege Strecken sperren. */
  private drawAir(s: GameState): void {
    const g = this.airG, scale = this.viewport.scale.x;
    g.clear();
    if (this.low || this.calm.matches || scale < 0.55 || scale > 4 || this.mode !== 'political') return;
    const key = `${Math.floor(s.day / 10)}|${s.cities?.length ?? 0}`;
    if (key !== this.airKey) {
      this.airKey = key;
      const n = s.countries.length;
      this.air = airways(s, (c) => s.countries.some((o) => o.alive && s.warMatrix[c * n + o.id] === 1));
    }
    drawAirways(g, this.air, CELL, 1 / scale, performance.now() / 1000, Math.min(1.25, 0.75 + scale * 0.2));
  }

  /** Wale und Eisberge, nur aus der Nähe. */
  private drawSeaLife(): void {
    const g = this.lifeG, scale = this.viewport.scale.x;
    g.clear();
    if (this.low || scale < SEA_ZOOM || (this.mode !== 'political' && this.mode !== 'terrain')) return;
    const vb = this.viewport.getVisibleBounds(), u = Math.min(1.5, 0.75 + scale * 0.13) / scale, t = this.calm.matches ? 2.6 : performance.now() / 1000;
    const each = (lat: number, lon: number, draw: (x: number, y: number) => void) => {
      const [cx, cy] = seaAt(lat, lon, this.worldW), x = cx * CELL, y = cy * CELL;
      if (x > vb.x - 40 && x < vb.x + vb.width + 40 && y > vb.y - 40 && y < vb.y + vb.height + 40) draw(x, y);
    };
    BERGS.forEach(([lat, lon, size], i) => each(lat, lon, (x, y) => drawBerg(g, x, y, u * size, i, t)));
    WHALES.forEach(([lat, lon], i) => each(lat, lon, (x, y) => drawWhale(g, x, y, u, i, t)));
  }

  /** Wie stark die Nacht auf der Karte zu sehen ist; aus der Nähe bleibt es hell. */
  private dusk(scale: number): number {
    const q = Math.min(1, Math.max(0, (scale * CELL - 9) / 11));
    return this.night && !this.low && !this.calm.matches && this.mode === 'political' ? 1 - q * q * (3 - 2 * q) : 0;
  }
  private lit = false;
  onThunder?: () => void;
  onBlast?: (kind: StrikeKind, flight: number, shot: boolean) => void;
  /** Was gerade im Bild ist, für den Umgebungsklang. */
  sight(s: GameState): Sight {
    const vb = this.viewport.getVisibleBounds(), scale = this.viewport.scale.x, N = 6;
    const land = [0, 0, 0, 0, 0]; // Zellen je Geländeart, siehe relief
    let sea = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = Math.floor((vb.x + (vb.width * (i + 0.5)) / N) / CELL), y = Math.floor((vb.y + (vb.height * (j + 0.5)) / N) / CELL);
      if (y < 0 || y >= s.H) continue;
      const cell = y * s.W + (((x % s.W) + s.W) % s.W);
      if (s.terrain[cell]) land[s.relief?.[cell] ?? 0]++; else sea++;
    }
    const inside = (x: number, y: number) => x > vb.x && x < vb.x + vb.width && y > vb.y && y < vb.y + vb.height;
    const rain = this.low || this.mode !== 'political' || !this.clouds.view.renderable ? [] : showers(performance.now() / 1000, s.day, s.W, s.H).filter((q) => q.sky !== 'snow' && inside(q.x * CELL, q.y * CELL)).map((q) => q.force);
    const at = (x: number, y: number) => inside((x + 0.5) * CELL, (y + 0.5) * CELL), mx = (vb.x + vb.width / 2) / CELL, my = (vb.y + vb.height / 2) / CELL;
    let people = 0, herd: FaunaKind | '' = '', best = Infinity;
    if (scale > 2.5) for (const c of s.cities ?? []) if (c.pop > people && at(c.cell % s.W, Math.floor(c.cell / s.W))) people = c.pop;
    if (this.fauna?.view.visible) for (const h of this.fauna.list) { const d = Math.hypot(h.x - mx, h.y - my); if (d < best && at(h.x, h.y)) { best = d; herd = h.kind; } }
    return { scale, green: land[0] / (N * N), desert: land[2] / (N * N), jungle: land[3] / (N * N), lat: 90 - (my * 360) / s.W, season: this.land.season, people, herd, sea: sea / (N * N), rain: Math.max(0, ...rain), fights: s.armies.filter((a) => a.battle && inside(((a.cell % s.W) + 0.5) * CELL, (Math.floor(a.cell / s.W) + 0.5) * CELL)).length };
  }

  /** Regen, Schnee und Gewitter aus der Nähe; in den Datenansichten bleibt der Himmel klar. */
  private drawWeather(s: GameState): void {
    const g = this.skyG, scale = this.viewport.scale.x, near = Math.min(1, (scale - 0.9) / 0.4);
    g.clear();
    if (this.low || near <= 0 || this.mode !== 'political' || !this.clouds.view.renderable) { this.clouds.show([], 0); return; }
    const vb = this.viewport.getVisibleBounds(), t = this.calm.matches ? 31 : performance.now() / 1000, pad = 8 * CELL;
    const list = showers(t, s.day, s.W, s.H).filter((q) => q.x * CELL > vb.x - pad && q.x * CELL < vb.x + vb.width + pad && q.y * CELL > vb.y - pad && q.y * CELL < vb.y + vb.height + pad)
      .slice(0, SKIES).map((q) => ({ ...q, force: q.force * near }));
    if (list.some((q) => flashes(q, t))) { if (!this.lit) this.onThunder?.(); this.lit = true; } else this.lit = false;
    const dusk = this.dusk(scale), time = t % 9000;
    this.clouds.show(list.map((q) => ({ x: q.x, y: q.y, force: q.force, art: flashes(q, t) ? 3 : { rain: 0, snow: 1, thunder: 2 }[q.sky], night: dusk && dusk * nightAt(q.x / s.W, 90 - (q.y / s.H) * 180, this.land.season, time) })), time);
    for (const q of list) drawShower(g, q, CELL, Math.min(1.5, 0.7 + scale * 0.12) / scale, t);
  }

  /** Berühmte Berge und rauchende Vulkane, nur aus der Nähe. */
  private plant(s: GameState): void {
    if (!this.flora) { this.flora = floraLayer(s, CELL); this.flora.view.visible = false; this.viewport.addChildAt(this.flora.view, this.viewport.getChildIndex(this.riverG)); }
  }
  /** Bewuchs: steht fest auf der Karte, hier ändert sich nur, wie kräftig er zu sehen ist. */
  private drawFlora(s: GameState): void {
    const scale = this.viewport.scale.x, on = !this.bare && scale > FLORA_ZOOM && this.mode === 'political' && this.app.renderer.name !== 'canvas';
    if (on) this.plant(s);
    if (!this.flora) return;
    this.flora.view.visible = on;
    if (on) this.flora.winter(this.land.season);
    this.flora.view.alpha = Math.min(1, (scale - FLORA_ZOOM) / 0.5) * 0.92;
    this.drawFauna(s, scale);
  }
  private settle(s: GameState): void {
    if (!this.fauna) { this.fauna = faunaLayer(s, CELL); this.fauna.view.visible = false; this.viewport.addChildAt(this.fauna.view, this.viewport.getChildIndex(this.riverG) + 1); }
  }
  /** Welche Tiere stehen hier? Nur, solange sie zu sehen sind. */
  herdAt(cell: number): FaunaKind | null {
    if (!this.fauna?.view.visible || cell < 0) return null;
    const x = (cell % this.worldW) + 0.5, y = Math.floor(cell / this.worldW) + 0.5;
    return this.fauna.list.find((h) => Math.abs(h.x - x) <= 2.5 && y - h.y < 1.2 && h.y - y < 2.2)?.kind ?? null;
  }
  /** Tierherden: rund 12 Bilder in der Sekunde reichen für ihren Gang. */
  private drawFauna(s: GameState, scale: number): void {
    const on = !this.low && this.flora!.view.visible && scale > FAUNA_ZOOM, now = performance.now();
    if (on) this.settle(s);
    if (!this.fauna) return;
    this.fauna.view.visible = on;
    if (!on) return;
    this.fauna.view.alpha = Math.min(1, (scale - FAUNA_ZOOM) / 0.3);
    if (now - this.strolled < 80) return;
    this.strolled = now;
    this.fauna.move(this.calm.matches ? 9 : now / 1000);
  }

  private peakSide = new Map<number, { key: string; side: number }>();
  /** Wo der Name eines Gipfels am wenigsten verdeckt: 0 rechts, 1 links, 2 darüber. Städte und Ländernamen zählen; für Zoomstufe und Woche gemerkt. */
  private peakRoom(s: GameState, i: number, x: number, y: number, u: number, w: number, h: number): number {
    const key = `${this.viewport.scale.x.toFixed(2)}:${this.drawnLabels}:${w.toFixed(1)}`, old = this.peakSide.get(i);
    if (old?.key === key) return old.side;
    const k = 1 / this.viewport.scale.x, spots = [[x + 13 * u + w / 2, y - 14 * u], [x - 13 * u - w / 2, y - 14 * u], [x, y - 34 * u]], cost = [0, 0.5, 0.75];
    const hit = (cx: number, cy: number, cw: number, ch: number, weight: number): void => spots.forEach(([px, py], n) => { if (Math.abs(px - cx) < (w + cw) / 2 && Math.abs(py - cy) < (h + ch) / 2) cost[n] += weight; });
    for (const c of s.cities ?? []) { const cx = ((c.cell % s.W) + 0.5) * CELL, cy = (Math.floor(c.cell / s.W) + 0.5) * CELL; if (Math.abs(cx - x) < w + 60 * k && Math.abs(cy - y) < 90 * k) hit(cx, cy + 6 * k, 46 * k, 56 * k, 2); } // Bild, Name und Armee darunter
    for (const tx of this.labelPool) if (tx.visible && tx.renderable) hit(tx.x, tx.y, tx.width, tx.height * 0.7, 1);
    const side = cost.indexOf(Math.min(...cost));
    this.peakSide.set(i, { key, side });
    return side;
  }
  private drawPeaks(s: GameState): void {
    const g = this.peakG, names = this.peakNames, scale = this.viewport.scale.x, on = !this.bare && scale >= PEAK_ZOOM && (this.mode === 'political' || this.mode === 'terrain');
    g.clear();
    g.visible = names.visible = on;
    if (!on) return;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de', vb = this.viewport.getVisibleBounds(), u = Math.min(1.5, 0.75 + scale * 0.13) / scale, t = this.calm.matches ? 0 : performance.now() / 1000;
    PEAKS.forEach(([, , fire, de, en], i) => {
      const [cx, cy] = peakAt(i, this.worldW), x = cx * CELL, y = cy * CELL, seen = x > vb.x - 60 && x < vb.x + vb.width + 60 && y > vb.y - 60 && y < vb.y + vb.height + 90;
      let tx = names.children[i] as Text | undefined;
      if (!tx) { tx = new Text({ text: '', style: { fontFamily: MAP_FONT, fontStyle: 'italic', fontSize: 28, fill: IVORY, stroke: { color: INK, width: 6, join: 'round' } } }); tx.anchor.set(0, 0.5); names.addChild(tx); }
      tx.visible = seen && scale >= PEAK_NAME_ZOOM;
      if (!seen) return;
      const word = lang === 'en' ? en : de;
      if (tx.text !== word) tx.text = word;
      tx.scale.set(0.5 / scale);
      if (tx.visible) { const side = this.peakRoom(s, i, x, y, u, tx.width, tx.height); tx.anchor.x = side === 2 ? 0.5 : side; tx.position.set(side === 2 ? x : x + (side ? -13 : 13) * u, y - (side === 2 ? 34 : 14) * u); }
      drawPeak(g, x, y, u, fire, t);
    });
  }

  /** Lastwagen und Kolonnen auf den Straßen, bewegt und nur aus der Nähe. */
  private drawTraffic(s: GameState): void {
    const g = this.trafficG, scale = this.viewport.scale.x;
    g.clear();
    this.caravanG.clear();
    if (s.road && !this.low && scale > 0.9) drawCaravan(this.caravanG, s, CELL, 1 / scale, this.calm.matches ? 40 : performance.now() / 1000);
    if (!this.roads || this.low || scale <= TRAFFIC_ZOOM || this.mode === 'resources' || this.mode === 'terrain') return;
    const n = s.countries.length, busy = new Map<number, boolean>();
    const war = (x: number, y: number) => {
      const o = s.owner[Math.floor(y / CELL) * s.W + Math.floor(x / CELL)];
      if (o === NONE) return false;
      let w = busy.get(o);
      if (w === undefined) { w = false; for (let i = 0; i < n && !w; i++) w = !!s.warMatrix[o * n + i]; busy.set(o, w); }
      return w;
    };
    drawTraffic(g, this.roads, 1 / scale, this.calm.matches ? 40 : performance.now() / 1000, this.viewport.getVisibleBounds(), war, (x, y) => this.onLake(s, x / CELL, y / CELL));
  }

  /** Offenes Wasser eines Sees an dieser Stelle (in Zellen)? Über Eis fahren Wagen und Truppen selbst. */
  private onLake(s: GameState, x: number, y: number): boolean {
    return frozen(90 - (y * 360) / s.W, this.land.season) < 0.6 && inLake((this.lakes ??= lakeShapes(CELL)), x * CELL, y * CELL);
  }

  /** Flüsse, Seen, Straßen und Brücken in ruhigen Momenten vorbereiten, damit das erste Hineinzoomen nicht hängt. */
  warm(s: GameState): void {
    const jobs = [() => { if (!this.bare && this.app.renderer.name !== 'canvas') this.plant(s); }, () => { if (!this.bare && this.app.renderer.name !== 'canvas') this.settle(s); }, () => { this.rivers ??= riverLines(CELL); }, () => { this.lakes ??= lakeShapes(CELL); }, () => { if (s.cities) this.roads ??= roadNet(s, CELL); }, () => { if (this.roads) this.crossed(); }, () => { if (this.roads) this.spans(); }];
    const later = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    const next = () => { jobs.shift()?.(); if (jobs.length) later(next); };
    later(next);
  }
  private crossed(): NonNullable<MapView['ferries']> {
    return (this.ferries ??= new Map((this.roads ?? []).map((r, i) => [i, crossings((this.lakes ??= lakeShapes(CELL)), r)] as const).filter(([, c]) => c)));
  }
  private spans(): NonNullable<MapView['bridges']> {
    return (this.bridges ??= bridges((this.rivers ??= riverLines(CELL)), this.roads ?? []).filter(([x, y]) => !inLake((this.lakes ??= lakeShapes(CELL)), x, y)));
  }

  /** Straßen zwischen benachbarten Städten, einmal berechnet. */
  private drawRoads(s: GameState): void {
    const scale = this.viewport.scale.x, on = !!s.cities && scale >= ROAD_ZOOM && !this.bare && this.mode !== 'resources';
    // Straßen folgen dem Ausschnitt und der Zoomstufe der Flüsse
    const key = on ? String(this.riverDraw) : '';
    if (key === this.roadKey || (key && this.roadKey && this.redrawn)) return;
    if (key) this.redrawn = true;
    this.roadKey = key;
    const g = this.roadG;
    g.clear();
    if (!on) return;
    this.roads ??= roadNet(s, CELL);
    const u = 1 / scale, a = Math.min(1, (scale - ROAD_ZOOM) / 0.8), box = this.riverBox;
    const near = (x: number, y: number, pad = 0) => x > box.x - pad && x < box.x + box.width + pad && y > box.y - pad && y < box.y + box.height + pad;
    const ferries = this.crossed();
    const seen = this.roads.map((r, i) => ({ r, over: ferries.get(i) })).filter(({ r: [x, y] }) => near(x, y, 26 * CELL)), roads = seen.filter((q) => !q.over).map((q) => q.r);
    const parts = seen.flatMap((q) => q.over ?? []);
    for (const [color, width, alpha] of [[INK, 3.4, 0.2], [0xe9dfc6, 1.5, 0.42]] as const) {
      for (const [x0, y0, mx, my, x1, y1] of roads) g.moveTo(x0, y0).quadraticCurveTo(mx, my, x1, y1);
      for (const { wet, pts } of parts) if (!wet) { g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); }
      g.stroke({ color, width: width * u, alpha: alpha * a, cap: 'round' });
    }
    // Über einen See führt eine gestrichelte Fährlinie
    let dashes = 0;
    for (const { wet, pts } of parts) if (wet) for (let i = 0; i + 3 < pts.length; i += 4) { g.moveTo(pts[i], pts[i + 1]).lineTo(pts[i + 2], pts[i + 3]); dashes++; }
    if (dashes) g.stroke({ color: 0xd5e8ee, width: 1.1 * u, alpha: 0.5 * a });
    if (scale < 1.8) return;
    // Brücken: Fahrbahn mit zwei hellen Geländern
    const l = 6 * u, h = 2.3 * u, fade = Math.min(1, (scale - 1.8) / 0.5);
    const spans = this.spans().filter(([x, y, , rank]) => scale > FROM[rank] * 1.15 && near(x, y));
    for (const [x, y, q] of spans) { const c = Math.cos(q) * l, d = Math.sin(q) * l; g.moveTo(x - c, y - d).lineTo(x + c, y + d); }
    g.stroke({ color: INK, width: 6.4 * u, alpha: 0.85 * fade });
    for (const [x, y, q] of spans) { const c = Math.cos(q) * l, d = Math.sin(q) * l; g.moveTo(x - c, y - d).lineTo(x + c, y + d); }
    g.stroke({ color: 0xb9ad94, width: 4.4 * u, alpha: fade });
    for (const [x, y, q] of spans) for (const k of [-1, 1]) { const c = Math.cos(q), d = Math.sin(q), a0 = x - d * h * k * 0.75, b0 = y + c * h * k * 0.75; g.moveTo(a0 - c * l, b0 - d * l).lineTo(a0 + c * l, b0 + d * l); }
    g.stroke({ color: IVORY, width: 1.1 * u, alpha: fade });
  }

  /** Gräben und Trichter entlang der Fronten, nur aus der Nähe. */
  private drawFront(s: GameState): void {
    const scale = this.viewport.scale.x, on = scale > 2.2 && !this.low && s.wars.length > 0 && this.mode !== 'resources';
    const vb = on ? this.viewport.getVisibleBounds() : null, pad = vb ? Math.max(vb.width, vb.height) * 0.3 : 0, pan = this.steady(pad) * 0.6;
    const key = vb ? `${this.zoom}|${this.at.owner}|${this.at.war}|${Math.round(vb.x / pan)}|${Math.round(vb.y / pan)}` : '';
    if (key === this.frontKey || !this.slot(this.frontAt, 400, !key || !this.frontKey)) return;
    this.frontAt = performance.now();
    this.frontKey = key;
    this.frontG.clear();
    if (vb) drawTrenches(this.frontG, s, { x: vb.x - pad, y: vb.y - pad, width: vb.width + pad * 2, height: vb.height + pad * 2 }, scale, CELL, (x, y) => inLake((this.lakes ??= lakeShapes(CELL)), x, y));
  }

  /** Im Exil: die besetzte Heimat umranden. Das Kernland wird höchstens einmal im Monat neu gelesen. */
  private drawLostHome(s: GameState): void {
    const month = s.exile && s.player >= 0 ? Math.floor(s.day / 30) : -1, step = Math.round(Math.log(this.zoom || 1) / 0.22), key = month < 0 ? '' : `${s.player}|${step}|${month}`; // Strichstärke in groben Stufen: beim Zoomen nicht bei jedem Bild neu
    if (key === this.homelandKey) return;
    this.homelandKey = key;
    this.homelandG.clear();
    if (month < 0) { this.homeland = []; this.homelandDay = -1; return; }
    if (month !== this.homelandDay || !this.homeland.length) { this.homelandDay = month; this.homeland = outlines(Array.from(s.landCells).filter((i) => s.core[i] === s.player), s.W); }
    drawHomeland(this.homelandG, this.homeland, CELL, Math.exp(step * 0.22), GOLD, INK);
  }

  /** Reichweitenkreise für die Zielwahl (Radius in Zellen). */
  setRings(rings: { cell: number; r: number }[]): void { this.rings = rings; this.ringScale = -1; }
  private drawRings(): void {
    const scale = this.viewport.scale.x;
    if (scale === this.ringScale) return;
    this.ringScale = scale;
    const g = this.ringG, W = this.worldW;
    g.clear();
    for (const q of this.rings) g.circle(((q.cell % W) + 0.5) * CELL, (Math.floor(q.cell / W) + 0.5) * CELL, q.r * CELL).fill({ color: GOLD, alpha: 0.05 }).stroke({ color: GOLD, width: 1.5 / scale, alpha: 0.8 });
  }

  citiesVisible(): boolean { return this.viewport.scale.x >= CITY_ZOOM; }
  /** Gezeichnete Stadt auf oder direkt neben einer Zelle, sonst -1. */
  cityNear(s: GameState, cell: number): number {
    const min = minCityPop(this.viewport.scale.x), x = cell % s.W, y = Math.floor(cell / s.W);
    let best = -1;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (y + dy < 0 || y + dy >= s.H || (this.viewport.scale.x > 1.4 && (dx || dy))) continue;
      const i = cityAt(s, (y + dy) * s.W + ((x + dx + s.W) % s.W));
      if (i < 0 || s.owner[s.cities![i].cell] !== s.owner[cell]) continue;
      const c = s.cities![i];
      if (c.pop < min && c.grow === undefined && s.countries[s.owner[c.cell]]?.capital !== c.cell) continue;
      if (best < 0 || (!dx && !dy) || c.pop > s.cities![best].pop) best = i;
      if (!dx && !dy) return i;
    }
    return best;
  }

  /** Städte (Punkt, Hauptstadt mit Ring, Festung mit Quadrat, Baustelle gelb) und Rohstoffvorkommen. */
  /** Firmenlogos auf der Karte: groß am Sitz, klein an der Hauptstadt eines Landes mit Filiale. */
  private drawBrands(s: GameState): void {
    const box = this.brandBox, scale = this.viewport.scale.x, W = s.W;
    box.visible = !!s.firms?.length && !!s.cities && scale >= SKYLINE_ZOOM && !this.bare && this.mode === 'political';
    if (!box.visible) return;
    const key = s.firms!.map((f) => `${f.kind}${f.name}${f.city}>${f.out.map((o) => `${o}@${s.countries[o].capital}`)}`).join('|');
    if (key !== this.brandKey) {
      this.brandKey = key;
      box.removeChildren().forEach((c) => c.destroy());
      const used = new Map<number, number>();
      for (const f of s.firms!) for (const [cell, big] of [[s.cities![f.city]?.cell ?? -1, true], ...f.out.map((o) => [s.countries[o].capital, false])] as [number, boolean][]) {
        if (cell < 0) continue;
        const n = used.get(cell) ?? 0, sp = new Sprite(Texture.EMPTY); used.set(cell, n + 1);
        sp.anchor.set(0.5); sp.position.set(((cell % W) + 0.5) * CELL, (Math.floor(cell / W) + 0.5) * CELL);
        const slot = new Container({ children: [sp] }); box.addChild(slot);
        sp.label = `${big ? 1 : 0}${n}`;
        void brandTexture(f).then((tx) => { if (!sp.destroyed) { sp.texture = tx; sp.scale.set(1); } });
      }
    }
    const u = Math.min(1.5, 0.8 + 0.12 * scale) / scale;
    for (const slot of box.children) {
      const sp = slot.children[0] as Sprite, px = (sp.label[0] === '1' ? 21 : 17) * u, n = Number(sp.label.slice(1));
      sp.setSize(px); slot.position.set((27 + n * 20) * u, -12 * u);
    }
  }

  private markAt = ''; private mark = 0;
  /** Kennzahl der Städte, höchstens alle 5 Tage oder nach einer Eroberung neu gerechnet. */
  private townMark(s: GameState, view = '', seen?: (cell: number) => boolean): number {
    const at = `${this.at.owner}|${Math.floor(this.at.day / 5)}|${s.scenarioId}|${view}`;
    if (at !== this.markAt || this.cityKey.length < 2) { this.markAt = at; this.mark = cityMark(s, seen); }
    return this.mark;
  }
  private showTown(s: GameState, c: City, x: number, y: number, u: number, cap: boolean, own: number, wonders: readonly string[] | undefined, site: boolean): void {
    const young = isYoung(c), hurt = this.hurtOf(s, c.cell), works = this.rebuilding(s, c.cell);
    const key = young ? `neu${foundStage(c)}|${own}` : `${bornName(c)}|${Math.round(Math.sqrt(c.pop) / 2)}|${cap}|${own}|${wonders?.join() ?? ''}|${site}|${hurt.toFixed(2)}|${works}|${!!c.job}|${c.b.factory ?? 0}.${c.b.university ?? 0}.${c.b.airbase ?? 0}.${c.b.port ?? 0}.${c.b.fort ?? 0}`;
    let t = this.towns.get(c.cell);
    if (!t) {
      if (this.towns.size >= 220) for (const [k, old] of this.towns) if (!old.g.visible) { old.g.destroy(); this.towns.delete(k); this.townTodo.delete(k); }
      this.towns.set(c.cell, (t = { g: new Graphics(), key: '' })); this.townRoot.addChild(t.g); t.g.zIndex = y; // südliche Städte stehen vorn
    }
    if (t.key !== key) {
      t.key = key; const { g } = t;
      this.townTodo.set(c.cell, () => {
        g.clear();
        if (young) drawBuildSite(g, 0, 0, TOWN_U, foundStage(c), own); else drawCityscape(g, c, 0, 0, TOWN_U, cap, own, wonders, site, hurt, works);
      });
    }
    t.g.visible = true; t.g.position.set(x, y); t.g.scale.set(u / TOWN_U);
  }

  private buildTowns(all: boolean): void {
    const until = performance.now() + (all ? 1e9 : 3);
    for (const [cell, draw] of this.townTodo) { this.townTodo.delete(cell); draw(); if (performance.now() > until) break; }
  }

  private drawCities(s: GameState): void {
    const scale = this.viewport.scale.x, W = s.W;
    const show = !!s.cities && scale >= CITY_ZOOM, dep = !!s.deposits && (this.mode === 'resources' || scale >= 1.1);
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de';
    // Neu nur, wenn sich an den Städten etwas geändert hat, oder beim Zoomen
    const skyline = show && scale >= SKYLINE_ZOOM && !this.bare;
    const vb = skyline ? this.viewport.getVisibleBounds() : null, pad = vb ? Math.max(vb.width, vb.height) * 0.3 : 0, pan = this.steady(pad) * 0.6;
    const seen = vb ? (cell: number) => { const x = ((cell % W) + 0.5) * CELL, y = (Math.floor(cell / W) + 0.5) * CELL; return x > vb.x - pad && x < vb.x + vb.width + pad && y > vb.y - pad && y < vb.y + vb.height + pad; } : undefined;
    const drk = s.cities && dragonHere(s) ? `d${s.dragon!.kind ?? 0}${s.dragon!.job ? s.dragon!.job.act + (s.dragon!.job.act === 'guard' ? 0 : s.day) : ''}${s.countries[s.player].capital}` : '', ufo = s.cities && alienHere(s) ? `u${s.alien!.cell}` : '', fair = s.cities && (s.bazaar?.lot || s.bazaar?.arts) ? `b${s.bazaar.lot ? s.countries[s.player].capital : ''}.${(s.bazaar.arts ?? []).map((a) => a.cell + (s.owner[a.cell] === s.player ? '+' : '')).join()}` : '', wish = s.cities && meteorOn(s) ? `m${s.meteor!.cell}.${Math.round(Math.max(0, ...s.meteor!.work!.map((w) => w[1])))}` : '', gale = s.cities && stormOn(s) ? `w${stormCell(s)}.${s.storm!.at}.${s.storm!.path!.length}.${Math.round(stormSize(s))}` : '', corsair = s.cities && (pirateHere(s) || piratePal(s)) ? `k${s.pirate!.cell ?? 'p' + pirateHome(s)}.${s.pirate!.sail ? '' : s.pirate!.opts?.join() ?? ''}.${s.pirate!.trap ?? ''}.${!!s.pirate!.hunt}.${s.pirate!.card === 'won'}` : '', hill = s.cities && (grumHere(s) || grumPal(s)) ? `g${s.grum!.cell ?? 'z' + s.countries[s.player].capital}.${s.grum!.to ?? ''}.${s.grum!.rest ?? ''}.${(s.grum!.mad ?? 0) > 45}` : '', plots = s.cities && (s.broker?.card === 'list' || s.broker?.card === 'deal') ? `${s.broker.card}${s.broker.list?.join()}.${s.broker.pick ?? ''}.${s.ownerVersion}` : '', trip = s.voyage?.path && s.cities ? `${s.voyage.path.join('.')}.${s.voyage.to ?? ''}.${voyagePart(s, s.voyage)}.${s.voyage.card ?? ''}` : '', hunt = s.thief?.path && s.cities ? `${s.thief.path.join('.')}.${s.thief.to ?? ''}.${voyagePart(s, s.thief)}.${s.thief.card ?? ''}.${s.thief.opts?.join()}` : '';
    const key = show || dep || trip || hunt || plots || ufo || hill || gale || wish || corsair || fair || drk || s.road || s.beach || s.polar ? `${drk}|${fair}|${gale}|${wish}|${corsair}|${hill}|${ufo}|${plots}|${trip}|${hunt}|${s.polar ? `${s.polar.phase}${s.polar.pick ?? ''}${s.polar.at}.${s.polar.foeAt}` : ''}|${s.beach ? `${s.beach.spots.map((x) => x.cell).join('.')}.${s.beach.at}.${s.beach.feint}.${s.beach.ids ? 1 : 0}` : ''}|${s.road ? `${s.road.path.join('.')}.${s.road.built}.${roadOpen(s)}` : ''}|${this.zoom}|${mapUi}|${this.townMark(s, vb ? `${Math.round(vb.x / pan)}.${Math.round(vb.y / pan)}` : '', seen)}|${s.founded ?? 0}|${s.bases?.length ?? 0}|${s.walls?.map((w) => w.cells.length + '.' + w.works.length).join() ?? ''}|${this.mode}|${s.player}|${skyline ? this.hurtKey(s) : ''}${vb ? `|${Math.round(vb.x / pan)}|${Math.round(vb.y / pan)}` : ''}` : '';
    if (key !== this.cityKey && this.slot(this.cityAt, 400, !key || this.cityKey.length < 2)) {
      this.cityKey = key; this.cityAt = performance.now();
      const g = this.cityG, u = mapUi / scale;
      g.clear();
      for (const x of this.towns.values()) x.g.visible = false;
      if (dep) for (const [r, cell] of s.deposits!) {
        const x = ((cell % W) + 0.5) * CELL, y = (Math.floor(cell / W) + 0.5) * CELL, q = (this.mode === 'resources' ? 6 : 4) * u, c = RES_COLORS[r];
        if (vb && !isCity(s, cell) && scale > 2) { if (x > vb.x - pad && x < vb.x + vb.width + pad && y > vb.y - pad && y < vb.y + vb.height + pad) drawDeposit(g, r, x, y, u * (0.75 + scale * 0.26)); continue; }
        resourceSign(g, r, x, y, q).fill({ color: (c[0] << 16) | (c[1] << 8) | c[2] }).stroke({ color: 0xffffff, width: u, alpha: 0.9 });
      }
      if (dep && hasStraits(s)) for (const id of STRAIT_IDS) {
        // Meerenge: zwei Ufer und der Durchgang; Gold gehört uns, Rot ist für uns gesperrt
        const cell = STRAITS[id].cell, x = ((cell % W) + 0.5) * CELL, y = (Math.floor(cell / W) + 0.5) * CELL, q = 7 * u;
        const st = s.player >= 0 && straitOwner(s, id) === s.player ? 'mine' : s.player >= 0 && isShut(s, id, s.player) ? 'shut' : 'open', col = st === 'mine' ? GOLD : st === 'shut' ? 0xe0604c : IVORY;
        if (vb && scale > 2) { drawStrait(g, id, st, x, y, u * (0.75 + scale * 0.26), CELL); continue; }
        g.circle(x, y, q).fill({ color: INK, alpha: 0.85 }).stroke({ color: col, width: 1.6 * u });
        g.moveTo(x - q * 0.36, y - q * 0.6).lineTo(x - q * 0.36, y + q * 0.6).moveTo(x + q * 0.36, y - q * 0.6).lineTo(x + q * 0.36, y + q * 0.6).stroke({ color: col, width: 1.6 * u });
      }
      if (show) {
        const min = minCityPop(scale), home = !vb && !this.bare && scale >= HOME_SKYLINE, wonders = vb || home ? wonderSites(s) : new Map<City, string[]>();
        for (const c of s.cities!) {
          const o = s.owner[c.cell], cap = o !== NONE && s.countries[o].capital === c.cell;
          if (c.pop < min && !cap && c.grow === undefined) continue;
          const x = ((c.cell % W) + 0.5) * CELL, y = (Math.floor(c.cell / W) + 0.5) * CELL;
          const q = (c.pop >= 5000 ? 3 : 2.2) * u;
          const mine = o === s.player;
          const own = mine ? GOLD : IVORY;
          if (mine && c.role && ROLE_RANGE[c.role]) {
            const r = (ROLE_RANGE[c.role] + 0.5) * CELL, cos = Math.max(0.2, Math.cos((0.5 - (Math.floor(c.cell / W) + 0.5) / s.H) * Math.PI));
            g.ellipse(x, y, r / cos, r).fill({ color: GOLD, alpha: 0.05 }).stroke({ color: GOLD, width: 1.2 * u, alpha: roleActive(s, c) ? 0.6 : 0.25 });
          }
          if (vb) {
            if (x > vb.x - pad && x < vb.x + vb.width + pad && y > vb.y - pad && y < vb.y + vb.height + pad) this.showTown(s, c, x, y, u * (0.85 + scale * 0.22 + Math.max(0, scale - 3) * 0.24), cap, own, wonders.get(c), cap && !!s.countries[o].wonder);
            continue;
          }
          if (home && mine) { this.showTown(s, c, x, y, u * (0.85 + scale * 0.22), cap, own, wonders.get(c), cap && !!s.countries[o].wonder); continue; }
          if (c.b.fort) { // Sternschanze um den Ort, je Ausbaustufe kräftiger
            const r = (cap ? 7.6 : 6) * u + (c.b.fort - 1) * 0.7 * u;
            g.star(x, y, 8, r, r * 0.76).fill({ color: INK, alpha: 0.42 }).stroke({ color: own, width: (0.7 + 0.25 * c.b.fort) * u, alpha: 0.9, join: 'miter' });
          }
          if (cap) g.star(x, y, 5, q * 2.3, q * 1.05).fill({ color: own }).stroke({ color: INK, width: 1.2 * u });
          else g.circle(x, y, q).fill({ color: mine && c.job ? GOLD : IVORY }).stroke({ color: INK, width: 1.2 * u });
        }
      }
      if (s.polar && s.polar.phase !== 'offer') drawPolar(g, s, u);
      if (s.road) drawRoute(g, s, u);
      if (trip) drawVoyage(g, s, u, s.voyage!);
      if (plots) drawPlots(g, s, u);
      if (fair) drawBazaar(g, s, u);
      if (wish) drawMeteor(g, s, u);
      if (gale) drawStorm(g, s, u);
      if (corsair) drawPirate(g, s, u);
      if (hill) drawGrum(g, s, u);
      if (ufo) drawUfo(g, s, u);
      if (drk) drawDragon(g, s, u);
      if (hunt) { if (s.thief!.card === 'trail') drawHides(g, s, u); drawVoyage(g, s, u, s.thief!, true); }
      if (s.beach) drawBeaches(g, s, u);
      if (show || dep) for (const w of s.walls ?? []) if (vb && skyline) drawWorks(g, s, w, CELL, (x, y) => x > vb.x - pad && x < vb.x + vb.width + pad && y > vb.y - pad && y < vb.y + vb.height + pad); else drawWall(g, s, w, u);
      if (show || dep) for (const b of s.bases ?? []) {
        // Stützpunkt im Ausland: Fähnchen neben der Stadt, blass bis er fertig ist
        const cell = s.cities![b.city].cell, m = u * (skyline ? 1.3 + scale * 0.25 : 1.3), x = ((cell % W) + 0.5) * CELL + 9 * m, y = (Math.floor(cell / W) + 0.5) * CELL + 2 * m, alpha = b.ready <= s.day ? 1 : 0.5;
        if (skyline) { drawBase(g, x + 16 * m, y - 1 * m, m, b.ready <= s.day); continue; }
        g.moveTo(x, y).lineTo(x, y - 17 * m).stroke({ color: INK, width: 3 * m, alpha }).moveTo(x, y).lineTo(x, y - 17 * m).stroke({ color: IVORY, width: 1.3 * m, alpha });
        g.poly([x, y - 17 * m, x + 11 * m, y - 13 * m, x, y - 9 * m]).fill({ color: GOLD, alpha }).stroke({ color: INK, width: m, alpha });
      }
    }
    const far = scale < CITY_NAME_ZOOM; // noch weit weg: nur die größten eigenen Städte tragen Namen, passend zu ihren Stadtbildern
    const names = show && (!far || (!this.bare && scale >= HOME_SKYLINE && s.player >= 0));
    const b = names ? this.viewport.getVisibleBounds() : null;
    const step = 120 / this.zoom;
    const nameKey = b ? `${far ? s.cities!.reduce((n, c) => n + (s.owner[c.cell] === s.player ? 1 : 0), 0) : ''}|${lang}|${mapUi}|${s.scenarioId}|${s.cities?.length ?? 0}|${this.zoom}|${Math.round(b.x / step)}|${Math.round(b.y / step)}` : '';
    if (nameKey === this.cityNameKey) return;
    this.cityNameKey = nameKey;
    let k = 0;
    if (b) {
      const min = minCityPop(scale);
      const seat = s.player >= 0 ? s.countries[s.player].capital : -1; // die eigene Hauptstadt hat immer Vorrang
      const vis = s.cities!.filter((c) => { const x = (c.cell % W) * CELL, y = Math.floor(c.cell / W) * CELL; return (c.pop >= min || c.grow !== undefined || c.cell === seat) && (!far || s.owner[c.cell] === s.player) && x > b.x - step && x < b.x + b.width + step && y > b.y - step && y < b.y + b.height + step; })
        .sort((p, q) => (q.cell === seat ? 1e9 : q.pop) - (p.cell === seat ? 1e9 : p.pop)).slice(0, far ? 14 : MAX_CITY_NAMES);
      const boxes: [number, number, number][] = [], wanted = new Set(vis.map((c) => c[lang]));
      for (const c of vis) {
        const x = ((c.cell % W) + 0.5) * CELL, y = (Math.floor(c.cell / W) + 0.5) * CELL + (13 * mapUi + nameDrop(scale)) / scale;
        const w = (c[lang].length * 6 * mapUi) / scale;
        if (boxes.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 + 4 / scale && Math.abs(q[1] - y) < (13 * mapUi) / scale)) continue;
        boxes.push([x, y, w]);
        // Schon beschriftete Texte behalten ihre Stadt, sonst müsste beim Schieben jeder Name neu gezeichnet werden
        let at = this.cityPool.findIndex((q, i) => i >= k && q.text === c[lang]);
        if (at < 0) at = this.cityPool.findIndex((q, i) => i >= k && !wanted.has(q.text));
        let tx = this.cityPool[at];
        if (tx) { this.cityPool[at] = this.cityPool[k]; this.cityPool[k] = tx; }
        else {
          tx = new Text({ text: '', style: { fontFamily: FONT, fontWeight: '600', fontSize: 12, fill: IVORY, stroke: { color: INK, width: 3, join: 'round' } } });
          tx.anchor.set(0.5); if (mapUi > 1) tx.resolution = 2; // sonst unscharf
          this.cityPool.push(tx);
          [this.cityPool[k], this.cityPool[this.cityPool.length - 1]] = [tx, this.cityPool[k]];
          this.cityLabels.addChild(tx);
        }
        tx.visible = true;
        if (tx.text !== c[lang]) tx.text = c[lang];
        tx.scale.set((mapUi * (1 + Math.max(0, scale - 3) * 0.08)) / scale);
        tx.position.set(x, y);
        this.cityX[k] = x; this.cityY[k] = y;
        k++;
      }
    }
    for (; k < this.cityPool.length; k++) this.cityPool[k].visible = false;
    if (this.home && this.home.w <= HOME_CELLS * CELL && this.homeTwin !== this.namedTwin()) this.labelZoom = -1;
  }

  private homeTwin = false;
  /** Steht der Name des Zwergstaats schon als Name seiner Hauptstadt da? „Singapur“ unter „Singapur“ wäre doppelt. */
  private namedTwin(): boolean {
    const name = this.home?.tx.text.toUpperCase();
    return !!name && this.cityPool.some((q) => q.visible && q.text.toUpperCase() === name);
  }

  /**
   * Städtenamen weichen Truppenschildern aus: erst über die Stadt, und wenn es auch dort eng ist, ganz weg.
   * Stehen sie auf einem Ländernamen, rücken sie ebenfalls über die Stadt, sofern dort Platz ist; sonst bleiben sie stehen.
   */
  private dodgeNames(spots: number[], scale: number): void {
    const lift = (30 * mapUi + nameDrop(scale) * 2 + (scale > SKYLINE_ZOOM ? 16 : 0)) / scale;
    const names = this.cityPool.filter((tx) => tx.visible), W = names.map((tx) => tx.width / 2), h = (6 * mapUi) / scale, placed: number[] = [];
    const army = (x: number, y: number, w: number) => { for (let k = 0; k < spots.length; k += 3) if (Math.abs(spots[k] - x) < w + spots[k + 2] * 1.1 && Math.abs(spots[k + 1] - y) < h + spots[k + 2] * 0.75) return true; return false; };
    names.forEach((tx, i) => { tx.x = this.cityX[i]; }); // seit dem letzten Mal vielleicht zur Seite gerückt
    const lands: number[] = [];
    for (const tx of this.labelPool) if (tx.visible && tx.renderable) lands.push(tx.x, tx.y, tx.width * 0.5, tx.height * 0.3);
    const far = scale < CITY_NAME_ZOOM, clear = (x: number, y: number, w: number) => !far || !land(x, y, w); // aus der Ferne geht der Ländername vor
    const land = (x: number, y: number, w: number) => { for (let k = 0; k < lands.length; k += 4) if (Math.abs(lands[k] - x) < w + lands[k + 2] && Math.abs(lands[k + 1] - y) < h + lands[k + 3]) return true; return false; };
    const move = names.map((tx, i) => army(tx.x, this.cityY[i], W[i])), up = names.map((tx, i) => !move[i] && land(tx.x, this.cityY[i], W[i]));
    const put = (i: number, y: number) => { names[i].y = y; names[i].renderable = true; placed.push(names[i].x, y, W[i]); };
    names.forEach((_, i) => { if (!move[i] && !up[i]) put(i, this.cityY[i]); }); // wer frei steht, behält seinen Platz
    names.forEach((tx, i) => {
      if (!up[i]) return;
      const y = this.cityY[i] - lift;
      let free = !army(tx.x, y, W[i]) && !land(tx.x, y, W[i]);
      for (let k = 0; free && k < placed.length; k += 3) if (Math.abs(placed[k] - tx.x) < placed[k + 2] + W[i] && Math.abs(placed[k + 1] - y) < h * 2.1) free = false;
      for (let k = i + 1; free && k < names.length; k++) if (up[k] && Math.abs(names[k].x - tx.x) < W[k] + W[i] && Math.abs(this.cityY[k] - y) < h * 2.1) free = false; // die dürfen noch stehen bleiben
      if (free || !far) put(i, free ? y : this.cityY[i]); else tx.renderable = false;
    });
    names.forEach((tx, i) => {
      if (!move[i]) return;
      const y = this.cityY[i] - lift;
      let free = !army(tx.x, y, W[i]) && clear(tx.x, y, W[i]);
      for (let k = 0; free && k < placed.length; k += 3) if (Math.abs(placed[k] - tx.x) < placed[k + 2] + W[i] && Math.abs(placed[k + 1] - y) < h * 2.1) free = false;
      if (free) { put(i, y); return; }
      // Über und unter der Stadt ist es eng: neben das Stadtbild, links oder rechts
      const near = 13 * mapUi / scale, side = this.cityY[i] - near * 1.35;
      for (const x of [this.cityX[i] - W[i] - near, this.cityX[i] + W[i] + near]) {
        if (army(x, side, W[i]) || !clear(x, side, W[i])) continue;
        let ok = true;
        for (let k = 0; ok && k < placed.length; k += 3) if (Math.abs(placed[k] - x) < placed[k + 2] + W[i] && Math.abs(placed[k + 1] - side) < h * 2.1) ok = false;
        if (ok) { tx.x = x; put(i, side); return; }
      }
      tx.renderable = false;
    });
  }

  /** Kurzer Ring am Marschziel als Rückmeldung auf einen Befehl. */
  markTarget(cell: number, W = this.worldW): void {
    this.marks.push({ x: ((cell % W) + 0.5) * CELL, y: (Math.floor(cell / W) + 0.5) * CELL, t: performance.now() });
  }

  /** „Auf der Karte zeigen“: Ein goldener Ring umkreist den Ort einige Sekunden. Es gibt immer nur einen. */
  pointAt(cell: number): void {
    const [x, y] = center(cell, this.worldW);
    this.marks = this.marks.filter((q) => !q.point);
    this.marks.push({ x, y, t: performance.now(), point: true });
  }

  /** Eine Stadt wechselt im Krieg den Besitzer: Seine Fahne steigt auf. Hauptstädte bekommen eine größere. */
  markFlag(s: GameState, cell: number, by: number, big = false): void {
    const [x, y] = center(cell, s.W);
    this.marks = this.marks.filter((q) => q.flag === undefined || q.x !== x || q.y !== y);
    this.marks.push({ x, y, t: performance.now(), flag: tint(s.countries[by].color, 0.92), tag: s.countries[by].tag, big });
  }

  /** Zellen, die der Spieler in der Einführung finden soll: Ein goldener Ring bleibt dort, bis er getippt hat. */
  beacons: readonly { cell: number; army?: number }[] = [];
  /** Wie Gefechte eigener Armeen stehen: Pfeil neben dem Schild. */
  courses: ReadonlyMap<number, 'good' | 'bad'> = new Map();
  /** Goldener Ring mit laufender Welle, r in Bildpunkten. */
  private ring(x: number, y: number, r: number, alpha: number, now: number): void {
    const g = this.markG, scale = this.viewport.scale.x, k = (now / 1500) % 1;
    g.circle(x, y, r / scale).stroke({ color: 0x09111d, width: 6 / scale, alpha: 0.5 * alpha }).circle(x, y, r / scale).stroke({ color: GOLD, width: 3 / scale, alpha });
    if (!calmMotion.matches) g.circle(x, y, (r + 26 * k) / scale).stroke({ color: GOLD, width: 2.5 / scale, alpha: (1 - k) * alpha });
  }
  private drawMarks(s: GameState): void {
    if (!this.marks.length && !this.beacons.length && !this.markG.visible) return;
    const now = performance.now();
    this.marks = this.marks.filter((q) => now - q.t < (q.flag !== undefined ? RAISE_TIME : q.kind ? blastTime(q) : q.point ? POINT_TIME : 600));
    const g = this.markG;
    g.clear();
    g.visible = this.marks.length > 0 || this.beacons.length > 0;
    const scale = this.viewport.scale.x;
    for (const b of this.beacons) {
      const a = b.army === undefined ? undefined : s.armies.find((q) => q.id === b.army); // das Schild einer Armee steht neben ihrer Stadt
      const [x, y] = a ? armySpot(s, a, scale) : center(b.cell, this.worldW), r = Math.max(27, a ? armyRadius(a.strength, scale) * scale * 2.3 : 0);
      this.ring(x, y, r, 1, now);
    }
    for (const q of this.marks) {
      if (q.flag !== undefined) { drawRaise(g, q, now - q.t, 1 / scale, Math.min(1.5, 0.75 + scale * 0.3), q.tag ? cloth(q.tag) : undefined); continue; }
      if (q.kind) { drawStrike(g, q, now - q.t, 1 / scale, Math.min(1.6, 0.7 + scale * 0.4)); continue; }
      if (q.point) { this.ring(q.x, q.y, 34, Math.min(1, (POINT_TIME - now + q.t) / 600), now); continue; }
      const k = (now - q.t) / 600;
      g.circle(q.x, q.y, (4 + 14 * k) / Math.sqrt(scale) * 2).stroke({ color: GOLD, width: 2 / scale, alpha: 1 - k });
    }
  }

  /** Gefechte: Mündungsfeuer, Einschläge und Rauch, unabhängig vom Spieltempo. */
  /** Eine eroberte oder umkämpfte Stadt brennt noch einige Tage. */
  burn(s: GameState, cell: number, days: number): void {
    if (this.fireOf !== s.cities) { this.fires.clear(); this.fireOf = s.cities; }
    this.fires.set(cell, Math.max(this.fires.get(cell) ?? 0, s.day + days));
  }
  /** Kriegsschaden an einer Stadt; der schwerere von altem und neuem bleibt. */
  hurt(s: GameState, cell: number, kind: HurtKind, flown = false): void {
    if (!isCity(s, cell)) return;
    if (this.hurtsOf !== s.cities) { this.hurts.clear(); this.hurtsOf = s.cities; }
    const next: Hurt = { kind, since: s.day, shown: performance.now() + (flown ? 1500 : 0) }, old = this.hurts.get(cell);
    if (!old || hurtNow(old, s.day) <= hurtNow(next, s.day)) this.hurts.set(cell, next);
  }
  private hurts = new Map<number, Hurt>();
  private hurtsOf: GameState['cities'];
  private hurtOf(s: GameState, cell: number): number {
    const q = this.hurtsOf === s.cities ? this.hurts.get(cell) : undefined;
    return q && q.shown <= performance.now() ? hurtNow(q, s.day) : 0;
  }
  private rebuilding(s: GameState, cell: number): boolean { return s.day - (this.hurts.get(cell)?.since ?? 0) >= BURN_DAYS; }
  private hurtKey(s: GameState): string {
    let key = '';
    for (const cell of this.hurts.keys()) { const h = this.hurtOf(s, cell); if (h) key += `${cell}:${h}${this.rebuilding(s, cell) ? 'w' : ''},`; }
    return key;
  }
  private drawFires(s: GameState): void {
    const scale = this.viewport.scale.x;
    if (!this.fires.size || this.fireOf !== s.cities || this.low || scale < SKYLINE_ZOOM) return;
    const g = this.fxG, b = this.viewport.getVisibleBounds(), u = Math.min(1.9, 0.85 + scale * 0.22) / scale, W = s.W;
    const now = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.4 : performance.now() / 1000;
    for (const [cell, end] of this.fires) {
      if (s.day >= end) { this.fires.delete(cell); continue; }
      const x = ((cell % W) + 0.5) * CELL, y = (Math.floor(cell / W) + 0.5) * CELL + 2.5 * u;
      if (x < b.x || y < b.y || x > b.x + b.width || y > b.y + b.height) continue;
      const force = Math.min(1, (end - s.day) / 25);
      for (let i = 0; i < 6; i++) { // Rauchfahne, vom Wind nach rechts gezogen
        const k = (now * 0.16 + i / 6) % 1;
        g.circle(x + (-3 + k * 16 + Math.sin(k * 6 + i) * 1.6) * u, y - (8 + k * 30) * u, (2.4 + 6.5 * k) * u).fill({ color: 0x15171d, alpha: 0.5 * (1 - k) * (0.4 + 0.6 * force) });
      }
      for (let i = 0; i < 3; i++) {
        const X = x + (i - 1) * 6.4 * u, h = (6 + 2.2 * Math.sin(now * 9 + i * 2.1) + 1.2 * Math.sin(now * 15 + i)) * u * (0.45 + 0.55 * force), w = 2.3 * u, lean = Math.sin(now * 5 + i) * u, base = y - (i === 1 ? 5 : 2) * u;
        g.moveTo(X - w, base).quadraticCurveTo(X - w * 1.2, base - h * 0.5, X + lean, base - h).quadraticCurveTo(X + w * 1.3, base - h * 0.45, X + w, base).closePath().fill({ color: FIRE });
        g.moveTo(X - w * 0.5, base).quadraticCurveTo(X - w * 0.6, base - h * 0.3, X + lean * 0.5, base - h * 0.58).quadraticCurveTo(X + w * 0.7, base - h * 0.25, X + w * 0.5, base).closePath().fill({ color: 0xffdf9a });
      }
    }
  }
  private drawFights(s: GameState): void {
    const g = this.fxG;
    g.clear();
    this.drawFires(s);
    if (!this.fights.length) return;
    const scale = this.viewport.scale.x, b = this.viewport.getVisibleBounds(), now = performance.now() / 1000;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = 0;
    for (const f of this.fights) {
      if (f.x < b.x || f.y < b.y || f.x > b.x + b.width || f.y > b.y + b.height) continue;
      if (++shown > (this.low ? 12 : 60)) break;
      const u = (f.big ? 1.9 : 1.25) * Math.min(1.15, 0.55 + scale * 0.5) / scale, seed = f.x * 0.37 + f.y * 0.73;
      if (still) { g.star(f.x, f.y, 8, 9 * u, 4 * u).fill({ color: FIRE }).stroke({ color: 0xffd9a0, width: 1.2 * u }); continue; }
      const near = !this.low && scale > 1.1;
      if (near) { // aus der Nähe: verbrannter Boden und Leuchtspuren zwischen den Linien
        if (f.sea) for (let i = 0; i < 5; i++) { // auf See: Wassersäulen und Schaumringe neben den Schiffen
          const v = now * 0.55 + seed + i * 0.37, k = v % 1, n = Math.floor(v) * 5.17 + i * 2.4, x = f.x + Math.sin(n * 5.3) * 26 * u, y = f.y + 9 * u + Math.cos(n * 3.7) * 6 * u;
          g.ellipse(x, y, (3 + 8 * k) * u, (1.3 + 3 * k) * u).stroke({ color: 0xdff0f2, width: 1.1 * u, alpha: 0.75 * (1 - k) });
          if (k > 0.55) continue;
          const h = Math.sin((k / 0.55) * Math.PI) * 15 * u;
          g.poly([x - 2.6 * u, y, x - 1 * u, y - h * 0.7, x, y - h, x + 1 * u, y - h * 0.7, x + 2.6 * u, y]).fill({ color: 0xe9f5f5, alpha: 0.85 });
          g.circle(x - 2.4 * u, y - h * 0.62, 0.8 * u).circle(x + 2.6 * u, y - h * 0.5, 0.8 * u).fill({ color: 0xe9f5f5, alpha: 0.8 });
        }
        else for (let i = 0; i < 5; i++) {
          const n = seed * 3.1 + i * 2.4, x = f.x + Math.sin(n * 5.3) * 15 * u, y = f.y + 5 * u + Math.cos(n * 3.7) * 7 * u;
          g.ellipse(x, y, 4.6 * u, 2.4 * u).fill({ color: 0x140f0c, alpha: 0.3 }).ellipse(x, y + 0.4 * u, 2.4 * u, 1.1 * u).fill({ color: 0x0a0807, alpha: 0.45 });
        }
        for (let i = 0; i < 3; i++) {
          const v = now * (1.9 + i * 0.4) + seed * 2 + i * 0.7, k = v % 1, n = Math.floor(v) * 7.13 + i, dir = Math.floor(v + i) % 2 ? 1 : -1;
          if (k > 0.5) continue;
          const y0 = f.y + Math.sin(n) * 6 * u, x0 = f.x - dir * 17 * u, q = k * 2, x1 = x0 + dir * 34 * u * q, len = 7 * u * dir, dy = Math.sin(n * 2.1) * 5 * u;
          g.moveTo(x1, y0 + dy * q).lineTo(x1 - len, y0 + dy * (q - 0.2)).stroke({ color: 0xffdf9a, width: 1.1 * u, alpha: 0.9 * (1 - q * 0.6), cap: 'round' });
        }
      }
      const far = Math.max(0, Math.min(1, (1.5 - scale) / 0.6));
      if (far > 0) { // aus der Ferne: Feuerschein, bei eigenen Schlachten dazu ein Ring, der sich ausbreitet
        const px = 1 / scale, glow = far * (0.8 + 0.2 * Math.sin(now * 5.3 + seed) * Math.sin(now * 3.1 + seed * 2)), r0 = (f.big ? 26 : 17) * px;
        for (let i = 4; i > 0; i--) g.circle(f.x, f.y, (r0 * i) / 4).fill({ color: i > 2 ? 0xff5a24 : 0xffa040, alpha: 0.13 * glow });
        if (f.big) { const k = (now * 0.45 + seed) % 1; g.circle(f.x, f.y, (12 + 26 * k) * px).stroke({ color: FIRE, width: 2.2 * px, alpha: 0.85 * (1 - k) * far }); }
      }
      const puffs = this.low ? 2 : f.big ? 6 : 4;
      for (let i = 0; i < puffs; i++) {
        const k = (now * 0.22 + seed + i / puffs) % 1, side = i % 2 ? 5 : -5;
        g.circle(f.x + (side + k * 11 + Math.sin(k * 5 + i) * 1.5) * u, f.y - k * (f.big ? 34 : 25) * u, (2.5 + 7 * k) * u).fill({ color: k < 0.15 ? 0x4a3326 : 0x1a1f28, alpha: 0.4 * (1 - k) });
      }
      for (let i = 0; i < 4; i++) {
        const v = now * (1.3 + i * 0.23) + seed + i * 1.7, k = v % 1, n = Math.floor(v) * 12.9898 + i * 78.2;
        const dx = (Math.abs(Math.sin(n) * 437.5) % 1 - 0.5) * 24 * u, dy = (Math.abs(Math.sin(n * 1.7) * 317.3) % 1 - 0.5) * 15 * u;
        if (k > 0.55) continue;
        const q = k / 0.55;
        g.star(f.x + dx, f.y + dy, 7, (3 + 6 * q) * u, (1.5 + 2.4 * q) * u, n).fill({ color: FIRE, alpha: 0.9 * (1 - q) });
        g.circle(f.x + dx, f.y + dy, (3.2 - 2 * q) * u).fill({ color: 0xffe9b8, alpha: 1 - q });
      }
    }
  }

  /** Eine Insel wie Nauru verschwände unter ihrem eigenen Namen: Dann steht er darunter, und ein goldener Ring zeigt das Land. */
  private markHome(zoom: number): void {
    const h = this.home, g = this.homeG.clear();
    if (!h || !h.tx.visible || !mineLabel.get(h.tx) || h.w > HOME_CELLS * CELL) return;
    const wide = h.w * zoom;
    if (h.tx.width * zoom < wide) { h.tx.anchor.y = 0.5; h.tx.position.set(h.x, h.y); return; }
    const ring = Math.max(9, wide * 0.7 + 4) / zoom;
    const near = Math.max(0, Math.min(1, (zoom - HOME_SKYLINE + 0.15) / 0.15)), army = near * ((21 * mapUi + nameDrop(zoom) * 1.25) / zoom + armyRadius(ARMY_SIZE, zoom) * 2.7); // ab hier rückt die Garnison unter die Stadt (armySpot), der Name noch darunter
    h.tx.anchor.y = 0; h.tx.position.set(h.x, h.y + Math.max(ring, army) + 1 / zoom);
    this.homeTwin = this.namedTwin();
    if (this.homeTwin) h.tx.alpha = 0;
    if (wide > 40) { h.tx.alpha = 0; return; } // aus der Nähe genügt der Name der Hauptstadt; der große Name läge im Nachbarland
    g.circle(h.x, h.y, ring).stroke({ color: INK, alpha: 0.55, width: 4 / zoom }).circle(h.x, h.y, ring).stroke({ color: GOLD, alpha: 0.95, width: 1.75 / zoom });
  }

  /** Begrenzt die Bildschirmgröße der Ländernamen, damit sie beim Hineinzoomen nicht die Nachbarn überdecken. */
  private scaleLabels(): void {
    const zoom = this.viewport.scale.x, dark = this.mode === 'leagues' || this.dusk(zoom) > 0.5; // dark: Nacht über der Karte oder das graue Land der Bündnisansicht
    if (zoom === this.labelZoom && this.drawnLabels === this.labelsScaledFor && dark === this.labelDark) return;
    this.labelDark = dark;
    this.labelZoom = zoom;
    this.labelsScaledFor = this.drawnLabels;
    // Eine neue Schriftstufe kostet spürbar Zeit: beim Zoomen gar nicht, danach wenige Namen je Bild. Neue Namen bekommen ihre Schrift sofort.
    let fresh = performance.now() - this.zoomSince < 80 ? 0 : 6, waits = false;
    const shown: Text[] = [];
    // Zuerst die Namen im Bild, damit nach dem Umschalten der Ansicht keine alten Farben stehen bleiben
    const vb = this.viewport.getVisibleBounds(), inView = (tx: Text) => tx.x > vb.x && tx.x < vb.x + vb.width && tx.y > vb.y && tx.y < vb.y + vb.height;
    const near: Text[] = [], rest: Text[] = [];
    for (const tx of this.labelPool) if (tx.visible) (inView(tx) ? near : rest).push(tx);
    for (const tx of near.concat(rest)) {
      // Schrift in Bildschirmgröße rastern (drei Stufen) und nur verkleinern, damit sie in jeder Zoomstufe scharf ist
      const tiny = this.home?.tx === tx && this.home.w <= HOME_CELLS * CELL && this.home.w * zoom <= 40; // der Name steht unter dem Land auf fremdem Grund (markHome): klein und hell
      const onScreen = Math.max(mineLabel.get(tx) ? 12 : 0, Math.min(tiny ? 17 : MAX_LABEL_PX, (labelSize.get(tx) ?? 10) * zoom));
      let raster = onScreen <= 12 ? 12 : onScreen <= 22 ? 22 : MAX_LABEL_PX;
      // Aus der Ferne zieht die Nacht über die Karte: Namen hell mit dunklem Schein, das eigene Land klein geschrieben in Gold, damit man es auf der Weltkarte findet.
      // Aus der Nähe stehen sie dunkel mit hellem Schein wie auf gedruckten Karten.
      const bright = (tiny || onScreen <= 15) && (mineLabel.get(tx) ?? false), pale = !bright && dark && !(this.mode === 'leagues' && inLeague.get(tx));
      if (bright) raster = 22; // der Rand soll die feinen Striche der kleinen Schrift nicht zudecken
      const look = `${raster}|${bright}|${dark}|${pale}`, old = labelLook.get(tx);
      if (old !== undefined && old !== look && onScreen >= MIN_LABEL_PX && fresh-- <= 0) { raster = Number(tx.style.fontSize); waits = true; }
      else if (old !== look) {
        labelLook.set(tx, look);
        tx.style.fontSize = raster; tx.style.letterSpacing = raster * 0.1;
        tx.style.fill = bright ? (dark ? 0xffe6a3 : IVORY) : pale ? IVORY : INK;
        tx.style.dropShadow = bright ? { color: INK, alpha: 0.9, blur: 5, distance: 0, angle: 0 } : { color: pale ? INK : IVORY, alpha: pale ? 0.75 : 0.8, blur: raster * 0.18, distance: 0, angle: 0 };
        tx.style.stroke = { color: INK, width: bright ? 3 : 0, join: 'round' };
      }
      tx.scale.set(onScreen / raster / zoom);
      tx.alpha = bright ? 1 : 0.94 - (pale ? 0.22 : 0.2) * Math.max(0, Math.min(1, (zoom - 0.45) / 0.75)); // nah treten sie hinter Städte und Truppen zurück
      tx.renderable = onScreen >= MIN_LABEL_PX || (mineLabel.get(tx) ?? false);
      if (tx.renderable) shown.push(tx);
    }
    if (waits) this.labelsScaledFor = -2;
    this.markHome(zoom);
    // Überlappende Namen ausblenden; größere Länder (größere Schrift) haben Vorrang.
    // Das eigene Land steht immer da.
    shown.sort((a, b) => Number(mineLabel.get(b) ?? false) - Number(mineLabel.get(a) ?? false)
      || Number(b.style.fontSize) * b.scale.x - Number(a.style.fontSize) * a.scale.x);
    const boxes: number[] = [];
    for (const tx of shown) {
      const x = tx.x, y = tx.y + (0.5 - tx.anchor.y) * tx.height, w0 = tx.width * 0.53, h0 = tx.height * 0.38, px = Number(tx.style.fontSize) * tx.scale.x * zoom;
      tx.renderable = false;
      for (const q of [1, 0.75]) { // passt der Name nicht neben die Nachbarn, dann kleiner, erst danach gar nicht
        if (q < 1 && px * q < MIN_LABEL_PX) break;
        const w = w0 * q, h = h0 * q;
        let free = true;
        for (let k = 0; k < boxes.length && free; k += 4) free = Math.abs(x - boxes[k]) >= w + boxes[k + 2] || Math.abs(y - boxes[k + 1]) >= h + boxes[k + 3];
        if (!free) continue;
        if (q < 1) tx.scale.set(tx.scale.x * q);
        tx.renderable = true;
        boxes.push(x, y, w, h);
        break;
      }
    }
  }

  /** Bildschirmhöhe, auf der ein Bild von `size` Punkten mit dem Fuß bei x, y über einem Ländernamen steht statt darauf. */
  aboveName(x: number, y: number, size: number): number {
    const k = this.viewport.scale.x;
    for (const tx of this.labelPool) {
      if (!tx.visible || !tx.renderable) continue;
      const q = this.viewport.toScreen(tx.x, tx.y), h = tx.height * 0.36 * k;
      if (Math.abs(q.x - x) < tx.width * 0.5 * k + size * 0.4 && y > q.y - h && y - size < q.y + h) return q.y - h - 4;
    }
    return y;
  }

  /** Armeen beim nächsten Bild neu zeichnen (z. B. nach einem Befehl im Pausenmodus). */
  invalidateArmies(): void {
    this.armyKey = '';
  }

  invalidate(): void {
    this.drawnOwner = -1;
    this.armyKey = '';
    this.drawnLabels = -1;
    this.cityKey = '-';
    this.cityNameKey = '-';
  }

  /** Übergibt Besitz, Farben und Kriege an den Shader. Ändert sich nur Besitz, werden nur die betroffenen Zellen neu berechnet. */
  private drawTerritory(s: GameState): void {
    // Diplomatische Karte: Beziehungen ändern sich langsam, alle 10 Tage neu einfärben
    const diplo = this.timed() ? Math.floor(this.at.day / 10) : -1;
    const all = this.drawnWar !== this.at.war || this.drawnOwner < 0; // Kriege ändern auch, was als besetzt gilt
    if (all || this.drawnSel !== this.selectedCountry || this.drawnPlayer !== s.player || this.drawnMode !== this.mode || this.drawnDiplo !== diplo) {
      const special = modeLook(s, this.mode);
      this.land.setLook(s, { colors: special ?? s.countries.map((c) => c.color), fronts: !special && this.mode !== 'terrain', terrain: this.mode === 'terrain', selected: this.selectedCountry, player: s.player });
    }
    if (all || this.drawnOwner !== this.at.owner) this.land.setCells(s, all);
    this.drawnMode = this.mode;
    this.drawnDiplo = diplo;
    this.drawnOwner = this.at.owner;
    this.drawnWar = this.at.war;
    this.drawnSel = this.selectedCountry;
    this.drawnPlayer = s.player;
  }

  /** Namen der Meere, kursiv und zurückhaltend wie auf gedruckten Karten. */
  private drawSeaNames(): void {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de', scale = this.viewport.scale.x;
    if (this.seaLang !== lang) {
      this.seaLang = lang;
      for (const box of [this.seaLabels, this.landLabels]) box.removeChildren().forEach((c) => c.destroy());
      const W = this.worldW;
      for (const [lat, lon, size, de, en] of SEAS) {
        const tx = new Text({ text: lang === 'en' ? en : de, style: { fontFamily: MAP_FONT, fontStyle: 'italic', align: 'center', fontSize: size, fill: 0x9cc3d2, letterSpacing: size * 0.16 } });
        tx.anchor.set(0.5);
        tx.position.set(((lon + 180) / 360) * W * CELL, ((90 - lat) / 180) * (W / 2) * CELL);
        labelSize.set(tx, size);
        this.seaLabels.addChild(tx);
      }
      for (const [lat, lon, size, turn, de, en] of LANDS) {
        const tx = new Text({ text: lang === 'en' ? en : de, style: { fontFamily: MAP_FONT, fontStyle: 'italic', align: 'center', fontSize: size, fill: 0x4a2a16, letterSpacing: size * 0.16, dropShadow: { color: IVORY, alpha: 0.7, blur: 4, distance: 0, angle: 0 } } });
        tx.anchor.set(0.5); tx.rotation = (turn * Math.PI) / 180;
        tx.position.set(((lon + 180) / 360) * W * CELL, ((90 - lat) / 180) * (W / 2) * CELL);
        labelSize.set(tx, size);
        this.landLabels.addChild(tx);
      }
    }
    this.landLabels.visible = this.mode === 'terrain';
    this.labels.alpha = this.mode === 'terrain' ? 0.45 : 1; // Ländernamen treten hinter die Landschaft zurück
    for (const c of [...this.seaLabels.children, ...(this.landLabels.visible ? this.landLabels.children : [])] as Text[]) {
      const full = (labelSize.get(c) ?? 20) * scale, land = c.parent === this.landLabels, on = Math.min(land ? 30 : 60, full); // aus der Nähe nicht größer; Landschaften bleiben hinter Städten und Armeen zurück
      if (land) c.alpha = 0.8;
      c.visible = on >= 9 && full < 320;
      if (!c.visible) continue;
      const raster = on <= 16 ? 16 : on <= 32 ? 32 : 60; // wie bei den Ländern: in Bildschirmgröße rastern, sonst wird die Schrift unscharf
      if (c.style.fontSize !== raster) { c.style.fontSize = raster; c.style.letterSpacing = raster * 0.16; }
      c.scale.set(on / raster / scale);
    }
  }

  private labelJob: Generator<void, void> | null = null;
  private *labelParts(s: GameState): Generator<void, void> {
    let k = 0;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de', towns = new Map<number, number[]>(); // Städte je Land, ihnen weicht der Name aus
    for (const q of s.cities ?? []) { const o = s.owner[q.cell], l = towns.get(o); if (l) l.push(q.cell); else towns.set(o, [q.cell]); }
    const put = (c: number, x: number, y: number, w: number, part: boolean) => {
      const name = countryName(s.countries[c], lang).toLocaleUpperCase(lang);
      const len = Math.max(4, name.length), most = Math.max(10, Math.min(part ? 34 : 90, (w * CELL * 0.9) / len * 1.22));
      const fit = (room: number) => Math.max(part ? 6 : 10, most * 0.62, Math.min(most, (room * CELL) / (len * GLYPH))); // Schriftgröße, die in eine Zeile dieser Breite passt
      const [lx, ly, size] = labelSpot(s, c, x, y, w, len, towns.get(c) ?? [], fit);
      let tx = this.labelPool[k];
      if (!tx) {
        tx = new Text({ text: '', style: { fontFamily: MAP_FONT, fill: INK, align: 'center' } });
        tx.anchor.set(0.5);
        tx.alpha = 0.86;
        this.labelPool.push(tx);
        this.labels.addChild(tx);
        if (!this.homeG.parent) this.labels.addChildAt(this.homeG, 0);
      }
      tx.visible = true;
      if (tx.text !== name) tx.text = name;
      if (labelSize.get(tx) !== size) { labelSize.set(tx, size); this.labelZoom = -1; }
      mineLabel.set(tx, c === s.player && !part);
      inLeague.set(tx, !!s.leagues?.some((l) => l.members.includes(c)));
      tx.position.set(lx * CELL, ly * CELL); tx.anchor.y = 0.5;
      if (c === s.player && !part) { this.home = { tx, x: x * CELL, y: y * CELL, w: Math.max(1, w) * CELL }; if (this.home.w <= HOME_CELLS * CELL) this.labelZoom = -1; }
      k++;
    };
    const at = new Map<number, { x: number; y: number }>(); // wo der Hauptname steht
    for (const c of s.countries) {
      const st = s.stats[c.id];
      if (!c.alive || st.labelCells < (c.id === s.player ? 1 : 12)) continue; // das eigene Land behält seinen Namen, auch als kleiner Rest
      const m = labelArea(s, c.id, st.labelX, st.labelY, st.labelW);
      put(c.id, m.x, m.y, m.w, false);
      // Dänemarks Name steht auf Grönland. Kopenhagen liegt einen halben Erdteil weiter: Dort steht er noch einmal klein
      if (s.owner[c.capital] === c.id && cellDistance(Math.floor(m.y) * s.W + Math.floor(m.x), c.capital, s.W) > Math.max(60, m.w * 0.6)) put(c.id, (c.capital % s.W) + 0.5, Math.floor(c.capital / s.W) + 0.5, 16, true);
      at.set(c.id, m);
      yield;
    }
    const parts = conquests(s, at);
    yield;
    for (const q of parts) { put(q.c, q.x, q.y, q.w, true); yield; }
    for (; k < this.labelPool.length; k++) this.labelPool[k].visible = false;
    this.labelsScaledFor = -2;
  }

  private drawArmies(s: GameState, sel: Set<number>): void {
    // Armeen bewegen sich nur mit dem Spieltag: neu zeichnen nur bei neuem Tag, Zoom oder Auswahl.
    // Gezeichnet wird nur, was im Bild liegt (mit Rand, damit Schieben nicht jedes Mal neu zeichnet).
    this.armyG.visible = this.badges.visible = !this.hideArmies;
    const vb = this.viewport.getVisibleBounds(), pad = Math.max(vb.width, vb.height) * 0.35, step = this.steady(pad) * 0.7;
    // Im schnellen Lauf und beim Zoomen reichen neun neue Stände je Sekunde; Auswahl und Schwenk wirken sofort
    const look = `${Math.round(vb.x / step)}|${Math.round(vb.y / step)}|${this.selectedCountry}|${[...sel].join(',')}`, key = `${this.at.day}|${this.zoom}|${this.at.armies}|${look}`;
    if (key === this.armyKey || !this.slot(this.armyAt, 110, !this.armyKey || look !== this.armyLook)) return;
    this.armyKey = key; this.armyLook = look; this.armyAt = performance.now();
    const g = this.armyG;
    g.clear();
    this.selG.clear();
    const W = s.W;
    const scale = this.viewport.scale.x;
    // Stapel: mehrere Armeen eines Landes auf derselben Zelle bekommen eine Zahl
    const stacks = new Map<string, number>();
    for (const a of s.armies) { const k = `${a.owner}|${a.cell}|${a.next}`; stacks.set(k, (stacks.get(k) ?? 0) + 1); }
    let badge = 0;
    const spots: number[] = [];
    const marches = new Set<string>(); // gleicher Weg: nur ein Pfeil
    const crowd = new Crowd();
    // Wer zählt für den Spieler? Nachbarn, Verbündete, das angetippte Land. Alle anderen stehen klein und blass, damit Ländernamen lesbar bleiben.
    const p = s.player, near = p < 0 ? null : new Set([p, this.selectedCountry, ...s.stats[p].neighbors, ...alliesOf(s, p)]);
    if (scale > 2.4 && !this.low) for (const a of s.armies) {
      const [x, y] = armySpot(s, a, scale);
      if (x > vb.x - pad && x < vb.x + vb.width + pad && y > vb.y - pad && y < vb.y + vb.height + pad) crowd.plate(x, y, armyRadius(a.strength, scale));
    }
    for (const a of s.armies) {
      const [x, y] = armySpot(s, a, scale);
      const close = a.owner === s.player || a.battle || (s.player >= 0 && !!s.warMatrix[s.player * s.countries.length + a.owner]);
      const aside = !close && !!near && scale < 2.4 && !near.has(a.owner);
      const veil = aside && !sel.has(a.id) ? Math.max(0, Math.min(1, (scale - (a.rest ? 0.95 : 0.65)) / 0.3)) : 1; // von Weitem gar nicht: Dutzende winzige Schilder verdecken nur Länder und Namen, Ruhende kommen zuletzt
      if (!veil) continue;
      const r = armyRadius(a.strength, scale) * (aside ? 0.72 : 1) * (close ? 1 : Math.max(0.7, Math.min(1, 0.7 + (scale - 0.4) * 0.5))); // aus der Ferne treten unbeteiligte Truppen zurück, eigene und feindliche bleiben groß
      if (!sel.has(a.id) && (x < vb.x - pad || x > vb.x + vb.width + pad || y < vb.y - pad || y > vb.y + vb.height + pad)) continue;
      const mine = a.owner === s.player;
      // Weltübersicht: nur eigene Truppen, Kriegsgegner und laufende Gefechte
      if (scale < 0.3 && !mine && !a.battle && !(s.player >= 0 && s.warMatrix[s.player * s.countries.length + a.owner])) continue;
      const alpha = (a.retreating ? 0.55 : a.rest ? 0.7 : 1) * (aside ? 0.6 * veil : 1); // blass: auf dem Rückzug oder in der Kaserne
      spots.push(x, y, r);
      if (!mine && a.op?.id === 'ambush' && !a.battle && !sel.has(a.id)) { if (scale > 0.3) bush(g, x, y, r * 0.95, true); continue; }
      // Aus der Nähe stehen Figuren neben dem Schild, im Gefecht zum Gegner gewandt; ein Stapel zeigt sie einmal
      if (scale > 2.4 && !this.low && (stacks.get(`${a.owner}|${a.cell}|${a.next}`) ?? 1) > 0) {
        const to = a.next >= 0 ? a.next : a.cell, foe = a.battle ? s.armies.find((b) => b.battle && b.owner !== a.owner && Math.abs((b.cell % W) - (a.cell % W)) < 2 && Math.abs(Math.floor(b.cell / W) - Math.floor(a.cell / W)) < 2) : undefined;
        const face = ((foe ? foe.cell : to) % W) < a.cell % W ? -1 : 1;
        if (a.rest && a.kind !== 'fleet') camp(g, x, y + r * 1.5, r, tint(s.countries[a.owner].color, 0.78));
        else {
          const wet = (c: number) => !s.terrain[c] || this.onLake(s, (c % W) + 0.5, Math.floor(c / W) + 0.5);
          // Eine Garnison am Seeufer steht an Land, auch wenn ihre Zelle zum See zählt
          const way = a.next < 0 && s.terrain[a.cell] ? 'land' : wayOf(a, wet), afloat = way !== 'land' || a.kind === 'fleet';
          drawTroops(g, a, x, y + r * 0.95, r, (0.7 + scale * 0.22 + Math.max(0, scale - 3) * 0.1) / scale, tint(s.countries[a.owner].color, 0.78), ARMY_SIZE, face, !!foe, way, a.kind === 'fleet' && a.next < 0 ? seaSide(s.terrain, a.cell, W) : 1, (fx, fy, half) => wet(Math.floor(fy / CELL) * W + ((Math.floor(fx / CELL) % W) + W) % W) === afloat && crowd.take(fx, fy, half, x, y)); // Schiffe bleiben im Wasser, Soldaten an Land
        }
      }
      unitCounter(g, a, x, y, r, s.countries[a.owner].color, mine, alpha, r * scale);
      if (a.op?.id === 'ambush') bush(g, x, y, r, false);
      // Kaserne: ein Zelt sitzt auf dem Schild
      if (a.rest && mine && a.kind !== 'fleet' && scale > 0.25) tent(g, x - r * 0.9, y - r * 0.92, r * 0.62, 0xe9dfc6);
      // Gemerkte Gruppe: goldene römische Zahl links am Schild
      if (mine && s.squads && r * scale >= 6) { const q = s.squads.findIndex((l) => l.includes(a.id)); if (q >= 0) numeral(g, x - r * 1.72, y + r * 0.1, r * 0.76, q); }
      // Gefecht: Pfeil nach oben, wo der Gegner wohl zuerst weicht, nach unten, wo es für uns schlecht steht
      const course = mine && a.battle && r * scale >= 6 ? this.courses.get(a.id) : undefined;
      if (course) { const d = course === 'good' ? -1 : 1, ax = x + r * 1.95, ay = y + r * 0.1, q = r * 0.62; g.poly([ax, ay + d * q, ax + q * 0.95, ay - d * q * 0.1, ax + q * 0.38, ay - d * q * 0.1, ax + q * 0.38, ay - d * q, ax - q * 0.38, ay - d * q, ax - q * 0.38, ay - d * q * 0.1, ax - q * 0.95, ay - d * q * 0.1]).fill({ color: d < 0 ? fit : 0xff6a4a }).stroke({ color: INK, width: r * 0.16, join: 'round' }); }
      // Eingegraben: Wall aus Sandsäcken vor dem Schild, dichter mit der Zeit
      if ((a.dig ?? 0) > 0.15 && r * scale >= 5) {
        const n = 3 + Math.round((a.dig ?? 0) * 4);
        for (let i = 0; i < n; i++) g.roundRect(x - r * 1.5 + (i * r * 3) / n, y - r * 1.32, (r * 2.7) / n, r * 0.36, r * 0.16).fill({ color: 0xc9b183, alpha }).stroke({ color: INK, width: r * 0.08, alpha });
      }
      // Eingekesselt: gelber Rahmen mit offenen Ecken
      if (a.cut) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.moveTo(x + sx * r * 1.75, y + sy * r * 0.5).lineTo(x + sx * r * 1.75, y + sy * r * 1.45).lineTo(x + sx * r * 0.8, y + sy * r * 1.45).stroke({ color: 0xffb02e, width: 2 / scale });
      if (a.gen && scale > (mine ? 0.25 : 2.2)) g.star(x - r * 1.55, y - r * 0.8, 5, r * 0.6).fill({ color: GOLD, alpha }).stroke({ color: INK, width: r * 0.12 });
      // Tradition: Wimpel in der Farbe der Fahne mit goldenem Saum und Kerbe rechts am Schild
      if (a.lore && scale > (mine ? 0.25 : 2.2)) { const fx = x + r * 1.45, fy = y - r * 1.75; g.moveTo(fx, fy).lineTo(fx, y - r * 0.4).stroke({ color: INK, width: r * 0.16, alpha }); g.poly([fx, fy, fx + r * 1.15, fy, fx + r * 0.82, fy + r * 0.33, fx + r * 1.15, fy + r * 0.66, fx, fy + r * 0.66]).fill({ color: CLOTH[a.lore.id][0], alpha }).stroke({ color: GOLD, width: r * 0.15, alpha }); }
      // Balken unter dem Zeichen: Länge = Stärke (volle Armee = voller Balken), Farbe = Moral
      if (scale > 0.25 && (mine || a.battle || sel.has(a.id))) {
        const bw = r * 2.5, bh = Math.max(1.2 / scale, r * 0.3), by = y + r * 0.98;
        const mc = a.morale >= 0.6 ? fit : a.morale >= RETREAT_MORALE ? GOLD : FIRE;
        g.rect(x - bw / 2 - r * 0.08, by - r * 0.06, bw + r * 0.16, bh + r * 0.12).fill({ color: INK, alpha: 0.9 });
        g.rect(x - bw / 2, by, bw * Math.min(1, a.strength / ARMY_SIZE), bh).fill({ color: mc });
      }
      const k = `${a.owner}|${a.cell}|${a.next}`;
      const n = stacks.get(k) ?? 1;
      if (n > 1 && scale > 0.3 && !aside) {
        stacks.set(k, 0); // Zahl nur einmal je Stapel
        let tx = this.badgePool[badge];
        if (!tx) {
          tx = new Text({ text: '', style: { fontFamily: FONT, fontWeight: '700', fontSize: 13, fill: IVORY, stroke: { color: INK, width: 3, join: 'round' } } });
          tx.anchor.set(0.5);
          this.badgePool.push(tx);
          this.badges.addChild(tx);
        }
        tx.visible = true;
        if (tx.text !== String(n)) tx.text = String(n);
        tx.scale.set((mapUi * (close ? 1 : Math.max(0.78, Math.min(1, scale)))) / scale);
        tx.position.set(x + r * 1.3, y - r * 0.9);
        badge++;
      }
      if (sel.has(a.id)) {
        this.selG.roundRect(x - r * 1.6, y - r * 1.2, r * 3.2, r * 2.9, r * 0.25).stroke({ color: GOLD, width: 2 / scale });
        if (a.next >= 0) marchArrow(this.selG, pathOf(a, x, y, s), Math.min(1, 0.4 + scale * 0.6) / scale, true);
      } else if (mine && a.next >= 0 && scale > 0.6 && !a.battle && !this.low) {
        const k = `${a.cell}|${a.path[a.path.length - 1] ?? a.next}`;
        if (!marches.has(k)) { marches.add(k); marchArrow(this.selG, pathOf(a, x, y, s), 1 / scale, false); }
      }
    }
    if (scale >= HOME_SKYLINE) this.dodgeNames(spots, scale);
    // Schlachten merken; drawFights lässt sie in jedem Bild aufblitzen
    this.fights = [];
    const fighting = s.armies.filter((a) => a.battle && !a.retreating);
    const done = new Set<string>();
    for (const a of fighting) {
      for (const b of fighting) {
        if (b.owner === a.owner || a.id > b.id) continue;
        if (Math.abs((a.cell % W) - (b.cell % W)) > 1 || Math.abs(Math.floor(a.cell / W) - Math.floor(b.cell / W)) > 1) continue;
        const k = `${Math.min(a.cell, b.cell)}|${Math.max(a.cell, b.cell)}`;
        if (done.has(k)) continue;
        done.add(k);
        const [ax, ay] = armySpot(s, a, scale);
        const [bx, by] = armySpot(s, b, scale);
        this.fights.push({ x: (ax + bx) / 2, y: (ay + by) / 2, big: a.owner === s.player || b.owner === s.player, sea: !s.terrain[a.cell] && !s.terrain[b.cell] });
        for (const at of [a.cell, b.cell]) if (isCity(s, at)) this.burn(s, at, 4);
      }
    }
    for (let k = badge; k < this.badgePool.length; k++) this.badgePool[k].visible = false;
  }
}

/** Zelt mit offenem Eingang; x, y ist die Mitte der Grundlinie, k die halbe Breite. */
/** Ein Busch, der verdächtig guckt: Hier liegt jemand auf der Lauer. Bei eigenen Armeen wachsen nur Zweige ums Schild. */
function bush(g: Graphics, x: number, y: number, r: number, eyes: boolean): void {
  const leaf = eyes ? [[-1.25, 0.35, 0.85], [-0.6, -0.55, 0.95], [0.55, -0.6, 0.95], [1.25, 0.3, 0.85], [0, 0.45, 1.15]] : [[-1.5, 0.75, 0.5], [-0.9, 1, 0.5], [0.9, 1, 0.5], [1.5, 0.75, 0.5], [-1.45, -0.75, 0.42], [1.45, -0.75, 0.42]];
  for (const [a, b, q] of leaf) g.circle(x + a * r, y + b * r, q * r).stroke({ color: INK, width: r * 0.24 });
  for (const [a, b, q] of leaf) g.circle(x + a * r, y + b * r, q * r).fill(0x4f8f4c);
  for (const [a, b, q] of leaf) g.circle(x + a * r - q * r * 0.25, y + b * r - q * r * 0.3, q * r * 0.42).fill({ color: 0x8cc46a, alpha: 0.55 });
  if (eyes) for (const q of [-1, 1]) g.ellipse(x + q * r * 0.45, y - r * 0.05, r * 0.32, r * 0.4).fill(IVORY).circle(x + q * r * 0.45 + r * 0.08, y, r * 0.16).fill(INK);
}
/** Römische Zahl I bis V auf dunklem Schildchen; h ist die halbe Höhe, der Anker liegt rechts, damit nichts über das Zeichen der Armee ragt. */
function numeral(g: Graphics, x: number, y: number, h: number, i: number): void {
  const step = h * 0.62, wide = [0.5, 1.1, 1.7, 2.2, 1.6][i] * step + h * 0.7, l = x - wide + h * 0.35 + step * 0.25, pen = { color: GOLD, width: h * 0.32, cap: 'round' as const, join: 'round' as const };
  const bar = (k: number) => g.moveTo(l + k * step, y - h * 0.6).lineTo(l + k * step, y + h * 0.6), vee = (k: number) => g.moveTo(l + k * step, y - h * 0.6).lineTo(l + (k + 0.6) * step, y + h * 0.6).lineTo(l + (k + 1.2) * step, y - h * 0.6);
  g.roundRect(x - wide, y - h, wide, h * 2, h * 0.3).fill({ color: INK, alpha: 0.92 });
  if (i < 3) for (let k = 0; k <= i; k++) bar(k); else if (i === 3) { bar(0); vee(0.7); } else vee(0);
  g.stroke(pen);
}
function tent(g: Graphics, x: number, y: number, k: number, color: number): void {
  g.poly([x - k, y, x, y - k * 1.25, x + k, y]).fill({ color }).stroke({ color: INK, width: k * 0.16, join: 'round' });
  g.poly([x - k * 0.28, y, x, y - k * 0.8, x + k * 0.28, y]).fill({ color: INK });
}
/** Lager neben dem Schild einer ruhenden Armee: drei Zelte um ein Feuer. */
function camp(g: Graphics, x: number, y: number, r: number, color: number): void {
  tent(g, x - r * 2.1, y - r * 0.7, r * 0.7, color); tent(g, x + r * 2.1, y - r * 0.6, r * 0.7, color);
  g.circle(x - r * 0.1, y + r * 0.75, r * 1.1).fill({ color: 0xffa94d, alpha: 0.16 }).circle(x - r * 0.1, y + r * 0.75, r * 0.55).fill({ color: 0xffd38a, alpha: 0.3 });
  tent(g, x - r * 1.35, y + r * 0.8, r * 0.85, color);
  g.poly([x - r * 0.32, y + r * 0.85, x - r * 0.2, y + r * 0.4, x - r * 0.08, y + r * 0.6, x + r * 0.02, y + r * 0.2, x + r * 0.18, y + r * 0.85]).fill({ color: 0xff9a3c });
  tent(g, x + r * 1.15, y + r * 0.85, r * 0.85, color);
}

const center = (cell: number, W: number): [number, number] => [((cell % W) + 0.5) * CELL, (Math.floor(cell / W) + 0.5) * CELL];

/** Marschweg als Punkte, über die Datumsgrenze hinweg fortlaufend und mit runden Ecken. */
function pathOf(a: Army, x: number, y: number, s: GameState): number[] {
  const W = s.W;
  let p = [x, y], px = x;
  for (const c of [a.next, ...a.path]) {
    let [cx, cy] = cellSpot(s.terrain, c, W).map((v) => v * CELL);
    if (Math.abs(cx - px) > (W * CELL) / 2) cx += cx < px ? W * CELL : -W * CELL;
    p.push(cx, cy); px = cx;
  }
  for (let pass = 0; pass < 2; pass++) {
    const q = [p[0], p[1]];
    for (let i = 0; i + 3 < p.length; i += 2) q.push(p[i] * 0.75 + p[i + 2] * 0.25, p[i + 1] * 0.75 + p[i + 3] * 0.25, p[i] * 0.25 + p[i + 2] * 0.75, p[i + 1] * 0.25 + p[i + 3] * 0.75);
    q.push(p[p.length - 2], p[p.length - 1]);
    p = q;
  }
  return p;
}

/** Marschpfeil wie auf einer Lagekarte: am Anfang schmal, zur Spitze hin breiter. */
function marchArrow(g: Graphics, p: number[], u: number, strong: boolean): void {
  let len = 0;
  const at = [0];
  for (let i = 2; i < p.length; i += 2) at.push((len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])));
  const head = Math.min(len * 0.6, (strong ? 15 : 9) * u), w1 = (strong ? 4 : 1.6) * u, w0 = w1 * 0.35;
  if (len < 3 * u) return;
  const left: number[] = [], right: [number, number][] = [];
  let ex = p[0], ey = p[1], dx = 1, dy = 0;
  const side = (x: number, y: number, k: number) => { const w = w0 + (w1 - w0) * k; left.push(x - dy * w, y + dx * w); right.push([x + dy * w, y - dx * w]); };
  for (let i = 0; i < at.length; i++) {
    const j = Math.min(i, at.length - 2) * 2, l = Math.hypot(p[j + 2] - p[j], p[j + 3] - p[j + 1]);
    if (l > 1e-6) { dx = (p[j + 2] - p[j]) / l; dy = (p[j + 3] - p[j + 1]) / l; }
    if (at[i] >= len - head && i) {
      const d = at[i] - at[i - 1] || 1, k = (len - head - at[i - 1]) / d, q = i * 2;
      ex = p[q - 2] + (p[q] - p[q - 2]) * k; ey = p[q - 1] + (p[q + 1] - p[q - 1]) * k;
      side(ex, ey, 1);
      break;
    }
    side(p[i * 2], p[i * 2 + 1], at[i] / Math.max(1e-6, len - head));
  }
  const tx = p[p.length - 2], ty = p[p.length - 1], l = Math.hypot(tx - ex, ty - ey) || 1, hw = head * 0.62;
  dx = (tx - ex) / l; dy = (ty - ey) / l;
  const shape = [...left, ex - dy * hw, ey + dx * hw, tx, ty, ex + dy * hw, ey - dx * hw, ...right.reverse().flat()];
  g.poly(shape).fill({ color: strong ? GOLD : IVORY, alpha: strong ? 0.92 : 0.5 }).stroke({ color: INK, width: (strong ? 1.3 : 0.8) * u, alpha: strong ? 0.85 : 0.45, join: 'round' });
}

/**
 * Zeichen wie auf einer Lagekarte: Schild in Landesfarbe mit dem Sinnbild der Gattung
 * (Soldat, Berg, Geschütz, Panzer, Schiff).
 */
function unitCounter(g: Graphics, a: Army, x: number, y: number, r: number, col: readonly number[], mine: boolean, alpha: number, px: number): void {
  const w = r * 2.5, h = r * 1.7, l = x - w / 2, t = y - h / 2;
  const edge = mine ? IVORY : INK;
  g.rect(l + r * 0.14, t + r * 0.2, w, h).fill({ color: 0x000000, alpha: 0.28 * alpha });
  g.rect(l, t, w, h).fill({ color: tint(col, mine ? 0.42 : 0.5), alpha }).stroke({ color: edge, width: Math.max(r * 0.16, (mine ? 1.6 : 1.1) * r / px), alpha });
  if (px < 4.5) return; // aus der Ferne nur das Schild
  glyph(g, a.kind, x, y, r * 0.98, { color: IVORY, alpha });
}

const tint = (c: readonly number[], k: number) => (Math.round(c[0] * k) << 16) | (Math.round(c[1] * k) << 8) | Math.round(c[2] * k);

/** Sinnbild der Gattung als Silhouette, Breite etwa 1,9 q. */
function glyph(g: Graphics, kind: Army['kind'], x: number, y: number, q: number, f: { color: number; alpha: number }): void {
  const P = (...v: number[]) => g.poly(v.map((k, i) => (i % 2 ? y : x) + k * q)).fill(f);
  switch (kind) {
    case 'tank':
      P(-0.95, 0.12, -0.75, -0.08, 0.78, -0.08, 0.95, 0.12, 0.72, 0.5, -0.72, 0.5);
      P(-0.42, -0.14, -0.3, -0.5, 0.26, -0.5, 0.36, -0.36, 1.08, -0.42, 1.08, -0.3, 0.38, -0.22, 0.36, -0.14);
      break;
    case 'art':
      P(-0.5, 0.05, 0.86, -0.62, 0.95, -0.45, -0.3, 0.26);
      P(-0.15, 0.2, -1, 0.52, -1, 0.4, -0.2, 0.02);
      g.circle(x + 0.02 * q, y + 0.24 * q, 0.29 * q).fill(f);
      break;
    case 'mtn':
      P(-0.95, 0.52, -0.3, -0.56, 0.02, -0.02, 0.24, -0.32, 0.95, 0.52);
      break;
    case 'fleet':
      P(-1, 0.08, 1.02, 0.08, 0.74, 0.5, -0.78, 0.5);
      P(-0.42, 0.02, -0.42, -0.24, -0.16, -0.24, -0.1, -0.62, 0.06, -0.62, 0.1, -0.24, 0.4, -0.24, 0.44, 0.02);
      P(0.48, 0.02, 0.5, -0.12, 0.88, -0.2, 0.88, -0.1, 0.66, 0.02);
      break;
    default: // Soldat: Helm, Gesicht, Schultern
      P(-0.42, -0.2, -0.34, -0.46, -0.12, -0.62, 0.12, -0.62, 0.34, -0.46, 0.42, -0.2);
      P(-0.24, -0.14, 0.24, -0.14, 0.18, 0.08, 0, 0.16, -0.18, 0.08);
      P(-0.66, 0.56, -0.58, 0.28, -0.24, 0.14, 0, 0.26, 0.24, 0.14, 0.58, 0.28, 0.66, 0.56);
  }
}

/** Farben der Staatenbünde: der eigene ist gold wie alles, was dem Spieler gehört. */
const LEAGUE_OWN: RGB = [236, 196, 84], LEAGUE_NONE: RGB = [96, 106, 120];
const LEAGUE_TINTS: RGB[] = [[92, 160, 224], [112, 188, 128], [190, 120, 200], [224, 134, 92], [84, 190, 190], [214, 120, 146], [150, 150, 230], [176, 186, 96]];
/** Im Kalten Krieg behalten beide Blöcke ihre Farbe, egal auf welcher Seite man steht. */
const BLOCS: readonly RGB[] = [[86, 152, 222], [206, 84, 74]];
/** 0 Westblock, 1 Ostblock, −1 ein gewöhnlicher Bund. */
export const blocOf = (s: GameState, i: number): number => s.cold?.lead.findIndex((x) => s.leagues![i].members.includes(x)) ?? -1;
export function leagueColors(s: GameState): RGB[] {
  let k = 0;
  return (s.leagues ?? []).map((l, i) => (blocOf(s, i) >= 0 ? BLOCS[blocOf(s, i)] : l.members.includes(s.player) ? LEAGUE_OWN : LEAGUE_TINTS[k++ % LEAGUE_TINTS.length]));
}

/** Länderfarben der Ansichten Rohstoffe, Stabilität und Technik; null = normale Farben. */
/** Länderfarben einer Kartenansicht; null, wenn die normalen gelten. */
export const modeLook = (s: GameState, mode: MapMode): RGB[] | null => (mode === 'diplomacy' ? (s.player >= 0 ? diplomacyColors(s) : null) : modeColors(s, mode));
/** Stand jedes Landes in den Ansichten Stabilität und Technik, 0 (niedrig) bis 1 (hoch). */
export function heatOf(s: GameState, mode: MapMode): number[] {
  const max = Math.max(1, ...s.countries.map((c) => (c.alive ? c.techs?.length ?? 0 : 0)));
  return s.countries.map((c) => Math.max(0, Math.min(1, mode === 'tech' ? (c.techs?.length ?? 0) / max : ((c.stab ?? 60) - 15) / 70)));
}
/** Farbe zwischen niedrig (0) und hoch (1). */
const heatTint = (v: number): RGB => {
  const [a, b, k] = v < 0.5 ? [HEAT[0], HEAT[1], v * 2] : [HEAT[1], HEAT[2], v * 2 - 1];
  return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as RGB;
};
/** „Gehört zu dir“ im Kräftevergleich. Für Farbenblinde dunkel, weil „viel schwächer“ dort schon blau ist. */
const MINE: RGB = [92, 160, 224];
/** Farbe einer Stufe aus dem Kräftevergleich: Grün heißt schwächer als du, Rot heißt stärker. */
export const mightTint = (g: number): RGB => (g === -1 ? [...DIPLO.me] : g === -2 ? [...MINE] : heatTint(1 - g / 4)) as RGB;
function modeColors(s: GameState, mode: MapMode): RGB[] | null {
  if (mode === 'might') return s.player >= 0 ? s.countries.map((c) => mightTint(c.alive ? mightOf(s, c.id) : 2)) : null;
  if (mode === 'resources') return s.countries.map((c) => c.color.map((v) => 120 + v * 0.35) as RGB);
  if (mode === 'leagues') {
    const col = leagueColors(s), out = s.countries.map(() => [...LEAGUE_NONE] as RGB);
    // Die Führungsmacht steht kräftig, die übrigen Mitglieder etwas ruhiger.
    s.leagues?.forEach((l, i) => l.members.forEach((m, j) => { out[m] = j ? col[i].map((v, q) => v * 0.78 + LEAGUE_NONE[q] * 0.22) as RGB : [...col[i]]; }));
    return out;
  }
  if (mode !== 'stability' && mode !== 'tech') return null;
  return heatOf(s, mode).map(heatTint);
}

/**
 * Fläche für den Ländernamen: die größte zusammenhängende. Liegt sie weitab der Hauptstadt (Grönland, Übersee),
 * trägt das Land um die Hauptstadt den Namen, sofern es dafür groß genug ist.
 */
function labelArea(s: GameState, c: number, x: number, y: number, w: number): { x: number; y: number; w: number } {
  const { W, H } = s, cap = s.countries[c].capital, big = { x, y, w };
  let dx = Math.abs((cap % W) - x); if (dx > W / 2) dx = W - dx;
  if (s.owner[cap] !== c || Math.hypot(dx, ((cap / W) | 0) - y) < w * 0.75) return big;
  const seen = new Set([cap]), x0 = cap % W; // Spalten ab der Hauptstadt gezählt, damit der Kartenrand nicht trennt
  let sx = 0, sy = 0, lo = 0, hi = 0;
  for (const i of seen) {
    const cy = (i / W) | 0; let d = (i % W) - x0; if (d > W / 2) d -= W; else if (d < -W / 2) d += W;
    sx += d; sy += cy; lo = Math.min(lo, d); hi = Math.max(hi, d);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = cy + oy, j = yy * W + (((i % W) + ox + W) % W); if (yy >= 0 && yy < H && s.owner[j] === c) seen.add(j); }
  }
  return seen.size < 12 ? big : { x: (x0 + sx / seen.size + 0.5 + W) % W, y: sy / seen.size + 0.5, w: hi - lo + 1 };
}

const GLYPH = 0.8; // Breite eines Großbuchstabens samt Abstand, im Verhältnis zur Schriftgröße
/**
 * Platz für den Ländernamen: die Zeile, in der das Land breit genug ist, nah am Schwerpunkt und nicht auf der Hauptstadt,
 * wo Stern, Name und Truppen stehen, möglichst auch nicht auf anderen Städten. Liefert Mitte in Zellen und Schriftgröße.
 */
function labelSpot(s: GameState, c: number, x: number, y: number, width: number, len: number, towns: readonly number[], fit: (room: number) => number): [number, number, number] {
  const { W, H } = s, reach = Math.max(4, Math.ceil(width * 0.6)), cap = s.countries[c].capital;
  const own = (xx: number, yy: number) => yy >= 0 && yy < H && s.owner[yy * W + ((xx % W) + W) % W] === c;
  // Im Krieg besetztes Land zählt wenig: Der Name bleibt daheim, solange dort Platz ist
  const held = (xx: number, yy: number) => { const k = s.core[yy * W + ((xx % W) + W) % W]; return k !== c && k >= 0 && k < s.countries.length && s.countries[k].alive && atWar(s, c, k); };
  const cx = Math.floor(x), cy = Math.floor(y);
  let best: [number, number, number] = [x, y, fit(width)], bestV = 0;
  const hop = reach > 24 ? 2 : 1; // in großen Ländern genügt jede zweite Zeile
  for (let yy = Math.max(1, cy - reach); yy <= Math.min(H - 2, cy + reach); yy += hop) {
    for (let a = cx - reach; a <= cx + reach; a++) {
      if (!own(a, yy)) continue;
      let b = a; while (b < cx + reach && own(b + 1, yy)) b++;
      const run = b - a + 1, mid = (a + b + 1) / 2;
      // die Zeilen darüber und darunter zählen mit, sonst ragt die Schrift in enge Stellen
      const lift = Math.max(1, Math.round(Math.min(run, width) / len / 1.5));
      let in3 = 0; for (let q = a; q <= b; q++) in3 += Number(own(q, yy - lift)) + Number(own(q, yy + lift));
      const full = fit(run * (0.4 + 0.3 * (in3 / run)));
      // Verdeckt eine Stadt den Namen, darf er in der Zeile zur Seite rücken und kleiner werden
      for (const part of c === s.player ? [1, 0.85, 0.72, 0.6] : [1, 0.85, 0.72]) {
        const size = full * part, long = (size * GLYPH * len) / CELL, tall = size / CELL / 2, slack = Math.max(0, (run - long * 1.1) / 2), steps = Math.min(6, Math.ceil(slack / 3));
        if (long < bestV) break;
        let free = false;
        for (let k = -steps; k <= steps; k++) {
          const at = mid + (steps && (slack * k) / steps), near = 1 - 0.6 * Math.min(1, Math.hypot(yy + 0.5 - y, (at - x) * 0.8) / reach);
          if (long * near < bestV) continue;
          let on = 0, taken = 0;
          for (let q = 0; q < 8; q++) { const xx = Math.floor(at + (q / 7 - 0.5) * long); on += Number(own(xx, yy - lift)) + Number(own(xx, yy)) + Number(own(xx, yy + lift)); taken += Number(held(xx, yy)); }
          let hid = 0;
          for (const q of towns) {
            const dy = ((q / W) | 0) - yy, big = q === cap;
            if (dy > tall + 1 || dy < -tall - (big ? 5 : 3)) continue;
            const dx = Math.abs(((((q % W) + 0.5 - at + W * 1.5) % W) + W) % W - W / 2), half = big ? 4 : 3;
            hid += Math.max(0, Math.min(half * 2, long / 2 + half - dx)) * (big ? (c === s.player ? 6 * Math.max(1, tall / 2.5) : 2.5) : 1); // im eigenen Land stehen dort Wahrzeichen und Garnison
          }
          if (!hid && !taken) free = true;
          const v = Math.max(0.06, (1 - taken / 8) ** 2) * (long * part * near * (on / 24) ** 2) / (1 + hid / (12 * Math.max(1, tall / 2.5))); // große Schrift verträgt eine Stadt eher
          if (v > bestV) { bestV = v; best = [at, yy + 0.5, size]; }
        }
        if (free) break;
      }
      a = b;
    }
  }
  return best;
}

/** Farben der diplomatischen Karte (siehe Legende in main.ts: DIPLO_LEGEND). */
const DIPLO_NORMAL: Record<DiploKey, [number, number, number]> = {
  me: [236, 196, 84], vassal: [214, 170, 96], overlord: [176, 142, 210], ally: [92, 160, 224],
  war: [222, 84, 64], truce: [234, 228, 210], good: [118, 192, 128], neutral: [150, 156, 162], bad: [214, 132, 92],
};
export const DIPLO: Record<DiploKey, [number, number, number]> = { ...DIPLO_NORMAL };
let fit = 0x7cc98f; // Balken einer Armee in guter Verfassung
/** Schaltet die Farben der Karte um (Einstellung „farbenblind-freundlich“). */
export function setDiploPalette(colorblind: boolean): void {
  Object.assign(DIPLO, colorblind ? DIPLO_CB : DIPLO_NORMAL);
  fit = colorblind ? 0x7cc7f7 : 0x7cc98f;
  Object.assign(MINE, colorblind ? MINE_CB : DIPLO_NORMAL.ally);
  Object.assign(HEAT, colorblind ? HEAT_CB : HEAT_NORMAL);
}

function diplomacyColors(s: GameState): [number, number, number][] {
  const p = s.player, n = s.countries.length;
  const mix = (a: readonly number[], b: readonly number[], t: number): [number, number, number] => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t) as [number, number, number];
  return s.countries.map((c) => {
    if (c.id === p) return [...DIPLO.me];
    if (c.overlord === p) return [...DIPLO.vassal];
    if (s.countries[p].overlord === c.id) return [...DIPLO.overlord];
    if (s.warMatrix[p * n + c.id]) return [...DIPLO.war];
    if (s.alliances.some((a) => (a.a === p && a.b === c.id) || (a.b === p && a.a === c.id)) || s.leagues?.some((l) => l.members.includes(p) && l.members.includes(c.id))) return [...DIPLO.ally];
    if (s.truces.some((t) => ((t.a === p && t.b === c.id) || (t.b === p && t.a === c.id)) && t.until > s.day)) return [...DIPLO.truce];
    const r = Math.max(-1, Math.min(1, s.relations[p * n + c.id] / 50)); // ab ±50 volle Farbe
    return r >= 0 ? mix(DIPLO.neutral, DIPLO.good, r) : mix(DIPLO.neutral, DIPLO.bad, -r);
  });
}

const brands = new Map<string, Promise<Texture>>();
function brandTexture(f: { kind: FirmKind; name: string }): Promise<Texture> {
  const key = f.kind + f.name;
  let p = brands.get(key);
  if (!p) {
    p = new Promise((done) => { const img = new Image(96, 96); img.onload = () => { const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }); c.getContext('2d')!.drawImage(img, 0, 0, 96, 96); done(Texture.from(c)); }; img.src = `data:image/svg+xml,${encodeURIComponent(brandHtml(f).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '))}`; });
    brands.set(key, p);
  }
  return p;
}
const cityCells = new WeakMap<object, Set<number>>();
/** Zeichenort einer Armee: Wo Städte beschriftet sind, steht sie unter dem Stadtnamen statt auf der Stadt. */
function isCity(s: GameState, cell: number): boolean {
  if (!s.cities) return false;
  let cells = cityCells.get(s.cities);
  if (!cells) cityCells.set(s.cities, (cells = new Set(s.cities.map((c) => c.cell))));
  return cells.has(cell);
}

/** Weltwunder verteilen sich auf die größten Städte ihres Landes, die Hauptstadt zuerst. */
function wonderSites(s: GameState): Map<City, string[]> {
  const out = new Map<City, string[]>();
  s.countries.forEach((c, id) => {
    if (!c.wonders?.length) return;
    const own = s.cities!.filter((x) => s.owner[x.cell] === id).sort((a, b) => +(b.cell === c.capital) - +(a.cell === c.capital) || b.pop - a.pop).slice(0, 4);
    if (own.length) c.wonders.forEach((w, i) => { const x = own[i % own.length], l = out.get(x); if (l) l.push(w); else out.set(x, [w]); });
  });
  return out;
}

/** Aus der Nähe wachsen die Stadtbilder, Name und Truppen rücken entsprechend nach unten (Bildpunkte). */
/** Maßstab, in dem die Stadtbilder gezeichnet werden: groß genug, dass Kuppeln rund sind. */
const TOWN_U = 4;
const nameDrop = (scale: number) => Math.max(0, scale - 3) * 2.2 * mapUi;

export function armySpot(s: GameState, a: Army, scale: number): [number, number] {
  const p = armyPos(s, a.cell, a.next, a.progress, s.W), k = Math.min(1, (scale - (a.owner === s.player ? HOME_SKYLINE - 0.15 : 0.85)) / 0.15);
  if (k <= 0 || !s.cities) return p;
  if (isCity(s, a.cell)) p[1] += k * (a.next >= 0 ? 1 - a.progress : 1) * ((21 * mapUi + nameDrop(scale) * 1.25) / scale + armyRadius(a.strength, scale) * 1.25);
  return p;
}

export function armyPos(s: GameState, cell: number, next: number, progress: number, W: number): [number, number] {
  let [x, y] = cellSpot(s.terrain, cell, W);
  if (next >= 0 && progress > 0) {
    let [nx, ny] = cellSpot(s.terrain, next, W);
    if (Math.abs(nx - x) > W / 2) nx += nx < x ? W : -W;
    x += (nx - x) * progress;
    y += (ny - y) * progress;
  }
  return [x * CELL, y * CELL];
}
