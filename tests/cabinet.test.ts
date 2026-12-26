import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { CAB_FIRST, CAB_TERM, CAB_VETERAN, MINISTERS, MINISTER_IDS, POSTS, applyCommand, cabinetStep, candidates, createGame, hushCost, ministerFx, openPost, tick, veteran, type GameState } from '../src/sim';
import { voicesOf } from '../src/sim/units';
import { MOD_KEYS, mods, refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const game = () => { const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3); s.player = s.countries.findIndex((c) => c.tag === 'DEU'); return s; };
const pick = (s: GameState) => { const post = openPost(s)!, x = candidates(s, post)[0]; expect(applyCommand(s, s.player, { t: 'hire', id: x.id })).toBe(true); return { post, x }; };

describe('Kabinett', () => {
  it('jedes Amt hat fünf Leute mit Stärke, Schwäche und Texten in beiden Sprachen', () => {
    for (const p of POSTS) expect(MINISTER_IDS.filter((x) => MINISTERS[x].post === p)).toHaveLength(5);
    for (const id of MINISTER_IDS) for (const k of [...Object.keys(MINISTERS[id].up), ...Object.keys(MINISTERS[id].down)]) expect(MOD_KEYS).toContain(k);
    for (const d of [deFront, enFront] as Record<string, string>[]) for (const k of [...MINISTER_IDS.map((x) => 'mi_' + x), 'af_kind0', 'af_kind1', 'af_kind2', ...['in', 'fired', 'retired', 'veteran', 'affair', 'back', 'drop', 'hush', 'leak'].map((x) => 'ev_cab_' + x)]) expect(d[k], k).toBeTruthy();
  });
  it('Bewerber stehen fest, wirken nach der Wahl und werden mit der Zeit besser', () => {
    const s = game();
    expect(openPost(s)).toBeUndefined();
    s.day = CAB_FIRST;
    const list = candidates(s, 'eco');
    for (const x of list) expect(voicesOf(s.countries[s.player])).not.toContain(x.name); // wer für Volk oder Armee spricht, bewirbt sich nicht
    expect(new Set(list.map((x) => x.id)).size).toBe(3);
    expect(candidates(s, 'eco')).toEqual(list);
    expect(applyCommand(s, s.player, { t: 'hire', id: 'hawk' })).toBe(false);
    refreshMods(s);
    const { post, x } = pick(s), [key, v] = Object.entries(MINISTERS[x.id].up)[0] as ['income', number];
    const with1 = mods(s, s.player)[key];
    refreshMods(s);
    expect(mods(s, s.player)[key] - with1).toBeCloseTo(v);
    expect(openPost(s)).toBeUndefined();
    s.day += CAB_VETERAN;
    expect(veteran(s, post)).toBe(true);
    if (key !== ('slots' as string)) expect(ministerFx(x.id, true)[key]!).toBeCloseTo(v * 1.5);
  });
  it('Affäre: Rückendeckung, Entlassung und Vertuschung haben ihren Preis', () => {
    for (const act of ['back', 'drop', 'hush'] as const) {
      const s = game(), k = s.countries[s.player];
      s.day = CAB_FIRST;
      const { post } = pick(s);
      s.day = s.cabinet!.in[post]!.trouble!;
      cabinetStep(s);
      expect(s.cabinet!.affair?.post).toBe(post);
      expect(applyCommand(s, s.player, { t: 'fire', post })).toBe(false);
      k.stab = 60; k.treasury = 0;
      if (act === 'hush') { expect(applyCommand(s, s.player, { t: 'affair', act })).toBe(false); k.treasury = hushCost(s) * 2; }
      expect(applyCommand(s, s.player, { t: 'affair', act })).toBe(true);
      expect(s.cabinet!.affair).toBeUndefined();
      if (act === 'back') { expect(k.stab).toBeLessThan(60); expect(s.cabinet!.in[post]).toBeDefined(); }
      if (act === 'drop') { expect(k.stab).toBeGreaterThan(60); expect(s.cabinet!.in[post]).toBeUndefined(); }
      if (act === 'hush') expect(k.treasury).toBeCloseTo(hushCost(s), 0);
    }
  });
  it('Ruhestand macht das Amt frei; Ablehnen verschiebt; Bots und Zuschauer haben kein Kabinett', () => {
    const s = game();
    s.day = CAB_FIRST;
    expect(applyCommand(s, s.player, { t: 'hire', id: '' })).toBe(true);
    expect(openPost(s)).toBeUndefined();
    s.day = s.cabinet!.next;
    const { post } = pick(s);
    delete s.cabinet!.in[post]!.trouble;
    s.day += CAB_TERM;
    cabinetStep(s);
    expect(s.cabinet!.in[post]).toBeUndefined();
    const o = game();
    o.player = -1;
    for (let i = 0; i < 60; i++) tick(o);
    expect(o.cabinet).toBeUndefined();
    expect(openPost(o)).toBeUndefined();
  });
});
