import { expect, test } from 'vitest';
import type { GameEvent, GameState } from '../src/sim';
import { AWAY_DAYS, AWAY_MS, cardTitle, Deck, lookedAway, REST_DAYS, REST_MS, SLOW_MS, TURN_MS, type Card } from '../src/ui/deck';
import { addNote, enqueue, joinAwards, OWN_MAX, PIN_MAX, pinned, readMs, subject, tickOff, ownDoing, putAway, settled, weighty, type Note } from '../src/ui/notices';

const N = (o: Partial<Note> = {}): Note => ({ day: 1, key: 'k', ids: {}, cls: '', ...o });
const sub = (e: GameEvent) => subject(e, 0);

test('Wichtiges bleibt angeheftet, egal wie viel danach passiert', () => {
  const log: Note[] = [];
  addNote(log, N({ key: 'war', cls: 'bad', pin: true, sub: 'war:5' }));
  for (let i = 0; i < 500; i++) addNote(log, N({ world: i % 2 === 0 }));
  expect(pinned(log).map((x) => x.key)).toEqual(['war']);
  expect(log.filter((x) => !x.world && !x.pin)).toHaveLength(OWN_MAX);
  tickOff(log, pinned(log)[0].no);
  expect(pinned(log)).toEqual([]);
});

test('Weltgeschehen verdrängt nichts, was dich betrifft', () => {
  const log: Note[] = [];
  addNote(log, N({ key: 'mine' }));
  for (let i = 0; i < 300; i++) addNote(log, N({ world: true }));
  expect(log.some((x) => x.key === 'mine')).toBe(true);
});

test('Aufmarsch, Krieg und Frieden mit demselben Land lösen einander ab', () => {
  const log: Note[] = [], put = (e: GameEvent, key: string) => addNote(log, N({ key, pin: true, sub: sub(e) }));
  put({ type: 'massing', from: 5, to: 0, on: true } as GameEvent, 'massing');
  put({ type: 'war', a: 5, b: 0 }, 'war');
  put({ type: 'war', a: 7, b: 0 }, 'war');
  put({ type: 'peace', a: 0, b: 5 }, 'peace');
  expect(pinned(log).map((x) => x.key)).toEqual(['peace', 'war']);
  expect(log).toHaveLength(4); // im Verlauf bleibt alles
});

test('Dieselbe Nachricht noch einmal zählt hoch, und es gibt eine Obergrenze', () => {
  const log: Note[] = [], e: GameEvent = { type: 'armyDestroyed', owner: 0, armyId: 1 };
  for (let i = 0; i < 3; i++) addNote(log, N({ pin: true, sub: sub(e) }));
  expect(pinned(log).map((x) => x.n)).toEqual([3]);
  for (let i = 0; i < 40; i++) addNote(log, N({ pin: true }));
  expect(pinned(log)).toHaveLength(PIN_MAX);
});

test('Alltag muss niemand abhaken', () => {
  expect(weighty('tech', 'good')).toBe(false);
  expect(weighty('spy', 'bad')).toBe(false);
  expect(weighty('guest', 'bad')).toBe(false); // ein Besucher ist gegangen
  expect(weighty('unrest', 'bad')).toBe(true);
  expect(weighty('war', 'bad')).toBe(true);
  expect(ownDoing({ type: 'war', a: 1, b: 2 } as never, 1)).toBe(true); // selbst erklärt: kein Abhaken
  expect(ownDoing({ type: 'war', a: 1, b: 2 } as never, 2)).toBe(false);
  expect(weighty('peace', 'good')).toBe(true);
  expect(weighty('peace', '')).toBe(false); // Frieden zwischen anderen
});

const C = (id: string, fits = true): Card => ({ id, fits, html: () => '' });
test('Eine neue Karte verdrängt nicht, was gerade offen liegt', () => {
  const d = new Deck();
  expect(d.deal([C('b')], 0).open?.id).toBe('b');
  const r = d.deal([C('a'), C('b')], 10);
  expect([r.open?.id, r.waiting.map((c) => c.id)]).toEqual(['b', ['a']]);
  expect(d.deal([C('a')], 20).open?.id).toBe('a');
  d.show('c', 30); // das Spiel hält ihretwegen an
  expect(d.deal([C('a'), C('c')], 30).open?.id).toBe('c');
});

test('Eine eben gewechselte Karte nimmt kurz keinen Druck an', () => {
  const d = new Deck();
  d.deal([C('a')], 1000);
  expect([d.fresh(1000 + TURN_MS - 1), d.fresh(1000 + TURN_MS)]).toEqual([true, false]);
  d.deal([C('a')], 5000); // dieselbe Karte, neu gezeichnet
  expect(d.fresh(5000)).toBe(false);
  d.show('b', 6000);
  d.deal([C('a'), C('b')], 6000);
  expect(d.fresh(6100)).toBe(true);
});

test('Karten ohne Platz und auf später verschobene warten sichtbar', () => {
  const d = new Deck();
  let r = d.deal([C('a', false)], 0);
  expect([r.open, r.waiting.length]).toEqual([undefined, 1]);
  r = d.deal([C('a')], 0);
  d.postpone();
  r = d.deal([C('a')], 1);
  expect([r.open, r.waiting.length, d.slow(1)]).toEqual([undefined, 1, false]);
  d.show('a', 2);
  expect(d.deal([C('a')], 2).open?.id).toBe('a');
});

test('Zeitlupe gilt je Karte, endet nach einer Weile oder wenn der Spieler das Tempo wählt', () => {
  const d = new Deck();
  d.deal([C('a')], 0);
  expect([d.slow(1000), d.slow(SLOW_MS)]).toEqual([true, false]);
  d.release();
  expect(d.slow(1000)).toBe(false);
  d.deal([C('b')], 2000, 0, true);
  expect(d.slow(3000)).toBe(true);
});

test('Überschrift einer Karte ohne Bilder', () => {
  expect(cardTitle('<div><b class="x"><svg><path/></svg></b><b><span class="flag"></span>Ringen mit <i>Schweden</i></b></div>')).toBe('Ringen mit Schweden');
});

test('Eilmeldungen: lange Texte stehen länger, schlechte Nachrichten gehen vor', () => {
  const B = (title: string, bad: boolean) => ({ title, bad });
  expect(readMs({ title: 'x'.repeat(30), text: 'y'.repeat(150) })).toBeGreaterThan(readMs({ title: 'x', text: 'y' }));
  const q: ReturnType<typeof B>[] = [];
  for (const [t, bad] of [['a', true], ['b', false], ['c', true], ['d', false], ['e', true]] as const) enqueue(q, B(t, bad));
  expect(q.map((x) => x.title)).toEqual(['a', 'c', 'e']);
});

test('Nach einer Entscheidung wartet eine neue Frage kurz, Dringendes und schon Wartendes nicht', () => {
  const C = (id: string, urgent = false): Card => ({ id, fits: true, urgent, html: () => '' });
  const start = () => { const d = new Deck(); d.deal([C('a')], 0, 0); expect(d.deal([C('b')], 1000, 2).open).toBeUndefined(); return d; };
  let d = start();
  expect(d.deal([C('b')], 1000, 2).waiting.map((x) => x.id)).toEqual(['b']); // steht als Zeile da
  expect(d.deal([C('b'), C('krieg', true)], 1100, 2).open?.id).toBe('krieg');
  d = start(); expect(d.deal([C('b')], 1000 + REST_MS, 3).open?.id).toBe('b');
  d = start(); expect(d.deal([C('b')], 1200, 2 + REST_DAYS).open?.id).toBe('b'); // bei hohem Tempo zählen die Tage
  d = start(); expect(d.deal([C('b')], 1200, 2, true).open?.id).toBe('b'); // in der Pause sofort
  d = start(); d.show('b', 1200); expect(d.deal([C('b')], 1200, 2).open?.id).toBe('b'); // selbst angetippt
  d = new Deck(); d.deal([C('a'), C('b')], 0, 0); expect(d.deal([C('b')], 1000, 2).open?.id).toBe('b'); // wartete schon
});

test('Der Frieden löst die wartende Kriegsmeldung mit demselben Land ab', () => {
  const q = [{ bad: true, sub: 'war:5' }, { bad: true, sub: 'war:7' }, { bad: false, sub: '' }];
  enqueue(q, { bad: false, sub: sub({ type: 'peace', a: 0, b: 5 }) });
  expect(q.map((x) => x.sub)).toEqual(['war:7', '', 'war:5']);
  enqueue(q, { bad: false, sub: '' }, 9);
  expect(q).toHaveLength(4); // ohne Thema verdrängt nichts
});

test('Orden warten, bis die Nachrichten aus dem Krieg gezeigt sind', () => {
  type Q = { title: string; bad: boolean; late?: boolean };
  const q: Q[] = [], put = (title: string, bad = false, late = false) => enqueue(q, { title, bad, late }), names = () => q.map((x) => x.title);
  put('Orden 1', false, true); put('Hauptstadt'); put('Orden 2', false, true);
  expect(names()).toEqual(['Hauptstadt', 'Orden 1', 'Orden 2']);
  put('Frieden'); // voll: ein Orden weicht, keine Nachricht
  expect(names()).toEqual(['Hauptstadt', 'Frieden', 'Orden 2']);
  put('Orden 3', false, true);
  expect(names()).toHaveLength(3);
});

test('Überholte Warnungen müssen nicht mehr abgehakt werden, bleiben aber im Verlauf', () => {
  const log: Note[] = [];
  addNote(log, { day: 1, key: 'ev_pe_start', ids: {}, cls: 'bad', pin: true });
  addNote(log, { day: 2, key: 'ev_cityLost', ids: {}, cls: 'bad', pin: true });
  putAway(log, (x) => x.key === 'ev_pe_start');
  expect(pinned(log).map((x) => x.key)).toEqual(['ev_cityLost']);
  expect(log).toHaveLength(2);
});

test('Eine Warnung ist erledigt, sobald die Sache im Spielstand vorbei ist', () => {
  const at = (o: object) => o as unknown as GameState;
  expect(settled(N({ key: 'ev_blz_start' }), at({ blaze: {} }))).toBe(false);
  expect(settled(N({ key: 'ev_blz_start' }), at({}))).toBe(true);
  expect(settled(N({ key: 'ev_cityLost' }), at({}))).toBe(false);
  // Alte Meldungen rutschen in den Verlauf, aber erst nach einem halben Spieljahr und drei echten Minuten
  const old = N({ key: 'ev_cityLost', day: 10, at: 1000 });
  expect(settled(old, at({ day: 400 }), 20_000)).toBe(false);
  expect(settled(old, at({ day: 60 }), 500_000)).toBe(false);
  expect(settled(old, at({ day: 400 }), 500_000)).toBe(true);
});

test('Eine lange ungelesene Karte macht einer dringenden Platz und wartet dann als Zeile', () => {
  const card = (id: string, urgent = false) => ({ id, fits: true, urgent, html: () => '' }), d = new Deck();
  expect(d.deal([card('amt')], 0, 0).open?.id).toBe('amt');
  expect(d.deal([card('peril', true), card('amt')], 5000, 5).open?.id).toBe('amt'); // wird vielleicht gerade gelesen
  const late = d.deal([card('peril', true), card('amt')], 50_000, 50);
  expect(late.open?.id).toBe('peril'); expect(late.waiting.map((c) => c.id)).toEqual(['amt']);
  expect(d.deal([card('amt')], 120_000, 90).open?.id).toBe('amt');
  expect(d.deal([card('peril', true), card('amt')], 200_000, 99, true).open?.id).toBe('amt'); // in der Pause bleibt liegen, was da liegt
});

test('Erst wenn lange niemand mehr hinschaut, macht eine Auswahl den Karten Platz', () => {
  expect([lookedAway(AWAY_MS - 1, 500), lookedAway(AWAY_MS * 9, AWAY_DAYS - 1), lookedAway(AWAY_MS, AWAY_DAYS)]).toEqual([false, false, true]);
});

test('Dringendes liegt vor Heiterem, aufgeschlagen wie wartend', () => {
  const card = (id: string, urgent = false, fits = true) => ({ id, fits, urgent, html: () => '' }), d = new Deck();
  const r = d.deal([card('kuchen'), card('gipfel', true), card('hund'), card('frieden', true)], 0);
  expect([r.open?.id, r.waiting.map((c) => c.id)]).toEqual(['gipfel', ['frieden', 'kuchen', 'hund']]);
  expect(new Deck().deal([card('kuchen', false, false), card('frieden', true, false)], 0).waiting.map((c) => c.id)).toEqual(['frieden', 'kuchen']);
});

test('Im Krieg am Handy bleibt Heiteres eine Zeile, bis der Spieler es antippt', () => {
  const card = (id: string, urgent = false) => ({ id, fits: true, urgent, html: () => '' }), d = new Deck();
  const r = d.deal([card('bienen')], 0, 0, false, true);
  expect(r.open).toBeUndefined(); expect(r.waiting.map((c) => c.id)).toEqual(['bienen']);
  expect(d.deal([card('bienen'), card('schlacht', true)], 1000, 1, false, true).open?.id).toBe('schlacht');
  d.show('bienen', 2000);
  expect(d.deal([card('bienen')], 2000, 2, false, true).open?.id).toBe('bienen');
  expect(new Deck().deal([card('bienen')], 0, 0).open?.id).toBe('bienen'); // im Frieden wie bisher
});

test('Nach dem Krieg kommt der Kriegsbericht vor allem, was gewartet hat', () => {
  const card = (id: string, urgent = false) => ({ id, fits: true, urgent, html: () => '' }), d = new Deck();
  d.deal([card('sturm')], 0, 100, false, true);
  expect(d.deal([card('sturm')], 100, 101).open).toBeUndefined(); // der Bericht kommt erst am Tag nach dem Frieden
  expect(d.deal([card('sturm'), card('aftermath', true)], 200, 102).open?.id).toBe('aftermath');
  expect(d.deal([card('sturm')], 20_000, 130).open).toBeUndefined();
  expect(d.deal([card('sturm')], 40_000, 160).open?.id).toBe('sturm');
});

test('Eine Stadt in Gefahr löst ein ungelesenes Kriegsziel ab, aber nicht im ersten Moment', () => {
  const d = new Deck(), aim = { ...C('warAim'), urgent: true }, peril = { ...C('peril'), pressing: true, urgent: true };
  d.deal([aim], 0);
  expect(d.deal([aim, peril], 5000).open?.id).toBe('warAim');
  const r = d.deal([aim, peril], 16_000);
  expect([r.open?.id, r.waiting.map((c) => c.id)]).toEqual(['peril', ['warAim']]);
  expect(new Deck().deal([aim, peril], 0).open?.id).toBe('peril');
});

test('Wartende Orden kommen auf eine gemeinsame Meldung', () => {
  type Q = { title: string; awards?: readonly string[] };
  const q: Q[] = [{ title: 'Krieg' }], join = (ids: string[]): Q => ({ title: ids.join('+'), awards: ids });
  expect(joinAwards(q, join(['a']), join)).toBe(false); // noch keiner da: ganz normal einreihen
  q.push(join(['a']));
  expect(joinAwards(q, join(['b', 'a']), join)).toBe(true);
  expect(joinAwards(q, { title: 'Frieden' }, join)).toBe(false);
  expect(q.map((x) => x.title)).toEqual(['Krieg', 'a+b']);
});
