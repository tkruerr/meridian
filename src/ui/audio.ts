// Klang für meridian: alle Effekte und die Musik entstehen zur Laufzeit mit der Web Audio API.
// Keine Audiodateien: 0 Byte Download, offline sofort verfügbar, keine fremden Lizenzen.
//
// - Effekte: kurze Synthese-Klänge (Klick, Auswahl, Kriegserklärung, Gefecht, Frieden …).
// - Musik: Flächen, Melodie und Begleitung nach den Noten in score.ts, passend zur Lage im Spiel.
// - Umgebung: Brandung, Wind, Regen, Donner, Vögel, Grillen, Tierherden, Städte und ferne Front, je nachdem, was auf der Karte zu sehen ist (ambience.ts).
// - Einstellungen (Gesamt, Musik, Effekte, Umgebung, Stumm) liegen in localStorage.
// Ohne AudioContext (Tests, alte Browser) sind alle Funktionen still.

import type { FaunaKind } from '../render/fauna';
import { SILENCE, type Scene } from './ambience';
import { BREATH, midiHz, phrase, PIECES, type Lead, type Mood, type Piece } from './score';

export type Sfx =
  | 'click' | 'select' | 'move' | 'recruit' | 'war' | 'battle' | 'peace'
  | 'triumph' | 'alarm' | 'notify' | 'loss' | 'deny'
  | 'build' | 'coins' | 'study' | 'march' | 'engine' | 'horn' // Befehle (cues.ts)
  | 'whisper' | 'paper' | 'seal' | 'shipbell' | 'signal' // Nachrichten nach Thema (cues.ts)
  | 'aha' | 'womp' | 'sting' | 'splash' | 'sizzle' | 'whistle' // Minispiele (filmCue in cues.ts)
  | 'bells' // Jahreswechsel
  | 'jet' | 'flash' | 'ring' | 'cheer' | 'boo' | 'curtain' | 'voice' // Zwischensequenzen (cinema.ts)
  | 'note0' | 'note1' | 'note2' | 'note3' // Pauke, Tuba, Geige, Trompete (band.ts)
  | 'voice0' | 'voice1' | 'voice2' | 'voice3'; // Esel, Hund, Katze, Hahn

export interface AudioSettings {
  master: number; // 0…1
  music: number;
  sfx: number;
  ambient: number;
  muted: boolean;
}

export const DEFAULT_AUDIO: AudioSettings = { master: 0.7, music: 0.5, sfx: 0.8, ambient: 0.5, muted: false };
const KEY = 'meridian.audio';

const clamp01 = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

/** Liest gespeicherte Einstellungen; fehlerhafte Werte fallen auf Standardwerte zurück. */
export function parseSettings(raw: string | null): AudioSettings {
  let o: Partial<AudioSettings> = {};
  try { o = raw ? JSON.parse(raw) : {}; } catch { /* Standardwerte */ }
  if (!o || typeof o !== 'object') o = {};
  return {
    master: clamp01(o.master, DEFAULT_AUDIO.master),
    music: clamp01(o.music, DEFAULT_AUDIO.music),
    sfx: clamp01(o.sfx, DEFAULT_AUDIO.sfx),
    ambient: clamp01(o.ambient, DEFAULT_AUDIO.ambient),
    muted: typeof o.muted === 'boolean' ? o.muted : DEFAULT_AUDIO.muted,
  };
}

// Mindestabstand je Effekt in ms, damit 10×-Tempo nicht zum Dauerfeuer wird.
export const SFX_GAP: Record<Sfx, number> = {
  click: 40, select: 60, move: 120, recruit: 200, war: 600, battle: 700, peace: 600,
  triumph: 800, alarm: 800, notify: 500, loss: 500, deny: 300,
  build: 250, coins: 250, study: 250, march: 500, engine: 700, horn: 900,
  whisper: 600, paper: 400, seal: 500, shipbell: 900, signal: 700,
  bells: 3000, sting: 300, aha: 400, womp: 400, splash: 250, sizzle: 700, whistle: 500,
  jet: 2000, flash: 150, ring: 700, cheer: 600, boo: 600, curtain: 400, voice: 60, note0: 90, note1: 90, note2: 90, note3: 90, voice0: 90, voice1: 90, voice2: 90, voice3: 90,
};

const HOLD = 20, LAGE = new Set<Mood>(['peace', 'war', 'gloom', 'golden']);

class AudioEngine {
  settings: AudioSettings;
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private ambient!: GainNode;
  private beds: Partial<Record<keyof Scene, GainNode>> = {};
  private wired = new Map<keyof Scene, number>(); // hörbare Umgebungen; 0 oder der Wecker, der die verklungene abhängt
  private scene: Scene = SILENCE;
  private herd: FaunaKind | '' = '';
  private struck = -1e9;
  private quiet = 0; // so lange schweigt die Herde nach einem Ruf
  private turn: Partial<Record<Sfx, number>> = {}; // reihum andere Fassungen
  private verb!: ConvolverNode;
  private noise!: AudioBuffer;
  private last: Partial<Record<Sfx, number>> = {};
  private mood: Mood = 'peace'; // was gerade spielt
  private base: Mood = 'peace'; // Lage im Spiel; nach einer Szene geht es damit weiter
  private piece: Piece = PIECES.peace[0];
  private pieceAt: Partial<Record<Mood, number>> = {}; // wo die Stimmung beim nächsten Mal weitermacht
  private take: GainNode | null = null; // das laufende Stück; beim Wechsel der Stimmung wird es ausgeblendet
  private wet = new WeakMap<AudioNode, GainNode>(); // Weg in den Hall je Ausgang, damit der Hall denselben Reglern folgt
  private since = -HOLD;
  private heat = 0; // 0 bis 1: wie viele eigene Armeen gerade kämpfen
  private film = false;
  private solo = false;
  private hush = 0; // bis dahin tritt die Musik für Töne zurück, auf die es ankommt
  private chordIdx = 0;
  private lastNote = 67;
  private nextChord = 0;
  private timer = 0;
  private listeners = new Set<() => void>();

  constructor() {
    let raw: string | null = null;
    try { raw = localStorage.getItem(KEY); } catch { /* kein Speicher */ }
    this.settings = parseSettings(raw);
  }

  /** Muss aus einer Nutzergeste heraus aufgerufen werden (Autoplay-Regeln der Browser). */
  unlock(): void {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume(); return; }
    const AC = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.music = ctx.createGain();
    this.sfx = ctx.createGain();
    this.music.connect(this.master);
    this.sfx.connect(this.master);
    this.ambient = ctx.createGain();
    this.ambient.connect(this.master);
    // Fängt laute Augenblicke ab, wenn Musik, Jubel und Schlacht zusammenkommen
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -6; limit.knee.value = 4; limit.ratio.value = 12; limit.attack.value = 0.003; limit.release.value = 0.2;
    const trim = ctx.createGain();
    trim.gain.value = 0.8; // der Begrenzer hebt alles etwas an
    this.master.connect(limit).connect(trim).connect(ctx.destination);
    // Hall: kurz abklingendes Rauschen als Impulsantwort.
    this.verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.4);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    this.verb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.verb.connect(wet).connect(this.master);
    for (const bus of [this.music, this.sfx, this.ambient]) { const g = ctx.createGain(); g.connect(this.verb); this.wet.set(bus, g); }
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.makeBeds();
    this.applyGains();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void ctx.suspend(); else void ctx.resume();
    });
    this.nextChord = ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 1000);
    this.schedule();
  }

  set(p: Partial<AudioSettings>): void {
    this.settings = parseSettings(JSON.stringify({ ...this.settings, ...p }));
    try { localStorage.setItem(KEY, JSON.stringify(this.settings)); } catch { /* egal */ }
    this.applyGains();
    for (const f of this.listeners) f();
  }

  onChange(f: () => void): void { this.listeners.add(f); }

  setMood(m: Mood): void { this.base = m; if (!this.film || !this.own()) this.follow(); }
  /** Zur Lage wechseln. Schwankt sie im Tagestakt (Belagerung ja, nein, ja), bleibt ein Stück mindestens HOLD Sekunden. */
  private follow(): void {
    if (this.wish || this.base === this.mood) return;
    const now = this.ctx?.currentTime ?? 0;
    if (this.ctx && LAGE.has(this.base) && LAGE.has(this.mood) && now - this.since < HOLD) return; // schedule() holt es nach
    this.since = now;
    this.tune(this.base);
  }
  private tock = 0; // Sekunde des letzten Uhrschlags
  private wish = ''; // Stück, das der Spieler in den Einstellungen gewählt hat
  get wished(): string { return this.wish; }
  /** Ein Stück zum Anhören; '' oder das Ende des Stücks kehrt zur Musik der Lage zurück. */
  hear(id: string): void {
    const m = (Object.keys(PIECES) as Mood[]).find((k) => PIECES[k].some((x) => x.id === id));
    this.wish = m ? id : '';
    if (this.ctx) { this.endTake(1); this.nextChord = this.ctx.currentTime + 0.6; }
    this.mood = m ?? this.base;
    if (m) this.pieceAt[m] = PIECES[m].findIndex((x) => x.id === id);
    for (const f of this.listeners) f();
  }
  /** Je mehr eigene Armeen kämpfen, desto dichter trommelt die Kriegsmusik. */
  setHeat(fights: number): void { this.heat = Math.min(1, fights / 6); }
  /** Spielt gerade die eigene Musik einer Szene? */
  private own(): boolean { return this.mood === 'play' || this.mood === 'tense' || this.mood === 'grand' || this.closing(); }
  private closing(m: Mood | null = this.mood): boolean { return m === 'end' || m === 'lost'; }
  private tune(m: Mood): void {
    if (m === this.mood) return;
    this.mood = m;
    if (!this.ctx) return;
    this.endTake(2.5);
    this.nextChord = this.ctx.currentTime + 1;
  }
  /** In Zwischensequenzen spielt die Musik leiser, damit Stimmen und Klänge der Szene vorn stehen. own: Musik der Szene, gilt bis zum Schluss; nur die Schlussmusik einer Partie löst sie ab. */
  setFilm(on: boolean, own: Mood | null = null, solo = false): void { // solo: Der Spieler macht selbst Musik, die übrige tritt zurück
    if (on && this.wish) this.hear('');
    if (own && (!this.own() || this.closing(own))) this.tune(own); else if (!on) this.tune(this.base);
    this.film = on; this.solo = on && solo; this.applyGains();
  }
  private musicLevel(): number { return this.settings.music * 1.2 * (this.ctx && this.ctx.currentTime < this.hush ? 0.12 : this.film ? this.solo ? 0.05 : (this.closing() ? 0.85 : 0.55) : 1); }

  private applyGains(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, st = this.settings;
    this.master.gain.setTargetAtTime(st.muted ? 0 : st.master, t, 0.05);
    // Der Anteil am Hall ist auf die Grundeinstellung geeicht (zweite Zahl)
    for (const [bus, v, norm, slow] of [[this.music, this.musicLevel(), 0.6, 0.3], [this.sfx, st.sfx, 0.8, 0.05], [this.ambient, st.ambient, 0.5, 0.1]] as const) {
      bus.gain.setTargetAtTime(v, t, slow);
      this.wet.get(bus)?.gain.setTargetAtTime(v / norm, t, slow);
    }
  }

  private silent(): boolean {
    return !this.ctx || this.ctx.state !== 'running' || this.settings.muted || this.settings.master === 0;
  }

  // ---------- Bausteine ----------

  private echo(from: AudioNode, out: AudioNode, amount: number): void {
    const s = this.ctx!.createGain();
    s.gain.value = amount;
    from.connect(s).connect(this.wet.get(out) ?? this.wet.get(this.sfx)!);
  }

  private tone(freq: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine', out: AudioNode = this.sfx, glideTo = 0, attack = 0.005, verb = 0): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(out);
    if (verb) this.echo(g, out, verb);
    o.start(at);
    o.stop(at + dur + 0.05);
  }

  private hiss(at: number, dur: number, vol: number, filter: BiquadFilterType, freq: number, q = 1, out: AudioNode = this.sfx, verb = 0): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f).connect(g).connect(out);
    if (verb) this.echo(g, out, verb);
    src.start(at, Math.random() * 0.5);
    src.stop(at + dur + 0.05);
  }

  private drum(at: number, vol: number, freq = 90, out: AudioNode = this.sfx): void {
    this.tone(freq, at, 0.5, vol, 'sine', out, freq * 0.45, 0.003, 0.3);
    this.hiss(at, 0.08, vol * 0.4, 'lowpass', 900, 0.7, out);
  }

  // ---------- Effekte ----------

  play(name: Sfx): void {
    if (this.silent()) return;
    const now = performance.now();
    if (now - (this.last[name] ?? -1e9) < SFX_GAP[name]) return;
    this.last[name] = now;
    const t = this.ctx!.currentTime + 0.01;
    const n = midiHz;
    const ver = (this.turn[name] = (this.turn[name] ?? Math.floor(Math.random() * 3)) + 1) % 3, wob = 0.96 + Math.random() * 0.08; // drei Fassungen reihum, dazu leicht andere Tonhöhe
    if (name.startsWith('note')) { // Staatsorchester und andere Spiele nach Gehör
      if (t > this.hush) window.setTimeout(() => this.unhush(), 2600);
      this.hush = t + 2.5; this.applyGains();
    }
    switch (name) {
      case 'click': this.tone(1500 * wob, t, 0.045, 0.11, 'sine', this.sfx, 900); break;
      case 'select': this.tone(n(76), t, 0.08, 0.09, 'triangle'); this.tone(n(83), t + 0.05, 0.1, 0.08, 'triangle'); break;
      case 'move': this.hiss(t, 0.18, 0.19, 'bandpass', 700, 1.5); this.tone(n(64), t, 0.12, 0.08, 'triangle', this.sfx, n(67)); break;
      case 'build': for (const [d, v] of [[0, 1], [0.17, 0.75], [0.34, 1]]) { this.hiss(t + d, 0.05, 0.16 * v, 'bandpass', 2100 * wob, 1.2); this.tone(620 * wob, t + d, 0.09, 0.07 * v, 'triangle', this.sfx, 380, 0.002, 0.2); } break;
      case 'coins': for (const [d, m] of [[[0, 96], [0.06, 100], [0.14, 103]], [[0, 100], [0.08, 96], [0.13, 105]], [[0, 98], [0.05, 103], [0.16, 101]]][ver]) this.tone(n(m), t + d, 0.22, 0.065, 'triangle', this.sfx, 0, 0.002, 0.25); break;
      case 'study': this.hiss(t, 0.16, 0.07, 'highpass', 2600, 0.6); this.tone(n(79), t + 0.1, 0.3, 0.05, 'sine', this.sfx, 0, 0.01, 0.4); break;
      case 'march': for (let i = 0; i < 4; i++) { this.hiss(t + i * 0.16, 0.07, i % 2 ? 0.2 : 0.27, 'lowpass', 620, 0.8); this.tone(i % 2 ? 105 : 120, t + i * 0.16, 0.08, 0.16, 'sine', this.sfx, 70, 0.003); } break;
      case 'engine': { const lp = this.lowpass(850, t, 1); this.tone(44, t, 1, 0.13, 'sawtooth', lp, 68, 0.15); this.tone(66.5, t, 1, 0.07, 'square', lp, 101, 0.15); this.hiss(t, 0.8, 0.07, 'bandpass', 240, 1); break; }
      case 'horn': for (const m of [41, 48]) this.tone(n(m), t, 1.1, 0.09, 'sawtooth', this.lowpass(900, t, 1.2), 0, 0.12, 0.5); break;
      case 'recruit': for (let i = 0; i < 3; i++) this.drum(t + i * 0.11, i === 2 ? 0.45 : 0.25, 140); break;
      case 'war':
        this.drum(t, 0.7, 70);
        for (const m of [45, 52, 57, 60]) this.tone(n(m), t + 0.02, 1.6, 0.07, 'sawtooth', this.lowpass(1400, t, 1.6), 0, 0.04, 0.4);
        this.drum(t + 0.45, 0.5, 65);
        break;
      case 'battle':
        this.hiss(t, 0.35, 0.22, 'bandpass', 1800 * wob, 0.8, this.sfx, 0.3);
        if (ver) for (let i = 0; i < 4 + ver * 2; i++) this.hiss(t + 0.12 + i * (ver === 1 ? 0.075 : 0.11) + Math.random() * 0.03, 0.05, 0.13, 'bandpass', 1300, 0.9, this.sfx, 0.35);
        for (const f of [1870, 2630, 3410]) this.tone(f * (0.97 + Math.random() * 0.06), t + 0.01, 0.25, 0.03, 'square', this.lowpass(5000, t, 0.3));
        this.drum(t + 0.02, 0.25, 110);
        break;
      case 'peace': [[62, 66, 69, 74], [62, 69, 74, 78], [67, 71, 74, 69]][ver].forEach((m, i) => this.tone(n(m), t + i * 0.09, 1.4, 0.09, 'triangle', this.sfx, 0, 0.01, 0.5)); break;
      case 'triumph':
        this.drum(t, 0.5, 90);
        [[[60, 0], [64, 0.12], [67, 0.24], [72, 0.36]], [[67, 0], [67, 0.12], [67, 0.24], [72, 0.36], [76, 0.36]], [[62, 0], [66, 0.18], [69, 0.36], [74, 0.36]]][ver].forEach(([m, d]) => this.tone(n(m), t + d, d === 0.36 ? 1.2 : 0.2, 0.07, 'sawtooth', this.lowpass(2200, t + d, 1.2), 0, 0.02, 0.4));
        break;
      case 'alarm': this.tone(n(69), t, 0.35, 0.1, 'triangle', this.sfx, 0, 0.01, 0.3); this.tone(n(65), t + 0.3, 0.7, 0.1, 'triangle', this.sfx, 0, 0.01, 0.4); this.drum(t, 0.4, 60); break;
      case 'notify': [[81, 88], [83, 86], [79, 86]][ver].forEach((m, i) => this.tone(n(m), t + i * 0.12, 0.5 + i * 0.2, 0.07 - i * 0.01, 'sine', this.sfx, 0, 0.005, 0.5)); break;
      case 'loss': { const m = [57, 55, 59][ver]; this.tone(n(m), t, 0.6, 0.14, 'triangle', this.sfx, n(m - 5), 0.01, 0.4); break; }
      case 'deny': this.tone(180, t, 0.12, 0.11, 'square', this.lowpass(900, t, 0.15)); this.tone(150, t + 0.1, 0.15, 0.11, 'square', this.lowpass(900, t + 0.1, 0.2)); break;
      case 'whisper': [[50, 53, 56], [50, 56, 55], [53, 52, 50]][ver].forEach((m, i) => { this.tone(n(m), t + i * 0.16, 0.34, 0.13, 'triangle', this.sfx, 0, 0.004, 0.5); this.hiss(t + i * 0.16, 0.03, 0.05, 'highpass', 5000); }); break;
      case 'paper': for (const [d, l, v] of [[0, 0.16, 0.1], [0.13, 0.09, 0.07], [0.24, 0.2, 0.09]]) this.hiss(t + d * wob, l, v, 'bandpass', 3400 * wob, 0.7); this.tone(n(76), t + 0.3, 0.35, 0.04, 'sine', this.sfx, 0, 0.005, 0.5); break;
      case 'seal': this.hiss(t, 0.14, 0.07, 'bandpass', 3000, 0.7); this.tone(150, t + 0.2, 0.16, 0.34, 'sine', this.sfx, 62, 0.003, 0.2); this.hiss(t + 0.2, 0.06, 0.2, 'lowpass', 900, 0.7); for (const m of [62, 69]) this.tone(n(m), t + 0.32, 0.7, 0.045, 'triangle', this.sfx, 0, 0.01, 0.5); break;
      case 'shipbell': for (const d of ver ? [0, 0.24] : [0, 0.24, 0.8, 1.04]) for (const [k, v] of [[1, 0.045], [2.01, 0.026], [2.76, 0.016], [5.4, 0.007]]) this.tone(1050 * k, t + d, 1.3 / Math.sqrt(k), v, 'sine', this.sfx, 0, 0.002, 0.4); break;
      case 'signal': [0, 0.11, 0.3].slice(0, 2 + (ver & 1)).forEach((d, i) => this.tone(i === 1 ? 1318 : 988, t + d, 0.09, 0.07, 'sine', this.sfx, 0, 0.004, 0.5)); this.hiss(t, 0.42, 0.018, 'bandpass', 2400, 1.5); break;
      case 'sting': [[72, 76, 79], [74, 79, 83], [67, 72, 76, 79]][ver].forEach((m, i, l) => { const last = i === l.length - 1; this.tone(n(m), t + i * 0.085, last ? 0.6 : 0.16, 0.085, 'triangle', this.sfx, 0, 0.004, 0.4); if (last) this.tone(n(m + 12), t + i * 0.085, 0.5, 0.025, 'sine', this.sfx, 0, 0.004, 0.5); }); break;
      case 'splash': this.hiss(t, 0.5, 0.2, 'bandpass', 900 * wob, 0.6, this.sfx, 0.3); this.hiss(t + 0.05, 0.35, 0.08, 'highpass', 3200, 0.6); for (let i = 0; i < 4; i++) { const f = 500 + Math.random() * 500; this.tone(f, t + 0.16 + i * 0.09 + Math.random() * 0.04, 0.07, 0.045, 'sine', this.sfx, f * 1.9, 0.006, 0.3); } break;
      case 'sizzle': for (let i = 0; i < 22; i++) this.hiss(t + Math.random() * 1.2, 0.03 + Math.random() * 0.06, 0.05 + Math.random() * 0.05, 'highpass', 4200 + Math.random() * 2500, 0.8); break;
      case 'whistle': for (const [d, l] of [[0, 0.12], [0.18, 0.42]]) { this.tone(2350 * wob, t + d, l, 0.05, 'sine', this.sfx, 2450 * wob, 0.01, 0.3); this.tone(2520 * wob, t + d, l, 0.03, 'sine', this.sfx, 2600 * wob, 0.01, 0.3); this.hiss(t + d, l, 0.02, 'bandpass', 2500, 4); } break;
      case 'bells': for (const [i, m] of [62, 57, 65, 62].entries()) for (const [k, v] of [[0.5, 0.03], [1, 0.05], [1.19, 0.022], [2, 0.026], [3.01, 0.01]]) this.tone(n(m) * k, t + i * 0.55, 2.6 / Math.sqrt(k), v, 'sine', this.sfx, 0, 0.004, 0.5); break;
      case 'jet': this.hiss(t, 3.2, 0.34, 'lowpass', 520, 0.5, this.sfx, 0.4); this.hiss(t, 2.4, 0.08, 'bandpass', 2600, 2, this.sfx, 0.3); break;
      case 'flash': this.hiss(t, 0.05, 0.12, 'highpass', 4200, 0.7); this.hiss(t + 0.07, 0.07, 0.09, 'highpass', 3000, 0.7); break;
      case 'ring': for (let i = 0; i < 9; i++) this.tone(i % 2 ? 1180 : 960, t + i * 0.055, 0.07, 0.06, 'triangle', this.sfx, 0, 0.004, 0.2); break;
      case 'cheer': { // Applaus; reihum mit Hurra oder mit Pfiffen
        this.hiss(t, 2.6, 0.14, 'bandpass', 1500, 0.5, this.sfx, 0.5); this.hiss(t + 0.15, 2.2, 0.1, 'bandpass', 900, 0.8, this.sfx, 0.5);
        for (let i = 0; i < 26; i++) this.hiss(t + Math.random() * 1.8, 0.04, 0.07, 'bandpass', 1500 + Math.random() * 1600, 1.6, this.sfx, 0.25);
        if (ver === 1) for (let i = 0; i < 7; i++) { const f = 170 + Math.random() * 190; this.cry(this.sfx, t + 0.1 + Math.random() * 0.12, 0.8, 0.05, f, f * 1.25, 700 + Math.random() * 300, 0); }
        if (ver === 2) for (const d of [0.4, 1.05]) this.tone(1500 * wob, t + d, 0.4, 0.035, 'sine', this.sfx, 2300 * wob, 0.04, 0.4);
        break;
      }
      case 'aha': [[67, 72, 76], [69, 74, 78], [64, 69, 73]][ver].forEach((m, i) => { this.tone(n(m), t + i * 0.13, i === 2 ? 1.1 : 0.4, 0.08, 'sine', this.sfx, 0, 0.012, 0.5); this.tone(n(m + 12), t + i * 0.13, 0.3, 0.025, 'triangle', this.sfx, 0, 0.004, 0.5); }); break;
      case 'womp': [[60, 56], [58, 53], [62, 57]][ver].forEach((m, i) => this.tone(n(m), t + i * 0.24, i ? 0.55 : 0.22, 0.14, 'triangle', this.sfx, n(m - i * 2), 0.015, 0.3)); break;
      case 'boo': for (const m of [45, 46.4, 48]) this.tone(n(m), t, 1.5, 0.08, 'sawtooth', this.lowpass(420, t, 1.6), n(m - 3), 0.25, 0.5); this.hiss(t, 1.4, 0.16, 'bandpass', 420, 1, this.sfx, 0.4); break;
      case 'curtain': this.drum(t, 0.5, 62); for (const m of [50, 57, 62]) this.tone(n(m), t + 0.03, 2.4, 0.05, 'triangle', this.sfx, 0, 0.3, 0.6); break;
      // Die Stadtmusikanten: Tierstimme und leise der Ton dazu, damit die Melodie erkennbar bleibt
      case 'voice0': this.cry(this.sfx, t, 0.24, 0.13, n(62), n(67), 1000, 0); this.cry(this.sfx, t + 0.24, 0.34, 0.15, n(48), n(43), 620, 22, 0.2); this.tone(n(43), t, 0.45, 0.05, 'triangle'); break;
      case 'voice1': for (const d of [0, 0.19]) this.cry(this.sfx, t + d, 0.14, 0.17, n(57), n(48), 720, 0, 0.16); this.tone(n(55), t, 0.45, 0.05, 'triangle'); break;
      case 'voice2': this.cry(this.sfx, t, 0.52, 0.09, n(67), n(64), 1500, 0, 0.05); this.tone(n(64), t, 0.45, 0.05, 'triangle'); break;
      case 'voice3': for (const [d, k, l] of [[0, 72, 0.1], [0.12, 74, 0.1], [0.24, 79, 0.32]] as const) this.cry(this.sfx, t + d, l, 0.09, n(k), n(k === 79 ? 74 : k), 1900, 0, 0.05); this.tone(n(72), t, 0.45, 0.05, 'triangle'); break;
      case 'note0': this.drum(t, 0.55, 98); this.tone(n(43), t, 0.5, 0.1, 'sine', this.sfx, n(41), 0.004, 0.3); break;
      case 'note1': for (const d of [0, 0.07]) this.tone(n(52 + d), t, 0.5, 0.1, 'sawtooth', this.lowpass(620, t, 0.6), 0, 0.03, 0.3); break;
      case 'note2': for (const d of [-0.05, 0.06]) this.tone(n(64 + d), t, 0.55, 0.055, 'sawtooth', this.lowpass(2400, t, 0.6), 0, 0.06, 0.45); break;
      case 'note3': for (const d of [0, 12.04]) this.tone(n(72 + d), t, 0.45, d ? 0.03 : 0.08, 'sawtooth', this.lowpass(3600, t, 0.5), 0, 0.015, 0.35); break;
      case 'voice': this.tone(150 + Math.random() * 40, t, 0.05, 0.035, 'triangle', this.sfx, 120, 0.005); break;
    }
  }

  private lowpass(freq: number, at: number, dur: number, out: AudioNode = this.sfx): BiquadFilterNode {
    const f = this.ctx!.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq;
    f.connect(out);
    const w = this.wet.get(out);
    if (w) this.wet.set(f, w);
    // Filter nach dem Klang wieder abhängen, damit nichts liegen bleibt.
    window.setTimeout(() => f.disconnect(), (at - this.ctx!.currentTime + dur + 0.5) * 1000);
    return f;
  }

  private shared = new WeakMap<AudioNode, Map<number, BiquadFilterNode>>();
  /** Ein Tiefpass je Stück und Frequenz: Die Musik spielt Hunderte Töne, ein Filter für jeden kostete schwache Geräte zu viel. Er verschwindet mit dem Stück. */
  private damp(freq: number, out: AudioNode): BiquadFilterNode {
    let set = this.shared.get(out);
    if (!set) this.shared.set(out, (set = new Map()));
    let f = set.get(freq);
    if (!f) {
      f = this.ctx!.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = freq;
      f.connect(out);
      const w = this.wet.get(out);
      if (w) this.wet.set(f, w);
      set.set(freq, f);
    }
    return f;
  }

  // ---------- Umgebung ----------

  /** Rauschflächen laufen leise mit; setScene blendet sie ein und aus. */
  private makeBeds(): void {
    const ctx = this.ctx!, len = ctx.sampleRate * 7, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let low = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; low = low * 0.97 + w * 0.03; d[i] = w * 0.35 + low * 3; }
    // Ende in den Anfang überblenden, damit die Schleife nicht knackt
    const fade = ctx.sampleRate / 2;
    for (let i = 0; i < fade; i++) { const k = i / fade; d[len - fade + i] = d[len - fade + i] * (1 - k) + d[i] * k; }
    const bed = (key: keyof Scene, type: BiquadFilterType, freq: number, q: number, rate: number, beat: number, depth: number) => {
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), swell = ctx.createGain(), out = ctx.createGain();
      src.buffer = buf; src.loop = true; src.loopStart = 0.5; src.playbackRate.value = rate;
      f.type = type; f.frequency.value = freq; f.Q.value = q;
      swell.gain.value = 1 - depth; out.gain.value = 0;
      // Zwei langsame Wellen ungleicher Länge, damit kein Takt entsteht
      for (const [hz, part] of [[beat, 0.65], [beat * 0.618, 0.35]] as const) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = hz; g.gain.value = depth * part;
        o.connect(g).connect(swell.gain); o.start();
      }
      src.connect(f).connect(swell).connect(out); // an den Ausgang erst, wenn man es hört (setScene)
      src.start(0, Math.random() * 6);
      this.beds[key] = out;
    };
    bed('sea', 'lowpass', 620, 0.4, 0.8, 0.12, 0.45);
    bed('wind', 'bandpass', 420, 1.6, 0.6, 0.07, 0.5);
    bed('rain', 'highpass', 2600, 0.3, 1, 0.21, 0.12);
    bed('snow', 'bandpass', 760, 5, 0.7, 0.09, 0.6); // pfeift
    bed('town', 'lowpass', 240, 0.7, 0.5, 0.05, 0.2);
    bed('crowd', 'bandpass', 430, 0.9, 0.8, 0.7, 0.35); // Gemurmel
    bed('fire', 'lowpass', 190, 0.6, 0.7, 0.9, 0.35);
    this.setScene(this.scene, this.herd);
  }

  setScene(q: Scene, herd: FaunaKind | '' = ''): void {
    this.scene = q; this.herd = herd;
    if (!this.ctx) return;
    const t = this.ctx.currentTime, loud = { sea: 0.1, wind: 0.2, rain: 0.075, snow: 0.3, town: 0.06, crowd: 0.11, fire: 0.07 } as const;
    for (const k of ['sea', 'wind', 'rain', 'snow', 'town', 'crowd', 'fire'] as const) {
      const out = this.beds[k], v = this.settings.ambient === 0 ? 0 : q[k] * loud[k], off = this.wired.get(k);
      if (!out) continue;
      if (v > 0) { if (off === undefined) out.connect(this.ambient); else if (off) window.clearTimeout(off); this.wired.set(k, 0); }
      else if (off === 0) this.wired.set(k, window.setTimeout(() => { out.disconnect(); this.wired.delete(k); }, 9000)); // was nicht am Ausgang hängt, rechnet der Browser nicht mit
      out.gain.setTargetAtTime(v, t, 0.9);
    }
  }

  /** Einzelne Rufe aus der Landschaft; läuft einmal je Sekunde. */
  private life(): void {
    if (this.settings.ambient === 0 || this.silent()) return;
    const q = this.scene, r = Math.random, at = this.ctx!.currentTime + 0.05 + r() * 0.8, pan = () => this.side(at, r() * 1.4 - 0.7);
    if (r() < q.birds * 0.4) this.bird(at, pan(), 0.5 + 0.5 * q.birds);
    if (r() < q.gulls * 0.16) { const o = pan(), f = 1150 + r() * 250; for (let i = 0; i < 2 + r() * 3; i++) this.cry(o, at + i * 0.34, 0.28, 0.08 * q.gulls, f * 1.25, f * 0.8, 1900, 0); }
    if (r() < q.bugs * 0.5) { const o = pan(), f = 4100 + r() * 500; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) this.tone(f, at + i * 0.2 + k * 0.035, 0.03, 0.022 * q.bugs, 'sine', o); }
    if (r() < q.jungle * 0.4) {
      const o = pan(), f = 380 + r() * 500;
      if (r() < 0.5) for (let i = 0; i < 3 + r() * 3; i++) this.tone(f, at + i * 0.21, 0.17, 0.032 * q.jungle, 'sine', o, f * 1.5, 0.03, 0.8);
      else this.bird(at, o, q.jungle, 0.6);
    }
    if (r() < q.town * 0.03) { const o = pan(); for (let i = 0; i < 3; i++) for (const [k, v] of [[1, 0.02], [2.4, 0.01], [3.9, 0.005]]) this.tone(392 * k, at + i * 1.3, 2.4 / k, v * q.town, 'sine', o, 0, 0.004, 0.8); } // Glocken
    if (r() < q.crowd * 0.75) this.chatter(at, pan(), q.crowd);
    if (q.fire) for (let i = 0; i < 9 * q.fire; i++) if (r() < 0.6) this.hiss(at - 0.05 + r(), 0.012 + r() * 0.03, (0.02 + r() * r() * 0.09) * q.fire, 'bandpass', 900 + r() * 2600, 1.2, this.ambient, 0.15); // Knistern
    if (q.clock) { // Ticktack im festen Takt
      const now = this.ctx!.currentTime, n = Math.max(this.tock + 1, Math.ceil(now + 0.05));
      if (n < now + 1.5) { this.tock = n; this.hiss(n, 0.022, 0.11 * q.clock, 'bandpass', n % 2 ? 2300 : 1750, 5, this.ambient, 0.35); this.tone(n % 2 ? 620 : 470, n, 0.035, 0.026 * q.clock, 'sine', this.ambient, 0, 0.002, 0.35); }
    }
    if (this.herd && this.ctx!.currentTime > this.quiet && r() < 0.14 && q.front < 0.4) { this.quiet = this.ctx!.currentTime + 7; this.animal(this.herd, at, pan()); }
  }

  /** Ausgang, der etwas links oder rechts liegt; hängt sich nach dem Ruf ab. */
  private side(at: number, x: number): AudioNode {
    const p = this.ctx!.createStereoPanner();
    p.pan.value = x;
    p.connect(this.ambient);
    this.wet.set(p, this.wet.get(this.ambient)!);
    window.setTimeout(() => p.disconnect(), (at - this.ctx!.currentTime + 7) * 1000);
    return p;
  }

  /** Ein paar Silben ohne Worte, wie aus einem Gespräch nebenan; manchmal ein Lachen. */
  private chatter(at: number, o: AudioNode, loud: number): void {
    const r = Math.random, f = r() < 0.5 ? 105 + r() * 35 : 185 + r() * 50, laugh = r() < 0.12, n = laugh ? 5 : 3 + Math.floor(r() * 4);
    for (let i = 0, d = 0; i < n; i++) {
      const l = laugh ? 0.09 : 0.09 + r() * 0.12, g = f * (laugh ? 1.5 - i * 0.07 : 1.1 - (i / n) * 0.2 + r() * 0.12);
      this.cry(o, at + d, l, 0.035 * loud, g, g * 0.92, 420 + r() * 700, 0); d += l + (laugh ? 0.07 : 0.02 + r() * 0.05);
    }
  }

  /** Vogelstimme: Triller, Ruf aus zwei Tönen oder kurze Strophe. */
  private bird(at: number, o: AudioNode, loud: number, low = 1): void {
    const r = Math.random, f = (2300 + r() * 1700) * low, v = 0.04 * loud, kind = r();
    if (kind < 0.35) for (let i = 0; i < 5 + r() * 6; i++) this.tone(f, at + i * 0.075, 0.06, v, 'sine', o, f * 1.22, 0.012, 0.5);
    else if (kind < 0.6) { this.tone(f * 0.62, at, 0.22, v, 'sine', o, f * 0.6, 0.03, 0.8); this.tone(f * 0.5, at + 0.3, 0.32, v, 'sine', o, f * 0.49, 0.03, 0.8); }
    else for (let i = 0, d = 0; i < 4 + r() * 4; i++) { const g = f * (0.8 + r() * 0.5), l = 0.07 + r() * 0.13; this.tone(g, at + d, l, v, 'sine', o, g * (0.8 + r() * 0.5), 0.015, 0.6); d += l + 0.03 + r() * 0.06; }
  }

  /** Stimme eines Tiers: rauer Ton mit Gleiten, gefiltert wie durch ein Maul. shake: Zittern in Hertz. */
  private cry(out: AudioNode, at: number, dur: number, vol: number, from: number, to: number, mouth: number, shake: number, deep = 0.12): void {
    const ctx = this.ctx!, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + dur);
    f.type = 'bandpass'; f.frequency.value = mouth; f.Q.value = 1.4;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.2); g.gain.setValueAtTime(vol, at + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    if (shake) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = shake; a.gain.value = from * deep; l.connect(a).connect(o.frequency); l.start(at); l.stop(at + dur); }
    o.connect(f).connect(g).connect(out);
    this.echo(g, out, 0.6);
    o.start(at); o.stop(at + dur + 0.05);
  }

  /** Die Herde im Bild meldet sich. Giraffen, Kängurus, Lamas und Pandas sind still. */
  private animal(k: FaunaKind, at: number, o: AudioNode): void {
    const w = 0.92 + Math.random() * 0.16;
    switch (k) {
      case 'sheep': for (const d of [0, 1.1]) this.cry(o, at + d, 0.7, 0.05, 330 * w * (d ? 1.25 : 1), 300 * w * (d ? 1.25 : 1), 1100, 9, 0.06); break;
      case 'cow': this.cry(o, at, 1.7, 0.1, 118 * w, 150 * w, 420, 0); break;
      case 'bison': this.cry(o, at, 1.1, 0.12, 82 * w, 66 * w, 260, 17, 0.2); break;
      case 'horse': this.cry(o, at, 1.2, 0.05, 1050 * w, 420 * w, 1500, 13, 0.1); break;
      case 'deer': case 'reindeer': this.cry(o, at, 1.5, 0.08, 170 * w, 120 * w, 520, 24, 0.12); break;
      case 'camel': case 'dromedary': this.cry(o, at, 1.4, 0.08, 140 * w, 105 * w, 600, 19, 0.2); break;
      case 'elephant': this.cry(o, at, 1.2, 0.06, 380 * w, 620 * w, 1300, 31, 0.1); break;
      case 'lion': case 'tiger': for (const d of [0, 1.5]) this.cry(o, at + d, 1.3, 0.13, 125 * w, 62 * w, 380, 28, 0.3); break;
      case 'bear': case 'polar': this.cry(o, at, 1.3, 0.12, 92 * w, 70 * w, 340, 23, 0.3); break;
      default: break;
    }
  }

  /** Fernes Grollen der Front: unregelmäßig, je lauter das Gefecht, desto dichter. */
  private rumble(): void {
    const n = this.scene.front;
    if (n <= 0 || this.settings.ambient === 0 || this.silent()) return;
    for (let i = 0; i < 2; i++) if (Math.random() < 0.2 + n * 0.5) {
      const at = this.ctx!.currentTime + Math.random(), v = n * (0.06 + Math.random() * 0.08);
      this.tone(48 + Math.random() * 22, at, 0.7, v, 'sine', this.ambient, 30, 0.01, 0.35);
      this.hiss(at, 0.5, v * 0.7, 'lowpass', 260, 0.6, this.ambient, 0.35);
    }
  }

  /** Fernschlag auf der Karte: Start, Flug (in Sekunden) und Einschlag; abgefangen nur ein heller Knall. */
  strike(kind: 'air' | 'missile' | 'nuke', flight: number, shot: boolean): void {
    if (this.silent() || performance.now() - this.struck < 250) return; // Salven klingen sonst wie ein einziger Lärm
    this.struck = performance.now();
    const t = this.ctx!.currentTime + 0.02, hit = t + flight * (shot ? 0.84 : 1), big = kind === 'nuke';
    if (flight) {
      this.hiss(t, flight + 0.3, kind === 'air' ? 0.16 : 0.22, 'lowpass', kind === 'air' ? 700 : 1100, 0.6, this.sfx, 0.3);
      if (kind === 'air') this.tone(210, t, flight + 0.2, 0.05, 'sawtooth', this.lowpass(600, t, flight + 0.3), 130, flight * 0.5, 0.3);
      else this.tone(1500, t + flight * 0.35, flight * 0.65, 0.022, 'sine', this.sfx, 620, 0.1, 0.3);
    }
    if (shot) { this.hiss(hit, 0.3, 0.2, 'bandpass', 2400, 0.7, this.sfx, 0.5); this.tone(900, hit, 0.12, 0.08, 'square', this.lowpass(2600, hit, 0.2), 200); return; }
    this.tone(big ? 62 : 95, hit, big ? 2.6 : 0.8, big ? 0.6 : 0.42, 'sine', this.sfx, big ? 24 : 34, 0.004, 0.4);
    this.hiss(hit, big ? 4.2 : 1.1, big ? 0.5 : 0.36, 'lowpass', big ? 420 : 900, 0.5, this.sfx, 0.6);
    this.hiss(hit, 0.12, 0.2, 'bandpass', 1800, 0.6);
    if (big) this.hiss(hit + 0.7, 5, 0.3, 'lowpass', 160, 0.6, this.sfx, 0.5); // die Druckwelle rollt nach
  }

  /** Donner kurz nach dem Blitz. */
  thunder(force = 1): void {
    if (this.silent() || this.settings.ambient === 0) return;
    const t = this.ctx!.currentTime + 0.5 + Math.random() * 0.7;
    for (const [d, dur, v, hz] of [[0, 0.5, 0.5, 700], [0.18, 2.2, 0.9, 210], [0.9, 2.6, 0.6, 130]] as const) this.hiss(t + d, dur, v * force, 'lowpass', hz, 0.5, this.ambient, 0.5);
  }

  // ---------- Musik ----------

  private unhush(): void {
    if (!this.ctx) return;
    const left = this.hush - this.ctx.currentTime;
    if (left > 0) window.setTimeout(() => this.unhush(), left * 1000 + 100); else this.applyGains();
  }

  private endTake(sec: number): void {
    const ctx = this.ctx, old = this.take;
    if (!ctx || !old) return;
    const w = this.wet.get(old);
    for (const g of w ? [old, w] : [old]) g.gain.setTargetAtTime(0, ctx.currentTime, sec / 4);
    // Erst abhängen, wenn auch die längste Fläche zu Ende ist
    window.setTimeout(() => { old.disconnect(); w?.disconnect(); }, 16000);
    this.take = null;
  }

  /** Beginnt das nächste Stück der Stimmung. */
  private newTake(): void {
    const ctx = this.ctx!, list = PIECES[this.mood], at = this.pieceAt[this.mood] ?? Math.floor(Math.random() * list.length);
    this.piece = list[at % list.length];
    this.pieceAt[this.mood] = at + 1;
    this.chordIdx = 0;
    this.take = ctx.createGain();
    this.take.connect(this.music);
    const w = ctx.createGain();
    w.connect(this.wet.get(this.music)!);
    this.wet.set(this.take, w);
  }

  private schedule(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.rumble();
    this.life();
    if (!this.film) this.follow();
    if (this.settings.muted || this.settings.music === 0 || this.settings.master === 0) {
      this.nextChord = Math.max(this.nextChord, ctx.currentTime + 0.5);
      return;
    }
    while (this.nextChord < ctx.currentTime + 2) {
      if (!this.take) this.newTake();
      const p = this.piece;
      this.playChord(this.nextChord, p, this.take!);
      this.nextChord += p.sec;
      if (this.chordIdx < p.chords.length * p.rounds || (this.mood === 'title' && !this.wish)) continue; // das Startthema läuft durch
      this.nextChord += BREATH;
      const old = this.take!; // klingt von selbst aus
      window.setTimeout(() => { old.disconnect(); this.wet.get(old)?.disconnect(); }, (p.sec + BREATH + 6) * 1000);
      this.take = null;
      if (this.wish) { this.wish = ''; this.mood = this.base; for (const f of this.listeners) f(); }
    }
  }

  private playChord(at: number, p: Piece, out: AudioNode): void {
    const { sec, dark } = p, beat = sec / p.beats;
    const step = this.chordIdx++ % p.chords.length, chord = p.chords[step];
    if (!p.dry) this.pad(chord, at, sec, !!dark, out);
    // Melodie: fest oder erfunden. Erfundene lassen jeden vierten Akkord meist aus, damit die Musik Luft holt.
    const tune = p.tune?.[step].map(([m, b, l]) => ({ m, at: b * beat, dur: l * beat + 0.35 }))
      ?? (step % 4 !== 3 || Math.random() < 0.3 ? phrase(chord, p.scale, this.lastNote, Math.random, sec) : []);
    for (const q of tune) { this.sing(p.lead, q.m, at + q.at, q.dur, out); this.lastNote = q.m; }
    this.accompany(p, chord, step, at, beat, out);
    if (this.heat && (this.mood === 'war' || this.mood === 'gloom')) this.battery(at, sec, out);
  }

  /** Überlappende Flächen mit Grundton. */
  private pad(chord: number[], at: number, sec: number, dark: boolean, out: AudioNode): void {
    const ctx = this.ctx!, dur = sec + 3, rise = Math.min(3.5, sec * 0.4);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(dark ? 500 : 700, at);
    lp.frequency.linearRampToValueAtTime(dark ? 900 : 1300, at + dur / 2);
    lp.frequency.linearRampToValueAtTime(500, at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.22, at + rise);
    g.gain.setValueAtTime(0.22, at + sec - 1);
    g.gain.linearRampToValueAtTime(0.0001, at + dur);
    lp.connect(g).connect(out);
    this.echo(g, out, 0.6);
    for (const m of chord) for (const det of [-6, 6]) {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = midiHz(m);
      o.detune.value = det;
      v.gain.value = 0.05;
      o.connect(v).connect(lp);
      o.start(at);
      o.stop(at + dur);
    }
    this.tone(midiHz(chord[0] - 12), at, dur, 0.08, 'sine', out, 0, rise); // Grundton eine Oktave tiefer
  }

  /** Ein Ton der Melodie, weich und mit viel Hall. */
  private sing(lead: Lead, m: number, at: number, d: number, out: AudioNode): void {
    const f = midiHz(m);
    if (lead === 'horn') {
      const h = this.damp(1300, out);
      for (const x of [-0.05, 0.05]) this.tone(midiHz(m - 12 + x), at, d, 0.035, 'sawtooth', h, 0, 0.09, 0.5);
      this.tone(f, at, d, 0.03, 'sine', out, 0, 0.08, 0.7);
    } else if (lead === 'strings') {
      const h = this.damp(1700, out);
      for (const x of [-0.07, 0, 0.06]) this.tone(midiHz(m - 12 + x), at, d + 0.5, 0.024, 'sawtooth', h, 0, Math.min(0.5, d * 0.4), 0.7);
    } else if (lead === 'pizz') {
      this.tone(f, at, 0.32, 0.075, 'triangle', out, 0, 0.004, 0.35);
      this.hiss(at, 0.02, 0.02, 'bandpass', 2600, 1, out);
    } else if (lead === 'reed') {
      this.tone(f, at, d, 0.03, 'square', this.damp(1100, out), 0, 0.05, 0.6);
      this.tone(f, at, d, 0.022, 'sine', out, 0, 0.05, 0.6);
    } else {
      this.tone(f, at, d, 0.055, 'sine', out, 0, 0.06, 0.8);
      this.tone(f, at, d * 0.6, 0.014, 'triangle', out, 0, 0.03, 0.8);
    }
  }

  /** Trommeln der Schlacht über einem Akkord, in Sechzehnteln eines Takts von rund zwei Sekunden. */
  private battery(at: number, sec: number, out: AudioNode): void {
    const bars = Math.round(sec / 2), step = sec / bars / 16, h = this.heat;
    for (let b = 0; b < bars; b++) for (let i = 0; i < 16; i++) {
      const t = at + (b * 16 + i) * step;
      if (i === 0 || i === 6 || (h > 0.5 && i === 10)) this.drum(t, 0.07 + 0.07 * h, i ? 78 : 62, out);
      if (i === 4 || i === 12 || (h > 0.3 && i > 12) || (h > 0.7 && i % 4 === 2)) this.hiss(t, 0.08, (i % 8 === 4 ? 0.03 : 0.016) * (0.6 + 0.6 * h), 'bandpass', 1900, 0.8, out, 0.3);
    }
  }

  private accompany(p: Piece, chord: number[], step: number, at: number, beat: number, out: AudioNode): void {
    const { sec } = p, pluck = (m: number, t: number, v: number) => this.tone(midiHz(m), t, 1.1, v, 'triangle', out, 0, 0.008, 0.6);
    switch (p.pulse) {
      case 'late': case 'pluck': {
        if (p.pulse === 'late' && step < p.chords.length / 2) break;
        const n = Math.round(sec / 0.7);
        for (let i = 0; i < n; i++) pluck(chord[[0, 2, 3, 1][i % 4]] + 12, at + (i * sec) / n, i % 4 ? 0.016 : 0.024);
        break;
      }
      case 'waltz': for (let b = 0; b < p.beats; b++) if (b % 3) for (const m of chord.slice(1)) pluck(m, at + b * beat, 0.012); else pluck(chord[b ? 1 : 0], at + b * beat, 0.04); break;
      case 'oompah': // Bass auf eins und drei, Akkord dazwischen
        for (let b = 0; b < p.beats; b++) if (b % 2) for (const m of chord.slice(1)) this.tone(midiHz(m), at + b * beat, 0.18, 0.022, 'triangle', out, 0, 0.004, 0.3);
        else this.tone(midiHz(chord[b ? 1 : 0]), at + b * beat, 0.34, 0.1, 'triangle', out, 0, 0.006, 0.2);
        break;
      case 'tick': // Uhr und tiefe Saiten
        for (let b = 0; b < p.beats; b++) {
          this.tone(b % 2 ? 1560 : 1980, at + b * beat, 0.05, 0.022, 'sine', out, 0, 0.002, 0.5);
          for (const d of b % 4 === 3 ? [0, 0.5] : [0]) this.tone(midiHz(chord[0]), at + (b + d) * beat, 0.3, 0.07, 'triangle', out, 0, 0.006, 0.4);
        }
        break;
      case 'timpani': this.drum(at, 0.16, 73, out); this.drum(at + 2 * beat, 0.09, 55, out); break;
      case 'drum': for (let i = 0; i < sec / 1.5; i++) this.drum(at + i * 1.5, i % 2 ? 0.1 : 0.18, 55, out); break;
      case 'heart': for (const [d, v] of [[0, 0.13], [0.32, 0.08], [sec / 2, 0.1], [sec / 2 + 0.32, 0.06]]) this.drum(at + d, v, 48, out); break;
      case 'march': // Pauke auf eins und drei, kleine Trommel dazwischen, tiefe Streicher in Achteln
        for (let b = 0; b < p.beats; b++) {
          if (b % 2 === 0) this.drum(at + b * beat, b ? 0.1 : 0.17, 60, out);
          for (const [d, v] of b % 2 ? [[0, 0.035], [0.75, 0.018]] : [[0.5, 0.02]]) this.hiss(at + (b + d) * beat, 0.09, v, 'bandpass', 1900, 0.8, out, 0.3);
          for (const d of [0, 0.5]) this.tone(midiHz(chord[0]), at + (b + d) * beat, 0.24, d ? 0.03 : 0.045, 'sawtooth', this.damp(520, out), 0, 0.01, 0.2);
        }
    }
  }

  stop(): void { window.clearInterval(this.timer); void this.ctx?.close(); this.ctx = null; this.take = null; }
}

export const audio = new AudioEngine();
