import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, type Command, type GameState } from '../src/sim';
import { PET_AGAIN, PET_DAYS, PET_IDS, PET_KINDS, PET_LOVE, PET_NAMES, PET_TALES, petMood, petNext, petOpen, petStep } from '../src/sim/pet';
import { petFilm, type Studio } from '../src/ui/films';
import { initI18n } from '../src/ui/i18n';
import { deFilm, enFilm } from '../src/ui/i18n-film';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const sc = buildScenario(read('modern'), read('modern-extras'));
function game(): { s: GameState; run: (c: Command) => boolean } {
  const s = createGame(sc, 3); s.player = s.countries.findIndex((c) => c.tag === 'DEU'); s.countries[s.player].treasury = 9000; return { s, run: (c) => applyCommand(s, s.player, c) };
}
const wait = (s: GameState, n = 200): void => { for (let i = 0; i < n && !petOpen(s); i++) { s.day++; s.events.length = 0; petStep(s); } };
const tame = (s: GameState): void => { s.pet = { kind: 'cat', called: 0, love: PET_LOVE, next: s.day }; };

describe('Palasttier', () => {
  it('ein Karton kommt früh, dann Tier und Name', () => {
    const { s, run } = game(); wait(s, 60); expect(s.day).toBeGreaterThan(26); expect(s.pet?.kind).toBeUndefined();
    expect(run({ t: 'pet', act: 'name', i: 0 })).toBe(false); expect(run({ t: 'pet', act: 'take', i: 7 })).toBe(false);
    expect(run({ t: 'pet', act: 'take', i: 2 })).toBe(true); expect(s.pet!.kind).toBe('goose'); expect(petOpen(s)).toBe(true);
    expect(run({ t: 'pet', act: 'name', i: 9 })).toBe(false); expect(run({ t: 'pet', act: 'name', i: 3 })).toBe(true); expect(petOpen(s)).toBe(false);
    expect(loadGame(saveGame(s)).pet).toEqual(s.pet);
    wait(s); expect(s.pet!.tale).toBeDefined(); expect(PET_TALES[s.pet!.tale!].hero).toBeUndefined();
  });
  it('wer ablehnt oder nicht hinsieht, wird viel später noch einmal gefragt', () => {
    const { s, run } = game(); wait(s, 60); expect(run({ t: 'pet', act: 'take', i: -1 })).toBe(true); expect(petOpen(s)).toBe(false); expect(s.pet!.next).toBe(s.day + PET_AGAIN);
    const b = game().s; wait(b, 60); b.day += PET_DAYS; petStep(b); expect(petOpen(b)).toBe(false); expect(b.pet!.next).toBe(b.day + PET_AGAIN);
  });
  it('jede Antwort wirkt und verändert die Zuneigung', () => {
    for (const id of PET_IDS) for (const i of [0, 1, 2] as const) {
      const { s, run } = game(); tame(s); s.pet!.tale = id; s.pet!.until = s.day + 9; expect(run({ t: 'pet', act: 'do', i })).toBe(true);
      expect(s.pet!.love).toBe(PET_LOVE + PET_TALES[id].love[i]); expect(s.pet!.tale).toBeUndefined(); expect(s.pet!.next).toBeGreaterThan(s.day); expect(run({ t: 'pet', act: 'do', i })).toBe(false);
    }
  });
  it('ohne Geld bleibt die teure Antwort zu', () => { const { s, run } = game(); tame(s); s.pet!.tale = 'lost'; s.pet!.until = s.day + 9; s.countries[s.player].treasury = 0; expect(run({ t: 'pet', act: 'do', i: 0 })).toBe(false); expect(run({ t: 'pet', act: 'do', i: 1 })).toBe(true); });
  it('Heldentaten nur bei treuen Tieren, jede einmal, und danach geht der Alltag von vorn los', () => {
    const { s } = game(); tame(s); const x = s.pet!; x.count = 5; expect(PET_TALES[petNext(s)].hero).toBeUndefined();
    x.love = 90; const seen: string[] = []; for (let i = 0; i < 40; i++) { s.day += 3; const id = petNext(s); (x.seen ??= []).push(id); seen.push(id); }
    for (const id of PET_IDS) expect(seen.filter((q) => q === id).length, id)[PET_TALES[id].hero ? 'toBe' : 'toBeGreaterThan'](1);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1]);
  });
  it('kraulen geht nur alle paar Tage', () => { const { s, run } = game(); tame(s); expect(run({ t: 'pet', act: 'stroke' })).toBe(true); expect(s.pet!.love).toBe(PET_LOVE + 4); expect(run({ t: 'pet', act: 'stroke' })).toBe(false); s.day += 12; expect(run({ t: 'pet', act: 'stroke' })).toBe(true); expect([0, 30, 60, 90].map(petMood)).toEqual([0, 1, 2, 3]); });
  it('alle Texte sind da, und der Film führt durch jedes Erlebnis', async () => {
    await initI18n();
    for (const l of [deFilm, enFilm] as Record<string, string>[]) { for (const id of PET_IDS) for (const k of ['t', 'q', 'a', 'b', 'c', 'ra', 'rb', 'rc']) expect(l[`pt_${k}_${id}`], k + id).toBeTruthy(); for (const k of PET_KINDS) for (let i = 0; i < PET_NAMES; i++) expect(l[`ptn_${k}${i}`]).toBeTruthy(); }
    const { s, run } = game(), o = { s: () => s, run: (c: Command) => { run(c); }, date: () => '1. Mai', name: (c: number) => s.countries[c].tag, fmt: (v: number) => String(Math.round(v)) } as unknown as Studio;
    const play = (pick: number): number => { const f = petFilm(o, true); let n = 0; for (let b = f.next(); b; b = f.next()) { n++; if (b.picks) b.picks[pick].go(); } return n; };
    s.pet = { love: PET_LOVE, next: 0, until: s.day + 9 }; expect(play(1)).toBe(4); expect(s.pet.kind).toBe('dog'); expect(s.pet.called).toBe(1);
    for (const id of PET_IDS) { s.pet.tale = id; s.pet.until = s.day + 9; expect(play(0)).toBe(3); }
  });
});
