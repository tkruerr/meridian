// Spielhilfe und Einführung: vollständig in beiden Sprachen, findbar, jeder Schritt lässt sich schaffen.
import { beforeAll, describe, expect, it } from 'vitest';
import { COACH_STEPS, COACH_WAYS, coachDrift, coachNext, coachSkip, type CoachView } from '../src/ui/coach';
import { hasArt } from '../src/ui/art';
import { HELP, CARD_TOPICS, cardTopic, findHelp, forTouch, helpIndex, linkTerms, TERMS, WIN_TOPIC } from '../src/ui/help';
import { initI18n, setLang, t } from '../src/ui/i18n';
import { deHelp, enHelp } from '../src/ui/i18n-help';
import { PAGE_WIN } from '../src/ui/pages';
import { ALLIANCE_MIN_REL, ANNEX_DAYS, ARMY_SIZE, IMPROVE_COOLDOWN_DAYS, MAX_ALLIANCES, MAX_GUARANTEES, REL_IMPROVE, SIEGE_DAYS_BASE, SIEGE_DAYS_PER_LOG_POP, THREAT_COALITION, TRUCE_DAYS, VASSAL_DEMAND_SCORE, WEARY_MAX_COST } from '../src/sim/balance';
import { ERA_DAYS } from '../src/sim/era';
import { EXILE_DAYS } from '../src/sim/exile';
import { FIRMS_MAX } from '../src/sim/firm';
import { GOLDEN_AT, GOLDEN_BREAK, GOLDEN_COST, GOLDEN_DAYS, GOLDEN_HOLD } from '../src/sim/golden';
import { GRAND_LEVELS } from '../src/sim/grand';
import { INSIGHT_SHARE, PRINT_SHARE } from '../src/sim/insight';
import { WONDERS } from '../src/sim/mods';
import { BLOCKADE_MAX, BLOCKADE_PER_FLEET } from '../src/sim/navy';
import { SAGA_CHAPTERS, SAGA_ENDS } from '../src/sim/saga';
import { SCHOLAR_REL } from '../src/sim/scholar';
import { SPY_DAYS } from '../src/sim/spy';
import { STRAITS } from '../src/sim/strait';
import { COMBINED_ARMS } from '../src/sim/units';
import { WG_EVERY } from '../src/sim/worldgames';

beforeAll(() => initI18n());
const ids = (q: string, l: 'de' | 'en' = 'de') => findHelp(q, l).map((i) => HELP[i].id);

describe('Spielhilfe', () => {
  it('hat zu jedem Thema ein Bild', () => {
    expect(HELP.filter((x) => !hasArt(x.art)).map((x) => x.id)).toEqual([]);
  });
  it('nennt dieselben Zahlen wie die Spielregeln', () => {
    const word = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'], year = (d: number) => word[Math.round(d / 365)], pct = (v: number) => `${Math.round(v * 100)} %`;
    const siege = (mio: number) => (SIEGE_DAYS_BASE + SIEGE_DAYS_PER_LOG_POP * Math.log2(1 + mio)) / 30;
    expect([Math.round(siege(0.5)), Math.round(siege(1400))], 'Belagerung: ein bis drei Monate').toEqual([1, 3]);
    const facts: [topic: string, text: string][] = [
      ['men', `bis zu ${ARMY_SIZE.toLocaleString('de-DE')} Rekruten`], ['siege', 'ein bis drei Monaten'], ['army', `${pct(COMBINED_ARMS)} stärker`],
      ['friends', `etwa +${ALLIANCE_MIN_REL} `], ['friends', `Mehr als ${word[MAX_ALLIANCES]} Bündnisse`], ['friends', `${REL_IMPROVE} Punkte und geht alle ${IMPROVE_COOLDOWN_DAYS} Tage`],
      ['threat', `Ab ${THREAT_COALITION} `], ['peace', `+${VASSAL_DEMAND_SCORE * 100} `], ['peace', `${year(TRUCE_DAYS)} Jahre lang`], ['weary', `bis zu ${pct(WEARY_MAX_COST)}`],
      ['vassal', `Nach ${year(ANNEX_DAYS)} Jahren`], ['deals', `bis zu ${word[MAX_GUARANTEES]} kleinere Länder`], ['spy', `${SPY_DAYS} Tage`], ['firms', `bis zu ${word[FIRMS_MAX]} Firmen`],
      ['research', `${pct(INSIGHT_SHARE)} der Forschung`], ['research', `${pct(PRINT_SHARE)} der Forschung`], ['research', `ab +${SCHOLAR_REL}`], ['cities', `Ab ${GRAND_LEVELS} Ausbaustufen`],
      ['fleet', `${pct(BLOCKADE_PER_FLEET)} Einkommen`], ['fleet', `höchstens ${pct(BLOCKADE_MAX)}`], ['exile', `bis zu ${year(EXILE_DAYS)} Jahre`], ['path', `Epoche dauert ${year(ERA_DAYS)} Jahre`],
      ['golden', `${word[GOLDEN_HOLD / 30]} Monate lang mindestens ${GOLDEN_AT} `], ['golden', `kostet ${GOLDEN_COST} Stabilität`], ['golden', `unter ${GOLDEN_BREAK}`], ['missions', `Alle ${year(WG_EVERY)} Jahre`],
      ['modes', `mit ${word[SAGA_CHAPTERS]} Kapiteln und fünfzehn Enden`], ['saga', `${word[SAGA_CHAPTERS]} Kapiteln`], ['saga', 'fünfzehn Enden'],
    ];
    expect(SAGA_ENDS.length, 'Kampagne: fünfzehn Enden').toBe(15);
    expect(GOLDEN_DAYS / 360, 'Goldenes Zeitalter: anderthalb Jahre').toBe(1.5);
    expect([Object.keys(STRAITS).length, WONDERS.length], 'acht Meerengen, acht Weltwunder').toEqual([8, 8]);
    const all = (id: string) => { const x = HELP[helpIndex(id)]; return x ? [x.de[1], ...x.de[2]].join(' ') : `kein Thema ${id}`; };
    expect(facts.filter(([id, text]) => !all(id).includes(text)).map(([id, text]) => `${id}: ${text}`)).toEqual([]);
  });
  it('verweist nur auf Themen und Seiten, die es gibt', () => {
    expect(new Set(HELP.map((x) => x.id)).size).toBe(HELP.length);
    expect(new Set(HELP.map((x) => x.art)).size, 'jedes Thema hat sein eigenes Bild').toBe(HELP.length);
    for (const x of HELP) {
      for (const y of x.see) expect(helpIndex(y), `${x.id} > ${y}`).toBeGreaterThanOrEqual(0);
      if (typeof x.go === 'object' && x.go.pg) expect(PAGE_WIN[x.go.pg], x.id).toBe(x.go.w);
      for (const l of [x.de, x.en]) { expect(l[1].length, x.id).toBeLessThan(190); expect(l[2].length, x.id).toBeGreaterThan(1); }
      expect(x.de[2].length, x.id).toBe(x.en[2].length);
    }
    for (const id of [...Object.values(WIN_TOPIC), ...Object.values(TERMS), ...COACH_WAYS.map((x) => x[1]), 'men', 'controls']) expect(helpIndex(id), id).toBeGreaterThanOrEqual(0);
    for (const l of ['de', 'en'] as const) { setLang(l); for (const k of Object.keys(TERMS)) expect(t(k), k).not.toBe(k); }
    setLang('de');
    expect(Object.keys(deHelp).sort()).toEqual(Object.keys(enHelp).sort());
  });
  it('kennt das Thema jeder Karte', () => {
    for (const x of CARD_TOPICS) expect(helpIndex(x), x).toBeGreaterThanOrEqual(0);
    expect(cardTopic('neuesAbenteuer', true)).toBe(helpIndex('play')); // auch ohne eigenen Eintrag
    expect(cardTopic('saga')).toBe(helpIndex('saga'));
    expect(cardTopic('unbekannt')).toBe(-1);
    expect(cardTopic('need', true)).toBe(helpIndex('losing'));
  });
  it('spricht am Handy vom Tippen', () => {
    expect(forTouch('Klick ruhig auf etwas')).toBe('Tipp ruhig auf etwas');
    expect(forTouch('erledigst du mit einem Klick.')).toBe('erledigst du mit einem Klick.');
    for (const x of HELP) for (const y of [...x.en.slice(1, 3), ...x.de.slice(1, 3)].flat()) expect(forTouch(y as string), x.id).not.toMatch(/\bClick\b|\bKlick (auf|oben|ruhig)/);
  });
  it('findet Themen mit Alltagswörtern', () => {
    expect(ids('Geld')[0]).toBe('gold');
    expect(ids('geld')).toContain('broke');
    expect(ids('PLEITE')).toEqual(['broke']);
    expect(ids('ol')).toContain('trade'); // ohne Umlaut getippt
    expect(ids('Tasten')[0]).toBe('controls');
    expect(ids('aufstand')).toContain('land');
    expect(ids('alliance', 'en')[0]).toBe('friends');
    expect(ids('qqq')).toEqual([]);
    expect(ids('wie gewinne ich?')[0]).toBe('goal');
    expect(ids('')).toEqual([]);
    const first: [string, string[]][] = [['wie baue ich soldaten', ['men']], ['wie mache ich frieden', ['peace']], ['pausieren', ['time']], ['ich habe verloren was jetzt', ['losing', 'exile']], ['bündnis schließen', ['friends']], ['was macht der weltrat', ['council']], ['warum werde ich angegriffen', ['defend']], ['was sind felder', ['map']], ['schiffe bauen', ['fleet']], ['orden', ['missions']], ['meldung verpasst', ['news']], ['wie werde ich größer', ['hearts', 'war']], ['wie greife ich an', ['war']]];
    for (const [q, want] of first) expect(want, q).toContain(ids(q)[0]);
    for (const [q, want] of [['how do i make peace', 'peace'], ['build ships', 'fleet'], ['missed message', 'news'], ['why am i attacked', 'defend'], ['what does the world council do', 'council'], ['pause', 'time'], ['form an alliance', 'friends']]) expect(ids(q, 'en')[0], q).toBe(want);
    const asked = { de: 'siegen spielstand laden schwierigkeit,zu schwer,garantie,handelsabkommen,raumfahrt,ruckelt,grafik,musik,sprache,englisch,hauptmenü,ultimatum,liga,drache,minispiele,eisenbahn,mehr gold,gold bekommen,armee teilen,kampagne,szenario,bevölkerung,vollbild,luftangriff,wetter,warum hassen mich alle nachbarn', en: 'save,difficulty,guarantee,trade deal,stutter,graphics,sound,language,main menu,ultimatum,split army,shortcuts,fullscreen,campaign,population,how do i win' } as const;
    for (const l of ['de', 'en'] as const) expect(asked[l].split(',').filter((q) => !ids(q, l).length), l).toEqual([]);
  });
  it('macht Begriffe in Listen antippbar, sonst nichts', () => {
    const html = linkTerms(`<dt title="x">${t('threat')}</dt><dt>Fremdes</dt><p>${t('threat')}</p>`, String);
    expect(html).toContain(`<button class="term" data-a="help" data-v="${helpIndex('threat')}">`);
    expect(html.match(/<button/g)).toHaveLength(1);
  });
});

it('Die Einführung geht nach jedem Handgriff genau einen Schritt weiter', () => {
  const idle: CoachView = { armies: 0, speed: 0, foreign: false, did: new Set() };
  const doing: Record<string, Partial<CoachView>> = { army: { armies: 2 }, move: { did: new Set(['move']) }, play: { speed: 1 }, pause: { speed: 0 }, research: { did: new Set(['research']) }, city: { did: new Set(['city']) }, land: { foreign: true } };
  COACH_STEPS.forEach((id, i) => {
    expect(coachNext(i, id === 'pause' ? { ...idle, speed: 1 } : id === 'move' ? { ...idle, armies: 1 } : idle), id).toBe(i);
    if (doing[id]) expect(coachNext(i, { ...idle, ...doing[id] }), id).toBe(i + 1);
  });
});

it('Die Einführung verlangt keinen Befehl, solange keine Armee gewählt ist', () => {
  const idle: CoachView = { armies: 0, speed: 0, foreign: false, did: new Set() }, at = (id: string) => COACH_STEPS.indexOf(id as (typeof COACH_STEPS)[number]);
  expect(coachNext(at('move'), idle)).toBe(at('army')); // wieder abgewählt
  expect(coachNext(at('army'), { ...idle, tiny: true })).toBe(at('army')); // Kleinststaat: erst die Armee kennenlernen
  expect(coachNext(at('army'), { ...idle, tiny: true, armies: 1 })).toBe(at('play'));
  expect(coachNext(at('army'), { ...idle, bare: true })).toBe(at('play')); // Vatikan: keine Armee
  expect(coachSkip(at('army'))).toBe(at('play'));
  expect(coachSkip(at('play'))).toBe(at('research'));
  expect(coachSkip(at('move'))).toBe(at('play'));
});

it('Wer die Zeit laufen lässt, hängt nicht am ersten Schritt fest', () => {
  const at = (id: (typeof COACH_STEPS)[number]) => COACH_STEPS.indexOf(id);
  expect(coachDrift(at('army'), 5)).toBe(at('army'));
  expect(coachDrift(at('army'), 12)).toBe(at('pause'));
  expect(coachDrift(at('move'), 12)).toBe(at('pause'));
  expect(coachDrift(at('pause'), 20)).toBe(at('pause'));
  expect(coachDrift(at('pause'), 45)).toBe(-1);
  expect(coachDrift(at('end'), 400)).toBe(at('end'));
});
