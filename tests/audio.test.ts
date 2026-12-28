import { describe, expect, it } from 'vitest';
import { DEFAULT_AUDIO, SFX_GAP, audio, parseSettings } from '../src/ui/audio';
import { PIECES, midiHz, moodFor, phrase, sceneMood } from '../src/ui/score';
import { SILENCE } from '../src/ui/ambience';
import { initI18n, setLang, t } from '../src/ui/i18n';
import type { GameState } from '../src/sim';

describe('Klang', () => {
  it('liest Einstellungen robust', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_AUDIO);
    expect(parseSettings('kaputt{')).toEqual(DEFAULT_AUDIO);
    expect(parseSettings('null')).toEqual(DEFAULT_AUDIO);
    expect(parseSettings('{"master":2,"music":-1,"sfx":"x","muted":true}')).toEqual({ master: 1, music: 0, sfx: DEFAULT_AUDIO.sfx, ambient: DEFAULT_AUDIO.ambient, muted: true });
    expect(parseSettings('{"master":0.3}').master).toBe(0.3);
  });

  it('ist ohne AudioContext still und wirft nicht', () => {
    expect(() => { audio.unlock(); audio.play('war'); audio.play('battle'); audio.setMood('war'); audio.setFilm(true); audio.setFilm(false); audio.setScene({ ...SILENCE, sea: 1, birds: 1 }, 'cow'); audio.thunder(); audio.strike('nuke', 1.4, false); }).not.toThrow();
    audio.set({ muted: true, music: 0.25 });
    expect(audio.settings.muted).toBe(true);
    expect(audio.settings.music).toBe(0.25);
  });

  it('hat für jeden Effekt einen Mindestabstand', () => {
    for (const v of Object.values(SFX_GAP)) expect(v).toBeGreaterThan(0);
  });

  const all = Object.values(PIECES).flat();

  it('Musik bleibt in hörbaren Lagen', () => {
    expect(midiHz(69)).toBeCloseTo(440);
    for (const p of all) {
      for (const c of p.chords) for (const m of c) expect(midiHz(m), p.id).toBeGreaterThan(80);
      for (const m of [...p.scale, ...(p.tune ?? []).flat().map((q) => q[0])]) expect(midiHz(m), p.id).toBeLessThan(1000);
    }
  });

  it('Melodien passen zum Akkord und springen nicht', () => {
    let seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const { chords, scale, sec, id } of all) for (const c of chords) for (let k = 0; k < 40; k++) {
      const q = phrase(c, scale, 57 + k % 20, rnd, sec), pc = c.map((m) => m % 12);
      expect(q.length, id).toBeGreaterThan(2);
      expect(pc).toContain(q[q.length - 1].m % 12);
      expect(q[q.length - 1].at).toBeLessThan(sec);
      for (const n of q) {
        expect(scale).toContain(n.m);
        if (!pc.includes(n.m % 12)) expect(pc.some((p) => [1, 11].includes((n.m - p + 24) % 12))).toBe(false);
      }
      for (let i = 1; i < q.length; i++) { expect(q[i].at).toBeGreaterThan(q[i - 1].at); expect(Math.abs(q[i].m - q[i - 1].m)).toBeLessThanOrEqual(9); }
    }
  });

  it('Feste Melodien füllen jeden Takt und beginnen und enden auf Akkordtönen', () => {
    for (const p of all) if (p.tune) {
      expect(p.tune.length, p.id).toBe(p.chords.length);
      p.tune.forEach((bar, i) => {
        let at = 0;
        for (const q of bar) { expect(q[1], `${p.id}, Takt ${i + 1}`).toBe(at); at += q[2]; expect(p.scale.some((m) => m % 12 === q[0] % 12), `${p.id}, Takt ${i + 1}`).toBe(true); }
        expect(at).toBe(p.beats);
        const pc = p.chords[i].map((m) => m % 12);
        for (const q of [bar[0], bar[bar.length - 1]]) expect(pc, `${p.id}, Takt ${i + 1}`).toContain(q[0] % 12);
      });
    }
  });

  it('Heitere und spannende Szenen haben eigene Musik, die nach dem Film wieder der Lage weicht', () => {
    expect(sceneMood('cake')).toBe('play');
    expect(sceneMood('coup')).toBe('tense');
    expect(sceneMood('table')).toBe('grand');
    expect(sceneMood('parting:no2')).toBe('play');
    expect(sceneMood('moment:a2')).toBe('grand');
    expect(sceneMood('moment:p11')).toBe('grand');
    expect(sceneMood('moment:w0')).toBe(null); // Kriegsausbruch: kein Menuett
    expect(sceneMood('midnight:3')).toBe('grand');
    expect(sceneMood('match:waldi')).toBe('play');
    expect(sceneMood('entrance:e2')).toBe('grand');
    expect(sceneMood('stash:h3')).toBe('tense');
    expect(sceneMood('liftoff:o_lab')).toBe('grand');
    expect(sceneMood('liftoff:f1')).toBe(null); // Fehlstart: kein Festakt
    expect(sceneMood('band')).toBe(null); // hier spielt der Spieler selbst
    const now = () => (audio as unknown as { mood: string }).mood;
    audio.setMood('war'); audio.setFilm(true, 'play'); expect(now()).toBe('play');
    audio.setFilm(true, 'tense'); expect(now()).toBe('play');
    audio.setMood('peace'); expect(now()).toBe('play');
    audio.setFilm(false); expect(now()).toBe('peace');
  });

  it('Ein gewähltes Stück spielt, bis eine Szene kommt', () => {
    const now = () => (audio as unknown as { mood: string }).mood;
    audio.setMood('peace'); audio.hear('march'); expect(now()).toBe('war'); expect(audio.wished).toBe('march');
    audio.setMood('golden'); expect(now()).toBe('war');
    audio.setFilm(true); expect(audio.wished).toBe(''); expect(now()).toBe('golden'); audio.setFilm(false);
    audio.setFilm(true, 'play'); audio.setFilm(true, 'end'); expect(now()).toBe('end'); audio.setFilm(true, 'play'); expect(now()).toBe('end'); audio.setFilm(false); expect(now()).toBe('golden'); // die Schlussmusik geht vor
    audio.hear('gibt es nicht'); expect(audio.wished).toBe('');
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    initI18n();
    for (const lang of ['de', 'en'] as const) { setLang(lang); for (const p of all) expect(t('mu_' + p.id), p.id).not.toBe('mu_' + p.id); }
    setLang('de');
  });

  it('Die Musik folgt der Lage', () => {
    const game = (x: object): GameState => ({ player: 0, day: 10, countries: [{ alive: true, capital: 1 }, { alive: true, capital: 2 }], owner: [9, 0, 1], wars: [], armies: [], ...x }) as unknown as GameState;
    const wars = [{ a: 1, b: 0 }];
    expect(moodFor(game({}))).toBe('peace');
    expect(moodFor(game({ player: -1, wars }))).toBe('peace');
    expect(moodFor(game({ wars }))).toBe('war');
    expect(moodFor(game({ wars, owner: [9, 1, 1] }))).toBe('gloom');
    expect(moodFor(game({ exile: {} }))).toBe('gloom');
    expect(moodFor(game({ golden: { cur: 'mind', until: 50 } }))).toBe('golden');
    expect(moodFor(game({ golden: { cur: 'mind', until: 50 }, wars }))).toBe('war');
  });
});
