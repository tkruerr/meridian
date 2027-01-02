// Meldungen: Was dich betrifft, steht getrennt vom Weltgeschehen, und Wichtiges bleibt oben, bis du es abhakst.
// Eine neue Nachricht zur selben Sache (Aufmarsch, Krieg, Frieden mit einem Land) löst die alte ab, statt sich dazuzustellen.

import type { GameEvent, GameState } from '../sim';

export interface Note {
  day: number; key: string; ids: Record<string, number>; keys?: Record<string, string>; list?: number[]; gold?: number; cls: string;
  world?: boolean; // Weltgeschehen ohne dich
  pin?: boolean; // wichtig und noch nicht abgehakt
  sub?: string; // worum es geht, siehe subject()
  n?: number; // wie oft dieselbe Nachricht schon kam
  no?: number; // laufende Nummer
  at?: number; // Uhrzeit des Eintreffens in ms, für das kurze Aufleuchten
}

export const PIN_MAX = 12, OWN_MAX = 80, WORLD_MAX = 60;

// Alltag: steht im Verlauf, muss aber nicht abgehakt werden
const ROUTINE = new Set<GameEvent['type']>(['recruitFailed', 'noPath', 'peaceRejected', 'allianceRejected', 'tradeRejected', 'battle', 'spy', 'op', 'trade', 'mine', 'market', 'duty', 'print', 'patent', 'bloom', 'tech', 'cityBuilt', 'envoy', 'relationsImproved', 'invested', 'insight', 'mission', 'answer', 'incited', 'deputy', 'course', 'reparations', 'subsidy', 'guarantee', 'neutral', 'contain', 'court', 'pocket', 'fame', 'year', 'demand', 'mole', 'promoted', 'racePush', 'warAim', 'speech',
  // Ausgang von etwas, das der Spieler selbst angestoßen oder liegen gelassen hat: gut zu wissen, aber nichts zum Abhaken
  'guest', 'mail', 'race', 'lore', 'firm', 'drill', 'summit', 'treatyEnd', 'woo', 'ambition', 'road', 'polar', 'stray']);
const GLAD = new Set<GameEvent['type']>(['peace', 'follow', 'capital', 'vassalized', 'independence', 'allianceFormed', 'annexed', 'crisis', 'victory', 'freed']);

/** Muss der Spieler das gesehen haben? Schlechte Nachrichten außer Alltag, dazu die großen guten. */
export const weighty = (type: GameEvent['type'], cls: string): boolean => (cls === 'bad' && !ROUTINE.has(type)) || (cls === 'good' && GLAD.has(type));

/** Selbst befohlen: Das weiß der Spieler schon und muss es nicht abhaken. */
export const ownDoing = (e: GameEvent, p: number): boolean => e.type === 'war' && e.a === p;

/** Worum es geht: Nachrichten mit gleichem Schlüssel lösen einander ab. Leer: steht für sich. */
export function subject(e: GameEvent, p: number): string {
  switch (e.type) {
    case 'war': case 'peace': return e.a === p || e.b === p ? `war:${e.a === p ? e.b : e.a}` : '';
    case 'coalition': return e.against === p ? `war:${e.country}` : '';
    case 'massing': return `war:${e.from}`;
    case 'rival': return `rival:${e.from}`;
    case 'allianceFormed': case 'allianceBroken': return e.a === p || e.b === p ? `ally:${e.a === p ? e.b : e.a}` : '';
    case 'vassalized': case 'independence': case 'annexed': return `vassal:${e.vassal}`;
    case 'unrest': case 'revoltQuelled': case 'revolt': return `unrest:${e.country}`;
    case 'capital': return `capital:${e.country}`;
    case 'cityTaken': return `city:${e.city}`;
    case 'ultimatum': return `ultimatum:${e.from}:${e.to}`;
    case 'worldEvent': return `world:${e.kind}`;
    case 'strike': return `strike:${e.kind}:${e.by}:${e.on}`;
    case 'armyDestroyed': case 'crisis': case 'exile': return e.type;
    case 'treaty': case 'era': case 'saga': case 'victory': return '';
  }
  if (!('how' in e)) return '';
  const x = e as unknown as Record<string, unknown>;
  return [e.type, x.foe ?? x.c ?? x.on ?? '', x.city ?? x.name ?? ''].join(':');
}

let count = 0;
/** Neue Meldung oben einfügen. Ältere zur selben Sache sind damit überholt und nicht mehr angeheftet. */
export function addNote(log: Note[], note: Note, now = 0): void {
  note.no = ++count;
  note.at = now;
  if (note.sub) for (const x of log) if (x.sub === note.sub && x.pin) {
    x.pin = false;
    if (x.key === note.key) note.n = (note.n ?? 1) + (x.n ?? 1);
  }
  log.unshift(note);
  // Jede Sorte hat ihr eigenes Kontingent: Weltgeschehen verdrängt nie, was dich betrifft
  let pins = 0, own = 0, world = 0;
  const keep = log.filter((x) => {
    if (x.pin && ++pins > PIN_MAX) x.pin = false;
    return x.pin || (x.world ? ++world <= WORLD_MAX : ++own <= OWN_MAX);
  });
  if (keep.length < log.length) log.splice(0, log.length, ...keep);
}

/** Überholtes muss niemand mehr abhaken: Ist die Gefahr vorbei, rutscht die Meldung in den Verlauf. */
export function putAway(log: Note[], over: (x: Note) => boolean): void {
  for (const x of log) if (x.pin && over(x)) x.pin = false;
}

// Meldungen vom Beginn einer Sache, und wo der Spielstand sie führt, solange sie läuft
const RUNS: Record<string, keyof GameState> = {
  ev_pe_start: 'peril', ev_cl_start: 'clash', ev_blz_start: 'blaze', ev_otg_start: 'outage', ev_need_start: 'need', ev_pi_start: 'pinch', ev_dry_start: 'dry', ev_gvl_start: 'gavel', ev_cb_start: 'cabal', ev_cb_strike: 'cabal', ev_zf_start: 'fall', ev_jb_start: 'feud', ev_yk_ask: 'yoke', ev_fni_meet: 'fini', ev_fni_lesson: 'fini', ev_fni_quest: 'fini', ev_fni_job: 'fini', ev_gaz_open: 'gazette', ev_jdg_case: 'judge', ev_bar_plan: 'baron', ev_ide_gift: 'ideas', ev_ide_copy: 'ideas', ev_ide_magnet: 'ideas', ev_ide_alarm: 'ideas', ev_ide_scare: 'ideas', ev_ide_rainbow: 'ideas', ev_ide_gnome: 'ideas', ev_ide_jam: 'ideas', ev_ide_twin: 'ideas', ev_ide_mix: 'ideas', ev_ide_start: 'ideas', ev_ide_draw: 'ideas', ev_ide_pay: 'ideas', ev_ide_market: 'ideas', ev_ide_boots: 'ideas', ev_ide_pig: 'ideas', ev_ide_sale: 'ideas', ev_ide_ice: 'ideas', ev_ide_party: 'ideas', ev_ide_cake: 'ideas', ev_ide_open: 'ideas', ev_ide_night: 'ideas', ev_ide_contest: 'ideas', ev_ide_crane: 'ideas', ev_ide_tidy: 'ideas', ev_dgn_duel: 'dragon', ev_dgn_won: 'dragon', ev_dgn_lost: 'dragon', ev_dgn_egg: 'dragon', ev_dgn_hatch: 'dragon', ev_dgn_grown: 'dragon', ev_dgn_sold: 'dragon', ev_dgn_go: 'dragon', ev_dgn_hit: 'dragon', ev_dgn_miss: 'dragon', ev_dgn_show: 'dragon', ev_dgn_guard: 'dragon', ev_hse_open: 'house', ev_hse_plans: 'house', ev_ufo_crash: 'alien', ev_ufo_seen: 'alien', ev_ufo_home: 'alien', ev_ufo_sold: 'alien', ev_ufo_back: 'alien', ev_brk_open: 'broker', ev_brk_sold: 'broker', ev_brk_lost: 'broker', ev_clk_meet: 'clock', ev_tnk_open: 'tinker', ev_tnk_full: 'tinker', ev_clk_gear: 'clock', ev_clk_ready: 'clock', ev_clk_jump: 'clock', ev_clk_true: 'clock', ev_clk_other: 'clock', ev_bar_clue: 'baron', ev_bar_foil: 'baron', ev_bar_hit: 'baron', ev_bar_hat: 'baron', ev_jdg_right: 'judge', ev_jdg_wrong: 'judge', ev_jdg_split: 'judge', ev_jdg_caught: 'judge', ev_th_offer: 'thief', ev_th_right: 'thief', ev_th_wrong: 'thief', ev_th_caught: 'thief', ev_th_gone: 'thief', ev_vy_offer: 'voyage', ev_vy_stop: 'voyage', ev_vy_home: 'voyage', ev_vy_late: 'voyage', ev_wsp_bid: 'worldgames', ev_wsp_train: 'worldgames', ev_wsp_start: 'worldgames', ev_lad_top: 'ladder', ev_lad_ask: 'ladder', ev_lad_debt: 'ladder', ev_lh_start: 'liege', ev_anl_start: 'warbond', ev_yk_doubt: 'yoke', ev_yk_found: 'yoke', ev_gi_start: 'giant', ev_gi_round: 'giant', ev_gi_last: 'giant',
  ev_fe_start: 'feud', ev_sq_start: 'squeeze', ev_fr_start: 'frost', ev_cw_start: 'stray', ev_cw_again: 'stray', ev_plot_start: 'plot', ev_plot_join: 'plot',
};
// Ein Sturm vom vorletzten Jahr muss nicht mehr abgehakt werden. Beides muss um sein: Im schnellen Lauf vergeht ein halbes Jahr in Sekunden.
const STALE_DAYS = 180, STALE_MS = 180_000;
/** Ist längst vorbei, wovor die Meldung warnt? Oder stand sie schon lange genug oben? now: Uhrzeit in ms wie in addNote. */
export const settled = (x: Note, s: GameState, now = 0): boolean => (x.key in RUNS && !s[RUNS[x.key]]) || (s.day - x.day > STALE_DAYS && now - (x.at ?? 0) > STALE_MS);

export const pinned = (log: Note[]): Note[] => log.filter((x) => x.pin);

/** Abhaken: eine Meldung oder, ohne Nummer, alle. Sie bleiben im Verlauf stehen. */
export function tickOff(log: Note[], no?: number): void {
  for (const x of log) if (no === undefined || x.no === no) x.pin = false;
}

/** So lange steht eine Eilmeldung: Zeit zum Hinsehen und in Ruhe zu Ende lesen. */
export const readMs = (b: { title: string; text: string }): number => Math.max(9000, 4000 + (b.title.length + b.text.length) * 65);
const WAIT_MAX = 3;
/** Wartet schon ein Orden, kommt der neue mit auf dessen Meldung. Einzeln hintereinander kämen sie Monate zu spät. */
export function joinAwards<T extends { awards?: readonly string[] }>(queue: T[], b: T, join: (ids: string[]) => T): boolean {
  const i = b.awards ? queue.findIndex((x) => x.awards) : -1;
  if (i < 0) return false;
  queue[i] = join([...new Set([...queue[i].awards!, ...b.awards!])]);
  return true;
}
/** Einreihen. Ist die Schlange voll, weicht ein Orden der Nachricht und eine gute Nachricht der schlechten; alle stehen ohnehin unter „Meldungen“. */
export function enqueue<T extends { bad: boolean; sub?: string; late?: boolean }>(queue: T[], b: T, max = WAIT_MAX): void {
  // Neues zum selben Thema macht das Alte hinfällig: Nach dem Frieden kommt die Kriegserklärung nicht mehr
  if (b.sub) for (let i = queue.length - 1; i >= 0; i--) if (queue[i].sub === b.sub) queue.splice(i, 1);
  if (queue.length >= max) {
    const late = b.late ? -1 : queue.findIndex((x) => x.late), i = late >= 0 ? late : b.bad ? queue.findIndex((x) => !x.bad) : -1;
    if (i < 0) return;
    queue.splice(i, 1);
  }
  // Orden können warten: Was gerade geschieht, kommt davor
  const at = b.late ? -1 : queue.findIndex((x) => x.late);
  if (at < 0) queue.push(b); else queue.splice(at, 0, b);
}
