// Der Maulwurf: Die richtigen zwei Fragen führen immer zu einer Person, die falschen nicht; Lohn, Strafe, Frist, Speichern, Film.
import fs from 'node:fs';
import { beforeAll, expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, MOLE_CLUES, MOLE_DAYS, MOLE_FIRST, MOLE_ROLES, moleFoe, moleGold, moleHas, moleLeft, moleStep, MOLE_STAB, MOLE_SWAP, MOLE_WRONG, openMole, saveGame, type Command } from '../src/sim';
import { moleFilm, type Studio } from '../src/ui/films';
import { initI18n } from '../src/ui/i18n';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
beforeAll(() => { initI18n(); });
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p];
const run = (c: Command) => applyCommand(s, p, c);
const start = (day: number) => { s.day = day; delete s.mole; s.events.length = 0; openMole(s, foe); return s.mole!; };
const half = (looks: number[]) => MOLE_CLUES.filter((x) => looks.filter((l) => moleHas(l, x)).length === 2);
it('Zwei Merkmale teilen die vier in Hälften und überführen immer genau eine Person', () => {
  const seen = new Set<number>();
  for (let d = 10; d < 90; d++) {
    const m = start(d), x = half(m.looks); expect(x).toHaveLength(2); expect(new Set(m.looks).size).toBe(4); expect(new Set(m.roles).size).toBe(4); seen.add(m.who);
    for (const id of x) expect(run({ t: 'mole', act: 'ask', id })).toBe(true);
    expect(moleLeft(s)).toEqual([m.who]); expect(run({ t: 'mole', act: 'ask', id: MOLE_CLUES.find((y) => !x.includes(y))! })).toBe(false);
  }
  expect(seen.size).toBe(4);
});
it('Richtig bringt Gold und Ruhe, falsch und Wegsehen kosten', () => {
  k.treasury = 1e4; k.stab = 50; let m = start(20); expect(loadGame(saveGame(s)).mole).toEqual(m);
  expect(run({ t: 'mole', act: 'blame', i: 7 })).toBe(false); expect(run({ t: 'mole', act: 'blame', i: m.who })).toBe(true);
  expect(k.treasury).toBeCloseTo(1e4 + moleGold(s, MOLE_SWAP)); expect(k.stab).toBe(50 + MOLE_STAB); expect(s.mole).toBeUndefined(); expect(run({ t: 'mole', act: 'skip' })).toBe(false);
  k.stab = 50; k.treasury = 1e4; m = start(21); run({ t: 'mole', act: 'blame', i: (m.who + 1) % 4 }); expect(k.stab).toBe(50 - MOLE_WRONG); expect(k.treasury).toBeLessThan(1e4);
  k.treasury = 0; m = start(22); s.day = m.until + 1; moleStep(s); expect(s.mole).toBeUndefined(); expect(k.treasury).toBe(0); expect(s.events.at(-1)).toMatchObject({ type: 'mole', how: 'skip' });
});
it('Kommt von allein, aber nur, wenn uns jemand grollt', () => {
  s.relations.fill(20); delete s.moleNext; delete s.asked; delete s.adventure; s.day = MOLE_FIRST; expect(moleFoe(s)).toBe(-1); moleStep(s); expect(s.mole).toBeUndefined();
  s.relations[p * s.countries.length + foe] = -30; moleStep(s); expect(s.mole?.by).toBe(foe); expect(s.mole!.until).toBe(s.day + MOLE_DAYS); expect(MOLE_ROLES).toHaveLength(10);
});
it('Die Szene lässt sich mit klugen Fragen gewinnen und mit falschem Tipp verlieren', () => {
  const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: (c) => { run(c); }, fmt: (v) => String(Math.round(v)), date: () => '1.1.', warScene: () => 'inf' as never };
  for (const smart of [true, false]) {
    const m = start(33), want = new Set(half(m.looks)), f = moleFilm(o, true); let b = f.next(), n = 0; const how: string[] = [];
    while (b && n++ < 30) {
      if (b.picks && m.asked.length < 2) { const open = MOLE_CLUES.filter((x) => !m.asked.includes(x)), i = smart ? open.findIndex((x) => want.has(x)) : Math.max(0, open.findIndex((x) => !want.has(x))); b.picks[i].go(); }
      else if (b.picks) { const live = b.picks.filter((x) => !x.off); expect(live).toHaveLength(smart ? 1 : moleLeft(s).length); (smart ? live[0] : b.picks[m.who === 0 ? 1 : 0]).go(); }
      if (b.title) how.push(b.title); b = f.next();
    }
    expect(s.events.at(-1)).toMatchObject({ how: smart ? 'caught' : 'wrong' }); expect(how).toHaveLength(2);
  }
});
