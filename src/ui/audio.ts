// Klang für meridian: alle Effekte und die Musik entstehen zur Laufzeit mit der Web Audio API.
// Keine Audiodateien: 0 Byte Download, offline sofort verfügbar, keine fremden Lizenzen.
//
// - Effekte: kurze Synthese-Klänge (Klick, Auswahl, Kriegserklärung, Gefecht, Frieden …).
// - Musik: Flächen, Melodie und Begleitung nach den Noten in score.ts, passend zur Lage im Spiel.
// - Umgebung: Brandung, Wind, Regen, Donner und ferne Front, je nachdem, was auf der Karte zu sehen ist (ambience.ts).
// - Einstellungen (Gesamt, Musik, Effekte, Umgebung, Stumm) liegen in localStorage.
// Ohne AudioContext (Tests, alte Browser) sind alle Funktionen still.

import { SILENCE, type Scene } from './ambience';
import { BREATH, midiHz, phrase, PIECES, type Lead, type Mood, type Piece } from './score';

export type Sfx =
  | 'click' | 'select' | 'move' | 'recruit' | 'war' | 'battle' | 'peace'
  | 'triumph' | 'alarm' | 'notify' | 'loss' | 'deny'
  | 'build' | 'coins' | 'study' | 'march' | 'engine' | 'horn' // Befehle (cues.ts)
  | 'jet' | 'flash' | 'ring' | 'cheer' | 'boo' | 'curtain' | 'voice' // Zwischensequenzen (cinema.ts)
  | 'note0' | 'note1' | 'note2' | 'note3'; // Pauke, Tuba, Geige, Trompete (band.ts)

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
  jet: 2000, flash: 150, ring: 700, cheer: 600, boo: 600, curtain: 400, voice: 60, note0: 90, note1: 90, note2: 90, note3: 90,
};

class AudioEngine {
  settings: AudioSettings;
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private ambient!: GainNode;
  private beds: Partial<Record<keyof Scene, GainNode>> = {};
  private scene: Scene = SILENCE;
  private verb!: ConvolverNode;
  private noise!: AudioBuffer;
  private last: Partial<Record<Sfx, number>> = {};
  private mood: Mood = 'peace';
  private piece: Piece = PIECES.peace[0];
  private pieceAt: Partial<Record<Mood, number>> = {}; // wo die Stimmung beim nächsten Mal weitermacht
  private take: GainNode | null = null; // das laufende Stück; beim Wechsel der Stimmung wird es ausgeblendet
  private wet = new WeakMap<AudioNode, GainNode>(); // Weg in den Hall je Ausgang, damit der Hall denselben Reglern folgt
  private film = false;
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
    this.master.connect(limit).connect(ctx.destination);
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

  setMood(m: Mood): void {
    if (m === this.mood) return;
    this.mood = m;
    if (!this.ctx) return;
    this.endTake(2.5);
    this.nextChord = this.ctx.currentTime + 1;
  }
  /** In Zwischensequenzen spielt die Musik leiser, damit Stimmen und Klänge der Szene vorn stehen. */
  setFilm(on: boolean): void { if (on !== this.film) { this.film = on; this.applyGains(); } }
  private musicLevel(): number { return this.settings.music * 1.2 * (this.ctx && this.ctx.currentTime < this.hush ? 0.12 : this.film ? 0.55 : 1); }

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
    if (name.startsWith('note')) { // Staatsorchester und andere Spiele nach Gehör
      if (t > this.hush) window.setTimeout(() => this.unhush(), 2600);
      this.hush = t + 2.5; this.applyGains();
    }
    switch (name) {
      case 'click': this.tone(1500, t, 0.045, 0.08, 'sine', this.sfx, 900); break;
      case 'select': this.tone(n(76), t, 0.08, 0.09, 'triangle'); this.tone(n(83), t + 0.05, 0.1, 0.08, 'triangle'); break;
      case 'move': this.hiss(t, 0.18, 0.12, 'bandpass', 700, 1.5); this.tone(n(64), t, 0.12, 0.05, 'triangle', this.sfx, n(67)); break;
      case 'build': for (const [d, v] of [[0, 1], [0.17, 0.75], [0.34, 1]]) { this.hiss(t + d, 0.05, 0.16 * v, 'bandpass', 2100, 1.2); this.tone(620, t + d, 0.09, 0.07 * v, 'triangle', this.sfx, 380, 0.002, 0.2); } break;
      case 'coins': for (const [d, m] of [[0, 96], [0.06, 100], [0.14, 103]]) this.tone(n(m), t + d, 0.22, 0.04, 'triangle', this.sfx, 0, 0.002, 0.25); break;
      case 'study': this.hiss(t, 0.16, 0.07, 'highpass', 2600, 0.6); this.tone(n(79), t + 0.1, 0.3, 0.05, 'sine', this.sfx, 0, 0.01, 0.4); break;
      case 'march': for (let i = 0; i < 4; i++) { this.hiss(t + i * 0.16, 0.07, i % 2 ? 0.11 : 0.15, 'lowpass', 620, 0.8); this.tone(i % 2 ? 105 : 120, t + i * 0.16, 0.08, 0.12, 'sine', this.sfx, 70, 0.003); } break;
      case 'engine': { const lp = this.lowpass(850, t, 1); this.tone(44, t, 1, 0.13, 'sawtooth', lp, 68, 0.15); this.tone(66.5, t, 1, 0.07, 'square', lp, 101, 0.15); this.hiss(t, 0.8, 0.07, 'bandpass', 240, 1); break; }
      case 'horn': for (const m of [41, 48]) this.tone(n(m), t, 1.1, 0.09, 'sawtooth', this.lowpass(900, t, 1.2), 0, 0.12, 0.5); break;
      case 'recruit': for (let i = 0; i < 3; i++) this.drum(t + i * 0.11, i === 2 ? 0.45 : 0.25, 140); break;
      case 'war':
        this.drum(t, 0.7, 70);
        for (const m of [45, 52, 57, 60]) this.tone(n(m), t + 0.02, 1.6, 0.07, 'sawtooth', this.lowpass(1400, t, 1.6), 0, 0.04, 0.4);
        this.drum(t + 0.45, 0.5, 65);
        break;
      case 'battle':
        this.hiss(t, 0.35, 0.22, 'bandpass', 1800, 0.8, this.sfx, 0.3);
        for (const f of [1870, 2630, 3410]) this.tone(f * (0.97 + Math.random() * 0.06), t + 0.01, 0.25, 0.03, 'square', this.lowpass(5000, t, 0.3));
        this.drum(t + 0.02, 0.25, 110);
        break;
      case 'peace': [62, 66, 69, 74].forEach((m, i) => this.tone(n(m), t + i * 0.09, 1.4, 0.09, 'triangle', this.sfx, 0, 0.01, 0.5)); break;
      case 'triumph':
        this.drum(t, 0.5, 90);
        [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36]].forEach(([m, d]) => this.tone(n(m), t + d, d === 0.36 ? 1.2 : 0.2, 0.07, 'sawtooth', this.lowpass(2200, t + d, 1.2), 0, 0.02, 0.4));
        break;
      case 'alarm': this.tone(n(69), t, 0.35, 0.1, 'triangle', this.sfx, 0, 0.01, 0.3); this.tone(n(65), t + 0.3, 0.7, 0.1, 'triangle', this.sfx, 0, 0.01, 0.4); this.drum(t, 0.4, 60); break;
      case 'notify': this.tone(n(81), t, 0.5, 0.07, 'sine', this.sfx, 0, 0.005, 0.5); this.tone(n(88), t + 0.12, 0.7, 0.06, 'sine', this.sfx, 0, 0.005, 0.5); break;
      case 'loss': this.tone(n(57), t, 0.6, 0.09, 'triangle', this.sfx, n(52), 0.01, 0.4); break;
      case 'deny': this.tone(180, t, 0.12, 0.08, 'square', this.lowpass(900, t, 0.15)); this.tone(150, t + 0.1, 0.15, 0.08, 'square', this.lowpass(900, t + 0.1, 0.2)); break;
      case 'jet': this.hiss(t, 3.2, 0.34, 'lowpass', 520, 0.5, this.sfx, 0.4); this.hiss(t, 2.4, 0.08, 'bandpass', 2600, 2, this.sfx, 0.3); break;
      case 'flash': this.hiss(t, 0.05, 0.12, 'highpass', 4200, 0.7); this.hiss(t + 0.07, 0.07, 0.09, 'highpass', 3000, 0.7); break;
      case 'ring': for (let i = 0; i < 9; i++) this.tone(i % 2 ? 1180 : 960, t + i * 0.055, 0.07, 0.06, 'triangle', this.sfx, 0, 0.004, 0.2); break;
      case 'cheer': this.hiss(t, 2.6, 0.3, 'bandpass', 1500, 0.5, this.sfx, 0.5); this.hiss(t + 0.15, 2.2, 0.2, 'bandpass', 900, 0.8, this.sfx, 0.5); for (let i = 0; i < 26; i++) this.hiss(t + Math.random() * 1.8, 0.04, 0.09, 'bandpass', 1500 + Math.random() * 1600, 1.6, this.sfx, 0.25); break;
      case 'boo': for (const m of [45, 46.4, 48]) this.tone(n(m), t, 1.5, 0.05, 'sawtooth', this.lowpass(420, t, 1.6), n(m - 3), 0.25, 0.5); this.hiss(t, 1.4, 0.1, 'bandpass', 420, 1, this.sfx, 0.4); break;
      case 'curtain': this.drum(t, 0.5, 62); for (const m of [50, 57, 62]) this.tone(n(m), t + 0.03, 2.4, 0.05, 'triangle', this.sfx, 0, 0.3, 0.6); break;
      case 'note0': this.drum(t, 0.9, 98); this.tone(n(43), t, 0.5, 0.12, 'sine', this.sfx, n(41), 0.004, 0.3); break;
      case 'note1': for (const d of [0, 0.07]) this.tone(n(52 + d), t, 0.5, 0.1, 'sawtooth', this.lowpass(620, t, 0.6), 0, 0.03, 0.3); break;
      case 'note2': for (const d of [-0.05, 0.06]) this.tone(n(64 + d), t, 0.55, 0.055, 'sawtooth', this.lowpass(2400, t, 0.6), 0, 0.06, 0.45); break;
      case 'note3': for (const d of [0, 12.04]) this.tone(n(72 + d), t, 0.45, d ? 0.03 : 0.08, 'sawtooth', this.lowpass(3600, t, 0.5), 0, 0.015, 0.35); break;
      case 'voice': this.tone(150 + Math.random() * 40, t, 0.05, 0.022, 'triangle', this.sfx, 120, 0.005); break;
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

  // ---------- Umgebung ----------

  /** Drei Rauschflächen laufen leise mit; setScene blendet sie ein und aus. */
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
      src.connect(f).connect(swell).connect(out).connect(this.ambient);
      src.start(0, Math.random() * 6);
      this.beds[key] = out;
    };
    bed('sea', 'lowpass', 620, 0.4, 0.8, 0.12, 0.45);
    bed('wind', 'bandpass', 420, 1.6, 0.6, 0.07, 0.5);
    bed('rain', 'highpass', 2600, 0.3, 1, 0.21, 0.12);
    this.setScene(this.scene);
  }

  setScene(q: Scene): void {
    this.scene = q;
    if (!this.ctx) return;
    const t = this.ctx.currentTime, loud = { sea: 0.1, wind: 0.2, rain: 0.075 } as const;
    for (const k of ['sea', 'wind', 'rain'] as const) this.beds[k]?.gain.setTargetAtTime(q[k] * loud[k], t, 0.9);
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
    if (this.settings.muted || this.settings.music === 0 || this.settings.master === 0) {
      this.nextChord = Math.max(this.nextChord, ctx.currentTime + 0.5);
      return;
    }
    while (this.nextChord < ctx.currentTime + 2) {
      if (!this.take) this.newTake();
      const p = this.piece;
      this.playChord(this.nextChord, p, this.take!);
      this.nextChord += p.sec;
      if (this.chordIdx < p.chords.length * p.rounds || this.mood === 'title') continue; // das Startthema läuft durch
      this.nextChord += BREATH;
      const old = this.take!; // klingt von selbst aus
      window.setTimeout(() => { old.disconnect(); this.wet.get(old)?.disconnect(); }, (p.sec + BREATH + 6) * 1000);
      this.take = null;
    }
  }

  private playChord(at: number, p: Piece, out: AudioNode): void {
    const ctx = this.ctx!, { sec, dark } = p, beat = sec / p.beats;
    const step = this.chordIdx++ % p.chords.length, chord = p.chords[step];
    const dur = sec + 3, rise = Math.min(3.5, sec * 0.4); // überlappende Flächen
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
    // Melodie: fest oder erfunden. Erfundene lassen jeden vierten Akkord meist aus, damit die Musik Luft holt.
    const tune = p.tune?.[step].map(([m, b, l]) => ({ m, at: b * beat, dur: l * beat + 0.35 }))
      ?? (step % 4 !== 3 || Math.random() < 0.3 ? phrase(chord, p.scale, this.lastNote, Math.random, sec) : []);
    for (const q of tune) { this.sing(p.lead, q.m, at + q.at, q.dur, out); this.lastNote = q.m; }
    this.accompany(p, chord, step, at, beat, out);
  }

  /** Ein Ton der Melodie, weich und mit viel Hall. */
  private sing(lead: Lead, m: number, at: number, d: number, out: AudioNode): void {
    const f = midiHz(m);
    if (lead === 'horn') {
      const h = this.lowpass(1300, at, d, out);
      for (const x of [-0.05, 0.05]) this.tone(midiHz(m - 12 + x), at, d, 0.035, 'sawtooth', h, 0, 0.09, 0.5);
      this.tone(f, at, d, 0.03, 'sine', out, 0, 0.08, 0.7);
    } else if (lead === 'strings') {
      const h = this.lowpass(1700, at, d, out);
      for (const x of [-0.07, 0, 0.06]) this.tone(midiHz(m - 12 + x), at, d + 0.5, 0.024, 'sawtooth', h, 0, Math.min(0.5, d * 0.4), 0.7);
    } else if (lead === 'reed') {
      this.tone(f, at, d, 0.03, 'square', this.lowpass(1100, at, d, out), 0, 0.05, 0.6);
      this.tone(f, at, d, 0.022, 'sine', out, 0, 0.05, 0.6);
    } else {
      this.tone(f, at, d, 0.055, 'sine', out, 0, 0.06, 0.8);
      this.tone(f, at, d * 0.6, 0.014, 'triangle', out, 0, 0.03, 0.8);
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
      case 'timpani': this.drum(at, 0.16, 73, out); this.drum(at + 2 * beat, 0.09, 55, out); break;
      case 'drum': for (let i = 0; i < sec / 1.5; i++) this.drum(at + i * 1.5, i % 2 ? 0.1 : 0.18, 55, out); break;
      case 'heart': for (const [d, v] of [[0, 0.13], [0.32, 0.08], [sec / 2, 0.1], [sec / 2 + 0.32, 0.06]]) this.drum(at + d, v, 48, out); break;
      case 'march': // Pauke auf eins und drei, kleine Trommel dazwischen, tiefe Streicher in Achteln
        for (let b = 0; b < p.beats; b++) {
          if (b % 2 === 0) this.drum(at + b * beat, b ? 0.1 : 0.17, 60, out);
          for (const [d, v] of b % 2 ? [[0, 0.035], [0.75, 0.018]] : [[0.5, 0.02]]) this.hiss(at + (b + d) * beat, 0.09, v, 'bandpass', 1900, 0.8, out, 0.3);
          for (const d of [0, 0.5]) this.tone(midiHz(chord[0]), at + (b + d) * beat, 0.24, d ? 0.03 : 0.045, 'sawtooth', this.lowpass(520, at + (b + d) * beat, 0.3, out), 0, 0.01, 0.2);
        }
    }
  }

  stop(): void { window.clearInterval(this.timer); void this.ctx?.close(); this.ctx = null; this.take = null; }
}

export const audio = new AudioEngine();
