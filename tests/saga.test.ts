// Kampagne: jeder Weg führt zu einem Ende, der Verräter ist überführbar, Aufgaben greifen in die Partie, Texte sind vollständig.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, goalProgress, loadGame, relation, SAGA_ENDS, SAGA_SCENES, SAGA_TAGS, SAGA_TASKS, sagaBlock, sagaBluff, sagaCoats, sagaQueue, sagaBells, sagaWeek, sagaRight, SAGA_RIDDLES, sagaRow, sagaDial, sagaClick, SAGA_ARRIVE, sagaTrain, sagaHide, sagaOdds, sagaPal, sagaPrey, sagaProgress, sagaScene, sagaTask, saveGame, startSaga, SUSPECTS, tick, type GameState, type Suspect } from '../src/sim';
import { rebuildWarMatrix } from '../src/sim/state';
import { canDeclareWar, makePeace } from '../src/sim/actions';
import { addRelation } from '../src/sim/diplomacy';
import { pleaBlock } from '../src/sim/plea';
import { sagaStep } from '../src/sim/saga';
import { initI18n, setLang, t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag = 'DEU', mole: Suspect = 'emil') => { const s = createGame(scn, 3); expect(startSaga(s, tag)).toBe(true); s.saga!.mole = mole; return { s, p: s.player, x: s.saga! }; };
/** Bis zur nächsten offenen Szene vorspulen, ohne die übrige Welt zu rechnen. */
const wait = (s: GameState) => { for (let d = 0; d < 80 && !s.saga!.open && !s.saga!.task && !s.saga!.end; d++) { s.day++; sagaStep(s); } };
const pick = (s: GameState, opt: number) => { wait(s); expect(s.saga!.open).toBe(true); expect(applyCommand(s, s.player, { t: 'saga', opt })).toBe(true); };
/** Dieses Zwischenspiel war schon dran, also kommt das andere. */
const skip = (x: NonNullable<GameState['saga']>, id: string) => void x.log.push({ id, opt: 0, day: -9 });
/** Der freie Abend in Kapitel 2: bei wem, und ob du hilfst. */
const book = (s: GameState) => { wait(s); expect(s.saga!.at).toBe('cipher'); pick(s, (sagaHide(s.saga!) + 1) % 3); expect(s.saga!.code).toBeUndefined(); };
const off = (s: GameState, who = 0, opt = 1) => { pick(s, who); wait(s); expect(s.saga!.at).toBe('pal'); pick(s, opt); };
/** Aufgabe erfüllen oder die Frist verstreichen lassen. */
const settle = (s: GameState, won: boolean) => {
  const x = s.saga!, q = x.task!;
  if (won) { s.counters ??= {}; for (const k of ['built', 'recruits', 'spy', 'trades', 'tech']) s.counters[k] = (s.counters[k] ?? 0) + 5; s.countries[s.player].stab = 80; if (q.id === 'calm' || q.id === 'handshake') { q.base = -100; } if (['witness', 'pact', 'swing', 'echo'].includes(q.id)) q.base = -50; if (q.id === 'stake' || q.id === 'dues') s.countries[s.player].treasury = 1e9; if (q.id === 'ring') q.base = 1; if (q.id === 'war') makePeace(s, s.player, x.foe); if (q.id === 'strike') s.countries[x.foe].overlord = s.player; if (q.held !== undefined || q.id === 'vow' || q.id === 'seize' || q.id === 'court' || q.id === 'light' || q.id === 'stand' || q.id === 'calmly') q.held = 1000; }
  else s.day = q.until;
  sagaStep(s);
  if (x.after) { x.at = x.after; delete x.after; } // das Zwischenspiel nach einem schnellen Erfolg prüft ein eigener Test
  expect(x.task?.id).not.toBe(q.id);
};

describe('Kampagne', () => {
  it('beginnt mit einem ebenbürtigen Nachbarn, Schonfrist und einer ersten Szene, auch in jedem vorgeschlagenen Land', () => {
    for (const tag of SAGA_TAGS) {
      const { s, p, x } = start(tag);
      expect(s.countries[p].tag).toBe(tag);
      expect(s.stats[p].neighbors, tag).toContain(x.foe);
      expect(goalProgress(s)?.chapter).toBe(1);
    }
    const { s } = start();
    for (let d = 0; d < 6; d++) tick(s);
    expect(s.saga!.open).toBe(true);
    expect(sagaScene(s.saga!.at)!.id).toBe('start');
    expect(loadGame(saveGame(s)).saga).toEqual(s.saga);
  });
  it('hält sich nicht selbst auf: Nach einer Szene kommt die nächste in gut drei Wochen, auch wenn vorher etwas anderes gefragt wurde', () => {
    const { s, x } = start(); expect(s.settings.asks).toBe(0);
    pick(s, 1); settle(s, true); pick(s, 0); const gone = (ask: number) => { const from = s.day; s.asked = from; while (!x.open && s.day < from + 80) { s.day++; if (s.day === from + ask) s.asked = s.day; sagaStep(s); } return s.day - from; };
    expect(gone(0)).toBe(25); pick(s, 0); expect(gone(20)).toBe(32);
  });
  it('führt über Frieden und Spuren zum Verräter und zur ganzen Wahrheit', () => {
    const { s, p, x } = start('DEU', 'emil');
    pick(s, 1); settle(s, true); pick(s, 0);
    pick(s, 0); expect(x.clear).toEqual(['mara']); expect(x.why).toEqual({ mara: 'trust' });
    pick(s, 1); settle(s, true); expect(relation(s, p, x.foe)).toBeLessThan(0); expect(x.at).toBe('soup'); pick(s, 1);
    pick(s, 0); expect(x.fate).toBe('peace');
    off(s, 1, 0); expect(x.bond).toBe('emil');
    pick(s, 1); settle(s, true); expect(x.at).toBe('baker'); pick(s, 0); pick(s, 2); expect(x.clear).toEqual(['mara', 'otto']); book(s);
    pick(s, 1); expect(x.ch).toBe(4); settle(s, true); expect(x.at).toBe('waltz'); pick(s, 0); pick(s, 0); expect(x.seven).toBe('safe'); pick(s, 0);
    pick(s, SUSPECTS.indexOf('emil')); expect(x.tail).toBe('emil'); expect(s.events.some((e) => e.type === 'saga' && e.how === 'hint' && e.id === 'emil')).toBe(true);
    pick(s, SUSPECTS.indexOf('emil')); expect(x.found).toBe(true);
    pick(s, 1); expect(x.task?.id).toBe('court'); settle(s, true); expect(x.at).toBe('trial'); pick(s, 0); expect(x.mercy).toBe(true); wait(s); expect(sagaBlock(s, 3)).toBe('');
    pick(s, 3); settle(s, true); expect(x.at).toBe('press'); pick(s, 1); expect(x.task?.id).toBe('stand'); settle(s, true); pick(s, 0);
    expect(x.end).toBe('truth');
    tick(s); expect(s.result?.won).toBe(true);
  });
  it('Scheitern führt in den Krieg, eine falsche Verhaftung versperrt die Wahrheit, und am Ende steht die Nullstunde', () => {
    const { s, p, x } = start('POL', 'otto');
    pick(s, 2); settle(s, false); pick(s, 1);
    pick(s, 2); expect(x.leak).toBe(true); expect(x.clear).toEqual([]);
    pick(s, 0); settle(s, false); wait(s);
    expect(atWar(s, p, x.foe)).toBe(true);
    pick(s, 0); settle(s, false); expect(atWar(s, p, x.foe)).toBe(false);
    pick(s, 1); expect(x.fate).toBe('fled'); off(s);
    pick(s, 2); settle(s, false); pick(s, 0);
    pick(s, 2); settle(s, false); expect(x.at).toBe('empty'); pick(s, 1); pick(s, 2);
    pick(s, 1); expect(x.clear).toEqual(['emil']);
    pick(s, 0); expect(x.at).toBe('wrong');
    pick(s, 1); expect(sagaProgress(s)!.goal).toBe(3); settle(s, false); wait(s); expect(sagaBlock(s, 3)).toBe('proof');
    pick(s, 0); pick(s, 0); expect(atWar(s, p, x.foe)).toBe(true); settle(s, false);
    wait(s); expect(x.at).toBe('brink'); for (const i of [0, 1, 2]) expect(sagaBlock(s, i)).toBe('ally');
    pick(s, 3); expect(x.at).toBe('bells'); expect(x.due! - s.day).toBeLessThan(2); pick(s, (sagaBells(x).hit + 1) % 3); expect(x.end).toBe('zero');
    tick(s); expect(s.result?.won).toBe(false);
  });
  it('Wer den Falschen verhaftet, kann den Verräter noch jagen, und ein alter Freund hebt in letzter Minute ab', () => {
    const { s, p, x } = start('POL', 'otto');
    pick(s, 0); settle(s, true); pick(s, 0); pick(s, 0); pick(s, 0); settle(s, true); pick(s, 0);
    pick(s, 2); expect(x.fate).toBe('sold'); expect(x.clear).toEqual(['mara', 'emil']); off(s, 0, 0);
    pick(s, 1); settle(s, true); pick(s, 0); pick(s, 0); book(s); pick(s, 0); expect(sagaProgress(s)!.goal).toBeGreaterThanOrEqual(40); settle(s, true); pick(s, 2); pick(s, 1); pick(s, 0);
    pick(s, 0); pick(s, 1); expect(x.at).toBe('wrong'); pick(s, 0); expect(sagaProgress(s)!.goal).toBe(1); settle(s, true);
    expect(x.found).toBe(true); wait(s); expect(x.at).toBe('judge'); pick(s, 1); settle(s, true); pick(s, 1);
    pick(s, 0); pick(s, 0); settle(s, false); wait(s);
    expect([0, 1, 2, 3].map((i) => sagaBlock(s, i))).toEqual(['ally', '', 'ally', '']);
    expect(atWar(s, p, x.foe)).toBe(true); pick(s, 1);
    expect(x.end).toBe('call'); expect(atWar(s, p, x.foe)).toBe(false);
    tick(s); expect(s.result?.won).toBe(true);
  });
  it('Bis zum Ende der Geschichte bricht kein fremder Krieg die Geschichte ab, außer auf Meister oder nach eigener Kriegserklärung', () => {
    const { s, p, x } = start('POL'), rus = s.countries.findIndex((c) => c.tag === 'RUS');
    s.truces = []; s.day += 1500; s.settings.aiSkill = 1; expect(canDeclareWar(s, rus, p)).toBe(false);
    s.settings.aiSkill = 2; expect(canDeclareWar(s, rus, p)).toBe(true);
    s.settings.aiSkill = 1; x.ch = 6; expect(canDeclareWar(s, rus, p)).toBe(false);
    x.end = 'peace'; expect(canDeclareWar(s, rus, p)).toBe(true); delete x.end;
    x.ch = 3; s.counters = { declared: 1 }; expect(canDeclareWar(s, rus, p)).toBe(true);
  });
  it('Zwischenspiele unterbrechen eine Aufgabe genau einmal und führen zu ihr zurück', () => {
    const { s, x } = start(); skip(x, 'cuckoo'); skip(x, 'piano'); skip(x, 'dial'); skip(x, 'class'); skip(x, 'hiccup'); pick(s, 2);
    const until = x.task!.until, base = x.task!.base, days = (n: number) => { for (let i = 0; i < n && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); } };
    days(59); expect(x.open).toBeUndefined(); days(5); expect(x.at).toBe('bird'); expect(sagaProgress(s)!.id).toBe('order');
    expect(applyCommand(s, s.player, { t: 'saga', opt: 0 })).toBe(true); expect(x.bird).toBe(true);
    expect([x.at, x.task!.until, x.task!.base]).toEqual(['order', until, base]); days(90); expect(x.open).toBeUndefined();
    settle(s, true); expect(x.at).toBe('heir');
    // Später spricht der Papagei noch einmal, aber nur, wenn er geblieben ist; sonst kommt die Katze
    skip(x, 'fax'); skip(x, 'week'); x.at = 'clock'; x.due = s.day; x.ch = 5; pick(s, 1); const b = x.task!.base; days(70); expect(x.at).toBe('words');
    applyCommand(s, s.player, { t: 'saga', opt: 0 }); expect(x.task!.base).toBe(b - 1); expect(x.at).toBe('pact');
    const o = start(); skip(o.x, 'fax'); skip(o.x, 'week'); o.x.at = 'clock'; o.x.due = o.s.day; o.x.ch = 5; pick(o.s, 1); for (let i = 0; i < 200 && !o.x.open; i++) { o.s.day++; delete o.s.asked; sagaStep(o.s); } expect(o.x.at).toBe('cat');
  });
  it('Vier Enden brauchen eine gute Tat von früher: Papagei, Katze, Ziege und der Chor', () => {
    const last = (at: string, make: (x: NonNullable<GameState['saga']>) => void) => { const { s, x } = start(); make(x); x.at = at; x.ch = 6; x.open = true; delete x.due; return { why: sagaBlock(s, 2), ok: applyCommand(s, s.player, { t: 'saga', opt: 2 }), end: x.end }; };
    expect(last('door', () => {})).toEqual({ why: 'bird', ok: false, end: undefined }); expect(last('door', (x) => { x.bird = true; })).toEqual({ why: '', ok: true, end: 'bird' });
    const cat = (opt: number) => (x: NonNullable<GameState['saga']>) => void x.log.push({ id: 'cat', opt, day: 0 });
    expect(last('chair', cat(1))).toEqual({ why: 'cat', ok: false, end: undefined }); expect(last('chair', cat(0))).toEqual({ why: '', ok: true, end: 'cat' });
    for (const [at, id, good, end] of [['hall', 'choir', 0, 'song'], ['page', 'goat', 2, 'goat']] as const) for (const opt of [0, 1, 2]) expect(last(at, (x) => void x.log.push({ id, opt, day: 0 }))).toEqual(opt === good ? { why: '', ok: true, end } : { why: end, ok: false, end: undefined });
  });
  it('Papagei und Ziege, die später ein Ende öffnen, kommen doppelt so oft dran wie andere Zwischenspiele', () => {
    for (const [at, opt, door, ids] of [['start', 2, 'bird', ['bird', 'cuckoo', 'piano', 'dial', 'class', 'hiccup']], ['coup', 0, 'goat', ['goat', 'chess', 'atlas', 'queue', 'stone']]] as const) {
      const n: Record<string, number> = {}, round = ids.length + 1;
      for (let k = 0; k < round; k++) { const { s, x } = start('POL', 'mara'); x.at = at; x.due = s.day; pick(s, opt); x.task!.goal = 1e9; x.marshal = 'M'.repeat(k + 1); for (let i = 0; i < 90 && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); } n[x.at] = (n[x.at] ?? 0) + 1; }
      expect(n).toEqual(Object.fromEntries(ids.map((id) => [id, id === door ? 2 : 1])));
    }
  });
  it('Zieht sich eine Aufgabe hin, kommt nach langer Pause ein zweites Zwischenspiel, aber kein drittes', () => {
    const { s, x } = start(); skip(x, 'statue'); skip(x, 'golf'); x.at = 'voss'; x.due = s.day; x.ch = 3; pick(s, 0); expect(x.task!.id).toBe('seat'); const from = s.day, seen: [string, number][] = [];
    for (let i = 0; i < 590 && x.task; i++) { s.day++; delete s.asked; sagaStep(s); if (x.open) { seen.push([x.at, s.day - from]); applyCommand(s, s.player, { t: 'saga', opt: 1 }); } }
    expect(seen.map((q) => q[0]).sort()).toEqual(['bill', 'perfume']); expect(seen[1][1] - seen[0][1]).toBe(240);
  });
  it('Wird die Zeit knapp, mahnt die Geschichte genau einmal, bei guten Tagen früher', () => {
    const run = (opt: number) => { const { s, x } = start(); for (const id of ['bird', 'cuckoo', 'piano', 'dial', 'class', 'hiccup']) skip(x, id); pick(s, opt); const from = s.day, days: number[] = []; s.events = []; for (let i = 0; i < 530 && x.task; i++) { s.day++; delete s.asked; s.countries[s.player].stab = 20; sagaStep(s); if (s.events.some((e) => e.type === 'saga' && e.how === 'soon')) days.push(x.task!.until - s.day); s.events = []; } return { days, from }; };
    expect(run(2).days).toEqual([60]); // vier Ausbauten in 540 Tagen
    expect(run(1).days).toEqual([180]); // 120 gute Tage in 480 Tagen
  });
  it('Auch in den Kriegen der Geschichte und bei der Jagd kommt ein Zwischenspiel, und die Antwort wirkt', () => {
    const run = (s: GameState) => { for (let i = 0; i < 100 && !s.saga!.open && s.saga!.task; i++) { s.day++; delete s.asked; sagaStep(s); } };
    const a = start('POL', 'mara'); skip(a.x, 'spa'); skip(a.x, 'movers'); skip(a.x, 'detour'); a.x.at = 'clock'; a.x.due = a.s.day; a.x.ch = 5; pick(a.s, 0); pick(a.s, 0); run(a.s); expect(a.x.at).toBe('choir');
    const men = () => a.s.armies.reduce((n, q) => n + (q.owner === a.x.foe ? q.strength : 0), 0), was = men(); applyCommand(a.s, a.p, { t: 'saga', opt: 1 });
    expect(men()).toBeCloseTo(was * 0.9); expect(a.x.at).toBe('strike');
    const k = start('POL', 'mara'); skip(k.x, 'choir'); skip(k.x, 'detour'); k.x.at = 'clock'; k.x.due = k.s.day; k.x.ch = 5; pick(k.s, 0); pick(k.s, 0); run(k.s); expect(k.x.at).toBe('spa');
    const troops = () => k.s.armies.reduce((n, q) => n + (q.owner === k.x.foe ? q.strength : 0), 0), had = troops(); applyCommand(k.s, k.p, { t: 'saga', opt: 1 }); expect(troops()).toBeCloseTo(had * 0.9); expect(k.x.at).toBe('strike');
    const b = start('POL', 'mara'); skip(b.x, 'tulips'); skip(b.x, 'match'); skip(b.x, 'icing'); b.x.at = 'bluff'; b.x.due = b.s.day; b.x.ch = 2; pick(b.s, 1); run(b.s); expect(b.x.at).toBe('post'); applyCommand(b.s, b.p, { t: 'saga', opt: 0 }); expect(b.x.at).toBe('war');
    const h = start('POL', 'mara'); skip(h.x, 'poster'); skip(h.x, 'twin'); skip(h.x, 'depart'); h.x.at = 'wrong'; h.x.due = h.s.day; h.x.ch = 5; h.x.blamed = 'emil'; pick(h.s, 1); const until = h.x.task!.until; run(h.s); expect(h.x.at).toBe('suitcase'); applyCommand(h.s, h.p, { t: 'saga', opt: 1 }); expect(h.x.task!.until).toBe(until + 60);
    const e = start('POL', 'mara'); skip(e.x, 'eve'); skip(e.x, 'clocks'); skip(e.x, 'paint'); e.x.at = 'press'; e.x.due = e.s.day; e.x.ch = 6; pick(e.s, 0); const end = e.x.task!.until; run(e.s); expect(e.x.at).toBe('draft'); applyCommand(e.s, e.p, { t: 'saga', opt: 2 }); expect(e.x.task!.until).toBe(end + 40);
    const w = start('POL', 'mara'); skip(w.x, 'suitcase'); skip(w.x, 'twin'); skip(w.x, 'depart'); w.x.at = 'wrong'; w.x.due = w.s.day; w.x.ch = 5; w.x.blamed = 'emil'; pick(w.s, 1); const base = w.x.task!.base; run(w.s); expect(w.x.at).toBe('poster'); applyCommand(w.s, w.p, { t: 'saga', opt: 0 }); expect(w.x.task!.base).toBe(base - 1);
  });
  it('In der letzten langen Aufgabe kommt noch einmal ein ruhiger Moment, und Schlaf bringt Zeit', () => {
    for (const [at, side] of [['table', 0], ['table', 1], ['price', 0], ['price', 1], ['press', 0], ['press', 1], ['decoy', 0], ['decoy', 1]] as const) {
      const { s, p, x } = start('POL', 'mara'); s.countries[p].treasury = 0; s.countries[p].stab = 40; skip(x, 'draft'); skip(x, 'clocks'); skip(x, 'paint'); x.at = at; x.due = s.day; x.ch = 6; if (at === 'press') s.countries[p].treasury = 1e3; pick(s, side); s.countries[p].treasury = 0; const q = x.task!, until = q.until;
      for (let i = 0; i < 100 && !x.open && x.task; i++) { s.day++; delete s.asked; sagaStep(s); }
      expect(x.at, q.id).toBe('eve'); expect(applyCommand(s, p, { t: 'saga', opt: 1 })).toBe(true); expect([x.at, x.task!.until]).toEqual([q.id, until + 40]);
    }
  });
  it('In Kapitel 2 bis 4 wechselt das Zwischenspiel von Partie zu Partie, es bleibt aber bei einem je Aufgabe', () => {
    for (const [at, opt, ids] of [['coup', 0, ['atlas', 'chess', 'goat', 'queue', 'stone']], ['voss', 0, ['bill', 'golf', 'perfume', 'statue']], ['ball', 1, ['coats', 'fitting', 'lift', 'tango']]] as const) {
      const seen = new Set<string>();
      for (const mole of ['mara', 'emil', 'otto'] as const) {
        const { s, p, x } = start('POL', mole); s.countries[p].treasury = 100; x.at = at; x.due = s.day; pick(s, opt); const q = x.task!; q.goal = 1e9;
        const run = () => { for (let i = 0; i < 90 && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); } };
        run(); expect(x.open, at).toBe(true); seen.add(x.at); applyCommand(s, p, { t: 'saga', opt: 0 }); run(); expect(x.open).toBeUndefined();
      }
      expect(seen.size).toBe(3); expect(ids).toEqual(expect.arrayContaining([...seen]));
    }
  });
  it('Die erste Wahl bestimmt die erste Aufgabe, und Band und Notizbuch zahlen sich später aus', () => {
    for (const [opt, task, scene, late] of [[0, 'trace', 'wreck', 'cold'], [1, 'vow', 'hour', 'rumour'], [2, 'order', 'heir', 'heirLate']] as const) for (const won of [true, false]) {
      const { s, x } = start(); pick(s, opt); expect(x.task?.id).toBe(task); expect(sagaProgress(s)!.have).toBe(0); settle(s, won); expect(x.at).toBe(won ? scene : late); if (!won) { pick(s, 1); expect(x.at).toBe('trust'); }
    }
    const { s, x } = start('POL', 'mara'); x.at = 'wreck'; x.due = s.day; pick(s, 0); expect(x.tape).toBe(true); expect(x.clear).toEqual([]);
    x.at = 'blast'; x.due = s.day; wait(s); expect(x.clear).toEqual(['emil']);
    const goal = (opt: number, way: number) => { const q = start('POL', 'mara'); q.x.at = 'cipher'; q.x.due = q.s.day; pick(q.s, opt); pick(q.s, way); return sagaProgress(q.s)!.goal; };
    const hide = sagaHide(x); for (const way of [1, 2]) { expect(goal(hide, way)).toBeLessThan(goal((hide + 1) % 3, way)); expect(goal(3, way)).toBe(goal(hide, way)); }
    initI18n(); const word = (lang: 'de' | 'en') => { setLang(lang); return [0, 1, 2].map((i) => t('sg_cipher_w' + i).split(': ')[1].split(' ').map((c) => String.fromCharCode(c.charCodeAt(0) - 1)).join('')); };
    expect(word('en')).toEqual(['BANK', 'BARN', 'BOAT']); expect(word('de')).toEqual(['BANK', 'BURG', 'BOOT']);
  });
  it('Wer in der Sprechstunde zuhört, hat am Ende leichteres Spiel, und die Zeugin entlastet jemanden', () => {
    const goal = (opt: number) => { const { s, x } = start('POL', 'mara'); x.at = 'hour'; x.due = s.day; pick(s, opt); x.found = true; x.at = 'clock'; x.due = s.day; pick(s, 3); return sagaProgress(s)!.goal; };
    expect([0, 1, 2].map(goal)).toEqual([84, 120, 120]);
    const { s, x } = start('POL', 'mara'); x.at = 'hour'; x.due = s.day; pick(s, 1); expect(x.clear).toEqual([]); x.at = 'blast'; x.due = s.day; wait(s); expect(x.clear).toEqual(['emil']);
  });
  it('Jeder Weg ins Archiv hat in Kapitel 3 eine eigene Szene, und ihre Antworten wirken nach', () => {
    const go = (opt: number, scene: string, answer: number) => {
      const g = start('POL', 'mara'), { s, p, x } = g; s.countries[p].treasury = 1e4; x.at = 'voss'; x.due = s.day; x.ch = 3; pick(s, opt); settle(s, true); wait(s); expect(x.at).toBe(scene);
      const prey = sagaPrey(s), was = relation(s, p, prey); expect(s.stats[p].neighbors).toContain(prey); expect(prey).not.toBe(x.foe); expect(applyCommand(s, p, { t: 'saga', opt: answer })).toBe(true); expect(x.at).toBe('archive');
      return { ...g, gain: relation(s, p, prey) - was };
    };
    expect(go(0, 'vote', 0).gain).toBeGreaterThanOrEqual(30); expect(go(0, 'vote', 2).gain).toBe(0); expect(go(0, 'vote', 1).x.clear).toEqual(['emil']);
    const echo = (a: number) => { const { s, x } = go(1, 'baker', a); x.at = 'press'; x.due = s.day; x.ch = 6; pick(s, 0); return x.task!.goal; };
    expect([0, 1].map(echo)).toEqual([2, 1]);
    const men = (a: number) => { const { s, x } = go(2, 'floor', a); x.at = 'plan'; x.due = s.day; x.ch = 6; pick(s, 0); return s.armies.reduce((n, q) => n + (q.owner === x.foe ? q.strength : 0), 0); };
    expect(men(1)).toBeCloseTo(men(0) * 0.9, 0);
  });
  it('Auf dem Maskenball hat jeder Weg eine eigene Szene: Am Spieltisch verrät Nummer Vier sich, und Tanz und Kellner zahlen sich am Ende aus', () => {
    const go = (opt: number, scene: string, answer: number, mole: Suspect = 'mara') => {
      const g = start('POL', mole), { s, p, x } = g; s.countries[p].treasury = 1e4; x.at = 'ball'; x.due = s.day; x.ch = 4; pick(s, opt); settle(s, true); wait(s); expect(x.at).toBe(scene);
      const was = s.countries[p].treasury; expect(applyCommand(s, p, { t: 'saga', opt: answer })).toBe(true); expect(x.at).toBe('seven');
      return { ...g, gain: s.countries[p].treasury - was };
    };
    const seen = new Set<boolean>(); for (const mole of ['mara', 'emil'] as const) { const g = go(0, 'poker', 0, mole), bluff = sagaBluff(g.x); seen.add(bluff); expect(g.gain > 0).toBe(bluff); expect(g.gain).not.toBe(0); } expect(seen.size).toBe(2);
    expect(go(0, 'poker', 1).x.clear).toEqual(['emil']); expect(go(1, 'waltz', 1).x.clear).toEqual(['emil']);
    const late = (g: ReturnType<typeof go>, way: number) => { g.x.at = 'clock'; g.x.due = g.s.day; g.x.ch = 6; pick(g.s, way); return g.x.task!.goal; };
    expect([0, 2].map((a) => late(go(1, 'waltz', a), 1))).toEqual([1, 2]); expect([1, 2].map((a) => late(go(2, 'siege', a), 2))).toEqual([1, 2]);
  });
  it('Jeder Weg zur Brücke hat in Kapitel 2 eine eigene Szene, und ihre Antworten wirken nach', () => {
    const men = (s: GameState) => s.armies.reduce((n, q) => n + (q.owner === s.saga!.foe ? q.strength : 0), 0);
    const go = (opt: number, scene: string, answer: number) => {
      const g = start('POL', 'mara'), { s, p, x } = g; s.countries[p].treasury = 1e4; x.at = 'coup'; x.due = s.day; x.ch = 2; pick(s, opt); settle(s, true); wait(s); expect(x.at).toBe(scene);
      const was = men(s); expect(applyCommand(s, p, { t: 'saga', opt: answer })).toBe(true); expect(x.at).toBe('bluff'); return { ...g, was };
    };
    for (const [answer, share] of [[1, 0.9], [2, 1]] as const) { const g = go(2, 'rails', answer); expect(men(g.s)).toBeCloseTo(g.was * share, 0); }
    for (const [answer, share] of [[1, 0.85], [2, 1]] as const) { const g = go(0, 'drill', answer); pick(g.s, 1); expect(g.x.task?.id).toBe('war'); expect(men(g.s)).toBeCloseTo(g.was * share, 0); }
    const late = (answer: number) => { const { s, p, x } = go(1, 'soup', answer); addRelation(s, p, x.foe, -relation(s, p, x.foe)); x.at = 'table'; x.due = s.day; x.ch = 6; pick(s, 1); return x.task!.goal; };
    expect([0, 1].map(late)).toEqual([20, 30]);
  });
  it('Aus der Asche wird mit einer Forschung doch noch ein Notizbuch, und wer die Wanze foppt, jagt leichter', () => {
    for (const won of [true, false]) { const { s, x } = start('POL', 'mara'); x.at = 'burnt'; x.due = s.day; x.ch = 3; pick(s, 1); expect(x.task?.id).toBe('glue'); settle(s, won); expect(x.at).toBe(won ? 'cipher' : 'ball'); }
    const goal = (opt: number) => { const { s, x } = start('POL', 'mara'); x.at = 'gift'; x.due = s.day; x.ch = 4; pick(s, opt); pick(s, 0); pick(s, 1); expect(x.at).toBe('wrong'); pick(s, 0); return sagaProgress(s)!.goal; };
    expect([goal(0), goal(1)]).toEqual([2, 1]);
  });
  it('Der letzte Krieg bleibt ein Zweikampf: Verbündete des Gegenspielers lassen sich nicht hineinziehen, außer auf „Meister“', () => {
    const { s, p, x } = start('TUR', 'mara'); x.at = 'clock'; x.due = s.day; x.ch = 5; pick(s, 0); pick(s, 0); expect(atWar(s, p, x.foe)).toBe(true);
    const pal = s.countries.find((c) => c.alive && c.id !== p && c.id !== x.foe && !atWar(s, c.id, x.foe))!.id;
    s.stats[p].armyStrength = 2e5; expect([1e5, 2e5, 3e5].map((n) => { s.stats[x.foe].armyStrength = n; return sagaOdds(s); })).toEqual(['good', 'even', 'bad']);
    s.alliances.push({ a: x.foe, b: pal, since: s.day } as GameState['alliances'][number]); s.truces = [];
    expect(pleaBlock(s, x.foe, pal, p)).toBe('neutral'); s.settings.aiSkill = 2; const open = pleaBlock(s, x.foe, pal, p, { rel: -999, range: 1e9, odds: 0, cost: 0 }); expect(['', 'relation', 'busy']).toContain(open);
  });
  it('Die Lüge des Doppelagenten hilft im letzten Kapitel, und Milde vor Gericht hebt später ab', () => {
    for (const [opt, way, check] of [[1, 1, 690], [2, 2, 1]] as const) {
      const { s, x } = start('POL', 'mara'); x.at = 'lie'; x.due = s.day; x.ch = 5; pick(s, opt); expect(x.task?.id).toBe('bait'); settle(s, true); expect(x.at).toBe('bite'); pick(s, 1); pick(s, way);
      expect(way === 1 ? x.task!.until - s.day : x.task!.goal).toBe(check);
    }
    const { s, x } = start('POL', 'mara'); x.at = 'trial'; x.due = s.day; x.ch = 5; pick(s, 0); pick(s, 1); settle(s, false); wait(s); expect(sagaBlock(s, 2)).toBe('');
  });
  it('Durchschaut Voss die Lüge, hilft sie nicht mehr, und ein gestörter Prozess findet doch noch ein Ende', () => {
    for (const opt of [0, 1]) {
      const { s, x } = start('POL', 'mara'); x.at = 'judge'; x.due = s.day; x.ch = 5; x.found = true; pick(s, 0); pick(s, 1); expect(x.lie).toBe('date'); settle(s, false); expect(x.lie).toBeUndefined();
      expect(x.at).toBe('stale'); pick(s, opt); expect(x.turned).toBe(!opt); pick(s, 1); expect(x.task!.until - s.day).toBe(600);
      const c = start('POL', 'mara'); c.x.at = 'judge'; c.x.due = c.s.day; c.x.ch = 5; c.x.found = true; pick(c.s, 1); settle(c.s, false); expect(c.x.at).toBe('closed'); pick(c.s, opt); wait(c.s); expect(c.x.at).toBe(opt ? 'clock' : 'trial');
    }
  });
  it('Das Double hilft bei jeder Aufgabe in Kapitel 5, und das Denkmal entlastet jemanden', () => {
    const side = (at: string, task: string) => { const { s, p, x } = start('POL', 'mara'); const q = sagaTask(task)!; x.ch = q.ch; x.at = at; x.open = true; x.task = { id: task, base: 3, from: s.day, until: s.day + q.days, goal: 2 }; return { s, p, x }; };
    for (const [task, base, held] of [['hunt', 2, undefined], ['bait', 2, undefined], ['court', 3, 20]] as const) { const { s, p, x } = side('twin', task); expect(applyCommand(s, p, { t: 'saga', opt: 0 })).toBe(true); expect([x.at, x.task!.base, x.task!.held]).toEqual([task, base, held]); }
    const { s, p, x } = side('statue', 'seat'); applyCommand(s, p, { t: 'saga', opt: 1 }); expect(x.clear).toHaveLength(1); expect(x.clear).not.toContain('mara'); expect(x.at).toBe('seat');
  });
  it('Ein Anruf von Voss zählt für den Köder, und nur ein behaltener Papagei sagt vor Gericht aus', () => {
    const run = (s: GameState) => { s.countries[s.player].stab = 40; for (let i = 0; i < 100 && !s.saga!.open && s.saga!.task; i++) { s.day++; delete s.asked; sagaStep(s); } };
    const o = start('POL', 'mara'); skip(o.x, 'phone'); skip(o.x, 'twin'); skip(o.x, 'stars'); o.x.at = 'lie'; o.x.due = o.s.day; o.x.ch = 5; pick(o.s, 0); run(o.s); expect(o.x.at).toBe('trophy'); applyCommand(o.s, o.p, { t: 'saga', opt: 0 }); expect([o.x.at, sagaProgress(o.s)!.have]).toEqual(['bait', 1]);
    const a = start('POL', 'mara'); skip(a.x, 'trophy'); skip(a.x, 'twin'); skip(a.x, 'stars'); a.x.at = 'lie'; a.x.due = a.s.day; a.x.ch = 5; pick(a.s, 0); run(a.s); expect(a.x.at).toBe('phone'); applyCommand(a.s, a.p, { t: 'saga', opt: 0 }); expect([a.x.at, sagaProgress(a.s)!.have]).toEqual(['bait', 1]);
    for (const bird of [true, false]) {
      const c = start('POL', 'mara'); skip(c.x, 'twin'); skip(c.x, 'sketch'); if (bird) { c.x.bird = true; skip(c.x, 'file'); } c.x.at = 'judge'; c.x.due = c.s.day; c.x.ch = 5; pick(c.s, 1); run(c.s); expect(c.x.at).toBe(bird ? 'perch' : 'file');
      if (bird) { applyCommand(c.s, c.p, { t: 'saga', opt: 0 }); expect(sagaProgress(c.s)!.have).toBe(20); }
    }
  });
  it('Wer vor dem Anschlag erst Leute anwirbt, entlastet sicher jemanden, und der Kletterer findet auch den Zweiten', () => {
    for (const [won, opt, n] of [[true, 0, 1], [true, 1, 2], [false, 0, 0]] as const) {
      const { s, x } = start('POL', 'mara'); x.at = 'trap'; x.due = s.day; x.ch = 4; wait(s); expect(sagaBlock(s, 3)).toBe(''); pick(s, 3); expect(x.task?.id).toBe('vigil'); expect(x.tail).toBeUndefined();
      settle(s, won); expect(x.at).toBe(won ? 'roofs' : 'blast'); if (won) pick(s, opt); expect(x.clear).toHaveLength(n); expect(x.clear).not.toContain('mara'); wait(s); expect(x.at).toBe('blast');
    }
    const { s, x } = start('POL', 'mara'); x.clear = ['emil', 'otto']; x.at = 'trap'; x.due = s.day; x.ch = 4; wait(s); expect(sagaBlock(s, 3)).toBe('known'); expect(sagaBlock(s, 0)).toBe('');
  });
  it('Im Uhrenkeller hält nur die Zahl der fehlenden Schläge die Nullstunde auf', () => {
    for (let foe = 0; foe < 9; foe++) for (const marshal of ['Girard', 'Kowal']) {
      const { x } = start('POL', 'mara'); x.foe = foe; x.marshal = marshal; const k = sagaBells(x);
      expect(new Set(k.nums).size).toBe(3); expect(Math.min(...k.nums)).toBeGreaterThan(0); expect(k.nums.map((n) => n === 12 - k.heard - k.more)).toEqual([0, 1, 2].map((i) => i === k.hit));
    }
    for (let opt = 0; opt < 4; opt++) {
      const { s, p, x } = start('POL', 'mara'), k = sagaBells(x), good = opt === k.hit; x.ch = 6; x.at = 'bells'; x.open = true; s.truces = []; s.wars.push({ a: p, b: x.foe, start: s.day } as GameState['wars'][number]); rebuildWarMatrix(s); expect(atWar(s, p, x.foe)).toBe(true);
      expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect(x.end).toBe(good ? 'tick' : 'zero'); expect(x.wise ?? []).toEqual(good ? ['bells'] : []); expect(atWar(s, p, x.foe)).toBe(!good); tick(s); expect(s.result?.won).toBe(good);
    }
  });
  it('Ein Manöver vor dem letzten Krieg verkleinert das Heer des Zirkels nur, wenn genug Armeen dazukommen', () => {
    const men = (s: { armies: { owner: number; strength: number }[] }, foe: number) => s.armies.reduce((n, a) => n + (a.owner === foe ? a.strength : 0), 0);
    for (const won of [true, false]) {
      const { s, x } = start('POL', 'mara'); x.at = 'plan'; x.due = s.day; x.ch = 6; wait(s); expect(sagaBlock(s, 3)).toBe(''); pick(s, 3); expect(x.task?.id).toBe('muster');
      const before = men(s, x.foe); settle(s, won); expect(x.at).toBe('parade'); expect(men(s, x.foe) < before * 0.8).toBe(won);
      const eve = men(s, x.foe); pick(s, 1); expect(x.task?.id).toBe('strike'); if (won) expect(eve).toBeLessThan(before);
    }
  });
  it('Zu den Sätzen der Bäckerin passt genau eine Reihenfolge, und nur der Mann in der Mitte ist der Bote', () => {
    const seen = new Set<string>(), hits = new Set<number>();
    for (let foe = 0; foe < 9; foe++) for (const marshal of ['Girard', 'Kowal']) {
      const { s, p, x } = start('POL', 'mara'); x.foe = foe; x.marshal = marshal; const k = sagaQueue(x); seen.add(`${k.a}${k.b}${k.kind}`); hits.add(k.hit);
      const fits = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].filter((o) => o.indexOf(k.a) < o.indexOf(k.b) && (k.kind === 0 ? o.indexOf(k.c) === o.indexOf(k.a) + 1 : o[k.kind === 1 ? 0 : 2] === k.c)); expect(fits).toHaveLength(1); expect(fits[0][1]).toBe(k.hit);
      if (foe === p || !s.armies.some((a) => a.owner === foe)) continue;
      const men = () => s.armies.reduce((n, a) => n + (a.owner === foe ? a.strength : 0), 0);
      for (let opt = 0; opt < 4; opt++) { x.ch = 2; x.at = 'queue'; x.open = true; x.task = { id: 'spies', base: 0, from: s.day, until: s.day + 400, goal: 9 }; s.countries[p].treasury = 500; const was = men(); expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect(men() < was).toBe(opt === 3 || opt === k.hit); }
    }
    expect([seen.size, hits.size]).toEqual([18, 3]);
  });
  it('Der Wochentag stimmt genau einmal, bringt mehr Zeit und zählt nur selbst gelöst fürs Album', () => {
    const at = new Set<number>(), ns = new Set<number>();
    for (let foe = 0; foe < 28; foe++) {
      const { s, p, x } = start('POL', 'mara'); x.foe = foe; const k = sagaWeek(x); let day = k.from; for (let i = 0; i < k.n; i++) day = day === 6 ? 0 : day + 1;
      expect(k.days.filter((d) => d === day)).toHaveLength(1); expect(k.days[k.hit]).toBe(day); expect(new Set(k.days).size).toBe(3); at.add(k.hit); ns.add(k.n);
      for (let opt = 0; opt < 4; opt++) { delete x.wise; x.ch = 6; x.at = 'week'; x.open = true; x.task = { id: 'pact', base: 0, from: s.day, until: s.day + 400, goal: 9 }; s.countries[p].treasury = 500; expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect(x.task.until > s.day + 400).toBe(opt === 3 || opt === k.hit); expect(x.wise ?? []).toEqual(opt === k.hit ? ['week'] : []); }
      for (const id of SAGA_RIDDLES) { expect([0, 1, 2, 3].filter((i) => sagaRight(x, id, i))).toHaveLength(1); expect(sagaRight(x, id, 3)).toBe(false); }
    }
    expect([at.size, ns.size]).toEqual([3, 4]);
  });
  it('Ab Kapitel 5 nennt kein Text Mara, Emil oder Otto beim Namen: Einer davon könnte in Haft sitzen', () => {
    const own = new Set(['blast', 'hearing', 'doubt', 'judge', 'eve']); // hier kommt die Fassung aus der Partie, oder noch ist niemand verhaftet
    for (const l of ['de', 'en'] as const) { setLang(l); for (const q of SAGA_SCENES.filter((k) => k.ch >= 5 && !own.has(k.id))) for (const k of [`sg_${q.id}`, `sg_${q.id}_t`, ...q.opt.flatMap((_, i) => [`sg_${q.id}_${i}`, `sg_re_${q.id}_${i}`, `sg_fin_${q.id}_${i}`]), `sg_re_${q.id}_bad`]) expect(t(k), k).not.toMatch(/\b(Mara|Emil|Otto)/); }
    setLang('de');
  });
  it('Die Zahlenreihe in der Schublade hat eine richtige Antwort an wechselnder Stelle, und nur sie bringt das große Geld', () => {
    const at = new Set<number>(), rows = new Set<string>();
    const next = (r: readonly number[]) => { const n = r.length, d = r.slice(1).map((v, i) => v - r[i]), q = r.slice(1).map((v, i) => v / r[i]), dd = d.slice(1).map((v, i) => v - d[i]); return q.every((v) => v === q[0]) ? r[n - 1] * q[0] : dd.every((v) => v === dd[0]) ? r[n - 1] + d[d.length - 1] + dd[0] : r[n - 1] + r[n - 2]; };
    for (let foe = 0; foe < 12; foe++) {
      const { s, p, x } = start('POL', 'mara'); x.foe = foe; const hit = [0, 1, 2].filter((i) => sagaDial(x, i) === next(sagaRow(x))); expect(hit).toHaveLength(1); expect(sagaClick(x, hit[0])).toBe(true); at.add(hit[0]); rows.add(sagaRow(x).join());
      const got = [0, 1, 2, 3].map((opt) => { x.at = 'dial'; x.open = true; x.task = { id: 'vow', base: 0, from: s.day, until: s.day + 400, goal: 150 }; s.countries[p].treasury = 500; expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect(x.at).toBe('vow'); return s.countries[p].treasury - 500; });
      for (const i of [0, 1, 2]) expect(got[i] > 0).toBe(i === hit[0]); expect(got[hit[0]]).toBeGreaterThan(got[3]); expect(got[3]).toBeGreaterThan(0);
    }
    expect([at.size, rows.size]).toEqual([3, 4]);
  });
  it('Genau ein Zug kommt Punkt 16 Uhr an, und nur er hilft bei der Jagd', () => {
    const gleis = new Set<number>();
    for (let foe = 0; foe < 3; foe++) {
      const { s, p, x } = start('POL', 'mara'); x.foe = foe; const hit = [0, 1, 2].filter((i) => { const [at, run] = sagaTrain(x, i); return at + run === SAGA_ARRIVE; }); expect(hit).toHaveLength(1); gleis.add(hit[0]);
      for (let opt = 0; opt < 4; opt++) { x.ch = 5; x.at = 'depart'; x.open = true; x.task = { id: 'hunt', base: 3, from: s.day, until: s.day + 300, goal: 2 }; s.countries[p].treasury = 500; expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect([x.at, x.task.base]).toEqual(['hunt', opt === 3 || opt === hit[0] ? 2 : 3]); }
    }
    expect(gleis.size).toBe(3);
  });
  it('Die drei Mäntel lassen sich immer durch Nachdenken lösen, und nur der richtige bringt einen Hinweis', () => {
    const seen = new Set<string>();
    for (let foe = 0; foe < 12; foe++) for (const marshal of ['Ivo', 'Dragan']) {
      const { s, p, x } = start('POL', 'mara'); x.foe = foe; x.marshal = marshal; const k = sagaCoats(x); seen.add(`${k.here}${k.not}${k.one}`);
      const fits = [0, 1, 2].filter((at) => { const right = (k.one ? [at === k.here, at !== k.not, at !== k.here] : [at === k.here, at === k.not, at === k.here]).filter(Boolean).length; return right === (k.one ? 1 : 2); });
      expect(fits).toEqual([k.hit]);
      if (foe > 1) continue;
      for (let opt = 0; opt < 4; opt++) { x.ch = 4; x.at = 'coats'; x.open = true; x.clear = []; x.task = { id: 'calmly', base: 0, from: s.day, until: s.day + 400, goal: 150 }; s.countries[p].treasury = 500; expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect([x.at, x.clear.length]).toEqual(['calmly', opt === 3 || opt === k.hit ? 1 : 0]); }
    }
    expect(seen.size).toBe(12);
  });
  it('Beim Kleben im Archiv kommt der Speiseplan dazwischen: ein Hinweis oder mehr Zeit', () => {
    for (const opt of [1, 2]) {
      const { s, p, x } = start('POL', 'mara'); skip(x, 'bucket'); skip(x, 'hamster'); skip(x, 'robot'); s.countries[p].treasury = 100; x.at = 'burnt'; x.due = s.day; x.ch = 3; pick(s, 1); const until = x.task!.until, clear = x.clear.length;
      for (let i = 0; i < 100 && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); }
      expect(x.at).toBe('puzzle'); expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect(x.at).toBe('glue');
      expect([x.clear.length - clear, x.task!.until - until]).toEqual(opt === 1 ? [1, 0] : [0, 60]);
    }
  });
  it('Der Saugroboter schenkt Zeit, das Horoskop zählt als Auftrag, und das Navi schickt einen Teil des Zirkels baden', () => {
    for (const [at, task, opt] of [['robot', 'glue', 0], ['stars', 'bait', 0], ['detour', 'strike', 1]] as const) for (const hit of [true, false]) {
      const { s, p, x } = start('POL', 'mara'), q = sagaTask(task)!; s.countries[p].treasury = 100; x.ch = q.ch; x.at = at; x.open = true; x.task = { id: task, base: 3, from: s.day, until: s.day + q.days, goal: q.goal };
      const until = x.task.until, men = () => s.armies.filter((a) => a.owner === x.foe).reduce((n, a) => n + a.strength, 0), had = men(); expect(had).toBeGreaterThan(0);
      expect(applyCommand(s, p, { t: 'saga', opt: hit ? opt : 2 })).toBe(true); expect(x.at).toBe(task);
      expect([x.task!.until - until, 3 - x.task!.base, Math.round(100 * men() / had)]).toEqual([hit && at === 'robot' ? 60 : 0, hit && at === 'stars' ? 1 : 0, hit && at === 'detour' ? 90 : 100]);
    }
  });
  it('Die verstellten Uhren schenken 40 Tage', () => {
    const { s, p, x } = start('POL', 'mara'); x.ch = 6; x.at = 'clocks'; x.open = true; x.task = { id: 'dues', base: 0, from: s.day, until: s.day + 400, goal: 5 }; const until = x.task.until;
    expect(applyCommand(s, p, { t: 'saga', opt: 0 })).toBe(true); expect([x.at, x.task.until - until]).toEqual(['dues', 40]);
  });
  it('Die Skizzenbücher zählen vor Gericht, und die Möbelwagen kosten den Zirkel ein Zehntel', () => {
    for (const opt of [0, 1, 2]) {
      const { s, p, x } = start('POL', 'mara'); x.ch = 5; x.at = 'sketch'; x.open = true; x.task = { id: 'court', base: 0, held: 5, from: s.day, until: s.day + 400, goal: 100 };
      expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect([x.at, x.task!.held]).toEqual(['court', opt === 1 ? 25 : 5]);
      const m = start('POL', 'mara'), men = () => m.s.armies.reduce((n, q) => n + (q.owner === m.x.foe ? q.strength : 0), 0), was = men();
      m.x.ch = 6; m.x.at = 'movers'; m.x.open = true; m.x.task = { id: 'strike', base: 0, from: m.s.day, until: m.s.day + 400, goal: 45 };
      expect(applyCommand(m.s, m.p, { t: 'saga', opt })).toBe(true); expect(men()).toBeCloseTo(was * (opt ? 1 : 0.9), 0);
    }
  });
  it('Nach dem Ende kommt Post, jede Karte einmal, nach einer Niederlage keine', () => {
    const { s, x } = start('POL', 'mara'); x.fate = 'tried'; x.bird = true; x.at = 'chair'; x.due = s.day; x.ch = 6; pick(s, 0); expect(x.end).toBeTruthy();
    s.result = { won: true } as unknown as typeof s.result; s.events = []; // nach dem Sieg läuft die Partie weiter
    for (let i = 0; i < 900; i++) { s.day++; sagaStep(s); }
    expect(x.mail?.map((m) => m.id)).toEqual(['emil', 'marshal', 'bird', 'unknown']); expect(x.mailNext).toBeUndefined();
    expect(s.events.filter((e) => e.type === 'saga' && e.how === 'mail')).toHaveLength(4); expect(x.mail![0].day).toBeGreaterThanOrEqual(90);
    const z = start('POL', 'mara'); z.x.end = 'zero'; for (let i = 0; i < 300; i++) { z.s.day++; sagaStep(z.s); } expect(z.x.mail).toBeUndefined();
  });
  it('Wer eine Aufgabe schnell schafft, sieht das Zwischenspiel danach, und dann geht es weiter', () => {
    for (const quick of [true, false]) {
      const { s, p, x } = start('POL', 'mara'); x.at = 'coup'; x.due = s.day; x.ch = 2; pick(s, 0); expect(x.task?.id).toBe('arms');
      if (!quick) skip(x, 'chess'), skip(x, 'goat'), skip(x, 'atlas'), skip(x, 'queue'), skip(x, 'stone');
      s.counters = { ...s.counters, recruits: (s.counters?.recruits ?? 0) + 9 }; sagaStep(s); wait(s);
      if (!quick) { expect(x.at).toBe('drill'); continue; }
      expect(['chess', 'goat', 'atlas', 'queue', 'stone']).toContain(x.at); expect(x.ch).toBe(2); expect(loadGame(saveGame(s)).saga!.after).toBe('drill');
      expect(applyCommand(s, p, { t: 'saga', opt: 2 })).toBe(true); expect([x.at, x.after]).toEqual(['drill', undefined]); wait(s); expect([x.at, x.open]).toEqual(['drill', true]);
    }
  });
  it('Zwischenspiele, die man noch nicht kennt, kommen zuerst', () => {
    for (const mole of ['mara', 'emil', 'otto'] as const) for (const [known, want] of [[['chess', 'goat', 'queue', 'stone'], ['atlas']], [['atlas', 'chess', 'queue', 'stone'], ['goat']], [['atlas', 'chess', 'goat', 'queue', 'stone'], ['atlas', 'chess', 'goat', 'queue', 'stone']]] as const) {
      const { s, x } = start('POL', mole); x.known = [...known]; x.at = 'coup'; x.due = s.day; pick(s, 0); x.task!.goal = 1e9;
      for (let i = 0; i < 90 && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); }
      expect(want).toContain(x.at);
    }
  });
  it('Die Pizza vor dem Schloss kann jemanden entlasten', () => {
    for (const opt of [0, 1, 2]) {
      const { s, p, x } = start('POL', 'mara'); skip(x, 'hedge'); skip(x, 'sugar'); skip(x, 'coats'); s.countries[p].treasury = 100; x.at = 'ball'; x.due = s.day; x.ch = 4; pick(s, 2);
      expect(x.task?.id).toBe('ring'); const clear = x.clear.length;
      for (let i = 0; i < 100 && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); }
      expect(x.at).toBe('pizza'); expect(applyCommand(s, p, { t: 'saga', opt })).toBe(true); expect([x.at, x.clear.length - clear]).toEqual(['ring', opt ? 0 : 1]);
    }
  });
  it('Auf jedem friedlichen Weg gabelt sich das letzte Kapitel, und beide Abzweigungen führen zur letzten Wahl', () => {
    for (const [way, mid, tasks, last, ends] of [[1, 'table', ['swing', 'handshake'], 'door', ['peace', 'seat']], [2, 'price', ['proof', 'dues'], 'chair', ['master', 'ash']], [3, 'press', ['echo', 'stand'], 'page', ['truth', 'drawer']]] as const) for (const side of [0, 1]) {
      const { s, x } = start('POL', 'mara');
      x.at = 'clock'; x.due = s.day; x.ch = 5; x.found = true; pick(s, way); settle(s, true); expect(x.at).toBe(mid);
      pick(s, side); expect(x.task?.id).toBe(tasks[side]); settle(s, true); expect(x.at).toBe(last);
      pick(s, side); expect(x.end).toBe(ends[side]);
      const l = start('POL', 'mara'); l.x.at = mid; l.x.due = l.s.day; pick(l.s, side); settle(l.s, false); expect(l.x.at).toBe('brink');
    }
  });
  it('Kurz vor dem Schluss führt die dritte Antwort auf einen anderen Weg, gedruckt wird aber nur mit Akten', () => {
    for (const [at, task, last] of [['table', 'stand', 'page'], ['price', 'echo', 'page'], ['press', 'handshake', 'door'], ['decoy', 'stand', 'page']] as const) {
      const { s, p, x } = start('POL', 'mara'); x.at = at; x.due = s.day; x.ch = 6; for (let i = 0; i < 40 && !x.open; i++) { s.day++; delete s.asked; sagaStep(s); }
      expect(sagaBlock(s, 2), at).toBe(at === 'press' ? '' : 'proof'); x.found = true; expect(sagaBlock(s, 2)).toBe('');
      expect(applyCommand(s, p, { t: 'saga', opt: 2 })).toBe(true); expect(x.task?.id).toBe(task); settle(s, true); expect(x.at).toBe(last);
    }
  });
  it('Sieg und runder Tisch lassen dir die letzte Wahl', () => {
    for (const [way, opt, end] of [[0, 0, 'iron'], [0, 1, 'law'], [1, 0, 'peace'], [1, 1, 'seat']] as const) {
      const { s, x } = start('DEU', 'mara');
      x.at = 'clock'; x.due = s.day; x.ch = 5; pick(s, way); if (!way) { pick(s, 0); s.day += 200; } settle(s, true); if (way) { pick(s, 0); settle(s, true); } pick(s, opt);
      expect(x.end).toBe(end);
    }
  });
  it('Der Kriegsrat zählt: Ohne Sprit ist das Heer des Zirkels kleiner, und ein Freund zieht nur mit, wenn es einen gibt', () => {
    const plan = (opt: number, friend = false) => {
      const g = start('POL', 'mara'), { s, p, x } = g; s.countries[p].treasury = 1e4; x.at = 'plan'; x.due = s.day; x.ch = 6; wait(s);
      for (const c of s.countries) if (c.id !== p) addRelation(s, p, c.id, -relation(s, p, c.id));
      s.alliances = s.alliances.filter((a) => a.a !== p && a.b !== p); expect(sagaBlock(s, 2)).toBe('friend');
      if (friend) { const c = s.countries.find((c) => c.alive && c.id !== p && c.id !== x.foe && c.overlord < 0 && !s.alliances.some((a) => [a.a, a.b].includes(c.id) && [a.a, a.b].includes(x.foe)))!.id; addRelation(s, p, c, 60); expect(sagaPal(s)).toBe(c); }
      const pal = sagaPal(s); expect(applyCommand(s, p, { t: 'saga', opt })).toBe(friend || opt < 2);
      return { ...g, pal, men: s.armies.reduce((n, a) => n + (a.owner === x.foe ? a.strength : 0), 0) };
    };
    expect(plan(1).men).toBeCloseTo(plan(0).men * 0.75, 0); plan(2);
    const g = plan(2, true); expect(atWar(g.s, g.pal, g.x.foe)).toBe(true); expect(atWar(g.s, g.p, g.x.foe)).toBe(true);
  });
  it('Eine verlorene Hauptstadt lässt sich im letzten Krieg zurückholen, bleibt sie weg, ist er verloren', () => {
    const { s, p, x } = start('DEU', 'mara'), cap = s.countries[p].capital;
    x.at = 'clock'; x.due = s.day; pick(s, 0); pick(s, 0);
    const day = (n: number) => { for (let i = 0; i < n; i++) { s.day++; sagaStep(s); } };
    s.owner[cap] = x.foe; day(40); expect(x.task?.id).toBe('strike'); s.owner[cap] = p; day(1); s.owner[cap] = x.foe; day(44); expect(x.task?.id).toBe('strike');
    day(1); expect(x.at).toBe('brink');
    const c = start('DEU', 'mara'); c.x.at = 'decoy'; c.x.due = c.s.day; c.x.ch = 6; c.x.seat = -1; pick(c.s, 0); expect(c.x.task?.id).toBe('comb'); c.s.owner[c.s.countries[c.p].capital] = c.x.foe; for (let i = 0; i < 46; i++) { c.s.day++; sagaStep(c.s); } expect(c.x.at).toBe('brink'); // auch bei der Suche von Haus zu Haus
  });
  it('Ein allzu schneller Sieg trifft nur die Kulisse: Dann muss Voss erst gefunden werden', () => {
    for (const way of [0, 1]) {
      const { s, p, x } = start('DEU', 'mara'), cap = s.countries[x.foe].capital;
      x.at = 'clock'; x.due = s.day; pick(s, 0); pick(s, 0); expect(x.seat).toBe(cap); s.owner[cap] = p; s.countries[x.foe].overlord = p; sagaStep(s);
      expect(x.at).toBe('decoy'); pick(s, way); expect(x.task?.id).toBe(way ? 'scent' : 'comb');
      if (way) settle(s, true); else { for (let d = 0; d < 60; d++) { s.day++; sagaStep(s); } expect(x.task).toBeUndefined(); }
      expect(x.at).toBe('hall'); pick(s, 1); expect(x.end).toBe('law');
    }
  });
  it('Spielstände aus der Zeit mit fünf Kapiteln zählen richtig weiter', () => {
    const { s, x } = start(); x.at = 'clock'; delete x.due; x.open = true; x.ch = 5;
    sagaStep(s); expect(x.ch).toBe(6);
  });
  it('Ein verlorener Krieg führt die Geschichte weiter, ein untergegangenes Land beendet sie', () => {
    const { s, p, x } = start('POL');
    pick(s, 0); settle(s, true); pick(s, 0); pick(s, 0); pick(s, 0); settle(s, false); pick(s, 0);
    expect(x.task?.id).toBe('war');
    x.land = s.stats[p].cells * 2; s.day++; sagaStep(s);
    expect(atWar(s, p, x.foe)).toBe(false); expect(x.at).toBe('silence');
    s.countries[p].alive = false; tick(s);
    expect(x.end).toBe('zero'); expect(s.result?.won).toBe(false); expect(s.exile).toBeUndefined();
  });
  it('Der Weg ins Innere stellt am Ende noch einmal vor die Wahl', () => {
    for (const [opt, end] of [[0, 'master'], [1, 'ash']] as const) {
      const { s, x } = start('TUR', 'mara');
      pick(s, 0); settle(s, true); pick(s, 0); pick(s, 1); pick(s, 2); settle(s, true); expect(x.at).toBe('rails'); pick(s, 0); pick(s, 1);
      expect(atWar(s, s.player, x.foe)).toBe(true); settle(s, true); pick(s, 1); off(s, 2);
      pick(s, 0); settle(s, true); expect(x.at).toBe('vote'); pick(s, 2); pick(s, 1); book(s); pick(s, 0); settle(s, true); pick(s, 2); pick(s, 2); pick(s, 0); pick(s, 1);
      pick(s, 0); pick(s, 0); expect(x.at).toBe('lie'); pick(s, 0); settle(s, true); pick(s, 0);
      pick(s, 2); expect(sagaProgress(s)!.goal).toBe(1); settle(s, true); pick(s, 0); expect(sagaProgress(s)!.goal).toBe(1); settle(s, true); pick(s, opt);
      expect(x.end).toBe(end);
    }
  });
  it('Jeder Verweis führt auf eine Szene, eine Aufgabe oder ein Ende, und alles ist erreichbar', () => {
    const hit = new Set(['start', 'wrong', 'decoy', ...SAGA_SCENES.filter((q) => q.during).map((q) => q.id)]);
    for (const n of [...SAGA_SCENES.flatMap((q) => q.opt.map((o) => o.next)), ...SAGA_TASKS.flatMap((q) => [q.won, q.lost])]) { hit.add(n); expect(n === 'back' || !!sagaScene(n) || !!sagaTask(n) || SAGA_ENDS.some((e) => n === 'end:' + e), n).toBe(true); }
    for (const q of [...SAGA_SCENES, ...SAGA_TASKS]) expect(hit.has(q.id), q.id).toBe(true);
    for (const e of SAGA_ENDS) expect(hit.has('end:' + e), e).toBe(true);
  });
  it('Nach jeder Antwort, die keine neue Aufgabe stellt, steht, was gleich darauf geschieht', () => {
    initI18n();
    for (const l of ['en', 'de'] as const) { setLang(l); const seen = new Set<string>(); for (const q of SAGA_SCENES) q.opt.forEach((o, i) => { if (sagaTask(o.next) || o.next.startsWith('end:')) return; const k = `sg_re_${q.id}_${i}`, text = t(k); expect(text, k).not.toBe(k); expect(seen.has(text), k).toBe(false); seen.add(text); }); }
  });
  it('Texte gibt es in beiden Sprachen, ohne offene Platzhalter', () => {
    initI18n();
    const v = { n: 3, g: 9, p: 'x', date: 'x', pal: 'Tschechien', prey: 'Litauen', v: 2, foe: 'Polen', m: 'Kowal', who: 'Emil', t: 4, z: 55, w: 25, f: 40, row: '1, 2, 3', d0: 4, d1: 5, d2: 6 , from: 'x', w0: 'x', w1: 'x', w2: 'x', a: 3, b: 2, h0: 7, h1: 9, h2: 5}, more = ['ofDays', ...['joined', 'named', 'seized'].map((e) => 'archive_v_' + e), 'press_folk', 'blast_maid', 'r_queue', 'r_oven', 'broke', 'brokeArmy', 'calmLow', 'calmSoon', 'calmWhy', 'closest', 'foeNow', 'visit', 'visitWait', ...['rest', 'raise', 'tax', 'occ', 'rally', 'course'].map((e) => 'do_' + e), 'poker_hum', 'poker_wipe', 're_poker_bad', 'waltz_tango', 'r_shift', 'someone', 'x_friend', 'judge_bond', 'table_known', 'birdName', 'r_bird', 'bird_end', 'bird_zero', 'chess_end', 'mask_lion', 'mask_owl', 'mask_fox', 'price_seven', 'r_post', 'r_locker', 'r_book', 'odds_good', 'odds_even', 'odds_bad', 'blast_tape', 'ball_code', 'ball_dust', 'cipher_w0', 'cipher_w1', 'cipher_w2', 'logName', 'r_log', 'brink_cell', 'm_mercy', ...['place', 'date', 'weak'].map((e) => 'lie_' + e), ...[0, 1, 2].flatMap((n) => ['fact_' + n, ...SUSPECTS.map((m) => `says_${m}_${n}`)]), ...SUSPECTS.map((m) => 'says_' + m), 'page_bond', 'help', 'r_free', ...SUSPECTS.map((m) => 'bond_' + m), 'voss_f_sold', 'x_ally', 'sevenName', 'r_seven', 'blast_in', 'blast_out', ...SAGA_ENDS.map((e) => 'v_' + e), ...['safe', 'spy', 'used'].map((e) => '7_' + e), ...['peace', 'tried', 'talked', 'serves', 'fled', 'sold'].map((e) => 'f_' + e), ...['joined', 'named', 'seized'].map((e) => 'ball_v_' + e), ...['might', 'voice', 'shade'].flatMap((e) => ['seven_x_' + e, 'you_' + e]), ...[1, 2, 3, 4, 5, 6].flatMap((n) => ['ch' + n, `ch${n}_t`])].map((k) => 'sg_' + k);
    for (const l of ['en', 'de'] as const) {
      setLang(l);
      const keys = [...more, ...SAGA_SCENES.flatMap((q) => ['sg_' + q.id, ...(q.id === 'judge' ? SUSPECTS.map((m) => 'sg_judge_t_' + m) : q.id === 'pal' || q.id === 'eve' ? SUSPECTS.map((m) => `sg_${q.id}_t_${m}`) : [`sg_${q.id}_t`]), ...q.opt.map((_, i) => `sg_${q.id}_${i}`)]), ...SAGA_TASKS.flatMap((q) => ['', '_t', '_won', '_lost'].map((e) => `sg_${q.id}${e}`)), ...SAGA_ENDS.flatMap((e) => ['', '_t', '_s'].map((k) => `sg_e_${e}${k}`))];
      for (const k of keys) { const x = t(k, v); expect(x, `${l} ${k}`).not.toBe(k); expect(x, k).not.toContain('{{'); }
    }
  });
  it('zählt neue Partner auch dann, wenn alte Freunde abkühlen', () => {
    const { s, p, x } = start('POL', 'mara'), others = s.countries.filter((c) => c.alive && c.id !== p && c.id !== x.foe).slice(0, 4).map((c) => c.id), to = (c: number, v: number) => addRelation(s, p, c, v - relation(s, p, c));
    for (const c of s.countries) if (c.alive && c.id !== p) to(c.id, 0);
    to(others[0], 60); to(others[1], 60); x.at = 'table'; x.ch = 6; x.open = true; delete x.due; pick(s, 0); expect(x.task).toMatchObject({ id: 'swing', base: 2, goal: 2 });
    to(others[0], 0); to(others[1], 0); s.day++; sagaStep(s); expect(sagaProgress(s)?.have).toBe(0);
    to(others[2], 60); s.day++; sagaStep(s); expect(sagaProgress(s)?.have).toBe(1); to(others[3], 60); s.day++; sagaStep(s); expect(x.at).toBe('door');
  });
});
