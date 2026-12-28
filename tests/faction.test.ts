// Kräfte im Land: Stimmung folgt der Politik, Forderungen halten, brechen, ablehnen.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CHAT_ACTS, CHAT_FORMS, CHAT_GOLD, CHAT_MOOD, chatForm, chatOpen, chatWish, demandGold, createGame, DEMANDS, FACTIONS, factionTarget, KEEP, loadGame, mods, saveGame, tick, type GameState } from '../src/sim';
import { DEMAND_FIRST, factionStep } from '../src/sim/faction';
import { ASK_GAPS } from '../src/sim/pace';
import { refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';
import { DEMAND_PIC, demandFilm, shortFilm, speaker, type Studio } from '../src/ui/films';
import { topicArt } from '../src/ui/art';
import { initI18n } from '../src/ui/i18n';

vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  factionStep(s);
  return { s, p };
}
const demand = (s: GameState, id: string) => { const d = DEMANDS.find((x) => x.id === id)!; s.factions!.demand = { f: d.f, id, goal: d.goal(s, s.player), until: s.day + 45 }; };

it('Politik verschiebt die Zielwerte gegeneinander', () => {
  const { s, p } = setup(), before = FACTIONS.map((f) => factionTarget(s, f).value);
  s.countries[p].tax = 1; s.countries[p].course = 'military';
  const now = FACTIONS.map((f) => factionTarget(s, f).value);
  expect(now[0]).toBeGreaterThan(before[0]);
  for (const k of [1, 2, 3]) expect(now[k]).toBeLessThan(before[k]);
});
it('Zufriedene Kräfte helfen, verärgerte schaden, auch nach dem Laden', () => {
  const { s, p } = setup();
  refreshMods(s);
  const base = mods(s, p).income;
  s.factions!.mood.trade = 80; refreshMods(s);
  expect(mods(s, p).income).toBeCloseTo(base + 0.05);
  const x = loadGame(saveGame(s)); refreshMods(x);
  expect(mods(x, p).income).toBeCloseTo(base + 0.05);
  s.factions!.mood.trade = 20; refreshMods(s);
  expect(mods(s, p).income).toBeCloseTo(base - 0.05);
});
it('Zusage halten bringt Stimmung und Gold, brechen kostet, ablehnen kostet wenig', () => {
  const { s, p } = setup();
  demand(s, 'budget');
  expect(applyCommand(s, p + 1, { t: 'demand', yes: true })).toBe(false);
  expect(applyCommand(s, p, { t: 'demand', yes: true })).toBe(true);
  expect(s.factions!.mood.army).toBeLessThan(50);
  s.countries[p].resBudget = 2;
  const gold = s.countries[p].treasury;
  factionStep(s);
  expect(s.factions!.demand).toBeDefined(); // zählt erst am Ende
  s.day = s.factions!.demand!.until; factionStep(s);
  expect(s.factions!.mood.science).toBeGreaterThanOrEqual(50 + KEEP);
  expect(s.countries[p].treasury).toBeGreaterThan(gold);
  demand(s, 'tech'); applyCommand(s, p, { t: 'demand', yes: true });
  s.day = s.factions!.demand!.until + 1;
  const m = s.factions!.mood.science;
  factionStep(s);
  expect(s.factions!.mood.science).toBeLessThan(m - 20);
  demand(s, 'pact'); applyCommand(s, p, { t: 'demand', yes: false });
  expect(s.factions!.demand).toBeUndefined();
});
it('Forderungen kommen von selbst, alle Texte vorhanden', () => {
  const { s } = setup();
  // Kurz vorher können ein Staatschef einladen, ein Abenteuer beginnen und die Ostereier dran sein; dann wartet die Forderung dreimal den üblichen Abstand ab
  for (let d = 0; d <= DEMAND_FIRST + 3 * ASK_GAPS[1] && !s.factions!.demand; d++) tick(s);
  expect(s.factions!.demand).toBeDefined();
  expect(Object.keys(enFront).sort()).toEqual(Object.keys(deFront).sort());
  for (const d of DEMANDS) expect(deFront).toHaveProperty('fd_' + d.id);
  const src = fs.readFileSync('src/sim/faction.ts', 'utf8');
  for (const m of src.matchAll(/add\('(\w+)'/g)) expect(deFront).toHaveProperty('fp_' + m[1]);
});
it('Jede Forderung läuft als Szene; dieselbe Person kommt nach Wort oder Wortbruch zurück', () => {
  initI18n();
  const { s, p } = setup(), o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run: (c) => void applyCommand(s, p, c), fmt: String, date: () => '1.1.', warScene: () => 'land' };
  expect(new Set(FACTIONS.map((f) => speaker(s, f).name)).size).toBe(4);
  const play = (f: ReturnType<typeof demandFilm>, pick: number) => { let n = 0; for (let b = f.next(); b; b = f.next()) { n++; for (const x of [b.text, b.title, b.who?.name, b.who?.sub, b.hint?.text, ...(b.picks ?? []).flatMap((q) => [q.label, q.sub])]) if (x) expect(x).not.toMatch(/d[qdm]_|\{\{|NaN|undefined/); b.picks?.[pick].go(); } return n; };
  for (const d of DEMANDS) {
    expect(topicArt(DEMAND_PIC[d.id])).toBeTruthy();
    demand(s, d.id); expect(play(demandFilm(o, true), 0)).toBe(5); expect(s.factions!.demand!.yes).toBe(true);
    expect(demandFilm(o, true).next()).toBeNull(); // schon zugesagt
    demand(s, d.id); expect(play(demandFilm(o, true), 1)).toBe(5); expect(s.factions!.demand!.paid).toBeGreaterThan(0); // Vorschuss
    demand(s, d.id); expect(play(demandFilm(o, true), 2)).toBe(5); expect(s.factions!.demand).toBeUndefined();
    for (const how of ['kept', 'broken'] as const) expect(play(shortFilm(o, { type: 'demand', f: d.f, id: d.id, how, gold: 9 })!, 0)).toBe(2);
    for (const how of ['kept', 'broken'] as const) expect(play(shortFilm(o, { type: 'demand', f: d.f, id: d.id, how, gold: how === 'kept' ? 0 : -9, paid: 6 })!, 0)).toBe(2);
    expect(shortFilm(o, { type: 'demand', f: d.f, id: d.id, how: 'refused', gold: 0 })).toBeNull();
  }
});
it('Neue Forderungen: Festung, Siege, Reserve, Bündnis; dieselbe Bitte kommt nicht gleich wieder', () => {
  const { s, p } = setup(), x = s.factions!, k = s.countries[p];
  const by = (id: string) => DEMANDS.find((d) => d.id === id)!;
  expect(by('fort').when(s, p)).toBe(true);
  expect(by('port').when(s, p)).toBe(true);
  expect(by('wins').when(s, p)).toBe(false);
  // Reserve zählt erst am Ende der Frist
  k.treasury = 0; demand(s, 'reserve'); applyCommand(s, p, { t: 'demand', yes: true });
  k.treasury = s.stats[p].income * 200; factionStep(s);
  expect(x.demand).toBeDefined();
  s.day = x.demand!.until; factionStep(s);
  expect(x.demand).toBeUndefined();
  expect(s.events.some((e) => e.type === 'demand' && e.id === 'reserve' && e.how === 'kept')).toBe(true);
  // Drei Siege im Krieg, oder der Krieg ist vorbei
  const foe = s.countries.findIndex((c) => c.tag === 'POL');
  s.wars.push({ a: p, b: foe, start: s.day } as GameState['wars'][number]);
  expect(by('wins').when(s, p)).toBe(true);
  demand(s, 'wins'); applyCommand(s, p, { t: 'demand', yes: true }); factionStep(s);
  expect(x.demand).toBeDefined();
  (s.counters ??= {}).battles = 3; factionStep(s);
  expect(x.demand).toBeUndefined();
  s.wars = [];
  expect(x.past!.slice(-2)).toEqual(['reserve', 'wins']);
  // Fünfzehn Forderungen: nie steht eine zweimal unter fünf aufeinander folgenden
  const seen: string[] = [];
  for (let n = 0; n < 4000 && seen.length < 15; n++) { s.day++; delete s.asked; x.next = s.day; factionStep(s); if (x.demand) { seen.push(x.demand.id); applyCommand(s, p, { t: 'demand', yes: false }); } }
  expect(seen.length).toBe(15);
  for (let i = 0; i + 5 <= 15; i++) expect(new Set(seen.slice(i, i + 5)).size).toBe(5);
});
it('Vorschuss: sofort weniger Gold, am Ende keins mehr, und wer sein Wort bricht, zahlt drauf', () => {
  const run = (keep: boolean) => {
    const { s, p } = setup(), k = s.countries[p]; demand(s, 'general'); k.treasury = 500;
    expect(applyCommand(s, p, { t: 'demand', yes: true, advance: true })).toBe(true);
    const paid = s.factions!.demand!.paid!;
    expect(k.treasury).toBeCloseTo(500 + paid); expect(paid).toBeGreaterThan(0);
    expect(s.events.some((e) => e.type === 'demand' && e.how === 'advance')).toBe(true);
    expect(applyCommand(s, p, { t: 'demand', yes: true, advance: true })).toBe(false); // nur einmal
    if (keep) s.factions!.demand!.goal = 0; else s.day = s.factions!.demand!.until;
    s.events.length = 0; factionStep(s);
    expect(s.factions!.demand).toBeUndefined();
    return { gold: k.treasury - 500, paid };
  };
  const a = run(true), b = run(false);
  expect(a.gold).toBeCloseTo(a.paid);
  expect(b.gold).toBeCloseTo(-b.paid / 2);
});

it('Plauderei: Wer die Tagesform erkennt, bekommt mehr Gold, und gefragt wird nur einmal vor der Antwort', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const { s, p } = setup(); demand(s, 'factory'); s.factions!.demand!.until += i; const f = s.factions!.demand!.f, wish = chatWish(chatForm(s)), gold = demandGold(s), mood = s.factions!.mood[f]; seen.add(chatForm(s));
    const act = i % 2 ? wish : CHAT_ACTS.find((x) => x !== wish)!; expect(applyCommand(s, p, { t: 'chat', act: 'x' as never })).toBe(false); expect(applyCommand(s, p, { t: 'chat', act })).toBe(true); expect(applyCommand(s, p, { t: 'chat', act: wish })).toBe(false);
    expect(demandGold(s)).toBeCloseTo(gold * (i % 2 ? 1 + CHAT_GOLD : 1)); expect(s.factions!.mood[f]).toBe(mood + CHAT_MOOD[i % 2]);
  }
  expect(seen.size).toBe(CHAT_FORMS.length); const { s, p } = setup(); demand(s, 'factory'); applyCommand(s, p, { t: 'demand', yes: true }); expect(chatOpen(s)).toBe(false);
});
