import { describe, expect, it } from 'vitest';
import { CHORDS, THEME, DEFAULT_AUDIO, SCALES, SFX_GAP, audio, midiHz, parseSettings, phrase } from '../src/ui/audio';

describe('Klang', () => {
  it('liest Einstellungen robust', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_AUDIO);
    expect(parseSettings('kaputt{')).toEqual(DEFAULT_AUDIO);
    expect(parseSettings('null')).toEqual(DEFAULT_AUDIO);
    expect(parseSettings('{"master":2,"music":-1,"sfx":"x","muted":true}')).toEqual({ master: 1, music: 0, sfx: DEFAULT_AUDIO.sfx, ambient: DEFAULT_AUDIO.ambient, muted: true });
    expect(parseSettings('{"master":0.3}').master).toBe(0.3);
  });

  it('ist ohne AudioContext still und wirft nicht', () => {
    expect(() => { audio.unlock(); audio.play('war'); audio.play('battle'); audio.setMood('war'); audio.setScene({ sea: 1, wind: 1, rain: 1, front: 1 }); audio.thunder(); }).not.toThrow();
    audio.set({ muted: true, music: 0.25 });
    expect(audio.settings.muted).toBe(true);
    expect(audio.settings.music).toBe(0.25);
  });

  it('hat für jeden Effekt einen Mindestabstand', () => {
    for (const v of Object.values(SFX_GAP)) expect(v).toBeGreaterThan(0);
  });

  it('Musik bleibt in hörbaren Lagen', () => {
    expect(midiHz(69)).toBeCloseTo(440);
    for (const mood of ['peace', 'war', 'title'] as const) {
      for (const c of CHORDS[mood]) for (const m of c) expect(midiHz(m)).toBeGreaterThan(80);
      for (const m of SCALES[mood]) expect(midiHz(m)).toBeLessThan(1000);
    }
  });

  it('Melodien passen zum Akkord und springen nicht', () => {
    let seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const mood of ['peace', 'war'] as const) for (const c of CHORDS[mood]) for (let k = 0; k < 40; k++) {
      const q = phrase(c, SCALES[mood], 57 + k % 20, rnd), pc = c.map((m) => m % 12);
      expect(q.length).toBeGreaterThan(2);
      expect(pc).toContain(q[q.length - 1].m % 12);
      for (const n of q) {
        expect(SCALES[mood]).toContain(n.m);
        if (!pc.includes(n.m % 12)) expect(pc.some((p) => [1, 11].includes((n.m - p + 24) % 12))).toBe(false);
      }
      for (let i = 1; i < q.length; i++) { expect(q[i].at).toBeGreaterThan(q[i - 1].at); expect(Math.abs(q[i].m - q[i - 1].m)).toBeLessThanOrEqual(9); }
    }
  });

  it('Das Startthema füllt jeden Takt und beginnt und endet auf Akkordtönen', () => {
    expect(THEME.length).toBe(CHORDS.title.length);
    THEME.forEach((bar, i) => {
      expect(bar.reduce((n, q) => n + q[2], 0)).toBe(4);
      const pc = CHORDS.title[i].map((m) => m % 12);
      for (const q of [bar[0], bar[bar.length - 1]]) expect(pc, `Takt ${i + 1}`).toContain(q[0] % 12);
    });
  });
});
