import { expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GUEST_BACK, GUEST_DAYS, GUEST_FIRST, GUEST_IDS, GUESTS, guestGood, guestStep, loadGame, saveGame, tick, type Command } from '../src/sim';
import { topicArt } from '../src/ui/art';
import { DEMAND_PIC, GUEST_LOOK, guestFilm, type Studio } from '../src/ui/films';
import { declareWar } from '../src/sim/actions';
import { GIFT_ART, giftsOf } from '../src/ui/gifts';
import { DEMAND_ART, GUEST_ART } from '../src/ui/guestart';
import { voicesOf } from '../src/sim/units';
import { initI18n } from '../src/ui/i18n';
import { deGuest, enGuest } from '../src/ui/i18n-guest';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
function game() {
  const s = createGame(sc, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
  k.treasury = 5000;
  return { s, p, k, run: (c: Command) => applyCommand(s, p, c) };
}
const next = (s: ReturnType<typeof game>['s']) => { for (let i = 0; i < 400 && !s.guest; i++) { s.day++; guestStep(s); } return s.guest!; };
it('In ruhiger Zeit kommt Besuch, und Monate später meldet er sich wieder', () => {
  const { s, k, run } = game();
  s.day = GUEST_FIRST - 1; guestStep(s); expect(s.guest).toBeUndefined();
  const g = next(s), day = s.day; expect(g.back).toBeUndefined(); expect(GUESTS[g.id].when).toBeUndefined();
  const gold = k.treasury; expect(run({ t: 'guest', pick: 0 })).toBe(true);
  const cost = GUESTS[g.id].ask[0].gold ?? 0; expect(Math.sign(k.treasury - gold)).toBe(Math.sign(cost));
  expect(s.guests!.due).toHaveLength(1);
  const seen = [g.id]; let b = next(s);
  while (b.back === undefined) { seen.push(b.id); run({ t: 'guest', pick: 2 }); b = next(s); }
  expect([b.id, b.name, b.back]).toEqual([g.id, g.name, 0]);
  expect(s.day).toBeGreaterThanOrEqual(day + GUEST_BACK);
  expect(new Set(seen).size).toBe(seen.length);
  expect(run({ t: 'guest', pick: 1 })).toBe(false);
  expect(run({ t: 'guest', pick: 0 })).toBe(true);
  expect(s.guests!.met![0]).toEqual({ id: g.id, name: g.name, pick: 0, done: true });
  expect(s.guests!.met!.length).toBe(seen.length);
});
it('Der erste Gast ist nicht in jeder Partie derselbe', () => {
  const first = new Set(Array.from({ length: 12 }, (_, i) => { const { s } = game(); s.relSeed = i * 977 + 5; return next(s).id; }));
  expect(first.size).toBeGreaterThan(3);
});
it('Ohne Gold keine teure Zusage; wer zu lange wartet, geht', () => {
  const { s, k, run } = game();
  s.guest = { id: 'baker', name: 'Falk', until: s.day + 3 }; s.guests = { next: 9999, seen: ['baker'], due: [] }; k.treasury = 0;
  expect(run({ t: 'guest', pick: 0 })).toBe(false); expect(run({ t: 'guest', pick: 7 as 0 })).toBe(false);
  s.day += GUEST_DAYS; guestStep(s); expect(s.guest).toBeUndefined(); expect(s.guests.due).toHaveLength(0);
  // Ein Wiedersehen verfällt nicht, die Folge kommt trotzdem
  s.guest = { id: 'farmer', name: 'Falk', back: 0, until: s.day }; guestStep(s); expect(k.treasury).toBeGreaterThan(0);
});
it('Der Besuch übersteht Speichern und Laden; ohne Spieler kommt niemand', () => {
  const { s } = game(); next(s); expect(loadGame(saveGame(s)).guest).toEqual(s.guest);
  const w = createGame(sc, 3); w.day = 200; tick(w); expect(w.guest ?? w.guests).toBeUndefined();
});
it('Jeder Besuch läuft als Szene, mit Text und Bild in beiden Sprachen', () => {
  initI18n(); const { s, run } = game(), o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run, fmt: String, date: () => '1.1.', warScene: () => 'land' };
  const vars = (x: string) => [...x.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
  for (const k of Object.keys(deGuest) as (keyof typeof deGuest)[]) expect([k, vars(enGuest[k])]).toEqual([k, vars(deGuest[k])]);
  s.guests = { next: 99999, seen: [], due: [] };
  for (const id of GUEST_IDS) {
    expect(topicArt(GUEST_LOOK[id][0])).toBeTruthy();
    for (const back of [undefined, 0, 1, 2] as const) for (const pick of back === undefined ? [0, 1, 2] : [0]) {
      s.exile = GUESTS[id].exile ? { from: 0, base: 5, support: 50, arms: 0, next: 0 } : undefined; s.countries[s.player].treasury = 5000; s.guest = { id, name: 'Falk', back, until: s.day + 9 };
      const f = guestFilm(o, true); let n = 0;
      for (let b = f.next(); b; b = f.next()) { n++; for (const x of [b.text, b.title, b.hint?.text, ...(b.picks ?? []).flatMap((q) => [q.label, q.sub])]) if (x) expect(x).not.toMatch(/gu_|\{\{|NaN|undefined/); b.picks?.[pick].go(); }
      expect(n).toBe(back === undefined || guestGood(id, back) ? 4 : 3); expect(s.guest).toBeUndefined();
    }
  }
});
it('Im Exil kommt Besuch aus der Heimat und bringt Rückhalt; nach der Rückkehr stärkt er das Land', () => {
  const { s, p, k, run } = game(); s.day = 100; k.alive = false; k.treasury = 500; s.exile = { from: 100, base: 5, support: 50, arms: 0, next: 0 }; s.guests = { next: 0, seen: ['baker'], due: [{ id: 'baker', name: 'Falk', pick: 0, at: 0 }] };
  const g = next(s); expect(GUESTS[g.id].exile).toBe(true); expect(run({ t: 'guest', pick: 0 })).toBe(true);
  expect(s.exile.support).toBe(50 + GUESTS[g.id].ask[0].support!); expect(k.treasury).toBe(500 + 5 * GUESTS[g.id].ask[0].gold!);
  delete s.exile; s.countries[p].alive = true; k.stab = 50; s.guest = { id: 'courier', name: 'Falk', back: 0, until: s.day + 9 };
  expect(run({ t: 'guest', pick: 0 })).toBe(true); expect(k.stab).toBe(52);
});
it('Im Krieg kommen andere Gäste, und sie kommen früher', () => {
  const { s, p } = game(), foe = s.countries.findIndex((c) => c.tag === 'POL'); declareWar(s, p, foe); s.day = 60; s.guests = { next: 85, seen: ['baker'], due: [] };
  const ids = new Set<string>(); guestStep(s); expect(s.guest).toBeDefined();
  for (let i = 0; i < 7; i++) { expect(GUESTS[s.guest!.id].when?.(s, p)).toBe(true); ids.add(s.guest!.id); delete s.guest; delete s.asked; s.day = s.guests!.next; guestStep(s); }
  expect(ids.has('nurse') && ids.has('sister')).toBe(true);
  const w = game().s; w.day = 60; w.guests = { next: 85, seen: ['baker'], due: [] }; guestStep(w); expect(w.guest).toBeUndefined();
});
it('Gäste heißen nie wie die Sprecher der vier Kräfte', () => {
  for (const tag of ['DEU', 'BRA', 'IND', 'EGY']) {
    const { s } = game(); s.player = s.countries.findIndex((c) => c.tag === tag); const v = voicesOf(s.countries[s.player]);
    expect(new Set(v).size).toBe(4);
    for (let i = 0; i < 12; i++) { delete s.guest; delete s.asked; s.guests = { next: 0, seen: [], due: [] }; s.day = 40 + i * 7; guestStep(s); expect(v).not.toContain(s.guest!.name); }
  }
});
it('Wer zufrieden wiederkommt, lässt ein Andenken da', () => {
  for (const id of GUEST_IDS) expect([id, typeof GIFT_ART[id], `gu_g_${id}` in deGuest, `gu_g_${id}` in enGuest]).toEqual([id, 'function', true, true]);
  const { s } = game();
  s.guests = { next: 9999, seen: [], due: [], met: [{ id: 'baker', name: 'A', pick: 0, done: true }, { id: 'rich', name: 'B', pick: 0, done: true }, { id: 'cook', name: 'C', pick: 2, done: true }, { id: 'teacher', name: 'D', pick: 1, done: true }, { id: 'nurse', name: 'E', pick: 0 }] };
  expect(giftsOf(s)).toEqual(['teacher', 'baker']); // Bestechung, ein Nein und wer noch nicht zurück war, zählen nicht
});
it('Ist es sonst wochenlang still, kommt der nächste Gast früher', () => {
  const { s } = game(); s.day = 18; guestStep(s); delete s.guest;
  s.day = 40; guestStep(s); expect(s.guest).toBeUndefined();
  s.day = 41; guestStep(s); expect(s.guest).toBeDefined();
});

it('zeichnet für jeden Gast ein Bild je Antwort', () => {
  expect(Object.keys(GUEST_ART).sort()).toEqual(GUEST_IDS.flatMap((id) => ['a', 'b', 'c'].map((k) => `guest:${id}_${k}`)).sort());
});

it('zeichnet für jede Forderung das Versprechen und je Gruppe das Nein und den Wortbruch', () => {
  expect(Object.keys(DEMAND_ART).sort()).toEqual([...Object.keys(DEMAND_PIC).map((id) => `demand:${id}_yes`), ...['army', 'trade', 'people', 'science'].flatMap((f) => [`demand:${f}_no`, `demand:${f}_broken`])].sort());
});
