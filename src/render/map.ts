// Kartendarstellung mit PixiJS: Länder als Textur (2 × 2 Pixel je Zelle, Grenzen als dunkle Kante),
// Armeen als Kreise, Ländernamen als Text.

import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { NONE, ARMY_SIZE, cityAt, type Army, type GameState, type StrikeKind } from '../sim';
import { RETREAT_MORALE } from '../sim/balance';
import { countryName } from '../ui/names';

export const CELL = 8; // Weltkoordinaten pro Zelle
const SUB = 2; // Texturpixel je Zelle
const SEA: [number, number, number] = [15, 34, 51];
const EMPTY: [number, number, number] = [205, 210, 214];
/** Kartenansichten, in der Reihenfolge der Taste L. */
export const MAP_MODES = ['political', 'diplomacy', 'terrain', 'resources', 'stability', 'tech'] as const;
export type MapMode = (typeof MAP_MODES)[number];
type RGB = [number, number, number];
export const RELIEF_COLORS: RGB[] = [[126, 166, 108], [142, 128, 118], [222, 196, 134], [58, 120, 78], [186, 202, 208]]; // Ebene, Gebirge, Wüste, Dschungel, Tundra
export const RES_COLORS: RGB[] = [[242, 201, 76], [40, 40, 48], [196, 98, 66], [156, 110, 224]]; // Nahrung, Öl, Eisen, Seltene Erden
export const HEAT: RGB[] = [[196, 72, 62], [226, 196, 110], [84, 166, 112]]; // niedrig, mittel, hoch
const RELIEF_SHADE = [1, 0.86, 1.06, 0.93, 1.04]; // zarte Schattierung in der politischen Karte
const CITY_ZOOM = 0.42; // ab hier erscheinen Städte
const CITY_NAME_ZOOM = 1;
const MAX_CITY_NAMES = 70;
/** Kleinste gezeigte Stadt (Tsd. Einwohner) je nach Zoom. */
const minCityPop = (scale: number) => (scale < 0.7 ? 4000 : scale < 1.1 ? 1500 : 0);
/** Radius des Armeezeichens in Weltkoordinaten: fast gleich groß auf dem Bildschirm, unabhängig vom Zoom. */
export const armyRadius = (men: number, scale: number) => ((4 + 5 * Math.min(1.2, Math.sqrt(scale))) / scale) * (0.75 + 0.35 * Math.min(1.6, Math.sqrt(men / 20000)));
const MAX_LABEL_PX = 44;
// größte Schrift der Ländernamen auf dem Bildschirm

const mineLabel = new WeakMap<Text, boolean>(); // Beschriftung des Spielerlandes

export class MapView {
  app = new Application();
  viewport!: Viewport;
  private canvas = document.createElement('canvas');
  private ctx!: CanvasRenderingContext2D;
  private img!: ImageData;
  private tex!: Texture;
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
  private lastOwner = new Uint16Array(0);
  private armyKey = '';
  private drawnLabels = -1;
  private labelAlive = -1; // Anzahl lebender Länder beim letzten Beschriften
  private labelZoom = -1;
  private labelsScaledFor = -2;
  selectedCountry = -1;
  /** Kartenansicht: Länderfarben, Verhältnis zum Spieler, Gelände, Rohstoffe, Stabilität oder Technik. */
  mode: MapMode = 'political';
  private drawnMode = '';
  private diploColors: [number, number, number][] | null = null;
  private drawnDiplo = -1;
  private worldW = 0;

  async init(host: HTMLElement, s: GameState): Promise<void> {
    await this.app.init({ resizeTo: host, background: '#0f2233', antialias: true, preference: 'webgl' });
    host.appendChild(this.app.canvas);
    const worldW = s.W * CELL, worldH = s.H * CELL;
    this.worldW = s.W;
    this.viewport = new Viewport({ screenWidth: host.clientWidth, screenHeight: host.clientHeight, worldWidth: worldW, worldHeight: worldH, events: this.app.renderer.events });
    this.app.stage.addChild(this.viewport);
    this.viewport.drag({ mouseButtons: 'left-middle' }).pinch().wheel().decelerate()
      .clampZoom({ minScale: Math.min(host.clientWidth / worldW, 0.12), maxScale: 6 })
      .clamp({ direction: 'all', underflow: 'center' });
    this.app.renderer.on('resize', (w: number, h: number) => this.viewport.resize(w, h, worldW, worldH));

    this.canvas.width = s.W * SUB;
    this.canvas.height = s.H * SUB;
    this.ctx = this.canvas.getContext('2d')!;
    this.img = this.ctx.createImageData(this.canvas.width, this.canvas.height);
    this.tex = Texture.from(this.canvas);
    this.tex.source.scaleMode = 'linear'; // weiche Kanten statt Pixelklötze
    const sprite = new Sprite(this.tex);
    sprite.scale.set(CELL / SUB);
    this.viewport.addChild(sprite, this.cityG, this.ringG, this.labels, this.cityLabels, this.armyG, this.selG, this.badges, this.markG);
    this.viewport.fit(true, worldW * 0.86, worldH * 0.6);
    this.viewport.moveCenter(worldW * 0.52, worldH * 0.36);
  }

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
    this.scaleLabels();
    this.drawCities(s);
    this.drawRings();
    this.drawArmies(s, selectedArmies);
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
    for (const q of this.rings) g.circle(((q.cell % W) + 0.5) * CELL, (Math.floor(q.cell / W) + 0.5) * CELL, q.r * CELL).fill({ color: 0xffe14a, alpha: 0.05 }).stroke({ color: 0xffe14a, width: 1.5 / scale, alpha: 0.8 });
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
          if (c.b.fort) g.rect(x - q * 2, y - q * 2, q * 4, q * 4).stroke({ color: 0x0b1520, width: (0.8 + 0.5 * c.b.fort) * u, alpha: 0.8 });
          if (cap) g.circle(x, y, q * 1.9).stroke({ color: 0x0b1520, width: 1.4 * u });
          g.circle(x, y, q).fill({ color: mine && c.job ? 0xffe14a : 0xffffff }).stroke({ color: 0x0b1520, width: u });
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
        const x = ((c.cell % W) + 0.5) * CELL, y = (Math.floor(c.cell / W) + 0.5) * CELL + 9 / scale;
        const w = (c[lang].length * 6) / scale;
        if (boxes.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 + 4 / scale && Math.abs(q[1] - y) < 13 / scale)) continue;
        boxes.push([x, y, w]);
        let tx = this.cityPool[k];
        if (!tx) {
          tx = new Text({ text: '', style: { fontFamily: 'Barlow Semi Condensed, sans-serif', fontWeight: '600', fontSize: 12, fill: 0xffffff, stroke: { color: 0x0b1520, width: 3 } } });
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
        g.circle(m.x, m.y, q * 1.7 * k).stroke({ color: 0xff4a2e, width: 3 / scale, alpha: 1 - k });
        continue;
      }
      const k = (now - m.t) / 600;
      g.circle(m.x, m.y, (4 + 14 * k) / Math.sqrt(scale) * 2).stroke({ color: 0xffe14a, width: 2 / scale, alpha: 1 - k });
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
      const onScreen = Number(tx.style.fontSize) * zoom;
      tx.scale.set(onScreen > MAX_LABEL_PX ? MAX_LABEL_PX / onScreen : 1);
      shown.push(tx);
    }
    // Überlappende Namen ausblenden; größere Länder (größere Schrift) haben Vorrang.
    // Das eigene Land steht immer da.
    shown.sort((a, b) => Number(mineLabel.get(b) ?? false) - Number(mineLabel.get(a) ?? false)
      || Number(b.style.fontSize) * b.scale.x - Number(a.style.fontSize) * a.scale.x);
    const boxes: number[] = [];
    for (const tx of shown) {
      const w = tx.width * 0.54, h = tx.height * 0.42; // etwas Abstand, damit Namen nicht ineinanderlaufen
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

  /**
   * Zeichnet die Länderfläche. Ändern sich nur Besitzer einzelner Zellen, werden nur diese Zellen
   * und ihre linken/oberen Nachbarn (deren Grenzkante) neu gezeichnet; sonst alles.
   */
  private drawTerritory(s: GameState): void {
    // Diplomatische Karte: Beziehungen ändern sich langsam, alle 10 Tage neu einfärben
    const diplo = this.timed() ? Math.floor(s.day / 10) : -1;
    const full = this.drawnWar !== s.warVersion || this.drawnSel !== this.selectedCountry || this.drawnPlayer !== s.player
      || this.lastOwner.length !== s.owner.length || this.drawnOwner < 0 || this.drawnMode !== this.mode || this.drawnDiplo !== diplo;
    this.drawnMode = this.mode;
    this.drawnDiplo = diplo;
    if (full) this.diploColors = this.mode === 'diplomacy' ? (s.player >= 0 ? diplomacyColors(s) : null) : modeColors(s, this.mode);
    this.drawnOwner = s.ownerVersion;
    this.drawnWar = s.warVersion;
    this.drawnSel = this.selectedCountry;
    this.drawnPlayer = s.player;
    const { W, H, owner } = s;
    if (full) {
      this.lastOwner = owner.slice();
      for (let i = 0; i < W * H; i++) this.drawCell(s, i);
      this.ctx.putImageData(this.img, 0, 0);
    } else {
      const last = this.lastOwner;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let i = 0; i < owner.length; i++) {
        if (owner[i] === last[i]) continue;
        last[i] = owner[i];
        const x = i % W, y = (i / W) | 0;
        this.drawCell(s, i);
        this.drawCell(s, y * W + ((x - 1 + W) % W));
        if (y > 0) this.drawCell(s, i - W);
        if (x - 1 < x0) x0 = Math.max(0, x - 1);
        if (x > x1) x1 = x;
        if (y - 1 < y0) y0 = Math.max(0, y - 1);
        if (y > y1) y1 = y;
        if (x === 0) { x0 = 0; x1 = W - 1; } // linker Nachbar liegt am anderen Kartenrand
      }
      if (x1 < 0) return;
      this.ctx.putImageData(this.img, 0, 0, x0 * SUB, y0 * SUB, (x1 - x0 + 1) * SUB, (y1 - y0 + 1) * SUB);
    }
    this.tex.source.update();
  }

  private drawCell(s: GameState, i: number): void {
    const { W, H, owner, terrain } = s;
    const d = this.img.data;
    const TW = W * SUB;
    const n = s.countries.length;
    const player = s.player;
    const x = i % W, y = (i / W) | 0;
    const o = owner[i];
    const relief = s.relief && terrain[i] ? s.relief[i] : 0;
    const c = terrain[i] === 0 ? SEA : this.mode === 'terrain' && s.relief ? RELIEF_COLORS[relief] : o === NONE ? EMPTY : this.diploColors ? this.diploColors[o] : s.countries[o].color;
    // Politische Karte: Gebirge dunkler, Wüste heller, damit man das Gelände ahnt
    const shade = relief && this.mode === 'political' ? RELIEF_SHADE[relief] : 1;
    let r = Math.min(255, c[0] * shade), g = Math.min(255, c[1] * shade), b = Math.min(255, c[2] * shade);
    if (o !== NONE && o === this.selectedCountry) { r = r * 0.7 + 76; g = g * 0.7 + 76; b = b * 0.7 + 76; }
    const right = y * W + ((x + 1) % W);
    const down = y + 1 < H ? i + W : i;
    const borderR = owner[right] !== o && terrain[i] + terrain[right] > 0;
    const borderD = owner[down] !== o && terrain[i] + terrain[down] > 0;
    const plain = this.diploColors !== null || this.mode === 'terrain'; // nur die politische Karte hat Streifen
    // Feindliches Land bekommt einen roten Grenzrand statt eines Karomusters über die ganze Fläche
    const hostile = !plain && player >= 0 && o !== NONE && o !== player && s.warMatrix[player * n + o] === 1;
    // Im Krieg besetztes Land: Grundfarbe des alten Besitzers, Streifen in der Farbe des Besatzers.
    // So sieht man auf einen Blick, wer wie weit vorgerückt ist.
    const k = s.core[i];
    const occupied = !plain && terrain[i] !== 0 && o !== NONE && k !== NONE && k !== o && k < n && s.countries[k].alive && s.warMatrix[o * n + k] === 1;
    // Angekündigter Aufstand: Das unruhige Gebiet trägt Streifen in der Farbe des alten Landes
    const unrest = !plain && !occupied && terrain[i] !== 0 && o !== NONE && k !== NONE && k !== o && k < n && !s.countries[k].alive &&
      s.countries[k].unrestFrom === o && (s.countries[k].unrestUntil ?? -1) > s.day;
    let br = r, bg = g, bb0 = b;
    if (unrest) { const kc = s.countries[k].color; br = kc[0]; bg = kc[1]; bb0 = kc[2]; }
    if (occupied) { const kc = s.countries[k].color; br = kc[0]; bg = kc[1]; bb0 = kc[2]; }
    for (let sy = 0; sy < SUB; sy++) {
      for (let sx = 0; sx < SUB; sx++) {
        let rr = r, gg = g, bb = b;
        if ((occupied || unrest) && ((x * SUB + sx) + (y * SUB + sy)) % 6 >= 3) { rr = br; gg = bg; bb = bb0; }
        const edge = (sx === SUB - 1 && borderR) || (sy === SUB - 1 && borderD);
        if (edge && terrain[i]) {
          if (hostile || (owner[right] !== NONE && edgeHostile(s, player, owner[right], n)) || (owner[down] !== NONE && edgeHostile(s, player, owner[down], n))) { rr = 200; gg = 50; bb = 40; }
          else { rr *= 0.55; gg *= 0.55; bb *= 0.55; }
        }
        const p = ((y * SUB + sy) * TW + x * SUB + sx) * 4;
        d[p] = rr; d[p + 1] = gg; d[p + 2] = bb; d[p + 3] = 255;
      }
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
      const name = countryName(c, lang);
      const size = Math.max(10, Math.min(90, (st.labelW * CELL * 0.9) / Math.max(4, name.length) * 1.6));
      let tx = this.labelPool[k];
      if (!tx) {
        tx = new Text({ text: '', style: { fontFamily: 'Barlow Semi Condensed, sans-serif', fontWeight: '600', fill: 0x0b1520, align: 'center', letterSpacing: 1 } });
        tx.anchor.set(0.5);
        tx.alpha = 0.72;
        this.labelPool.push(tx);
        this.labels.addChild(tx);
      }
      tx.visible = true;
      if (tx.text !== name) tx.text = name;
      tx.style.fontSize = size;
      mineLabel.set(tx, c.id === s.player);
      const [lx, ly] = labelSpot(s, c.id, st.labelX, st.labelY);
      tx.position.set(lx * CELL, ly * CELL);
      k++;
    }
    for (; k < this.labelPool.length; k++) this.labelPool[k].visible = false;
  }

  private drawArmies(s: GameState, sel: Set<number>): void {
    // Armeen bewegen sich nur mit dem Spieltag: neu zeichnen nur bei neuem Tag, Zoom oder Auswahl.
    const key = `${s.day}|${this.viewport.scale.x}|${s.armies.length}|${[...sel].join(',')}`;
    if (key === this.armyKey) return;
    this.armyKey = key;
    const g = this.armyG;
    g.clear();
    this.selG.clear();
    const W = s.W;
    const scale = this.viewport.scale.x;
    // Größe in Bildschirmpunkten fast unabhängig vom Zoom (5–10 px), damit Armeen nie zu winzigen Punkten werden
    const base = armyRadius(0, scale) / 0.75;
    // Stapel: mehrere Armeen eines Landes auf derselben Zelle bekommen eine Zahl
    const stacks = new Map<string, number>();
    for (const a of s.armies) { const k = `${a.owner}|${a.cell}|${a.next}`; stacks.set(k, (stacks.get(k) ?? 0) + 1); }
    let badge = 0;
    for (const a of s.armies) {
      const [x, y] = armyPos(s, a.cell, a.next, a.progress, W);
      const r = armyRadius(a.strength, scale);
      const col = s.countries[a.owner].color;
      // dunkler als das Land, damit die Armee sich vom eigenen Gebiet abhebt, aber in Landesfarbe erkennbar bleibt
      const fill = ((col[0] * 0.5) << 16) | ((col[1] * 0.5) << 8) | (col[2] * 0.5);
      const mine = a.owner === s.player;
      const alpha = a.retreating ? 0.55 : 1;
      // Dunkle Scheibe mit Kern in Landesfarbe: auf jedem Land sichtbar, auch auf dem eigenen
      armyShape(g, a, x, y, r).fill({ color: fill, alpha }).stroke({ color: mine ? 0xffffff : 0x0b1520, width: mine ? Math.max(1.6, r * 0.3) : Math.max(1, r * 0.25), alpha });
      if (a.gen && scale > (mine ? 0.25 : 2.2)) g.star(x, y - r * 1.55, 5, r * 0.62).fill({ color: 0xffd34a, alpha }).stroke({ color: 0x0b1520, width: r * 0.12 });
      if (a.cut) g.circle(x, y, r + 5).stroke({ color: 0xffb02e, width: 2, alpha: 0.9 }); // eingekesselt
      if (a.battle) g.circle(x, y, r + 3).stroke({ color: 0xff4a2e, width: 2 });
      // Balken unter der Armee: Länge = Stärke (volle Armee = voller Balken), Farbe = Moral
      if (scale > 0.25 && (mine || a.battle || sel.has(a.id))) {
        const bw = r * 2.4, bh = Math.max(1.2, r * 0.32), by = y + r + 2.5;
        const fillW = bw * Math.min(1, a.strength / ARMY_SIZE);
        const mc = a.morale >= 0.6 ? 0x5fd17a : a.morale >= RETREAT_MORALE ? 0xe8c27a : 0xff6b4a;
        g.rect(x - bw / 2, by, bw, bh).fill({ color: 0x0b1520, alpha: 0.85 });
        g.rect(x - bw / 2, by, fillW, bh).fill({ color: mc });
      }
      const k = `${a.owner}|${a.cell}|${a.next}`;
      const n = stacks.get(k) ?? 1;
      if (n > 1 && scale > 0.3) {
        stacks.set(k, 0); // Zahl nur einmal je Stapel
        let tx = this.badgePool[badge];
        if (!tx) {
          tx = new Text({ text: '', style: { fontFamily: 'Barlow Semi Condensed, sans-serif', fontWeight: '700', fontSize: 13, fill: 0xffffff, stroke: { color: 0x0b1520, width: 3 } } });
          tx.anchor.set(0.5);
          this.badgePool.push(tx);
          this.badges.addChild(tx);
        }
        tx.visible = true;
        if (tx.text !== String(n)) tx.text = String(n);
        tx.scale.set(1 / scale);
        tx.position.set(x + r * 0.9, y - r * 0.9);
        badge++;
      }
      if (sel.has(a.id)) {
        this.selG.circle(x, y, r + 4).stroke({ color: 0xffe14a, width: 2 });
        if (a.next >= 0) {
          this.selG.moveTo(x, y);
          let px = x;
          for (const c of [a.next, ...a.path]) {
            let cx = (c % W + 0.5) * CELL;
            if (Math.abs(cx - px) > (W * CELL) / 2) cx += cx < px ? W * CELL : -W * CELL;
            this.selG.lineTo(cx, (Math.floor(c / W) + 0.5) * CELL);
            px = cx;
          }
          this.selG.stroke({ color: 0xffe14a, width: 1.2, alpha: 0.7 });
        }
      }
    }
    // Schlachten: rote gekreuzte Linien zwischen den kämpfenden Armeen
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
        const mx = (ax + bx) / 2, my = (ay + by) / 2, q = base * 1.3;
        g.moveTo(mx - q, my - q).lineTo(mx + q, my + q).moveTo(mx + q, my - q).lineTo(mx - q, my + q)
          .stroke({ color: 0xff4a2e, width: Math.max(1.5, base * 0.45) });
      }
    }
    for (let k = badge; k < this.badgePool.length; k++) this.badgePool[k].visible = false;
  }
}

/** Umriss je Gattung: Kreis Infanterie, Dreieck Gebirgsjäger, Raute Artillerie, Rechteck Panzer, Rumpf Flotte. */
function armyShape(g: Graphics, a: Army, x: number, y: number, r: number): Graphics {
  switch (a.kind) {
    case 'tank': return g.roundRect(x - r * 1.25, y - r * 0.8, r * 2.5, r * 1.6, r * 0.3);
    case 'art': return g.poly([x, y - r * 1.25, x + r * 1.25, y, x, y + r * 1.25, x - r * 1.25, y]);
    case 'mtn': return g.poly([x, y - r * 1.25, x + r * 1.25, y + r * 0.9, x - r * 1.25, y + r * 0.9]);
    case 'fleet': return g.poly([x - r * 1.5, y - r * 0.5, x + r * 1.5, y - r * 0.5, x + r * 0.9, y + r * 0.8, x - r * 0.9, y + r * 0.8]);
    default: return g.circle(x, y, r);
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

/** Grenze zu einem Kriegsgegner des Spielers? (für die rote Frontlinie) */
function edgeHostile(s: GameState, player: number, o: number, n: number): boolean {
  return player >= 0 && o !== player && s.warMatrix[player * n + o] === 1;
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
