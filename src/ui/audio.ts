// Klang für meridian: alle Effekte und die Musik entstehen zur Laufzeit mit der Web Audio API.
// Keine Audiodateien: 0 Byte Download, offline sofort verfügbar, keine fremden Lizenzen.
//
// - Effekte: kurze Synthese-Klänge (Klick, Auswahl, Kriegserklärung, Gefecht, Frieden …).
// - Musik: generatives Ambient (langsame Flächen + seltene Melodietöne), zwei Stimmungen:
//   "peace" (D-Dorisch, hell) und "war" (A-Moll, dunkler, mit leiser Pauke).
// - Einstellungen (Gesamt, Musik, Effekte, Stumm) liegen in localStorage.
// Ohne AudioContext (Tests, alte Browser) sind alle Funktionen still.

export type Sfx =
  | 'click' | 'select' | 'move' | 'recruit' | 'war' | 'battle' | 'peace'
  | 'triumph' | 'alarm' | 'notify' | 'loss' | 'deny';
export type Mood = 'peace' | 'war';

export interface AudioSettings {
  master: number; // 0…1
  music: number;
  sfx: number;
  muted: boolean;
}

export const DEFAULT_AUDIO: AudioSettings = { master: 0.7, music: 0.5, sfx: 0.8, muted: false };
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
    muted: typeof o.muted === 'boolean' ? o.muted : DEFAULT_AUDIO.muted,
  };
}

// Mindestabstand je Effekt in ms, damit 10×-Tempo nicht zum Dauerfeuer wird.
export const SFX_GAP: Record<Sfx, number> = {
  click: 40, select: 60, move: 120, recruit: 200, war: 600, battle: 700, peace: 600,
  triumph: 800, alarm: 800, notify: 500, loss: 500, deny: 300,
};

/** Akkordfolgen als MIDI-Noten. */
export const CHORDS: Record<Mood, number[][]> = {
  peace: [[50, 57, 60, 64], [46, 53, 57, 62], [53, 57, 60, 64], [48, 55, 59, 64]], // Dm9 · B♭maj7 · Fmaj7 · C(add9)
  war: [[45, 52, 55, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 56]], // Am · F · Gm · E
};
export const SCALES: Record<Mood, number[]> = {
  peace: [62, 64, 65, 67, 69, 71, 72, 74, 76], // D-Dorisch
  war: [57, 59, 60, 62, 64, 65, 68, 69, 71], // A-Moll harmonisch
};
export const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);

const CHORD_SEC = 9;

class AudioEngine {
  settings: AudioSettings;
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private sfx!: GainNode;
  private verb!: ConvolverNode;
  private noise!: AudioBuffer;
  private last: Partial<Record<Sfx, number>> = {};
  private mood: Mood = 'peace';
  private chordIdx = 0;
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
    this.master.connect(ctx.destination);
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
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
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

  setMood(m: Mood): void { this.mood = m; }

  private applyGains(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, st = this.settings;
    this.master.gain.setTargetAtTime(st.muted ? 0 : st.master, t, 0.05);
    this.music.gain.setTargetAtTime(st.music * 0.6, t, 0.3);
    this.sfx.gain.setTargetAtTime(st.sfx, t, 0.05);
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
    if (verb) { const s = ctx.createGain(); s.gain.value = verb; g.connect(s).connect(this.verb); }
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
    if (verb) { const s = ctx.createGain(); s.gain.value = verb; g.connect(s).connect(this.verb); }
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
    }
  }

  private lowpass(freq: number, at: number, dur: number): BiquadFilterNode {
    const f = this.ctx!.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq;
    f.connect(this.sfx);
    // Filter nach dem Klang wieder abhängen, damit nichts liegen bleibt.
    window.setTimeout(() => f.disconnect(), (at - this.ctx!.currentTime + dur + 0.5) * 1000);
    return f;
  }

  // ---------- Musik ----------

  private schedule(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    if (this.settings.muted || this.settings.music === 0 || this.settings.master === 0) {
      this.nextChord = Math.max(this.nextChord, ctx.currentTime + 0.5);
      return;
    }
    while (this.nextChord < ctx.currentTime + 2) {
      this.playChord(this.nextChord);
      this.nextChord += CHORD_SEC;
    }
  }

  private playChord(at: number): void {
    const ctx = this.ctx!;
    const mood = this.mood;
    const chords = CHORDS[mood];
    const chord = chords[this.chordIdx++ % chords.length];
    const dur = CHORD_SEC + 3; // überlappende Flächen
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
    g.connect(send).connect(this.verb);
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
    // Seltene Melodietöne, weich und mit viel Hall.
    const scale = SCALES[mood];
    const notes = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < notes; i++) {
      const when = at + 1.5 + Math.random() * (CHORD_SEC - 2);
      this.tone(midiHz(scale[Math.floor(Math.random() * scale.length)]), when, 2.2, 0.05, 'sine', this.music, 0, 0.08, 0.9);
    }
    if (mood === 'war') for (let i = 0; i < CHORD_SEC / 1.5; i++) this.drum(at + i * 1.5, i % 2 ? 0.1 : 0.18, 55, this.music);
  }

  stop(): void { window.clearInterval(this.timer); void this.ctx?.close(); this.ctx = null; }
}

export const audio = new AudioEngine();
