// Kartendarstellung mit PixiJS: Landfläche als Shader (siehe terrain.ts), darüber Städte, Namen,
// Truppen als taktische Zeichen wie auf einer Lagekarte und die Gefechte.

import { Application, Container, Graphics, Text } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { NONE, ARMY_SIZE, cityAt, type Army, type GameState, type StrikeKind } from '../sim';
import { RETREAT_MORALE } from '../sim/balance';
import { countryName } from '../ui/names';
import { TerrainLayer } from './terrain';

export const CELL = 8; // Weltkoordinaten pro Zelle
/** Kartenansichten, in der Reihenfolge der Taste L. */
export const MAP_MODES = ['political', 'diplomacy', 'terrain', 'resources', 'stability', 'tech'] as const;
export type MapMode = (typeof MAP_MODES)[number];
type RGB = [number, number, number];
export const RELIEF_COLORS: RGB[] = [[122, 146, 96], [128, 116, 106], [208, 182, 128], [54, 106, 72], [184, 198, 202]]; // Ebene, Gebirge, Wüste, Dschungel, Tundra
export const RES_COLORS: RGB[] = [[242, 201, 76], [40, 40, 48], [196, 98, 66], [156, 110, 224]]; // Nahrung, Öl, Eisen, Seltene Erden
export const HEAT: RGB[] = [[196, 72, 62], [226, 196, 110], [84, 166, 112]]; // niedrig, mittel, hoch
const CITY_ZOOM = 0.42; // ab hier erscheinen Städte
const CITY_NAME_ZOOM = 1;
const MAX_CITY_NAMES = 70;
/** Kleinste gezeigte Stadt (Tsd. Einwohner) je nach Zoom. */
const minCityPop = (scale: number) => (scale < 0.7 ? 4000 : scale < 1.1 ? 1500 : 0);
/** Radius des Armeezeichens in Weltkoordinaten: fast gleich groß auf dem Bildschirm, unabhängig vom Zoom. */
export const armyRadius = (men: number, scale: number) => ((2.4 + 7 * Math.min(1.25, Math.sqrt(scale))) / scale) * (0.75 + 0.35 * Math.min(1.6, Math.sqrt(men / 20000)));
const FONT = 'Barlow Semi Condensed, sans-serif';
const MAP_FONT = 'Marcellus, "Barlow Semi Condensed", Georgia, serif'; // Namen auf der Karte
const INK = 0x0b1624, IVORY = 0xf4efe3, GOLD = 0xe6b93f, FIRE = 0xee4a2c;
const MIN_LABEL_PX = 8.5; // kleinere Namen sind nicht lesbar und bleiben weg
/** Meere: Breite, Länge, Schriftgröße in Weltkoordinaten, Name deutsch und englisch. */
const SEAS: [number, number, number, string, string][] = [
  [30, -46, 84, 'Nordatlantik', 'North Atlantic'], [-26, -18, 78, 'Südatlantik', 'South Atlantic'], [8, -142, 100, 'Pazifischer Ozean', 'Pacific Ocean'],
  [28, 164, 74, 'Nordpazifik', 'North Pacific'], [-32, -112, 80, 'Südpazifik', 'South Pacific'], [-22, 80, 88, 'Indischer Ozean', 'Indian Ocean'],
  [-60, 40, 64, 'Südpolarmeer', 'Southern Ocean'], [82.5, 10, 46, 'Nordpolarmeer', 'Arctic Ocean'], [35, 18.2, 17, 'Mittelmeer', 'Mediterranean'],
  [56.2, 3.4, 16, 'Nordsee', 'North Sea'], [70, 2, 30, 'Nordmeer', 'Norwegian Sea'], [43.3, 34, 14, 'Schwarzes Meer', 'Black Sea'], [15, -74, 24, 'Karibik', 'Caribbean'],
  [25, -90, 22, 'Golf von Mexiko', 'Gulf of Mexico'], [15, 64, 28, 'Arabisches Meer', 'Arabian Sea'], [13, 88, 24, 'Golf von Bengalen', 'Bay of Bengal'],
  [13, 114, 24, 'Südchinesisches Meer', 'South China Sea'], [40, 135, 18, 'Japanisches Meer', 'Sea of Japan'], [57, -178, 32, 'Beringmeer', 'Bering Sea'],
  [-38, 160, 36, 'Tasmansee', 'Tasman Sea'], [59.5, -85, 24, 'Hudson Bay', 'Hudson Bay'], [57, -52, 28, 'Labradorsee', 'Labrador Sea'], [74, 40, 26, 'Barentssee', 'Barents Sea'],
];
const MAX_LABEL_PX = 40;
// größte Schrift der Ländernamen auf dem Bildschirm

const mineLabel = new WeakMap<Text, boolean>(); // Beschriftung des Spielerlandes
const labelSize = new WeakMap<Text, number>(); // Schriftgröße in Weltkoordinaten

export class MapView {
  app = new Application();
  viewport!: Viewport;
  private land!: TerrainLayer;
  private seaLabels = new Container();
  private seaLang = '';
  private fxG = new Graphics();
  private fights: { x: number; y: number; big: boolean }[] = [];
  private armyG = new Graphics();
  private selG = new Graphics();
  private markG = new Graphics();
  private badges = new Container();
  private badgePool: Text[] = [];
  private marks: { x: number; y: number; t: number; kind?: StrikeKind }[] = [];
  private cityG = new Graphics();
  private cityLabels = new Container();
  private cityPool: Text[] = [];
  private cityKey = '';
  private cityNameKey = '';
  private ringG = new Graphics();
  private rings: { cell: number; r: number }[] = [];
  private ringScale = -1;
  private labels = new Container();
  private labelPool: Text[] = [];
  private drawnOwner = -1;
  private drawnWar = -1;
  private drawnSel = -2;
  private drawnPlayer = -2;
  private armyKey = '';
  private drawnLabels = -1;
  private labelAlive = -1; // Anzahl lebender Länder beim letzten Beschriften
  private labelZoom = -1;
  private labelsScaledFor = -2;
  selectedCountry = -1;
  /** Kartenansicht: Länderfarben, Verhältnis zum Spieler, Gelände, Rohstoffe, Stabilität oder Technik. */
  mode: MapMode = 'political';
  private drawnMode = '';
  private drawnDiplo = -1;
  private worldW = 0;

  async init(host: HTMLElement, s: GameState): Promise<void> {
    await this.app.init({ resizeTo: host, background: '#122b40', antialias: true, preference: 'webgl', resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true });
    host.appendChild(this.app.canvas);
    const worldW = s.W * CELL, worldH = s.H * CELL;
    this.worldW = s.W;
    this.viewport = new Viewport({ screenWidth: host.clientWidth, screenHeight: host.clientHeight, worldWidth: worldW, worldHeight: worldH, events: this.app.renderer.events });
    this.app.stage.addChild(this.viewport);
    this.viewport.drag({ mouseButtons: 'left-middle' }).pinch().wheel().decelerate()
      .clampZoom({ minScale: Math.min(host.clientWidth / worldW, 0.12), maxScale: 6 })
      .clamp({ direction: 'all', underflow: 'center' });
    this.app.renderer.on('resize', (w: number, h: number) => this.viewport.resize(w, h, worldW, worldH));

    this.land = new TerrainLayer(s, CELL);
    this.seaLabels.alpha = 0.5;
    this.viewport.addChild(this.land.mesh, this.seaLabels, this.cityG, this.ringG, this.labels, this.cityLabels, this.armyG, this.selG, this.badges, this.fxG, this.markG);
    this.viewport.fit(true, worldW * 0.86, worldH * 0.6);
    this.viewport.moveCenter(worldW * 0.52, worldH * 0.36);
  }

  /** Übersicht für die Länderwahl; hochkant füllt die Karte die Höhe, statt als schmaler Streifen zu enden. */
  showWorld(): void {
    const { screenWidth: w, screenHeight: h, worldWidth: W, worldHeight: H } = this.viewport;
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

  update(s: GameState, selectedArmies: Set<number>): void {
    const diploDue = this.timed() ? Math.floor(s.day / 10) !== this.drawnDiplo : this.drawnMode !== this.mode;
    if (this.drawnOwner !== s.ownerVersion || this.drawnWar !== s.warVersion || diploDue || this.drawnMode !== this.mode) this.drawTerritory(s);
    let alive = 0;
    for (const c of s.countries) if (c.alive) alive++;
    if (this.drawnLabels !== s.day && s.day % 10 === 0 || this.drawnLabels < 0 || alive !== this.labelAlive) {
      this.labelAlive = alive;
      this.drawLabels(s);
    }
    this.land.time = (performance.now() / 1000) % 1000;
    this.drawSeaNames();
    this.scaleLabels();
    this.drawCities(s);
    this.drawRings();
    this.drawArmies(s, selectedArmies);
    this.drawFights();
    this.drawMarks();
  }

  /** Ansichten, deren Farben sich mit der Zeit ändern (alle 10 Tage neu). */
  private timed(): boolean { return this.mode === 'diplomacy' || this.mode === 'stability' || this.mode === 'tech'; }

  /** Einschlag eines Fernschlags. */
  markBlast(cell: number, kind: StrikeKind, W = this.worldW): void {
    this.marks.push({ x: ((cell % W) + 0.5) * CELL, y: (Math.floor(cell / W) + 0.5) * CELL, t: performance.now(), kind });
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
      if (c.pop < min && s.countries[s.owner[c.cell]]?.capital !== c.cell) continue;
      if (best < 0 || (!dx && !dy) || c.pop > s.cities![best].pop) best = i;
      if (!dx && !dy) return i;
    }
    return best;
  }

  /** Städte (Punkt, Hauptstadt mit Ring, Festung mit Quadrat, Baustelle gelb) und Rohstoffvorkommen. */
  private drawCities(s: GameState): void {
    const scale = this.viewport.scale.x, W = s.W;
    const show = !!s.cities && scale >= CITY_ZOOM, dep = !!s.deposits && (this.mode === 'resources' || scale >= 1.1);
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de';
    // Bauten und Besitz ändern sich selten: alle 5 Tage oder beim Zoomen neu
    const key = show || dep ? `${scale}|${s.ownerVersion}|${Math.floor(s.day / 5)}|${this.mode}|${s.player}` : '';
    if (key !== this.cityKey) {
      this.cityKey = key;
      const g = this.cityG, u = 1 / scale;
      g.clear();
      if (dep) for (const [r, cell] of s.deposits!) {
        const x = ((cell % W) + 0.5) * CELL, y = (Math.floor(cell / W) + 0.5) * CELL, q = (this.mode === 'resources' ? 6 : 4) * u, c = RES_COLORS[r];
        g.poly([x, y - q, x + q, y, x, y + q, x - q, y]).fill({ color: (c[0] << 16) | (c[1] << 8) | c[2] }).stroke({ color: 0xffffff, width: u, alpha: 0.9 });
      }
      if (show) {
        const min = minCityPop(scale);
        for (const c of s.cities!) {
          const o = s.owner[c.cell], cap = o !== NONE && s.countries[o].capital === c.cell;
          if (c.pop < min && !cap) continue;
          const x = ((c.cell % W) + 0.5) * CELL, y = (Math.floor(c.cell / W) + 0.5) * CELL;
          const q = (c.pop >= 5000 ? 3 : 2.2) * u;
          const mine = o === s.player;
          const own = mine ? GOLD : IVORY;
          if (c.b.fort) g.rect(x - q * 2, y - q * 2, q * 4, q * 4).stroke({ color: INK, width: (0.8 + 0.5 * c.b.fort) * u, alpha: 0.8 });
          if (cap) g.star(x, y, 5, q * 2.3, q * 1.05).fill({ color: own }).stroke({ color: INK, width: 1.2 * u });
          else g.circle(x, y, q).fill({ color: mine && c.job ? GOLD : IVORY }).stroke({ color: INK, width: 1.2 * u });
        }
      }
    }
    const names = show && scale >= CITY_NAME_ZOOM;
    const b = names ? this.viewport.getVisibleBounds() : null;
    const step = 120 / scale;
    const nameKey = b ? `${lang}|${scale}|${Math.round(b.x / step)}|${Math.round(b.y / step)}` : '';
    if (nameKey === this.cityNameKey) return;
    this.cityNameKey = nameKey;
    let k = 0;
    if (b) {
      const min = minCityPop(scale);
      const vis = s.cities!.filter((c) => { const x = (c.cell % W) * CELL, y = Math.floor(c.cell / W) * CELL; return c.pop >= min && x > b.x - step && x < b.x + b.width + step && y > b.y - step && y < b.y + b.height + step; })
        .sort((p, q) => q.pop - p.pop).slice(0, MAX_CITY_NAMES);
      const boxes: [number, number, number][] = [];
      for (const c of vis) {
        const x = ((c.cell % W) + 0.5) * CELL, y = (Math.floor(c.cell / W) + 0.5) * CELL + 13 / scale;
        const w = (c[lang].length * 6) / scale;
        if (boxes.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 + 4 / scale && Math.abs(q[1] - y) < 13 / scale)) continue;
        boxes.push([x, y, w]);
        let tx = this.cityPool[k];
        if (!tx) {
          tx = new Text({ text: '', style: { fontFamily: FONT, fontWeight: '600', fontSize: 12, fill: IVORY, stroke: { color: INK, width: 3, join: 'round' } } });
          tx.anchor.set(0.5);
          this.cityPool.push(tx);
          this.cityLabels.addChild(tx);
        }
        tx.visible = true;
        if (tx.text !== c[lang]) tx.text = c[lang];
        tx.scale.set(1 / scale);
        tx.position.set(x, y);
        k++;
      }
    }
    for (; k < this.cityPool.length; k++) this.cityPool[k].visible = false;
  }

  /** Kurzer Ring am Marschziel als Rückmeldung auf einen Befehl. */
  markTarget(cell: number, W = this.worldW): void {
    this.marks.push({ x: ((cell % W) + 0.5) * CELL, y: (Math.floor(cell / W) + 0.5) * CELL, t: performance.now() });
  }

  private drawMarks(): void {
    if (!this.marks.length && !this.markG.visible) return;
    const now = performance.now();
    this.marks = this.marks.filter((m) => now - m.t < (m.kind === 'nuke' ? 2600 : m.kind ? 1100 : 600));
    const g = this.markG;
    g.clear();
    g.visible = this.marks.length > 0;
    const scale = this.viewport.scale.x;
    for (const m of this.marks) {
      if (m.kind) {
        // Einschlag: Feuerball, der verblasst, dazu eine Druckwelle; Atomwaffen größer und länger
        const big = m.kind === 'nuke', k = (now - m.t) / (big ? 2600 : 1100), q = (big ? 60 : 20) / Math.sqrt(scale);
        g.circle(m.x, m.y, q * Math.sqrt(k)).fill({ color: big ? 0xfff0c0 : 0xffa040, alpha: 0.75 * (1 - k) });
        g.circle(m.x, m.y, q * 1.7 * k).stroke({ color: FIRE, width: 3 / scale, alpha: 1 - k });
        continue;
      }
      const k = (now - m.t) / 600;
      g.circle(m.x, m.y, (4 + 14 * k) / Math.sqrt(scale) * 2).stroke({ color: GOLD, width: 2 / scale, alpha: 1 - k });
    }
  }

  /** Gefechte: Mündungsfeuer, Einschläge und Rauch, unabhängig vom Spieltempo. */
  private drawFights(): void {
    const g = this.fxG;
    g.clear();
    if (!this.fights.length) return;
    const scale = this.viewport.scale.x, b = this.viewport.getVisibleBounds(), now = performance.now() / 1000;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = 0;
    for (const f of this.fights) {
      if (f.x < b.x || f.y < b.y || f.x > b.x + b.width || f.y > b.y + b.height) continue;
      if (++shown > 60) break;
      const u = (f.big ? 1.9 : 1.25) * Math.min(1.15, 0.55 + scale * 0.5) / scale, seed = f.x * 0.37 + f.y * 0.73;
      if (still) { g.star(f.x, f.y, 8, 9 * u, 4 * u).fill({ color: FIRE }).stroke({ color: 0xffd9a0, width: 1.2 * u }); continue; }
      for (let i = 0; i < 2; i++) {
        const k = (now * 0.35 + seed + i * 0.5) % 1;
        g.circle(f.x + (i ? 5 : -5) * u + k * 7 * u, f.y - k * 20 * u, (3 + 6 * k) * u).fill({ color: 0x1a1f28, alpha: 0.42 * (1 - k) });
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

  /** Begrenzt die Bildschirmgröße der Ländernamen, damit sie beim Hineinzoomen nicht die Nachbarn überdecken. */
  private scaleLabels(): void {
    const zoom = this.viewport.scale.x;
    if (zoom === this.labelZoom && this.drawnLabels === this.labelsScaledFor) return;
    this.labelZoom = zoom;
    this.labelsScaledFor = this.drawnLabels;
    const shown: Text[] = [];
    for (const tx of this.labelPool) {
      if (!tx.visible) continue;
      // Schrift in Bildschirmgröße rastern (drei Stufen) und nur verkleinern, damit sie in jeder Zoomstufe scharf ist
      const onScreen = Math.min(MAX_LABEL_PX, (labelSize.get(tx) ?? 10) * zoom);
      const raster = onScreen <= 12 ? 12 : onScreen <= 22 ? 22 : MAX_LABEL_PX;
      if (tx.style.fontSize !== raster) { tx.style.fontSize = raster; tx.style.letterSpacing = raster * 0.1; }
      tx.scale.set(onScreen / raster / zoom);
      tx.renderable = onScreen >= MIN_LABEL_PX || (mineLabel.get(tx) ?? false);
      if (tx.renderable) shown.push(tx);
    }
    // Überlappende Namen ausblenden; größere Länder (größere Schrift) haben Vorrang.
    // Das eigene Land steht immer da.
    shown.sort((a, b) => Number(mineLabel.get(b) ?? false) - Number(mineLabel.get(a) ?? false)
      || Number(b.style.fontSize) * b.scale.x - Number(a.style.fontSize) * a.scale.x);
    const boxes: number[] = [];
    for (const tx of shown) {
      const w = tx.width * 0.58, h = tx.height * 0.42; // etwas Abstand, damit Namen nicht ineinanderlaufen
      const x = tx.x, y = tx.y;
      let free = true;
      for (let k = 0; k < boxes.length; k += 4) {
        if (Math.abs(x - boxes[k]) < w + boxes[k + 2] && Math.abs(y - boxes[k + 1]) < h + boxes[k + 3]) { free = false; break; }
      }
      tx.renderable = free;
      if (free) boxes.push(x, y, w, h);
    }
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
    const diplo = this.timed() ? Math.floor(s.day / 10) : -1;
    const all = this.drawnWar !== s.warVersion || this.drawnOwner < 0; // Kriege ändern auch, was als besetzt gilt
    if (all || this.drawnSel !== this.selectedCountry || this.drawnPlayer !== s.player || this.drawnMode !== this.mode || this.drawnDiplo !== diplo) {
      const special = this.mode === 'diplomacy' ? (s.player >= 0 ? diplomacyColors(s) : null) : modeColors(s, this.mode);
      this.land.setLook(s, { colors: special ?? s.countries.map((c) => c.color), fronts: !special && this.mode !== 'terrain', terrain: this.mode === 'terrain', selected: this.selectedCountry, player: s.player });
    }
    if (all || this.drawnOwner !== s.ownerVersion) this.land.setCells(s, all);
    this.drawnMode = this.mode;
    this.drawnDiplo = diplo;
    this.drawnOwner = s.ownerVersion;
    this.drawnWar = s.warVersion;
    this.drawnSel = this.selectedCountry;
    this.drawnPlayer = s.player;
  }

  /** Namen der Meere, kursiv und zurückhaltend wie auf gedruckten Karten. */
  private drawSeaNames(): void {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de', scale = this.viewport.scale.x;
    if (this.seaLang !== lang) {
      this.seaLang = lang;
      this.seaLabels.removeChildren().forEach((c) => c.destroy());
      const W = this.worldW;
      for (const [lat, lon, size, de, en] of SEAS) {
        const tx = new Text({ text: lang === 'en' ? en : de, style: { fontFamily: MAP_FONT, fontStyle: 'italic', fontSize: size, fill: 0x9cc3d2, letterSpacing: size * 0.16 } });
        tx.anchor.set(0.5);
        tx.position.set(((lon + 180) / 360) * W * CELL, ((90 - lat) / 180) * (W / 2) * CELL);
        this.seaLabels.addChild(tx);
      }
    }
    for (const c of this.seaLabels.children as Text[]) {
      const on = Number(c.style.fontSize) * scale;
      c.visible = on >= 9 && on < 150;
    }
  }

  private drawLabels(s: GameState): void {
    this.drawnLabels = s.day;
    this.labelsScaledFor = -2;
    let k = 0;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'de';
    for (const c of s.countries) {
      const st = s.stats[c.id];
      if (!c.alive || st.labelCells < 12) continue;
      const name = countryName(c, lang).toLocaleUpperCase(lang);
      const size = Math.max(10, Math.min(90, (st.labelW * CELL * 0.9) / Math.max(4, name.length) * 1.22));
      let tx = this.labelPool[k];
      if (!tx) {
        tx = new Text({ text: '', style: { fontFamily: MAP_FONT, fill: INK, align: 'center' } });
        tx.anchor.set(0.5);
        tx.alpha = 0.86;
        this.labelPool.push(tx);
        this.labels.addChild(tx);
      }
      tx.visible = true;
      if (tx.text !== name) tx.text = name;
      if (labelSize.get(tx) !== size) { labelSize.set(tx, size); this.labelZoom = -1; }
      mineLabel.set(tx, c.id === s.player);
      const [lx, ly] = labelSpot(s, c.id, st.labelX, st.labelY);
      tx.position.set(lx * CELL, ly * CELL);
      k++;
    }
    for (; k < this.labelPool.length; k++) this.labelPool[k].visible = false;
  }

  private drawArmies(s: GameState, sel: Set<number>): void {
    // Armeen bewegen sich nur mit dem Spieltag: neu zeichnen nur bei neuem Tag, Zoom oder Auswahl.
    // Gezeichnet wird nur, was im Bild liegt (mit Rand, damit Schieben nicht jedes Mal neu zeichnet).
    this.armyG.visible = this.badges.visible = !this.hideArmies;
    const vb = this.viewport.getVisibleBounds(), pad = Math.max(vb.width, vb.height) * 0.35, step = pad * 0.7;
    const key = `${s.day}|${this.viewport.scale.x}|${s.armies.length}|${Math.round(vb.x / step)}|${Math.round(vb.y / step)}|${[...sel].join(',')}`;
    if (key === this.armyKey) return;
    this.armyKey = key;
    const g = this.armyG;
    g.clear();
    this.selG.clear();
    const W = s.W;
    const scale = this.viewport.scale.x;
    // Stapel: mehrere Armeen eines Landes auf derselben Zelle bekommen eine Zahl
    const stacks = new Map<string, number>();
    for (const a of s.armies) { const k = `${a.owner}|${a.cell}|${a.next}`; stacks.set(k, (stacks.get(k) ?? 0) + 1); }
    let badge = 0;
    for (const a of s.armies) {
      const [x, y] = armyPos(s, a.cell, a.next, a.progress, W);
      const r = armyRadius(a.strength, scale) * (scale < 0.32 && a.owner !== s.player ? 0.72 : 1); // in der Weltübersicht treten fremde Truppen zurück
      if (!sel.has(a.id) && (x < vb.x - pad || x > vb.x + vb.width + pad || y < vb.y - pad || y > vb.y + vb.height + pad)) continue;
      const mine = a.owner === s.player;
      const alpha = a.retreating ? 0.55 : 1;
      unitCounter(g, a, x, y, r, s.countries[a.owner].color, mine, alpha, r * scale);
      // Eingegraben: Wall aus Sandsäcken vor dem Schild, dichter mit der Zeit
      if ((a.dig ?? 0) > 0.15 && r * scale >= 5) {
        const n = 3 + Math.round((a.dig ?? 0) * 4);
        for (let i = 0; i < n; i++) g.roundRect(x - r * 1.5 + (i * r * 3) / n, y - r * 1.32, (r * 2.7) / n, r * 0.36, r * 0.16).fill({ color: 0xc9b183, alpha }).stroke({ color: INK, width: r * 0.08, alpha });
      }
      // Eingekesselt: gelber Rahmen mit offenen Ecken
      if (a.cut) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.moveTo(x + sx * r * 1.75, y + sy * r * 0.5).lineTo(x + sx * r * 1.75, y + sy * r * 1.45).lineTo(x + sx * r * 0.8, y + sy * r * 1.45).stroke({ color: 0xffb02e, width: 2 / scale });
      if (a.gen && scale > (mine ? 0.25 : 2.2)) g.star(x, y - r * 1.5, 5, r * 0.6).fill({ color: GOLD, alpha }).stroke({ color: INK, width: r * 0.12 });
      // Balken unter dem Zeichen: Länge = Stärke (volle Armee = voller Balken), Farbe = Moral
      if (scale > 0.25 && (mine || a.battle || sel.has(a.id))) {
        const bw = r * 2.5, bh = Math.max(1.2 / scale, r * 0.3), by = y + r * 0.98;
        const mc = a.morale >= 0.6 ? 0x7cc98f : a.morale >= RETREAT_MORALE ? GOLD : FIRE;
        g.rect(x - bw / 2 - r * 0.08, by - r * 0.06, bw + r * 0.16, bh + r * 0.12).fill({ color: INK, alpha: 0.9 });
        g.rect(x - bw / 2, by, bw * Math.min(1, a.strength / ARMY_SIZE), bh).fill({ color: mc });
      }
      const k = `${a.owner}|${a.cell}|${a.next}`;
      const n = stacks.get(k) ?? 1;
      if (n > 1 && scale > 0.3) {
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
        tx.scale.set(1 / scale);
        tx.position.set(x + r * 1.3, y - r * 0.9);
        badge++;
      }
      if (sel.has(a.id)) {
        this.selG.roundRect(x - r * 1.6, y - r * 1.2, r * 3.2, r * 2.9, r * 0.25).stroke({ color: GOLD, width: 2 / scale });
        if (a.next >= 0) {
          this.selG.moveTo(x, y);
          let px = x, ex = x, ey = y, fx = x, fy = y;
          for (const c of [a.next, ...a.path]) {
            let cx = (c % W + 0.5) * CELL;
            if (Math.abs(cx - px) > (W * CELL) / 2) cx += cx < px ? W * CELL : -W * CELL;
            fx = ex; fy = ey; ex = cx; ey = (Math.floor(c / W) + 0.5) * CELL;
            this.selG.lineTo(ex, ey);
            px = cx;
          }
          this.selG.stroke({ color: GOLD, width: 2.2 / scale, alpha: 0.9, cap: 'round', join: 'round' });
          // Pfeilspitze am Ziel
          const w = Math.atan2(ey - fy, ex - fx), q = 9 / scale;
          this.selG.poly([ex + Math.cos(w) * q, ey + Math.sin(w) * q, ex + Math.cos(w + 2.4) * q, ey + Math.sin(w + 2.4) * q, ex + Math.cos(w - 2.4) * q, ey + Math.sin(w - 2.4) * q]).fill({ color: GOLD });
        }
      }
    }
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
        const [ax, ay] = armyPos(s, a.cell, a.next, a.progress, W);
        const [bx, by] = armyPos(s, b.cell, b.next, b.progress, W);
        this.fights.push({ x: (ax + bx) / 2, y: (ay + by) / 2, big: a.owner === s.player || b.owner === s.player });
      }
    }
    for (let k = badge; k < this.badgePool.length; k++) this.badgePool[k].visible = false;
  }
}

/**
 * Zeichen wie auf einer Lagekarte: Schild in Landesfarbe mit dem Sinnbild der Gattung
 * (Soldat, Berg, Geschütz, Panzer, Schiff).
 */
function unitCounter(g: Graphics, a: Army, x: number, y: number, r: number, col: readonly number[], mine: boolean, alpha: number, px: number): void {
  const w = r * 2.5, h = r * 1.7, l = x - w / 2, t = y - h / 2;
  const c = (k: number) => (Math.round(col[0] * k) << 16) | (Math.round(col[1] * k) << 8) | Math.round(col[2] * k);
  const edge = mine ? IVORY : INK;
  g.rect(l + r * 0.14, t + r * 0.2, w, h).fill({ color: 0x000000, alpha: 0.28 * alpha });
  g.rect(l, t, w, h).fill({ color: c(mine ? 0.42 : 0.5), alpha }).stroke({ color: edge, width: Math.max(r * 0.16, (mine ? 1.6 : 1.1) * r / px), alpha });
  if (px < 7) return; // aus der Ferne nur das Schild
  glyph(g, a.kind, x, y, r * 0.98, { color: IVORY, alpha });
}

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

/** Länderfarben der Ansichten Rohstoffe, Stabilität und Technik; null = normale Farben. */
function modeColors(s: GameState, mode: MapMode): RGB[] | null {
  if (mode === 'resources') return s.countries.map((c) => c.color.map((v) => 120 + v * 0.35) as RGB);
  if (mode !== 'stability' && mode !== 'tech') return null;
  const max = Math.max(1, ...s.countries.map((c) => (c.alive ? c.techs?.length ?? 0 : 0)));
  return s.countries.map((c) => {
    const v = Math.max(0, Math.min(1, mode === 'tech' ? (c.techs?.length ?? 0) / max : ((c.stab ?? 60) - 15) / 70));
    const [a, b, k] = v < 0.5 ? [HEAT[0], HEAT[1], v * 2] : [HEAT[1], HEAT[2], v * 2 - 1];
    return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as RGB;
  });
}

/**
 * Der Schwerpunkt einer Fläche liegt bei gebogenen Ländern (Norwegen, Chile) oft im Nachbarland.
 * Dann den Namen auf die nächste eigene Zelle setzen.
 */
function labelSpot(s: GameState, c: number, x: number, y: number): [number, number] {
  const { W, H } = s;
  const cx = Math.floor(x), cy = Math.floor(y);
  const own = (xx: number, yy: number) => yy >= 0 && yy < H && s.owner[yy * W + ((xx % W) + W) % W] === c;
  if (own(cx, cy)) return [x, y];
  for (let r = 1; r <= 20; r++) {
    let best: [number, number] | null = null, bestD = Infinity;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !own(cx + dx, cy + dy)) continue;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = [cx + dx + 0.5, cy + dy + 0.5]; }
      }
    }
    if (best) return best;
  }
  return [x, y];
}

/** Farben der diplomatischen Karte (siehe Legende in main.ts: DIPLO_LEGEND). */
type DiploKey = 'me' | 'vassal' | 'overlord' | 'ally' | 'war' | 'truce' | 'good' | 'neutral' | 'bad';
const DIPLO_NORMAL: Record<DiploKey, [number, number, number]> = {
  me: [236, 196, 84], vassal: [214, 170, 96], overlord: [176, 142, 210], ally: [92, 160, 224],
  war: [222, 84, 64], truce: [160, 160, 168], good: [118, 192, 128], neutral: [150, 156, 162], bad: [214, 132, 92],
};
// Für Rot-Grün-Sehschwäche: Krieg und Freund unterscheiden sich in Farbton UND Helligkeit (Blau gegen Magenta)
const DIPLO_CB: Record<DiploKey, [number, number, number]> = {
  me: [240, 228, 66], vassal: [230, 159, 0], overlord: [130, 100, 190], ally: [0, 114, 178],
  war: [190, 40, 110], truce: [190, 190, 196], good: [86, 180, 233], neutral: [140, 146, 152], bad: [222, 150, 190],
};
export const DIPLO: Record<DiploKey, [number, number, number]> = { ...DIPLO_NORMAL };
/** Schaltet die Farben der diplomatischen Karte um (Einstellung „farbenblind-freundlich“). */
export function setDiploPalette(colorblind: boolean): void {
  Object.assign(DIPLO, colorblind ? DIPLO_CB : DIPLO_NORMAL);
}

function diplomacyColors(s: GameState): [number, number, number][] {
  const p = s.player, n = s.countries.length;
  const mix = (a: readonly number[], b: readonly number[], t: number): [number, number, number] => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t) as [number, number, number];
  return s.countries.map((c) => {
    if (c.id === p) return [...DIPLO.me];
    if (c.overlord === p) return [...DIPLO.vassal];
    if (s.countries[p].overlord === c.id) return [...DIPLO.overlord];
    if (s.warMatrix[p * n + c.id]) return [...DIPLO.war];
    if (s.alliances.some((a) => (a.a === p && a.b === c.id) || (a.b === p && a.a === c.id))) return [...DIPLO.ally];
    if (s.truces.some((t) => ((t.a === p && t.b === c.id) || (t.b === p && t.a === c.id)) && t.until > s.day)) return [...DIPLO.truce];
    const r = Math.max(-1, Math.min(1, s.relations[p * n + c.id] / 50)); // ab ±50 volle Farbe
    return r >= 0 ? mix(DIPLO.neutral, DIPLO.good, r) : mix(DIPLO.neutral, DIPLO.bad, -r);
  });
}

export function armyPos(s: GameState, cell: number, next: number, progress: number, W: number): [number, number] {
  let x = (cell % W) + 0.5, y = Math.floor(cell / W) + 0.5;
  if (next >= 0 && progress > 0) {
    let nx = (next % W) + 0.5;
    const ny = Math.floor(next / W) + 0.5;
    if (Math.abs(nx - x) > W / 2) nx += nx < x ? W : -W;
    x += (nx - x) * progress;
    y += (ny - y) * progress;
  }
  void s;
  return [x * CELL, y * CELL];
}
