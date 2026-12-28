import { declareWar, makePeace } from '../src/sim/actions';
import { feastGuests, openFeast } from '../src/sim/feast';
import { peek } from '../src/ui/lanes';
import { beforeAll, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { PLACARD_GAIN, placardOffers, placardWish, SKY_IDS, skyShow, skyWish, applyCommand, createGame, openSpeech, loadGame, saveGame, type Command, type GameEvent } from '../src/sim';
import type { Beat, Film } from '../src/ui/cinema';
import { inTurn, inTurn1, oneOf, campaignFilm, chanceEnd, countFilm, laneFilm, agentFilm, forgeFilm, bridgeFilm, huntFilm, cipherFilm, kickFilm, feastFilm, sagaFilm, sagaIntro, yearFilm, battleFilm, cabinetFilm, cabinetRow, captiveFilm, homeMap, needFilm, noteOutcome, openingFilm, phoneFilm, plotFilm, shortFilm, speechFilm, summitFilm, type Studio } from '../src/ui/films';
import { ASKS, FOE_ACTS, HECKLE_IDS, MOTTOS, OMENS, OWN_ACTS, SLIP_ACTS, SPEECH_TONES, TONES } from '../src/sim';
import { PET_IDS } from '../src/sim/pet';
import { HELLOS as HELLO_IDS, SLIPS as SLIP_IDS } from '../src/sim/summit';
import { MOLE_CLUES } from '../src/sim/mole';
import { headline } from '../src/ui/extra';
import { DUEL_JABS } from '../src/sim/tvduel';
import { DUEL_ART } from '../src/ui/duelart';
import { FATE_ART } from '../src/ui/fateart';
import { OPEN_ART } from '../src/ui/openart';
import { CASE_ART } from '../src/ui/caseart';
import { POSTER_ART } from '../src/ui/posterart';
import { GRAND_ART } from '../src/ui/grandart';
import { TALE_ART } from '../src/ui/taleart';
import { STORIES } from '../src/sim/story';
import { HIGH_ART } from '../src/ui/highart';
import { HOUR_ART } from '../src/ui/hourart';
import { TURN_ART } from '../src/ui/turnart';
import { CLASH_ART } from '../src/ui/clashart';
import { SHADOW_ART } from '../src/ui/shadowart';
import { SLIP_ART } from '../src/ui/slipart';
import { PET_ART } from '../src/ui/petart';
import { NIGHT_ART } from '../src/ui/nightart';
import { SAGA_ART } from '../src/ui/sagaart';
import { SCENE_ART } from '../src/ui/sagascene';
import { SPEECH_ART } from '../src/ui/speechart';
import { keepReel, REELS_MAX, rerun } from '../src/ui/reels';
import { deTurns, enTurns } from '../src/ui/i18n-turns';
import { AFTER, AFTER_MAX, sagaFact, sagaFates, sagaLines, sceneText, suspectName } from '../src/ui/saga';
import { choiceFace, sagaResult, endToTry, mailText, SAGA_NEEDS, sagaHtml, sagaNeeds, speaker } from '../src/ui/saga';
import { SAGA_ENDS, SAGA_RIDDLES, SAGA_SCENES, SAGA_TASKS, SUSPECTS, sagaOpen, startSaga } from '../src/sim/saga';
import { nearest, sagaAid } from '../src/ui/sagaaid';
import { albumCount, albumHint, albumHtml, keepPicks, knownSides, seenPicks, solved, seenTasks, untried } from '../src/ui/sagaalbum';
import { photoOf } from '../src/ui/snaps';
import type { WinCtx } from '../src/ui/windows';
import { LAGE, NOT_LAGE } from '../src/sim/dilemma-lage';
import { MORE_DILEMMAS } from '../src/sim/dilemma-more';
import { plotDoubter } from '../src/sim/plot';
import { DILEMMA_KINDS } from '../src/sim/dilemma';
import { topicArt } from '../src/ui/art';
import { hasDeal } from '../src/ui/dealart';
import { initI18n, t } from '../src/ui/i18n';
import { placeKey } from '../src/ui/films';

vi.mock('../src/ui/portrait', async (o) => ({ ...(await o<object>()), portraitHtml: () => '' }));
vi.mock('../src/ui/cardpic', () => ({ cardPic: () => '' })); // die Bilder malt erst der Browser
vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
beforeAll(() => { initI18n(); });

function set() {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = tag('DEU'));
  s.countries[p].treasury = 5000;
  const run = (c: Command) => { applyCommand(s, p, c); for (const e of s.events.splice(0)) noteOutcome(e); };
  const o: Studio = { s: () => s, name: (c) => s.countries[c].tag, run, fmt: (v) => String(Math.round(v)), date: () => '1.1.', warScene: () => 'land' };
  return { s, p, foe: tag('POL'), o, run };
}
/** Spielt einen Film durch; wählt bei jeder Frage die Antwort, die pick bestimmt. */
function play(f: Film, pick: (b: Beat, n: number) => number = () => 0): Beat[] {
  const out: Beat[] = []; let asks = 0;
  for (let b = f.next(); b; b = f.next()) {
    out.push(b);
    expect(out.length).toBeLessThan(60);
    for (const x of [b.text, b.title, b.chap, b.hint?.text, ...(b.picks ?? []).flatMap((q) => [q.label, q.sub])]) if (x) { expect(x).not.toMatch(/^[a-z]+_\w+$|\{\{|NaN|undefined/); }
    if (b.picks) { const l = b.picks.filter((q) => !q.off); l[pick(b, asks++) % l.length].go(); }
  }
  return out;
}

it('Gipfel: drei Runden, dann eine Bitte mit klarem Ausgang', () => {
  for (const k of [0, 1, 2]) {
    const { s, foe, o, run } = set();
    run({ t: 'summit', act: 'invite', target: foe });
    const l = play(summitFilm(o, true), (_, n) => (n < 3 ? k : 0));
    expect(['arrival', 'entrance']).toContain(l[0].shot.k); // Flugzeug oder einer der fünf anderen Auftritte
    expect(l.at(-1)!.shot.k).toBe('parting');
    expect(s.summit).toBeUndefined();
  }
});
it('Gipfel: Abreisen und Weiterspielen einer begonnenen Runde', () => {
  const { s, foe, o, run } = set();
  run({ t: 'summit', act: 'invite', target: foe });
  const f = summitFilm(o, true); let b = f.next(); while (b && !b.picks) b = f.next();
  b!.picks![0].go(); // danach auf später gelegt
  const l = play(summitFilm(o, false), (x) => x.picks!.length - 1);
  expect(l[0].picks).toBeTruthy();
  expect(l.at(-1)!.shot).toMatchObject({ k: 'parting', id: expect.stringMatching(/^bye/) });
  expect(s.summit).toBeUndefined();
});
it('Machtprobe: jede Antwort führt zu einem Ende', () => {
  for (const nerve of [-40, 0, 40]) for (const k of [0, 1, 3]) {
    const { s, foe, o } = set();
    s.showdown = { foe, stake: 'border', third: -1, round: 0, nerve, since: s.day, until: s.day + 20 };
    play(phoneFilm(o, true), () => k);
    expect(s.showdown).toBeUndefined();
  }
});
it('Rede: drei Teile und ein Ausgang, Schweigen beendet sie', () => {
  for (const why of ['first', 'war', 'defend', 'unrest', 'holiday'] as const) {
    const { s, foe, o } = set();
    openSpeech(s, why, foe);
    const l = play(speechFilm(o, true));
    expect(l.filter((b) => b.picks !== undefined || b.meter?.delta === undefined).length).toBeGreaterThan(3);
    expect(l.at(-1)!.title).toBeTruthy();
    expect(s.speech).toBeUndefined();
  }
  const { s, o } = set();
  openSpeech(s, 'holiday');
  play(speechFilm(o, false), (b) => b.picks!.length - 1);
  expect(s.speech).toBeUndefined();
});
it('Große Schlacht: jeder Befehl zeigt seinen Ausgang', () => {
  for (const k of [0, 1, 2, 3, 4]) {
    const { s, p, foe, o } = set();
    s.countries[p].manpower = 1e5; declareWar(s, p, foe); s.events.length = 0;
    const a = s.armies.find((x) => x.owner === p)!, b = s.armies.find((x) => x.owner === foe)!; b.cell = a.cell;
    s.clash = { cell: a.cell, foe, until: s.day + 8 };
    const l = play(battleFilm(o, true), () => k), end = l.at(-1)!.shot, act = end.k === 'battle' ? end.act : end.k === 'afield' ? end.how : undefined; // Totale oder Szene mittendrin
    if (k === 0) { expect(s.clash?.lead?.round).toBe(0); expect(act).toBeFalsy(); continue; } // selbst befehligen: Der Film endet, das Schlachtfeld übernimmt
    expect(act).toBe([['reserve'], ['flankWin', 'flankLose'], ['pull'], ['go']][k - 1].find((x) => x === act));
    expect(act).toBeTruthy();
    expect(s.clash).toBeUndefined();
  }
});
it('Große Schlacht: Ist sie vorbei, bevor der Befehl ankommt, sagt die Szene das', () => {
  const { s, p, foe, o } = set();
  s.countries[p].manpower = 1e5; declareWar(s, p, foe); s.events.length = 0;
  const a = s.armies.find((x) => x.owner === p)!, b = s.armies.find((x) => x.owner === foe)!; b.cell = a.cell;
  s.clash = { cell: a.cell, foe, until: s.day + 8 };
  const l = play(battleFilm(o, true), () => { delete s.clash; return 3; });
  expect(l.at(-1)!.text).toBe(t('fb_gone'));
});
it('Verschwörung: herauskaufen, bis der Tisch leer ist, oder beobachten', () => {
  for (const kind of ['war', 'ban', 'stir'] as const) for (const k of [0, 1, 3]) {
    const { s, p, foe, o } = set(), other = s.countries.findIndex((c) => c.tag === 'FR1' || c.tag === 'FRA');
    s.countries[p].threat = 95; s.plot = { members: [foe, other], day: s.day + 60, kind };
    const l = play(plotFilm(o, true), (b, n) => (n > 5 || k === 3 ? b.picks!.filter((q) => !q.off).length - 1 : k));
    if (k === 1) { expect(s.plot?.members).toEqual([]); expect(l.at(-1)!.title).toBeTruthy(); }
    if (k === 3) expect(s.plot?.quiet).toBe(true);
  }
});
it('Verschwörung: Wer richtig hinhört, holt sich die zweifelnde Stimme', () => {
  for (const right of [true, false]) {
    const { s, foe, o, p } = set(), other = s.countries.findIndex((c) => c.tag === 'FR1' || c.tag === 'FRA'); s.countries[p].threat = 95; s.plot = { members: [foe, other], day: s.day + 60, seed: 5 };
    const l = play(plotFilm(o, true), (b, n) => (n === 0 ? 3 : n === 1 ? (s.plot!.members.indexOf(plotDoubter(s)) + (right ? 0 : 1)) % 2 : b.picks!.filter((q) => !q.off).length - 1));
    expect(s.plot!.members).toHaveLength(right ? 1 : 2); expect(l.filter((b) => b.title)).toHaveLength(1);
  }
});
it('Countdown: Die Nadel zählt so, wie sie gemalt wurde, und der Start endet immer mit einem Bild', () => {
  const seen = new Set<string>();
  for (let day = 900; day < 912; day++) {
    const { s, p, o } = set(); s.day = day; s.countries[p].techs = ['flight']; s.space = { at: day % 4, phase: 'pad', until: 0, foe: -1, foeAt: 0, foeNext: 0, won: [], fails: 0, gain: 0, tests: 0 };
    const l = play(countFilm(o, true), (b) => { if (b.shot.k === 'countdown' && b.shot.clock) b.shot.clock.v = (b.shot.zone![0] + b.shot.zone![1]) / 2; return 0; }), last = l.at(-1)!;
    expect(l.filter((b) => b.tap)).toHaveLength(3); expect(s.space!.count).toEqual([2, 2, 2]); expect(last.title).toBeTruthy(); seen.add(last.shot.k);
  }
  expect(seen.has('countdown')).toBe(true); expect(seen.size).toBeGreaterThan(1);
});
it('Minenfeld: drei Reihen, jede mit genau einer freien Rinne, die auch zu sehen ist', () => {
  for (const good of [true, false]) {
    const { s, o } = set(), foe = 1; s.beach = { foe, spots: [{ cell: s.countries[foe].capital, days: 3 }], at: 0, feint: -1, ids: [], until: s.day + 20 };
    const l = play(laneFilm(o, true), (b) => (b.shot.k === 'lanes' ? (b.shot.free + (good ? 0 : 1)) % 3 : 0)), asks = l.filter((b) => b.picks);
    expect(asks).toHaveLength(3); expect(s.beach.steer).toEqual(good ? [1, 1, 1] : [0, 0, 0]); expect(l.at(-1)!.title).toBeTruthy();
  }
  for (let step = 0; step < 3; step++) for (let i = 0; i < 3; i++) { let most = 0; for (let t = 0; t < 3.4; t += 0.05) most = Math.max(most, peek(i, step, t)); expect(most).toBe(1); }
});
it('Tresor: nur mögliche Zahlen sind wählbar, und am Ende steht immer die Frage, wie weit es geht', () => {
  for (const deep of [0, 1]) {
    const { s, p, foe, o } = set(); s.day = 40; s.agent = { name: 'Falk', xp: 1, n: 0, ask: 40 }; s.countries[p].spy = { target: foe, op: 'steal', done: s.day + 25 };
    const l = play(agentFilm(o, true), (b) => { const n = b.picks!.filter((x) => !x.off).length; return b.picks!.length < 12 ? (b.picks!.length === 3 ? 2 : 0) : deep ? 0 : (n - 1) >> 1; });
    expect(l.some((b) => b.picks?.length === 12)).toBe(true); expect(l.filter((b) => b.title)).toHaveLength(1); expect(s.agent.turn).toBe('deep'); expect(l.at(-1)!.picks).toHaveLength(3);
  }
});
it('Testgelände: Wer immer weiterfährt, endet mit Panne oder fünf Runden, und danach fällt die Entscheidung', () => {
  for (const kind of ['inf', 'art', 'tank', 'fleet'] as const) for (const name of [0, 1, 2, 3]) {
    const { s, o } = set(); s.day = 40; s.forge = { kind, pts: [2, 1, 1, 1], name, until: 90 + name, test: name % 2 ? { at: 1, v: -1.5 } : {} };
    const l = play(forgeFilm(o, true)); expect(l.at(-1)!.picks!.length).toBe(name % 2 ? 3 : 2); expect(s.forge).toBeUndefined(); expect(s.designs![kind]).toBeTruthy();
  }
});
it('Schneebrücke: erst wird der Weg gezeigt, dann geht es aus dem Gedächtnis hinüber oder ins Eiswasser', () => {
  for (const off of [0, 1]) {
    const { s, foe, o } = set(); s.day = 700; s.polar = { phase: 'way', foe, at: 30, foeAt: 20, food: 90, team: 90, pace: 'steady', next: 710, seen: ['gap'], card: 'gap' };
    const l = play(bridgeFilm(o, true), (b) => (b.shot.k === 'bridge' && b.picks!.length === 3 ? (b.shot.path[b.shot.steps.length] + off) % 3 : 0));
    expect(l[1].shot).toMatchObject({ what: 'look' }); expect(l.at(-1)!.shot).toMatchObject({ what: off ? 'fall' : 'over' }); expect(s.polar.card).toBeUndefined();
  }
});
it('Geleitzug: bis zu fünf Salven, und am Ende sieht man, wo die Schiffe waren', () => {
  for (const good of [true, false]) {
    const { s, p, foe, o } = set(); s.day = 40; s.armies.push({ ...s.armies.find((a) => a.owner === p)!, id: 9999, kind: 'fleet', strength: 10000 }); s.convoy = { side: 'foe', foe, gold: 90, until: 60, lane: 1, storm: 0, radio: 1, boat: 2 };
    const l = play(huntFilm(o, true), (b) => { const h = b.shot as { from: number }; if (b.picks!.length < 18) return 0; const free = b.picks!.map((x, i) => (x.off ? -1 : i)).filter((i) => i >= 0), k = free.findIndex((i) => i >= 6 + h.from && i < 9 + h.from); return good ? k : free.length - 1; });
    expect(l.filter((b) => b.picks?.length === 18)).toHaveLength(good ? 3 : 5); expect(l.at(-1)!.shot).toMatchObject({ what: 'end' }); expect(s.convoy).toBeUndefined();
  }
});
it('Geheimcode: der richtige Code öffnet, vier falsche Versuche verraten ihn', () => {
  for (const good of [true, false]) {
    const { s, foe, o } = set(); s.day = 40; if (!s.wars.some((w) => [w.a, w.b].includes(foe) && [w.a, w.b].includes(s.player))) declareWar(s, s.player, foe); s.cipher = { foe, until: 60, code: [2, 4, 1], tries: [] };
    const l = play(cipherFilm(o, true), (b) => { const h = b.shot as unknown as { cur: number[]; code: number[] }; if (b.picks!.length < 6) return 0; const want = good ? h.code[h.cur.length] : [0, 3, 5][h.cur.length]; return b.picks!.filter((x, i) => !x.off && i < want).length; });
    expect(l.filter((b) => b.picks?.length === 6)).toHaveLength(good ? 3 : 12); expect(l.at(-1)!.shot).toMatchObject({ what: good ? 'open' : 'lost' }); expect(s.cipher).toBeUndefined(); expect(!!s.cipherFx).toBe(good);
  }
});
it('Länderspiel: läuft bis zum Ende, egal wie gut man schießt', () => {
  for (const k of [0, 1, 2]) {
    const { s, foe, o } = set(); s.day = 40; s.wars = []; s.warMatrix.fill(0); s.kick = { foe, until: 60, seed: 11 + k, mine: [], theirs: [] };
    const l = play(kickFilm(o, true), (b) => (b.picks!.length === 2 ? 0 : k)), n = l.filter((b) => b.picks?.length === 3).length;
    expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(10); expect(l.at(-2)!.shot).toMatchObject({ what: 'end' }); expect(l.at(-1)!.shot).toMatchObject({ k: 'cup' }); expect(l[0].hint?.text).toBeTruthy(); expect(s.kick).toBeUndefined();
  }
});
it('Staatsbankett: umsetzen geht, und am Ende gibt es ein Fest oder Erbsen', () => {
  const { s, p, o } = set(); s.day = 40; for (const w of [...s.wars]) if (w.a === p || w.b === p) makePeace(s, w.a, w.b); openFeast(s, feastGuests(s)); let redo = 0;
  const l = play(feastFilm(o, true), (b) => (b.picks!.length === 6 ? (redo ? 0 : b.picks!.filter((x) => !x.off).length - 1) : b.picks!.length === 2 && redo++ < 2 ? 0 : 0));
  expect(l.at(-1)!.shot).toMatchObject({ what: 'end' }); expect(l.at(-1)!.title).toBeTruthy(); expect(s.feast).toBeUndefined();
});
it('Kurze Filme laufen von selbst und nur zu eigenen Augenblicken', () => {
  const { s, p, foe, o } = set();
  const own: GameEvent[] = [{ type: 'war', a: p, b: foe }, { type: 'war', a: foe, b: p }, { type: 'peace', a: foe, b: p }, { type: 'allianceFormed', a: p, b: foe }, { type: 'vassalized', vassal: foe, overlord: p }, { type: 'vassalized', vassal: p, overlord: foe }, { type: 'capital', country: foe, by: p }, { type: 'capital', country: p, by: foe }] as GameEvent[];
  const past = s.chronicle; s.chronicle = [{ day: s.day - 40, key: 'ev_warOnUs_weak', ids: { a: foe, b: p }, cls: 'bad' }, { day: s.day, key: 'ev_peace', ids: { a: foe, b: p }, cls: 'good' }]; expect(play(shortFilm(o, { type: 'peace', a: foe, b: p })!).at(-1)!.text).toContain('40'); s.chronicle = past; // Der Friede nennt die Dauer des Krieges
  for (const e of own) for (const b of play(shortFilm(o, e)!)) { expect(b.ms).toBeGreaterThan(0); expect(b.ms! - 250).toBeGreaterThan((b.text.length / 52) * 1000); }
  s.finale = { path: 'war', since: s.day, foes: [foe] };
  const big = [{ type: 'finale', how: 'open' }, { type: 'finale', how: 'strike' }, ...(['war', 'pact', 'gold'] as const).map((path) => ({ type: 'finale', how: 'won', path })), { type: 'victory', won: true, goal: 'rank' }, { type: 'exile', what: 'start', by: foe }, { type: 'exile', what: 'back', by: foe }, ...(['strong', 'narrow', 'lost'] as const).map((how) => ({ type: 'vote', how, v: how === 'lost' ? 44.2 : 61 })), { type: 'beach', how: 'hit', foe, cell: 1 }, { type: 'polar', how: 'pole', foe }, { type: 'polar', how: 'second', foe }, { type: 'strike', kind: 'nuke', by: foe, on: p, cell: 1, lost: 9, shot: false }, { type: 'strike', kind: 'nuke', by: p, on: foe, cell: 1, lost: 9, shot: false }, { type: 'wonder', country: p, wonder: 'expo', done: true }] as GameEvent[];
  for (const e of big) for (const b of play(shortFilm(o, e)!)) expect(b.ms! - 250).toBeGreaterThan((b.text.length / 52) * 1000);
  const world = [
    { type: 'revolt', country: foe, from: p }, { type: 'resolution', kind: 'sanction', target: p, passed: true, yes: 0.7 }, { type: 'resolution', kind: 'sanction', target: foe, passed: false, yes: 0.3 }, { type: 'eliminated', country: foe, by: p }, { type: 'ambition', id: 'realm', phase: 'won' }, { type: 'rival', from: foe, to: p, on: true },
    ...['lost', 'friend', 'free', 'lord'].map((how) => ({ type: 'upset', how, foe })), ...['won', 'lost'].map((how) => ({ type: 'golden', how, id: 'trade' })), { type: 'wall', how: 'broken', foe },
    ...['won', 'lost', 'deal', 'free'].map((how) => ({ type: 'coup', how })), { type: 'bubble', how: 'crash', idea: 'chips', gold: 0 }, { type: 'bubble', how: 'crash', idea: 'chips', gold: 90 }, { type: 'bubble', how: 'crashSafe', idea: 'chips', gold: 0 }, { type: 'bubble', how: 'sell', idea: 'chips', gold: 90, paid: 40 },
    { type: 'callToArms', ally: foe, helps: p, against: 3 }, { type: 'coalition', country: foe, against: p },
    { type: 'era', what: 'legacy', id: 'power', country: p, place: 2 }, { type: 'era', what: 'title', id: 'lore', country: p, place: 1 },
    ...['climate', 'uprising', 'hegemon'].flatMap((kind) => ['start', 'won', 'lost'].flatMap((phase) => [foe, p].map((arg) => ({ type: 'crisis', kind, phase, arg })))),
    ...['crisis', 'plague', 'boom', 'oilshock', 'drought', 'breakthrough', 'pirates'].map((kind) => ({ type: 'worldEvent', kind, continent: kind === 'boom' ? 'europe' : '', on: true })),
    ...['new', 'done', 'seat'].map((how) => ({ type: 'found', how, city: 0 })), ...['got', 'lost', 'shut'].map((how) => ({ type: 'strait', how, id: 'suez', by: foe })), { type: 'coal', how: 'broken', n: 3 }, { type: 'cold', how: 'thaw', on: -1 }, { type: 'fame', id: 'iron', lvl: 1 }, { type: 'fame', id: 'sly', lvl: 2 }, { type: 'road', how: 'goal', c: foe }, { type: 'freed', country: foe, by: p, from: 3 },
    { type: 'cold', how: 'brink', on: -1 }, { type: 'cold', how: 'fall', on: foe }, { type: 'ring', how: 'out', foe, by: foe }, ...[p, foe].map((by) => ({ type: 'strike', kind: 'nuke', shot: true, by, on: by === p ? foe : p, cell: 0 })),
    ...['kept', 'broken', 'cut'].map((how) => ({ type: 'proxy', how, foe, by: foe })),
    ...['calm', 'stood', 'lure'].map((how) => ({ type: 'feud', how, foe, by: p })),
    ...['top', 'bust'].map((how) => ({ type: 'firm', how, kind: 'motor', name: 'Adler' })), { type: 'lore', how: 'great', id: 'storm', city: 0 },
    ...['start', 'won'].map((how) => ({ type: 'frost', how, own: 10, foe: 20 })), ...['strike', 'won'].map((how) => ({ type: 'ring', how, foe })), { type: 'finale', how: 'lost' },
    ...['held', 'lost', 'fail'].map((how) => ({ type: 'beach', how, foe, cell: s.countries[foe].capital })), ...['lost', 'fail'].map((how) => ({ type: 'polar', how, foe })), { type: 'league', phase: 'union', by: p, country: foe },
  ] as GameEvent[];
  expect(shortFilm(o, { type: 'rival', from: foe, to: p, on: true })).toBeNull(); // in den ersten Wochen reicht die Meldung
  s.day = 60;
  for (const e of world) for (const b of play(shortFilm(o, e)!)) { expect(b.ms! - 250).toBeGreaterThan((b.text.length / 52) * 1000); if (b.shot.k === 'topic') expect(topicArt(b.shot.kind)).toBeTruthy(); }
  expect(shortFilm(o, { type: 'revolt', country: p, from: foe })).toBeNull();
  for (let stage = 0; stage < 4; stage++) play(shortFilm(o, { type: 'space', how: 'first', stage } as GameEvent)!);
  expect(shortFilm(o, { type: 'war', a: foe, b: s.stats[foe].neighbors.find((n) => n !== p)! })).toBeNull();
  expect(play(openingFilm(o))).toHaveLength(4);
});
it('Kampagne: Teilt sich der Weg, sagt jede Antwort, was danach verlangt wird', () => {
  expect(Object.keys(SAGA_NEEDS).sort()).toEqual(SAGA_TASKS.map((q) => q.id).sort());
  expect(sagaNeeds('start')).toEqual(['spy', 'calm', 'build']); expect(sagaNeeds('clock').slice(0, 4)).toEqual(['war', 'friends', 'spy', 'calm']);
  expect(sagaNeeds('judge')).toEqual(['spy', 'calm']); expect(sagaNeeds('trust')).toEqual(['', '', '']); expect(sagaNeeds('door').every((n) => !n)).toBe(true);
  for (const n of Object.values(SAGA_NEEDS)) expect(t('sg_need_' + n)).not.toBe('sg_need_' + n);
});
it('Kampagne: der Vorspann zeigt die Nacht vor dem Anfang, mit deiner Hauptstadt', () => {
  const { s, o } = set(); expect(startSaga(s, 'DEU')).toBe(true);
  const beats = play(sagaIntro(o)); expect(beats).toHaveLength(4);
  for (const b of beats) { expect(b.shot).toMatchObject({ k: 'question' }); expect(b.text).not.toMatch(/\{\{|^sg_/); expect(b.ms).toBeGreaterThan(4000); }
  expect(beats[3].text).toContain('Berlin'); expect(sagaOpen(s)).toBe(false);
});
it('Stunde der Not: die Wandkarte zeigt die verlorene Heimat, jeder Weg hat einen Schluss', () => {
  for (const k of [0, 1, 2]) {
    const { s, p, foe, o } = set();
    const home = s.landCells.filter((i) => s.core[i] === p); home.slice(0, home.length / 2).forEach((i) => { s.owner[i] = foe; });
    const m = homeMap(s); expect(m.px).toHaveLength(m.w * m.h); for (const v of [2, 3]) expect(m.px.includes(v)).toBe(true);
    declareWar(s, p, foe); s.need = { foe, until: s.day + 30 };
    expect(play(needFilm(o, true), () => k).at(-1)!.title).toBeTruthy(); expect(s.need).toBeUndefined(); expect(s.needFx?.id).toBe(['levy', 'world', 'gamble'][k]);
  }
});
it('Gefangener General: jede Antwort zeigt, was aus ihm wird', () => {
  for (const side of ['own', 'foe'] as const) for (const k of [0, 1, 2]) {
    const { s, p, foe, o } = set();
    declareWar(s, p, foe); s.countries[p].treasury = s.countries[foe].treasury = 1e4;
    s.captives = { [side]: { gen: { name: 'Greta Lindner', trait: 'attack', xp: 3 }, land: foe, ask: s.day + 40 } };
    const l = play(captiveFilm(o, true), () => k);
    expect(l.length).toBeGreaterThan(3); expect(l.at(-1)!.title).toBeTruthy(); expect(l.every((b) => !/\bf[cn]_/.test(b.text + (b.title ?? '')))).toBe(true); expect(s.captives?.[side]).toBeUndefined();
  }
});
it('Entscheidungen im Kabinett: jede Art, jede Antwort, mit Bild und Schluss', () => {
  const kinds = [...DILEMMA_KINDS, ...MORE_DILEMMAS.map((d) => d.kind), ...LAGE.map((d) => d.kind), ...NOT_LAGE.map((d) => d.kind)];
  const { s, p, foe, o } = set(); // ein Spiel für alle Fälle: Das Anlegen dauert länger als die Szenen selbst
  let rows = 0;
  for (const kind of kinds) for (const k of [0, 1, 2]) {
    s.countries[p].treasury = 5000; s.countries[p].manpower = 1e5; s.countries[p].stab = 60;
    s.dilemma = { kind, other: foe, until: s.day + 40 };
    const row = cabinetRow(s.dilemma, false), l = play(cabinetFilm(o, true), () => k); if (row) rows++;
    expect(l).toHaveLength(row ? 4 : 3); expect(l.every((b) => !/\bfq_/.test(b.text + (b.title ?? '') + b.chap))).toBe(true); expect(l[0].shot, kind).toMatchObject({ k: 'question', id: 'case:' + kind }); expect(CASE_ART['case:' + kind], kind).toBeTruthy(); expect(l.at(-1)!.title).toBeTruthy(); expect(s.dilemma).toBeUndefined();
    if (row) { expect(l[1].who!.name.toLowerCase()).toBe(row.rival); expect(l[1].who!.name).not.toBe(l[0].who!.name); if (k < 2) expect(l[3].who!.name.toLowerCase()).toBe(row.side[k]); }
  }
  expect(rows).toBeGreaterThan(kinds.length * 0.9); expect(rows).toBeLessThan(kinds.length * 2.1);
});
it('Nachrichtenbilder: Jedes gerufene Bild ist gezeichnet, und keines liegt ungenutzt', () => {
  const src = ['films', 'turns'].map((f) => fs.readFileSync(`src/ui/${f}.ts`, 'utf8')).join('\n');
  const used = [...src.matchAll(/poster\((?:s, )?([^()]*'[^()]*)\)/g)].flatMap((m) => [...m[1].replace(/=== '\w+'/g, '').matchAll(/'(\w+)'/g)].map((q) => q[1]));
  const world = ['oilshock', 'drought', 'breakthrough', 'pirates', 'crisis', 'plague', 'boom'].flatMap((k) => [k + 1, k + 2]);
  expect([...new Set([...used, ...world])].map((k) => 'poster:' + k).sort()).toEqual(Object.keys(POSTER_ART).sort());
});
it('Große Bilder: Jedes gerufene ist gezeichnet, und keines liegt ungenutzt', () => {
  const src = ['films', 'turns'].map((f) => fs.readFileSync(`src/ui/${f}.ts`, 'utf8')).join('\n'), at = [...src.matchAll(/grand\((?:s, )?([^()]*'[^()]*)\)/g)].map((m) => m[1].replace(/=== '\w+'/g, ''));
  const used = at.flatMap((x) => [...x.matchAll(/'(\w+)'/g)].map((q) => q[1])).filter((x) => x !== 'strait_'), made = [...SAGA_ENDS].flatMap((x) => [x + 1, x + 2]).concat(['strait_got', 'strait_lost', 'strait_shut']);
  expect([...new Set([...used, ...made])].map((x) => 'grand:' + x).sort()).toEqual(Object.keys(GRAND_ART).sort());
});
it('Fortsetzungsgeschichten: Jeder Teil hat sein eigenes Bild und spielt durch', () => {
  const { s, p, foe, o } = set();
  for (const { kind } of STORIES) for (const k of [0, 1]) {
    s.countries[p].treasury = 5000; s.countries[p].manpower = 1e5; s.countries[p].stab = 60; s.dilemma = { kind, other: foe, until: s.day + 40 };
    const l = play(cabinetFilm(o, true), () => k); expect(l[0].shot, kind).toMatchObject({ k: 'question', id: 'case:' + kind }); expect(TALE_ART['case:' + kind], kind).toBeTruthy(); expect(l.at(-1)!.title, kind).toBeTruthy(); expect(s.dilemma).toBeUndefined();
  }
  expect(Object.keys(TALE_ART)).toHaveLength(STORIES.length);
});
it('Jahreswechsel: Rückblick und Losung', () => {
  for (const k of [0, 1, 2, 3]) {
    const { s, o } = set(), m = { rank: 20, cells: 100, income: 5, army: 1000, techs: 1 };
    s.day = 365; s.year = { prev: { ...m, rank: 20 + k - 1 }, now: m, start: 365, sky: 0 };
    s.keeps = k ? { quiz: s.year!.start - 5, egg: s.year!.start - 9, soda: s.year!.start - 400 } : undefined;
    const l = play(yearFilm({ ...o, past: () => ['A', 'B!', 'C.'] }, true), (b) => Math.min(k, b.picks!.length - 1));
    expect(l[2].text).toMatch(/ A\. B! C\.$/); // jeder Satz endet mit genau einem Zeichen
    expect(l).toHaveLength(k ? 9 : 8); if (k) expect(l[3].shot).toMatchObject({ k: 'vitrine', have: ['quiz', 'egg'] }); expect(s.year.omen).toBeTruthy(); expect(s.year.motto).toBeTruthy(); expect(l.at(-1)!.title).toBeTruthy();
  }
});
it('Jahreswechsel: Die Fotos des Jahres ersetzen die Schlagzeilen, ältere bleiben draußen', () => {
  const { s, o, foe } = set(), m = { rank: 20, cells: 100, income: 5, army: 1000, techs: 1 }, at = (day: number, e: GameEvent) => ({ day, e });
  s.day = 800; s.year = { prev: m, now: m, start: 800 };
  const film = (reels: typeof s.reels) => { s.reels = reels; s.year = { prev: m, now: m, start: 800, sky: 0 }; return play(yearFilm({ ...o, past: () => ['A'] }, true), () => 0)[2]; };
  const gold = at(500, { type: 'golden', how: 'won' } as GameEvent), help = at(600, { type: 'callToArms', ally: foe, helps: s.player, against: 7 } as GameEvent);
  expect(film([at(100, gold.e)]).shot).toMatchObject({ id: 'poster:yearend' });
  expect(film([gold]).shot).toMatchObject({ k: 'question', what: 'one', id: 'hour:gold' });
  expect(film([gold, help, { ...gold, day: 700 }]).shot).toMatchObject({ what: 'cards', ids: ['hour:gold', 'hour:help'], foes: [undefined, { tag: s.countries[foe].tag }] });
});
it('Fotoalbum: Auch wenn sich Bilder abwechseln, zählt der Augenblick', () => {
  const { s, o, foe } = set(), p = s.player, seen = new Set<string>();
  const both: [string, GameEvent][] = [['hour:help', { type: 'callToArms', ally: foe, helps: p, against: 7 }], ['hour:throne', { type: 'capital', by: p, country: foe, cell: 0 } as GameEvent], ['hour:fled', { type: 'capital', by: foe, country: p, cell: 0 } as GameEvent]];
  for (let i = 0; i < 6; i++) { s.day += 40; for (const [id, e] of both) { const l = play(shortFilm(o, e)!); l.forEach((b) => seen.add(b.shot!.k)); expect(l.map((b) => photoOf(b.shot!)?.id)).toContain(id); } }
  expect(seen).toContain('longnight'); expect(seen).toContain('conquest');
});
it('Kampagne: jede Szene mit jeder Antwort und jedes Ende', () => {
  const start = () => {
    const x = set(); x.s.saga = undefined; expect(startSaga(x.s, 'DEU')).toBe(true); x.s.countries[x.p].treasury = 1e5;
    const win = () => ({ s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String } as unknown as WinCtx);
    return { ...x, o: { ...x.o, win }, g: x.s.saga! };
  };
  for (const q of SAGA_SCENES) { const { s, o, g: first } = start(), blank = structuredClone(first); for (let k = 0; k < q.opt.length; k++) {
    const g = (s.saga = structuredClone(blank)); g.at = q.id; g.ch = q.ch; g.open = true; delete g.due; g.found = true;
    const l = play(sagaFilm(o, true), () => k), ask = l.findIndex((b) => b.picks);
    expect(l[ask].picks).toHaveLength(q.opt.length); expect(l.length).toBeGreaterThan(ask + 1); expect(g.open).toBeUndefined();
  } }
  const { o, g } = start();
  for (const end of SAGA_ENDS) for (const who of SUSPECTS) { g.end = end; g.fate = 'tried'; g.blamed = who; expect(play(shortFilm(o, { type: 'saga', how: 'end', id: end })!).length).toBeGreaterThan(2); }
});
it('Ein Verhör der Kampagne lässt sich lösen: Nur eine Aussage kennt das geheime Detail', () => {
  const secret = [/Brücke/, /vier/, /Geige|Musiker|Noten/], x = set(); x.s.saga = undefined; expect(startSaga(x.s, 'DEU')).toBe(true);
  const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String } as unknown as WinCtx, seen = new Set<number>();
  g.at = 'hearing';
  for (const mole of SUSPECTS) for (const m of ['Jan', 'Igor', 'Pavel']) {
    g.mole = mole; g.marshal = m; const n = sagaFact(g), l = sceneText(c, g); seen.add(n);
    expect(l).toHaveLength(5); expect(l[1]).toMatch(secret[n]); expect(l.slice(2).map((q) => secret[n].test(q))).toEqual(SUSPECTS.map((w) => w === mole));
  }
  expect(seen.size).toBe(3);
});
it('Das Ende der Kampagne erinnert an höchstens drei kleine Antworten, die es wirklich gibt', () => {
  const x = set(); x.s.saga = undefined; expect(startSaga(x.s, 'DEU')).toBe(true);
  const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String } as unknown as WinCtx, all = AFTER.map((k) => t('sg_fin_' + k));
  for (const k of AFTER) { const [id, opt] = k.split('_'); expect(SAGA_SCENES.find((q) => q.id === id)?.opt[Number(opt)], k).toBeTruthy(); expect(t('sg_fin_' + k)).not.toBe('sg_fin_' + k); }
  const told = () => sagaFates(c).map(([, text]) => text).filter((q) => all.includes(q));
  g.end = 'peace'; expect(told()).toEqual([]); g.log = AFTER.map((k, day) => ({ id: k.split('_')[0], opt: Number(k.split('_')[1]), day }));
  expect(told()).toEqual(all.slice(-AFTER_MAX)); g.end = 'zero'; expect(told()).toEqual([]);
});
it('Der Verlauf der Kampagne ist nach Kapiteln sortiert, ein Zwischenspiel zählt zum laufenden Kapitel', () => {
  const x = set(); x.s.saga = undefined; startSaga(x.s, 'DEU');
  const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String, fdate: String } as unknown as WinCtx;
  const parts = () => [...sagaHtml(c, () => 0).matchAll(/class="part">([^<]*)/g)].map((m) => m[1]);
  expect(parts()).toEqual([]);
  g.log = ['start', 'trace', 'trust', 'coup', 'drill', 'heir'].map((id, day) => ({ id, opt: 0, day }));
  expect(parts()).toEqual([2, 1].map((n) => `${t('sg_chapter', { n })}: ${t('sg_ch' + n)}`));
});
it('Die Kampagnenseite sagt, woher eine Entlastung kommt und wer am Hafen war', () => {
  const x = set(); x.s.saga = undefined; startSaga(x.s, 'DEU'); const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String, fdate: String } as unknown as WinCtx;
  const from = new Set(fs.readFileSync('src/sim/saga.ts', 'utf8').split('\n').filter((l) => /clue\(s, x/.test(l)).map((l) => /id === '(\w+)'/.exec(l)![1]));
  expect(from.size).toBeGreaterThan(12);
  for (const id of from) expect(t('sg_why_' + id), id).not.toBe('sg_why_' + id);
  g.mole = 'otto'; g.clear = ['mara']; g.why = { mara: 'pizza' }; g.tail = 'otto'; const html = sagaHtml(c, () => 0);
  expect(html).toContain(t('sg_why_pizza')); expect(html).toContain(t('sg_hot')); expect(html).toContain(t('sg_why_hot'));
  delete g.why; expect(sagaHtml(c, () => 0)).not.toContain('sg_why');
});
it('Die Figurenliste sagt, was aus Marschall, Voss, Nummer Sieben und dem Verräter wurde', () => {
  const x = set(); x.s.saga = undefined; startSaga(x.s, 'DEU'); const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String, fdate: String } as unknown as WinCtx;
  const has = (key: string) => { expect(t(key)).not.toBe(key); expect(sagaHtml(c, () => 0), key).toContain(t(key)); };
  expect(sagaHtml(c, () => 0)).not.toContain('fate'); g.ch = 6;
  for (const f of ['peace', 'tried', 'talked', 'serves', 'fled', 'sold'] as const) { g.fate = f; has('sg_st_marshal_' + f); }
  for (const v of ['joined', 'named', 'seized'] as const) { g.voss = v; has('sg_st_voss_' + v); }
  for (const v of ['safe', 'spy', 'used'] as const) { g.seven = v; has('sg_st_seven_' + v); }
  g.found = true; g.turned = true; has('sg_st_mole_turned'); g.turned = false; has('sg_st_mole_tried'); g.mercy = true; has('sg_st_mole_mercy');
});
it('Nach der Verhaftung spricht in keiner Szene mehr, wer sitzt', () => {
  const people = ['mara', 'emil', 'otto'] as const;
  for (const mole of people) for (const blamed of [undefined, ...people.filter((q) => q !== mole)]) for (const q of SAGA_SCENES.filter((q) => q.ch >= 5 && q.who !== 'mole' && q.id !== 'blast')) { // der Doppelagent darf reden, und beim Anschlag ist noch niemand überführt
    if (q.id === 'doubt' && blamed) continue; // dort wurde niemand verhaftet
    const who = speaker({ at: q.id, mole, blamed, log: [] } as unknown as Parameters<typeof speaker>[0]); expect([mole, blamed], `${q.id} ${mole}`).not.toContain(who);
  }
});
it('Beim Anschlag verrät die Szene nicht, wer der Verräter ist, und am Schluss erzählt er auch nicht, was aus allem wurde', () => {
  for (const mole of ['mara', 'emil', 'otto'] as const) expect(speaker({ at: 'blast', mole, log: [] } as unknown as Parameters<typeof speaker>[0])).toBe('otto');
  const x = set(); x.s.saga = undefined; startSaga(x.s, 'DEU'); const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String, fdate: String } as unknown as WinCtx;
  g.end = 'peace'; g.found = true; g.log = [{ id: 'hamster', opt: 2, day: 1 }, { id: 'fax', opt: 1, day: 2 }, { id: 'goat', opt: 2, day: 3 }];
  for (const mole of ['mara', 'emil', 'otto'] as const) for (const blamed of [undefined, ...(['mara', 'emil', 'otto'] as const).filter((q) => q !== mole)]) {
    g.mole = mole; g.blamed = blamed;
    for (const [wise, n] of [[['dial', 'week'], 0], [['dial', 'week', 'cipher'], 1]] as const) { g.wise = [...wise]; const cup = sagaFates({ ...c }).filter(([id, text]) => text === t('sg_wise', { n: 3, who: suspectName(id as 'mara') })); expect(cup).toHaveLength(n); if (n) expect([mole, blamed]).not.toContain(cup[0][0]); } delete g.wise;
    const told = sagaFates(c).filter(([, text]) => [t('sg_fin_hamster_2'), t('sg_fin_fax_1'), t('sg_fin_goat_2')].includes(text)); expect(told).toHaveLength(3);
    for (const [who] of told) expect([mole, blamed]).not.toContain(who);
  }
});
it('Jede Postkarte nach der Kampagne hat ihren Text', () => {
  const x = set(); x.s.saga = undefined; startSaga(x.s, 'DEU'); const g = x.s.saga!, c = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String, fdate: String } as unknown as WinCtx;
  for (const id of ['mara', 'emil', 'otto', 'bird', 'unknown']) expect(mailText(c, g, id)).not.toMatch(/^sg_|\{\{/);
  for (const fate of ['peace', 'tried', 'talked', 'serves', 'fled', 'sold'] as const) { g.fate = fate; expect(mailText(c, g, 'marshal')).not.toMatch(/^sg_|\{\{/); }
});
it('Der Schluss der Kampagne schlägt ein Ende vor, das noch fehlt, und Niederlagen zuletzt', () => {
  expect(endToTry('peace', ['peace'])).toBe('seat'); expect(endToTry('goat', ['goat'])).toBe('peace'); expect(endToTry('zero', [])).toBe('peace');
  const wins = SAGA_ENDS.filter((e) => e !== 'zero' && e !== 'call');
  expect(endToTry('peace', wins)).toBe('call'); expect(endToTry('peace', SAGA_ENDS)).toBeUndefined();
});
it('Untertitel der Kampagne reißen keine wörtliche Rede auseinander', () => {
  const x = '„Es war so. Ganz sicher.“ Mara legt eine Karte hin. „Er hatte sie bei sich. Eine Linie, ein Wort: Null.“ Dann geht sie.';
  expect(sagaLines(x, 60)).toEqual(['„Es war so. Ganz sicher.“ Mara legt eine Karte hin.', '„Er hatte sie bei sich. Eine Linie, ein Wort: Null.“', 'Dann geht sie.']);
  expect(sagaLines('“It was so. Sure.” Mara nods. “He had it. One word.” She goes.', 30)).toEqual(['“It was so. Sure.” Mara nods.', '“He had it. One word.”', 'She goes.']);
});
it('Ein Film ohne offenen Anlass endet sofort', () => {
  const { o } = set();
  expect([summitFilm(o, true).next(), phoneFilm(o, true).next(), speechFilm(o, true).next()]).toEqual([null, null, null]);
});
it('Gesehene Filme lassen sich später mit dem Datum von damals noch einmal ansehen', () => {
  const { s, p, foe, o } = set(), e = { type: 'war', a: p, b: foe } as GameEvent; s.day = 77;
  play(keepReel(s, e, shortFilm(o, e)!)); expect(s.reels).toMatchObject([{ day: 77, e }]); expect(s.reels![0].title).toBeTruthy();
  s.day = 200; const seen: (number | undefined)[] = []; const f = rerun(o, 0, (d) => { seen.push(d); return String(d); })!; expect(play(f).length).toBeGreaterThan(0); expect(seen.every((d) => d === 77)).toBe(true);
  expect(loadGame(saveGame(s)).reels).toEqual(s.reels);
  // Was nur alle paar Wochen läuft, bleibt im Album trotzdem jedes Mal zu sehen
  for (const x of [{ type: 'relationsImproved', a: s.player, b: 3 }, { type: 'envoy', from: 3, to: s.player, good: true }, { type: 'op', by: s.player, op: 'barrage', target: 3 }] as unknown as GameEvent[]) { keepReel(s, x, shortFilm(o, x)!); s.day += 9; for (let i = 0; i < 2; i++) expect(rerun(o, s.reels!.length - 1, String), x.type).not.toBeNull(); expect(shortFilm(o, x), x.type).toBeNull(); }
  for (let i = 0; i < 40; i++) keepReel(s, e, shortFilm(o, e)!); expect(s.reels).toHaveLength(REELS_MAX); expect(rerun(o, 99, String)).toBeNull();
});
it('Jeder Weg einer Gelegenheit endet mit eigenem Bild und eigenem Wort', () => {
  const { s, foe, o } = set(), said = new Set<string>();
  for (const id of ['land', 'weak', 'brain', 'arms', 'vassal', 'invite', 'asylum', 'flood', 'sale', 'games'] as const) for (const opt of [0, 1] as const) {
    s.chance = { id, on: foe, until: s.day + 9 };
    const b = chanceEnd(o, { t: 'chance', opt });
    if (id === 'invite' && !opt) { expect(b).toBeNull(); continue; }
    expect(hasDeal((b!.shot as { id: string }).id)).toBe(true);
    for (const x of [b!.title, b!.text]) expect(x).not.toMatch(/ch_|\{\{|undefined/);
    said.add(b!.text!);
  }
  expect(said.size).toBe(19);
  expect(chanceEnd(o, { t: 'chance', opt: -1 })).toBeNull();
});
it('Wendepunkte: jedes Ereignis hat zwei Bilder und eigene Texte, fremde Ereignisse laufen nicht', () => {
  const { s, p, foe, o } = set(), c = s.countries.findIndex((k) => k.tag === 'ESP'), used = new Set<string>(), big = s.cities!.findIndex((x) => s.core[x.cell] === p && x.pop >= 1000), small = s.cities!.findIndex((x) => s.core[x.cell] === p && x.pop < 1000);
  const l: GameEvent[] = [
    { type: 'cityTaken', city: big, from: p, by: foe }, { type: 'cityTaken', city: big, from: foe, by: p },
    { type: 'allianceBroken', a: p, b: foe, by: foe }, { type: 'independence', vassal: foe, overlord: p }, { type: 'independence', vassal: p, overlord: foe }, { type: 'annexed', vassal: foe, overlord: p }, { type: 'talks', how: 'done', a: foe, b: c },
    { type: 'wedge', how: 'out', by: 'rumor', foe, lead: c }, { type: 'wedge', how: 'fail', by: 'rumor', foe, lead: c }, ...(['lost', 'fought', 'trap', 'caught'] as const).map((how): GameEvent => ({ type: 'convoy', how, foe, gold: 9 })),
    { type: 'squeeze', how: 'won', foe }, { type: 'squeeze', how: 'fail', foe }, { type: 'agent', how: 'freed', name: 'Falk', by: foe }, { type: 'agent', how: 'failed', name: 'Falk', by: foe }, { type: 'space', how: 'burst', stage: 0 }, { type: 'space', how: 'foeFirst', stage: 0, by: foe },
    { type: 'mate', how: 'join', c, foe }, { type: 'pocket', owner: foe, cell: 0, men: 9000, by: p }, { type: 'pocket', owner: p, cell: 0, men: 9000, by: foe }, { type: 'warAim', how: 'won', foe, id: 'land' }, { type: 'wonderLost', country: p, wonder: 'expo', by: foe }, { type: 'hearts', how: 'join', foe, city: 0 },
  ] as GameEvent[];
  for (const e of l) { const b = play(shortFilm(o, e)!); expect(b).toHaveLength(2); for (const x of b) if (x.shot.k === 'topic') expect([e.type, topicArt(x.shot.kind)]).not.toEqual([e.type, null]); used.add(b[0].text!); }
  expect(used.size).toBe(Object.keys(deTurns).filter((k) => k.endsWith('_1')).length);
  for (const e of [{ type: 'cityTaken', city: small, from: p, by: foe }, { type: 'cityTaken', city: big, from: foe, by: c }, { type: 'allianceBroken', a: p, b: foe, by: p }, { type: 'independence', vassal: foe, overlord: c }, { type: 'pocket', owner: foe, cell: 0, men: 400, by: p }, { type: 'warAim', how: 'lost', foe, id: 'land' }] as GameEvent[]) expect(shortFilm(o, e)).toBeNull();
  const vars = (x: string) => [...x.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
  for (const k of Object.keys(deTurns) as (keyof typeof deTurns)[]) expect([k, vars(enTurns[k])]).toEqual([k, vars(deTurns[k])]);
});

it('Wahlkampf: Versprechen und zwei Aktionen brauchen die drei Züge auf, danach ist die Karte zu', () => {
  const { s, o } = set(), v = (s.vote = { on: s.day + 60, foe: { name: 'Anna Berg', f: 'people' }, plus: {}, all: 0, used: [] } as NonNullable<typeof s.vote>);
  const out = play(campaignFilm(o, true), (b) => b.picks!.findIndex((p) => !p.off));
  expect(v.used).toHaveLength(3); expect(v.promise).toBeTruthy(); expect(v.shut).toBe(true);
  expect(out.every((b) => !/\{\{|^dls_/.test(b.text ?? ''))).toBe(true);
});

it('Kabinett: je Antwort ein anderes Bild an der Wand, und die gewählte Szene ist die vom Bild', () => {
  const { s, o } = set(); s.dilemma = { kind: 'scandal', other: -1, until: s.day + 30 } as NonNullable<typeof s.dilemma>;
  const out = play(cabinetFilm(o, true), () => 1), ask = out.find((b) => b.picks)!, shot = ask.shot as { cards?: string[]; shut?: boolean[] };
  expect(new Set(shot.cards).size).toBe(ask.picks!.length); expect(ask.picks!.every((p) => p.spot)).toBe(true);
  expect(shot.shut).toEqual(ask.picks!.map((p) => !!p.off)); expect((out.at(-1)!.shot as { id?: string }).id).toBe(shot.cards![1]);
});

it('Rede: für jeden Ton und jede Reaktion auf einen Zwischenfall gibt es ein Bild', () => {
  const want = [...SPEECH_TONES, 'quiet', ...HECKLE_IDS.flatMap((h) => SLIP_ACTS.map((a) => `${h}_${a}`))].map((x) => 'speech:' + x);
  expect(Object.keys(SPEECH_ART).filter((k) => k.startsWith('speech:')).sort()).toEqual(want.sort());
});

it('Kampagne: Nach jeder Aufgabe sagt die nächste Szene zuerst, wie sie ausging', () => {
  const x = set(); x.s.saga = undefined; expect(startSaga(x.s, 'DEU')).toBe(true); const g = x.s.saga!, win = { s: x.s, name: x.o.name, fmt: x.o.fmt, icon: () => '', esc: String } as unknown as WinCtx, o = { ...x.o, win: () => win };
  for (const q of SAGA_TASKS) for (const opt of [0, 1]) {
    g.at = opt ? q.lost : q.won; g.ch = q.ch; g.open = true; g.log = [{ id: q.id, opt, day: 1 }, { id: 'goat', opt: 0, day: 2 }]; // ein Zwischenspiel danach ändert nichts
    const r = sagaResult(win, g)!; expect(r.won).toBe(!opt); expect(r.head + r.text).not.toMatch(/sg_|\{\{/); expect(play(sagaFilm(o, true), () => 0)[0].text ?? '').not.toBe('');
  }
  g.at = 'trust'; g.log = [{ id: 'order', opt: 0, day: 1 }, { id: 'heir', opt: 0, day: 2 }]; expect(sagaResult(win, g)).toBeUndefined();
});
it('Kampagne: Nur Antworten, die eine Person meinen, zeigen ein Gesicht', () => {
  expect([0, 1, 2, 3].map((i) => choiceFace('trap', i))).toEqual([...SUSPECTS, undefined]); expect(choiceFace('blast', 3)).toBeUndefined(); expect(choiceFace('brink', 2)).toBeUndefined(); expect(choiceFace('coup', 0)).toBeUndefined();
});
it('Kampagne: für jede Antwort gibt es ein Bild', () => {
  expect(Object.keys(SAGA_ART).sort()).toEqual(SAGA_SCENES.flatMap((q) => q.opt.map((_, i) => `saga:${q.id}_${i}`)).sort());
  expect(Object.keys(SCENE_ART).sort()).toEqual([1, 3, 4, 5, 6].map((n) => `scene:ch${n}`).concat([1, 2, 3, 4].map((n) => `scene:pro${n}`), SAGA_SCENES.flatMap((q) => (q.id === 'judge' || q.id === 'pal' || q.id === 'eve' ? ['mara', 'emil', 'otto'].map((m) => `${q.id}_${m}`) : [q.id])).map((x) => 'scene:' + x)).sort());
});

it('Palastnächte: für jede Antwort gibt es ein Bild', () => {
  const want = [...['calm', 'buy', 'fort', 'hear', 'wait'].map((x) => 'plot:' + x), ...['radio', 'guard', 'deal'].map((x) => 'night:' + x), ...[...OWN_ACTS, ...FOE_ACTS, 'swap'].map((x) => 'cell:' + x), ...MOTTOS.map((x) => 'motto:' + x), ...OMENS.map((x) => 'lead:' + x)];
  expect(Object.keys(NIGHT_ART).sort()).toEqual(want.sort());
});

it('Palasttier: für jede Antwort gibt es ein Bild', () => {
  expect(Object.keys(PET_ART).sort()).toEqual(PET_IDS.flatMap((x) => ['a', 'b', 'c'].map((q) => `pet:${x}_${q}`)).sort());
});

it('Gipfel: für jede Panne und jeden Empfang gibt es je Reaktion ein Bild', () => {
  const want = [...SLIP_IDS.map((x) => 'slip:' + x), ...HELLO_IDS.map((x) => 'hello:' + x)].flatMap((x) => SLIP_ACTS.map((a) => `${x}_${a}`)).concat(TONES.flatMap((x) => ['', 3, 4].map((n) => `talk:${x}${n}`)), ASKS.flatMap((x) => ['ask:' + x, `ask:${x}2`]), ['raise', 'last', 'deal', 'scout', 'yield'].map((x) => 'dare:' + x));
  expect(Object.keys(SLIP_ART).sort()).toEqual(want.sort());
});

it('Diebin und Agent: für jede Antwort gibt es ein Bild', () => {
  expect(Object.keys(SHADOW_ART).sort()).toEqual([...['hunt', 'no', 'jail', 'hire', 'pay', 'bye'].map((x) => 'mimi:' + x), ...['safe', 'stay', 'deep'].map((x) => 'agent:' + x), ...MOLE_CLUES.flatMap((x) => [`seen:${x}0`, `seen:${x}1`])].sort());
});

it('Schlacht: für jeden Befehl gibt es ein Bild', () => {
  expect(Object.keys(CLASH_ART).sort()).toEqual(['lead', 'reserve', 'flank', 'pull', 'go'].map((x) => 'clash:' + x).sort());
});

it('Große Augenblicke: jedes Bild wird gezeigt, und jedes gezeigte gibt es', () => {
  const all = { ...HOUR_ART, ...TURN_ART, ...HIGH_ART, ...FATE_ART }, src = fs.readFileSync('src/ui/films.ts', 'utf8') + fs.readFileSync('src/ui/turns.ts', 'utf8'), lines = src.split('\n').filter((l) => l.includes('hour('));
  expect(Object.keys(all).filter((k) => !lines.some((l) => l.includes(`'${k.slice(5)}'`)))).toEqual([]);
  expect([...src.matchAll(/hour\('([a-z]+)'/g)].map((m) => 'hour:' + m[1]).filter((k) => !all[k])).toEqual([]);
});

it('Erste Einstellungen: jedes Bild wird gezeigt, und jedes gezeigte gibt es', () => {
  const src = fs.readFileSync('src/ui/films.ts', 'utf8') + fs.readFileSync('src/ui/turns.ts', 'utf8');
  const used = src.split('\n').flatMap((l) => [...l.matchAll(/\bopen\((?:[^()]*\? )?'([a-z]+)'(?: : '([a-z]+)')?/g)]).flatMap((m) => [m[1], m[2]]).filter(Boolean).map((x) => 'open:' + x);
  expect([...new Set(used)].sort()).toEqual(Object.keys(OPEN_ART).sort());
});
it('Extrablatt: jede Schlagzeile passt ganz auf zwei Zeilen', () => {
  const wide = (s: string, px: number): number => s.length * px * 0.56;
  for (const text of ['Am Abgrund', 'Der Plan ist durchschaut', 'Zu spät: Internationale Raumstation der Vereinten Nationen', 'Zeitalter der Entdeckungen']) {
    const { px, rows } = headline(text, 420, wide);
    expect(rows.length).toBeLessThan(3); expect(rows.join(' ')).toBe(text); for (const r of rows) expect(wide(r, px)).toBeLessThanOrEqual(420);
  }
});
it('TV-Duell: jede Antwort hat ein eigenes Bild', () => { expect(Object.keys(DUEL_ART)).toEqual(Array.from({ length: DUEL_JABS }, (_, i) => 'quip:' + i)); });

it('Berater treffen einen zehnmal nacheinander an verschiedenen Orten', () => {
  for (const seed of [0, 7, 123456789, -5]) for (const v of ['emil', 'otto', 'mara']) {
    const at = Array.from({ length: 10 }, (_, i) => placeKey(v, 40 + i * 9, seed));
    expect(placeKey(v, 300, seed)).not.toBe(placeKey(v, 305, seed)); // zwei Treffen in einer Woche
    expect(new Set(at).size).toBe(10); for (const k of at) expect(t(k, { date: 'x' })).not.toBe(k);
  }
});

it('wechselnde Sätze: zu jedem gibt es alle Fassungen, keine doppelt', () => {
  const sets: [string[], number][] = [
    [['sp_w_fire', 'sp_w_truth', 'sp_w_hope', 'sp_w_unity', 'dkn_yes_fire', 'dkn_yes_water', 'dkn_yes_stone', 'dkn_slow', 'dkn_love', 'dkn_same', 'dkn_ask_feed', 'lmp_help', 'gy_miss', 'bkz_miss', 'fpo_ok_c', 'hk_bad', 'blz_oh', 'mgc_watch', 'ls_back', 'rop_walk', 'mrb_roll', 'ku_with', 'ft_say_raise', 'ft_say_deal', 'ft_say_scout', 'fb_ask', 'fb_say_reserve', 'fb_say_flank', 'fb_say_pull', 'fb_say_go', 'fb_end_reserve', 'fb_end_flankWin', 'fb_end_flankLose', 'fb_end_pull', 'fb_end_go', ...['cityLost', 'cityBack', 'ally'].flatMap((k) => [`tw_${k}_1`, `tw_${k}_2`])], 3],
    [['sp_q_fire', 'sp_q_truth', 'sp_q_hope', 'sp_q_unity', 'sp_r_good', 'sp_r_ok', 'sp_r_bad', 'fb_open', 'swp_next', 'dq_in', 'fpo_more', 'blz_second', 'blz_ask', 'fp_sign'], 4],
    [['lmp_next'], 8], [['rop_boing'], 2], [['lmp_late'], 6],
  ];
  expect(new Set(Array.from({ length: 9 }, (_, i) => t('ls_to' + (1 + i)))).size).toBe(9); expect(t('ls_to9')).not.toBe('ls_to9');
  for (const [keys, n] of sets) for (const k of keys) { const say = Array.from({ length: n }, (_, i) => t(oneOf(k, n, i), { n: 'n', c: 'c' })); expect(say.some((x) => x.startsWith(k)), k).toBe(false); expect(new Set(say).size, k).toBe(n); }
});

it('Sätze der Reihe nach: erst alle anderen, dann wieder derselbe, und derselbe Anlass behält seinen Satz', () => {
  for (const stamps of [[3, 6, 9, 12], ['5|Prag', '5|Wien', '8|Prag', '9|Rom']]) {
    const key = 'reihe_' + stamps[0], got = stamps.map((x) => { const a = inTurn(key, 3, x); expect(inTurn(key, 3, x)).toBe(a); return a; });
    expect(new Set(got.slice(0, 3)).size).toBe(3); expect(got[3]).toBe(got[0]);
  }
  expect(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((x) => inTurn1('zaehl', 9, x)).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => 'zaehl' + n));
});
it('Der Rat zur Aufgabe sagt, woran es hakt, und hilft mit einem Klick', () => {
  const read = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8')), s = createGame(buildScenario(read('modern'), read('modern-extras')), 3); startSaga(s, 'POL');
  const p = s.player, k = s.countries[p], st = s.stats[p], x = s.saga!, c = { s, esc: (q: unknown) => String(q), fmt: (v: number) => String(Math.round(v)), name: (i: number) => s.countries[i].tag, icon: () => '', fdate: String };
  const at = (scene: string, opt: number) => { delete x.task; delete x.due; x.at = scene; x.open = true; k.treasury = 1e5; expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); return sagaAid(c); };
  expect(at('start', 0)).toBe(''); expect(x.task?.id).toBe('trace');
  k.treasury = 0; st.upkeep = 0; const poor = sagaAid(c); st.upkeep = st.income; const army = sagaAid(c); expect(poor).not.toBe(''); expect(army).not.toBe(poor);
  k.stab = 80; k.tax = 1; k.weary = 0; const vow = at('start', 1); expect(x.task?.id).toBe('vow'); k.stab = 30; k.weary = 0.9; const low = sagaAid(c); expect(low).not.toBe(vow); expect(low).toContain('30'); expect(low).toContain('data-cmd');
  const pals = at('voss', 1), ids = nearest(s, 25); expect(x.task?.id).toBe('witness'); expect(ids.length).toBe(3); for (const i of ids) expect(pals).toContain(`data-a="improve" data-v="${i}"`);
  expect(at('coup', 1)).toContain(`data-v="${x.foe}"`);
  for (const text of [poor, army, low, pals, sagaAid(c)]) { expect(text).not.toContain('{{'); expect(text).not.toMatch(/sg_|sp_|NaN|undefined/); }
});
it('Das Album sammelt Szenen über Partien hinweg und weist zu jeder fehlenden den Weg', () => {
  const box = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
  try {
    expect(albumCount()).toMatchObject({ n: 0, a: 0 });
    keepPicks({ log: [{ id: 'coup', opt: 0, day: 1 }, { id: 'gibtesnicht', opt: 0, day: 2 }] as never }); keepPicks({ log: [{ id: 'coup', opt: 1, day: 1 }, { id: 'coup', opt: 0, day: 9 }] as never });
    expect([...seenPicks()].sort()).toEqual(['coup_0', 'coup_1']); expect(albumCount()).toMatchObject({ n: 1, a: 2 });
    const at = SAGA_SCENES.findIndex((q) => q.id === 'coup') + 1, page = albumHtml(2, at, { tag: 'DEU', color: [1, 2, 3] }, String, () => ''); expect(page).toContain(t('sg_coup_0')); expect(page).toContain(t('sg_al_untried')); expect(page).not.toContain(t('sg_coup_2'));
    expect(untried('coup', 3)).toEqual([2]); expect(untried('soup', 3)).toEqual([]);
    keepPicks({ log: ['chess', 'goat', 'bird', 'cuckoo', 'trust'].map((id) => ({ id, opt: 0, day: 1 })) } as never);
    expect(knownSides([])).toEqual(['chess', 'cuckoo']); expect(knownSides(['goat', 'bird'])).toEqual(['chess', 'goat', 'cuckoo']); // der Papagei führt noch zu Szenen, die fehlen
    keepPicks({ log: [{ id: 'dial', opt: 0, day: 1 }, { id: 'queue', opt: 1, day: 2 }, { id: 'week', opt: 1, day: 2 }, { id: 'cipher', opt: 1, day: 2 }, { id: 'coats', opt: 1, day: 2 }, { id: 'depart', opt: 2, day: 3 }] });
    for (const [id, ch, n] of [['dial', 1, 0], ['queue', 2, 1], ['week', 6, 1], ['cipher', 3, 1], ['coats', 4, 1], ['depart', 5, 2], ['bells', 6, 1]] as const) { const text = albumHtml(ch, SAGA_SCENES.findIndex((q) => q.id === id) + 1, { tag: 'DEU', color: [1, 2, 3] }, String, () => ''); expect(text).not.toContain('{{'); expect(text).not.toContain(t(`sg_re_${id}_${n}`)); } // ein Rätsel verrät nicht, ob die Antwort stimmte
    const top = () => albumHtml(0, 0, { tag: 'DEU', color: [1, 2, 3] }, String, () => ''); expect(top()).toContain(t('sg_al_wise', { n: 0, m: SAGA_RIDDLES.length })); keepPicks({ log: [], wise: ['dial', 'dial', 'quatsch'] }); keepPicks({ log: [], wise: ['week'] }); expect([...solved()]).toEqual(['dial', 'week']); keepPicks({ log: [], wise: [...SAGA_RIDDLES] }); expect(top()).toContain(t('sg_al_wiseAll', { m: SAGA_RIDDLES.length }));
    const page2 = () => albumHtml(2, 0, { tag: 'DEU', color: [1, 2, 3] }, String, () => ''); expect(page2()).toContain(t('sg_al_never')); keepPicks({ log: [{ id: 'arms', opt: 1, day: 1 }, { id: 'war', opt: 0, day: 2 }, { id: 'coup', opt: 0, day: 3 }] }); expect(seenTasks().has('arms_1')).toBe(true); expect(page2()).toContain(t('sg_al_failed')); expect(page2()).toContain(t('sg_al_did')); expect(page2()).not.toMatch(/sg_|\{\{/); keepPicks({ log: [{ id: 'arms', opt: 0, day: 1 }] }); expect(page2()).not.toContain(t('sg_al_failed'));
    box.delete('meridian.saga.tasks'); keepPicks({ log: [{ id: 'soup', opt: 0, day: 1 }] }); expect(seenTasks().has('calm_0')).toBe(true); expect(seenTasks().has('arms_0')).toBe(false); // ein altes Album: Zur Suppe führt nur ein gelungenes „calm“
    const two = albumHtml(1, 0, { tag: 'DEU', color: [1, 2, 3] }, String, () => ''); expect(two).toContain(t('sg_al_right')); expect(two).not.toContain(t('sg_al_open'));
    for (const k of [...box.keys()]) box.set(k, '{kaputt'); expect(seenPicks().size).toBe(0);
    for (const q of SAGA_SCENES) { const h = albumHint(q.id); if (q.id !== 'start') expect(h, q.id).not.toBe(''); expect(h).not.toMatch(/sg_|\{\{/); }
  } finally { vi.unstubAllGlobals(); }
});

it('Jahreswechsel: Dein Feuerwerk aus drei Raketen, und das Kind bekommt seinen Wunsch', () => {
  const seen = new Set<string>();
  for (let y = 1; y < 8; y++) for (const how of ['wish', 'other', 'none'] as const) {
    const { s, p, o } = set(), m = { rank: 20, cells: 100, income: 5, army: 1000, techs: 1 }; s.day = 365 * y; s.countries[p].stab = 50; s.year = { prev: m, now: m, start: s.day }; const wish = skyWish(s), others = SKY_IDS.filter((x) => x !== wish); seen.add(wish);
    for (const bad of [[wish], [wish, wish, others[0]], ['x', wish, others[0]]]) expect(skyShow(s, bad as never)).toBe(false);
    const want = how === 'wish' ? [others[0], wish, others[1]] : others.slice(0, 3); let n = 0;
    const l = play(yearFilm(o, true), (b) => (b.shot?.k !== 'sky' ? 0 : how === 'none' ? SKY_IDS.length : SKY_IDS.filter((x) => !want.slice(0, n).includes(x)).indexOf(want[n++]))).filter((b) => b.shot?.k === 'sky');
    expect(l).toHaveLength(how === 'none' ? 1 : 4); expect(s.year.sky).toBe(how === 'wish' ? 2 : how === 'other' ? 1 : 0); expect(skyShow(s, [])).toBe(false); expect(s.year.motto).toBeTruthy();
  }
  expect(seen.size).toBe(SKY_IDS.length);
});

it('Wahlplakat: Wer hinschaut und den passenden Spruch wählt, gewinnt am meisten, und gefragt wird nur einmal', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 60; i++) for (const hits of [0, 1, 2, -1]) {
    const { s, p, o } = set(), v = (s.vote = { on: s.day + 60 + i, foe: { name: 'Anna Berg', f: 'people' }, plus: {}, all: 0, used: [] } as NonNullable<typeof s.vote>), l = placardOffers(s), wish = placardWish(s), bg = hits > 0 ? wish : l.find((x) => x !== wish)!, say = hits > 1 ? bg : l.find((x) => x !== bg)!; seen.add(wish);
    expect(new Set(l).size).toBe(3); expect(applyCommand(s, p, { t: 'placard', bg: 'x' as never, say })).toBe(false); expect(applyCommand(s, p, { t: 'placard', bg })).toBe(false); let n = 0;
    const order = [l[1], l[2], l[0]], out = play(campaignFilm(o, true), (b) => (b.shot?.k !== 'placard' ? b.picks!.filter((q) => !q.off).length - 1 : hits < 0 ? 3 : [l.indexOf(bg), i % 3, order.indexOf(say)][n++])).filter((b) => b.shot?.k === 'placard');
    expect(out).toHaveLength(hits < 0 ? 1 : 4); expect(v.placard).toBe(hits); expect(v.all).toBeGreaterThanOrEqual(-5 + PLACARD_GAIN[Math.max(0, hits)]); expect(applyCommand(s, p, { t: 'placard', bg: null })).toBe(false);
  }
  expect(seen.size).toBe(6);
});
