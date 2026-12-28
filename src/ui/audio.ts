// Klang für meridian: alle Effekte und die Musik entstehen zur Laufzeit mit der Web Audio API.
// Keine Audiodateien: 0 Byte Download, offline sofort verfügbar, keine fremden Lizenzen.
//
// - Effekte: kurze Synthese-Klänge (Klick, Auswahl, Kriegserklärung, Gefecht, Frieden …).
// - Musik: generatives Ambient (langsame Flächen + seltene Melodietöne), zwei Stimmungen:
//   "peace" (D-Dorisch, hell) und "war" (A-Moll, dunkler, mit leiser Pauke).
// - Umgebung: Brandung, Wind, Regen, Donner und ferne Front, je nachdem, was auf der Karte zu sehen ist (ambience.ts).
// - Einstellungen (Gesamt, Musik, Effekte, Umgebung, Stumm) liegen in localStorage.
// Ohne AudioContext (Tests, alte Browser) sind alle Funktionen still.

import { SILENCE, type Scene } from './ambience';

export type Sfx =
  | 'click' | 'select' | 'move' | 'recruit' | 'war' | 'battle' | 'peace'
  | 'triumph' | 'alarm' | 'notify' | 'loss' | 'deny'
  | 'build' | 'coins' | 'study' | 'march' | 'engine' | 'horn' // Befehle (cues.ts)
  | 'jet' | 'flash' | 'ring' | 'cheer' | 'boo' | 'curtain' | 'voice' // Zwischensequenzen (cinema.ts)
  | 'note0' | 'note1' | 'note2' | 'note3'; // Pauke, Tuba, Geige, Trompete (band.ts)
export type Mood = 'peace' | 'war' | 'title';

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

/** Akkordfolgen als MIDI-Noten. */
export const CHORDS: Record<Mood, number[][]> = {
  peace: [[50, 57, 60, 64], [46, 53, 57, 62], [53, 57, 60, 64], [48, 55, 59, 64], // Dm9 · B♭maj7 · Fmaj7 · Cmaj7
    [43, 55, 59, 62], [45, 52, 60, 64], [46, 53, 58, 62], [45, 52, 57, 62]], // G · Am · B♭ · Asus4
  war: [[45, 52, 55, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 56], // Am · F · Gm · E
    [50, 57, 62, 65], [45, 52, 57, 60], [41, 53, 57, 60], [40, 52, 56, 59]], // Dm · Am · F · E
  title: [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64], [43, 50, 58, 62], [50, 57, 62, 65], [46, 53, 58, 62], [45, 52, 57, 61]], // Dm · B♭ · F · C · Gm · Dm · B♭ · A
};
export const SCALES: Record<Mood, number[]> = {
  peace: [62, 64, 65, 67, 69, 71, 72, 74, 76], // D-Dorisch
  war: [57, 59, 60, 62, 64, 65, 68, 69, 71], // A-Moll harmonisch
  title: [61, 62, 64, 65, 67, 69, 70, 72, 74], // D-Moll harmonisch
};
export const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);

/** Wie lange ein Akkord dauert, in Sekunden. */
export const CHORD_SEC: Record<Mood, number> = { peace: 9, war: 9, title: 4.8 };
/** Das Meridian-Thema auf dem Startbildschirm, ein Takt je Akkord: Ton, Schlag, Länge in Schlägen. */
export const THEME: readonly (readonly [number, number, number][])[] = [
  [[62, 0, 1.5], [65, 1.5, 0.5], [69, 2, 2]], [[70, 0, 1.5], [69, 1.5, 0.5], [65, 2, 2]], [[72, 0, 1.5], [70, 1.5, 0.5], [69, 2, 2]], [[67, 0, 1.5], [69, 1.5, 0.5], [64, 2, 2]],
  [[67, 0, 1.5], [70, 1.5, 0.5], [74, 2, 2]], [[74, 0, 1], [72, 1, 1], [69, 2, 2]], [[70, 0, 1], [69, 1, 1], [67, 2, 1], [65, 3, 1]], [[64, 0, 2], [61, 2, 2]],
];

export interface Note { m: number; at: number; dur: number }
/** Rhythmen der Melodie in Sekunden ab Akkordbeginn: jede endet auf einem langen Ton. */
const RHYTHMS = [[1.5, 2.25, 3, 4.5], [1.5, 3, 3.75, 4.5, 6], [2.25, 3, 4.5], [0.75, 1.5, 3, 5.25]];
/**
 * Eine kurze Melodie zum Akkord: Sie beginnt nahe dem letzten Ton, geht in kleinen Schritten und endet auf einem Akkordton.
 * Töne, die sich mit dem Akkord reiben (ein Halbton daneben), lässt sie aus.
 */
export function phrase(chord: number[], scale: number[], from: number, rnd: () => number = Math.random): Note[] {
  const pc = new Set(chord.map((m) => m % 12)), rub = (m: number) => !pc.has(m % 12) && (pc.has((m + 1) % 12) || pc.has((m + 11) % 12));
  const ok = scale.filter((m) => !rub(m)), home = ok.filter((m) => pc.has(m % 12));
  const near = (list: number[], x: number) => list.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), list[0]);
  if (!home.length) return [];
  const beat = RHYTHMS[Math.floor(rnd() * RHYTHMS.length)], dir = rnd() < 0.5 ? 1 : -1;
  let i = ok.indexOf(near(home, from));
  return beat.map((at, k) => {
    const last = k === beat.length - 1;
    if (k) i += (k * 2 <= beat.length ? dir : -dir) * (rnd() < 0.25 ? 2 : 1); // erst weg, dann zurück
    i = Math.max(0, Math.min(ok.length - 1, i));
    return { m: last ? near(home, ok[i]) : ok[i], at, dur: last ? 3.6 : beat[k + 1] - at + 0.9 };
  });
}

/** Der Begrenzer hebt leise Klänge von sich aus an; das wird hier wieder ausgeglichen. */
const LIMIT_EVEN = 0.65;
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
  /** Zugang zum Hall je Gruppe: Er folgt demselben Regler, sonst klänge ein auf null gestellter Effekt im Hall weiter. */
  private sends = new WeakMap<AudioNode, GainNode>();
  private noise!: AudioBuffer;
  private last: Partial<Record<Sfx, number>> = {};
  private mood: Mood = 'peace';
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
    // Fallen viele Klänge zusammen, fängt ein Begrenzer die Spitzen ab, statt dass es kratzt
    const limit = ctx.createDynamicsCompressor(), even = ctx.createGain();
    limit.threshold.value = -9; limit.knee.value = 6; limit.ratio.value = 16; limit.attack.value = 0.002; limit.release.value = 0.18;
    even.gain.value = LIMIT_EVEN;
    this.master.connect(limit).connect(even).connect(ctx.destination);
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
    for (const bus of [this.music, this.sfx, this.ambient]) { const g = ctx.createGain(); g.connect(this.verb); this.sends.set(bus, g); }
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

  setMood(m: Mood): void { if (m !== this.mood) { this.mood = m; this.chordIdx = 0; } }

  private applyGains(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, st = this.settings;
    this.master.gain.setTargetAtTime(st.muted ? 0 : st.master, t, 0.05);
    this.music.gain.setTargetAtTime(st.music * 1.2, t, 0.3);
    this.sfx.gain.setTargetAtTime(st.sfx, t, 0.05);
    this.ambient.gain.setTargetAtTime(st.ambient, t, 0.1);
    for (const [bus, v, slow] of [[this.music, st.music / DEFAULT_AUDIO.music, 0.3], [this.sfx, st.sfx / DEFAULT_AUDIO.sfx, 0.05], [this.ambient, st.ambient / DEFAULT_AUDIO.ambient, 0.1]] as const) this.sends.get(bus)!.gain.setTargetAtTime(v, t, slow);
  }

  private silent(): boolean {
    return !this.ctx || this.ctx.state !== 'running' || this.settings.muted || this.settings.master === 0;
  }

  // ---------- Bausteine ----------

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
    if (verb) { const s = ctx.createGain(); s.gain.value = verb; g.connect(s).connect(this.sends.get(out) ?? this.verb); }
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
    if (verb) { const s = ctx.createGain(); s.gain.value = verb; g.connect(s).connect(this.sends.get(out) ?? this.verb); }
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
    const send = this.sends.get(out); if (send) this.sends.set(f, send);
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

  private schedule(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.rumble();
    if (this.settings.muted || this.settings.music === 0 || this.settings.master === 0) {
      this.nextChord = Math.max(this.nextChord, ctx.currentTime + 0.5);
      return;
    }
    while (this.nextChord < ctx.currentTime + 2) {
      this.playChord(this.nextChord);
      this.nextChord += CHORD_SEC[this.mood];
    }
  }

  private playChord(at: number): void {
    const ctx = this.ctx!;
    const mood = this.mood;
    const chords = CHORDS[mood];
    const chord = chords[this.chordIdx++ % chords.length];
    const sec = CHORD_SEC[mood], dur = sec + 3; // überlappende Flächen
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(mood === 'war' ? 500 : 700, at);
    lp.frequency.linearRampToValueAtTime(mood === 'war' ? 900 : 1300, at + dur / 2);
    lp.frequency.linearRampToValueAtTime(500, at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.22, at + 3.5);
    g.gain.setValueAtTime(0.22, at + dur - 4);
    g.gain.linearRampToValueAtTime(0.0001, at + dur);
    lp.connect(g);
    g.connect(this.music);
    const send = ctx.createGain();
    send.gain.value = 0.6;
    g.connect(send).connect(this.sends.get(this.music)!);
    for (const m of chord) {
      for (const det of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = midiHz(m);
        o.detune.value = det;
        const v = ctx.createGain();
        v.gain.value = 0.05;
        o.connect(v).connect(lp);
        o.start(at);
        o.stop(at + dur);
      }
    }
    this.tone(midiHz(chord[0] - 12), at, dur, 0.08, 'sine', this.music, 0, 3); // Grundton eine Oktave tiefer
    // Melodie, weich und mit viel Hall. Jeder vierte Akkord bleibt meist ohne, damit die Musik Luft holt.
    const step = (this.chordIdx - 1) % chords.length;
    if (mood === 'title') { // Hörner spielen das Thema, darunter Pauken auf eins und drei
      const beat = sec / 4;
      for (const [m, b, l] of THEME[step]) {
        const d = l * beat + 0.35, h = this.lowpass(1300, at + b * beat, d, this.music);
        for (const x of [-0.05, 0.05]) this.tone(midiHz(m - 12 + x), at + b * beat, d, 0.035, 'sawtooth', h, 0, 0.09, 0.5);
        this.tone(midiHz(m), at + b * beat, d, 0.03, 'sine', this.music, 0, 0.08, 0.7);
      }
      this.drum(at, 0.16, 73, this.music); this.drum(at + 2 * beat, 0.09, 55, this.music);
      return;
    }
    if (step % 4 !== 3 || Math.random() < 0.3) for (const q of phrase(chord, SCALES[mood], this.lastNote)) {
      this.tone(midiHz(q.m), at + q.at, q.dur, 0.055, 'sine', this.music, 0, 0.06, 0.8);
      this.tone(midiHz(q.m), at + q.at, q.dur * 0.6, 0.014, 'triangle', this.music, 0, 0.03, 0.8);
      this.lastNote = q.m;
    }
    // Im zweiten Teil des Friedensstücks laufen gezupfte Töne durch den Akkord.
    if (mood === 'peace' && step >= 4) for (let i = 0; i < sec / 0.75; i++) this.tone(midiHz(chord[[0, 2, 3, 1][i % 4]] + 12), at + i * 0.75, 1.1, i % 4 ? 0.016 : 0.024, 'triangle', this.music, 0, 0.008, 0.6);
    if (mood === 'war') for (let i = 0; i < sec / 1.5; i++) this.drum(at + i * 1.5, i % 2 ? 0.1 : 0.18, 55, this.music);
  }

  stop(): void { window.clearInterval(this.timer); void this.ctx?.close(); this.ctx = null; }
}

export const audio = new AudioEngine();
