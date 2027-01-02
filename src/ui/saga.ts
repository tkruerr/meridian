// Kampagne „Der Nullmeridian“: Auswahl im Startbildschirm, Szenenkarte, Seite im Fenster „Aufträge“ und das Ende.

import { FRIEND, LIGHT_STAB, sagaHelper, sagaHide, sagaRow, sagaDial, sagaClick, sagaQueue, sagaBells, sagaWeek, sagaRight, DIAL, sagaCoats, sagaTrain, SAGA_TRAINS, POT, STAKE_LOST, sagaBluff, sagaOdds, sagaPal, sagaPrey, SAGA_CHAPTERS, SAGA_DAYS, SAGA_ENDS, SAGA_TAGS, SAGA_TASKS, SEIZE_STAB, SUSPECTS, WARY, sagaBlock, sagaOpen, sagaProgress, sagaScene, sagaTask, sagaTone, type GameState, type Saga, type SagaEnd, type SagaTone, type Suspect } from '../sim';
import { localNames } from '../sim/persons';
import type { SceneKind } from '../render/scenes';
import { artHtml, sceneHtml } from './art';
import { castHtml, type CastId as AnyCast } from './cast';
import { t } from './i18n';
import { sagaAid } from './sagaaid';
import { albumCount, untried, wiseText } from './sagaalbum';
import { effectText, type WinCtx } from './windows';

const KEY = 'meridian.saga';
export function seenEnds(): SagaEnd[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? SAGA_ENDS.filter((e) => v.includes(e)) : []; } catch { return []; }
}
export function keepEnd(id: SagaEnd): void {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seenEnds(), id])])); } catch { /* ohne Speicher bleibt die Sammlung leer */ }
}
export const sagaSub = (): string => { const n = seenEnds().length; return n ? t('sg_menuGot', { n, m: SAGA_ENDS.length }) : t('sg_menuSub'); };
export const END_SCENE: Record<SagaEnd, SceneKind> = { peace: 'dawn', seat: 'dawn', iron: 'parade', law: 'vote', call: 'dawn', master: 'deep', ash: 'sea', truth: 'vote', drawer: 'deep', bird: 'vote', cat: 'sea', song: 'dawn', goat: 'vote', tick: 'city', zero: 'nuke' };
export const CHAPTER_SCENE: readonly SceneKind[] = ['city', 'city', 'land', 'sea', 'deep', 'drop', 'air'];
const TONE_ICON: Record<SagaTone, string> = { might: 'Swords', voice: 'Megaphone', shade: 'Eye' };

// ---------- Namen ----------
const FIRST: Record<Suspect, string> = { mara: 'Mara', emil: 'Emil', otto: 'Otto' };
export const suspectName = (id: string): string => FIRST[id as Suspect] ?? '';
/** Voller Name; der Nachname passt zum eigenen Land. */
function fullName(s: GameState, id: Suspect): string {
  return `${FIRST[id]} ${(localNames(s.countries[s.player].tag) ?? ['Lindqvist', 'Falk', 'Reuter', 'Brenner'])[SUSPECTS.indexOf(id) + 1]}`;
}
const vars = (c: WinCtx, x: Saga): Record<string, unknown> => ({ pal: (x.at === 'plan' || x.at === 'parade') && sagaPal(c.s) >= 0 ? c.name(sagaPal(c.s)) : t('sg_someone'), prey: x.at === 'vote' && sagaPrey(c.s) >= 0 ? c.name(sagaPrey(c.s)) : t('sg_someone'), foe: c.name(x.foe), m: x.marshal, who: suspectName(x.blamed ?? x.mole), w: WARY, f: FRIEND, row: sagaRow(x).join(', '), d0: sagaDial(x, 0), d1: sagaDial(x, 1), d2: sagaDial(x, 2), n: sagaWeek(x).n, from: t('sg_day_' + sagaWeek(x).from), w0: t('sg_day_' + sagaWeek(x).days[0]), w1: t('sg_day_' + sagaWeek(x).days[1]), w2: t('sg_day_' + sagaWeek(x).days[2]), a: sagaBells(x).heard, b: sagaBells(x).more, h0: sagaBells(x).nums[0], h1: sagaBells(x).nums[1], h2: sagaBells(x).nums[2] });
/** Überschrift einer Szene oder Aufgabe. */
export const sagaTitle = (id: string): string => t('sg_' + id);
/** Was der Spieler in einer Szene gewählt hat. */
export const sagaPick = (c: WinCtx, id: string, opt: number): string => t(id === 'brink' && opt === 2 && c.s.saga!.mercy ? 'sg_brink_cell' : `sg_${id}_${opt}`, vars(c, c.s.saga!));

// ---------- Startbildschirm ----------
export interface SagaPick { esc: (x: string) => string; icon: (n: string) => string; flag: (tag: string) => string; country: (tag: string) => string; tags: string[]; tag: string; skill: number; chapters: string; album: string }
/** Kapitel, von denen aus sich die Geschichte neu erzählen lässt. */
export function sagaChapters(list: { id: string; ch: number; land: string; flag: string; date: string }[], esc: (x: string) => string): string {
  if (!list.length) return '';
  return `<div class="rechapter"><h3>${esc(t('sg_again'))}</h3><p class="hint">${esc(t('sg_again_t'))}</p><div class="lands">${[...list].sort((a, b) => a.ch - b.ch).map((x) => `<button data-a="load" data-id="${esc(x.id)}">${x.flag}<span>${esc(`${t('sg_chapter', { n: x.ch })}: ${t('sg_ch' + x.ch)}`)}<small>${esc(`${x.land}, ${x.date}`)}</small></span></button>`).join('')}</div></div>`;
}
export function sagaStart(c: SagaPick): string {
  const got = seenEnds(), { esc } = c, own = !(SAGA_TAGS as readonly string[]).includes(c.tag);
  const lands = SAGA_TAGS.map((tag, i) => `<button data-a="sagaLand" data-v="${i}" aria-pressed="${c.tag === tag}">${c.flag(tag)}<span>${esc(c.country(tag))}</span></button>`).join('');
  const more = c.tags.map((tag) => ({ tag, n: c.country(tag) })).sort((a, b) => a.n.localeCompare(b.n)).map((x) => `<option value="${esc(x.tag)}"${own && x.tag === c.tag ? ' selected' : ''}>${esc(x.n)}</option>`).join('');
  const skills = [0, 1, 2].map((i) => `<button data-a="skill" data-v="${i}" aria-pressed="${c.skill === i}">${esc(t('skill_' + i))}</button>`).join('');
  const ends = SAGA_ENDS.map((e) => `<li class="${got.includes(e) ? 'got' : ''}">${c.icon(got.includes(e) ? 'BookOpen' : 'Lock')}<span><b>${esc(got.includes(e) ? t('sg_e_' + e) : t('sg_endHidden'))}</b><small>${esc(t(`sg_e_${e}_s`))}</small>${got.includes(e) ? `<details><summary>${esc(t('sg_endRead'))}</summary>${sceneHtml(END_SCENE[e])}<p>${esc(t(`sg_e_${e}_t`))}</p></details>` : ''}</span></li>`).join('');
  return `<div class="saves sagastart" role="dialog"><button class="shut" data-a="sagaOff" aria-label="${esc(t('close'))}">${c.icon('X')}</button><div class="sagahead">${sceneHtml('deep')}<div><span>${esc(t('sg_menu'))}</span><h2>${esc(t('saga'))}</h2></div></div>
    <p>${esc(t('sg_intro'))}</p><div class="castrow">${(['mara', 'emil', 'otto', 'marshal', 'voss'] as const).map((id) => castHtml(id)).join('')}</div>
    <h3>${esc(t('sg_pick'))}</h3><div class="lands">${lands}</div><label class="other"><span>${esc(t('sg_other'))}</span><select name="sagaTag"><option value="">${esc(t('sg_choose'))}</option>${more}</select></label>
    <h3>${esc(t('skillPick'))}</h3><div class="row skills">${skills}</div><p class="hint">${esc(t('skillDesc_' + c.skill))}</p>
    <button class="begin" data-a="sagaGo" aria-pressed="true">${c.icon('Play')}${esc(t('sg_go'))}</button>
    <p class="hint">${esc(t('sg_how'))}</p>${c.chapters}<h3>${esc(t('sg_ends'))} <small>${got.length}/${SAGA_ENDS.length}</small></h3><ul class="endings">${ends}</ul>${c.album}</div>`;
}

// ---------- Szene ----------
type CastId = Exclude<AnyCast, 'fini' | 'trude' | 'mimi' | 'waldi' | 'rita' | 'bluff' | 'tilda' | 'knall' | 'lotte' | 'blip' | 'pia'>; // diese elf spielen in der Kampagne nicht mit
/** Wer dir treu blieb und noch frei ist, Otto zuerst. */
const loyal = (x: Saga): Suspect => [...SUSPECTS].reverse().find((w) => w !== x.mole && w !== x.blamed)!;
/** Wer in der letzten Nacht vorbeikommt: wem du geholfen hast, sonst wer dir treu blieb. */
export const sagaMate = (x: Saga): Suspect => sagaHelper(x) ?? loyal(x);
/** Der Verräter und wer zu Unrecht sitzt, kommen nach der Verhaftung nicht mehr zu Wort: Jemand Treues springt ein. */
const free = (x: Saga, who: CastId): CastId => (who === x.mole || who === x.blamed ? loyal(x) : who);
/** Wer in der offenen Szene spricht. Beim Anschlag selbst ist noch niemand überführt, dort darf nichts verraten, wer es war. */
export function speaker(x: Saga): CastId {
  const q = sagaScene(x.at)!, who = q.who;
  return who === 'mole' ? x.mole : x.at === 'pal' ? x.pal ?? 'mara' : x.at === 'plan' || x.at === 'parade' ? loyal(x) : x.at === 'eve' ? sagaMate(x) : q.ch >= 5 && x.at !== 'blast' ? free(x, who) : who;
}
const castName = (c: WinCtx, x: Saga, id: CastId): string => (id === 'unknown' && x.at === 'hearing' ? t('sg_logName') : id === 'voss' ? 'Helena Voss' : id === 'bird' ? t('sg_birdName') : id === 'seven' ? t('sg_sevenName') : id === 'marshal' ? t('sg_marshal', { m: x.marshal }) : id === 'unknown' ? t('sg_unknown') : fullName(c.s, id));
const castRole = (c: WinCtx, x: Saga, id: CastId): string => t('sg_r_' + id, { foe: c.name(x.foe) });
const NOTE: Record<string, string> = { bells: 'cellar', roofs: 'roof', hearing: 'log', evening: 'free', cipher: 'book', post: 'post', suitcase: 'locker', hour: 'queue', tulips: 'garden', poster: 'phoneline', baker: 'oven', floor: 'shift', lift: 'cabin', coats: 'laundry', depart: 'basket', bucket: 'van', twin: 'evening' };
/** Wer unbekannt schreibt, hat keinen Absender; „noch nicht aufgetreten“ gilt nur in der Liste der Figuren. */
const sceneRole = (c: WinCtx, x: Saga, id: CastId): string => (id === 'unknown' ? t('sg_r_' + (NOTE[x.at] ?? 'note')) : castRole(c, x, id));
/** Welches Detail des Anschlags nur der Verräter kennen kann, wechselt von Partie zu Partie. */
export const sagaFact = (x: Saga): number => (x.foe + x.marshal.length) % 3;
/** Text einer Szene samt Zusätzen, die von früheren Entscheidungen abhängen. */
export function sceneText(c: WinCtx, x: Saga): string[] {
  const v = vars(c, x), id = x.at, key = id === 'judge' ? 'sg_judge_t_' + x.mole : id === 'pal' ? 'sg_pal_t_' + (x.pal ?? 'mara') : id === 'eve' ? 'sg_eve_t_' + sagaMate(x) : id === 'doubt' && x.mole === 'mara' ? 'sg_doubt_mara' : `sg_${id}_t`;
  const night = id === 'blast' && x.tail ? t(x.tail === x.mole ? 'sg_blast_out' : 'sg_blast_in', { ...v, who: suspectName(x.tail) }) : '', tone = id === 'seven' ? sagaTone(x) : undefined;
  const pal = sagaHelper(x), extra = tone ? 'sg_seven_x_' + tone : id === 'table' && (x.fate === 'peace' || x.fate === 'serves') ? 'sg_table_known' : id === 'price' && x.seven === 'spy' ? 'sg_price_seven' : id === 'page' && x.bond && x.bond !== x.mole ? 'sg_page_bond' : id === 'ball' && x.voss ? 'sg_ball_v_' + x.voss : id === 'coup' && x.leak ? 'sg_coup_leak' : id === 'voss' && x.fate ? 'sg_voss_f_' + x.fate : id === 'judge' && x.bond === x.mole ? 'sg_judge_bond' : (id === 'wrong' || id === 'doubt') && pal ? 'sg_help' : (id === 'clock' || id === 'archive') && x.voss ? `sg_${id}_v_` + x.voss : '';
  const mask = id === 'poker' ? t(sagaBluff(x) ? 'sg_poker_hum' : 'sg_poker_wipe') : id === 'waltz' && x.log.some((l) => l.id === 'tango' && l.opt < 2) ? t('sg_waltz_tango') : id === 'seven' && x.mask ? t('sg_mask_' + x.mask) : id === 'clock' && x.lie ? t('sg_lie_' + x.lie, v) : id === 'press' && x.folk ? t('sg_press_folk') : id === 'blast' && x.tape ? t(x.log.some((l) => l.id === 'hour') ? 'sg_blast_maid' : 'sg_blast_tape') : id === 'cipher' ? t('sg_cipher_w' + sagaHide(x)) : id === 'ball' && x.log.some((l) => l.id === 'cipher') ? t(x.code ? 'sg_ball_code' : 'sg_ball_dust') : '';
  if (id === 'hearing') return [t(key), t('sg_fact_' + sagaFact(x)), ...SUSPECTS.map((w) => `${FIRST[w]}: ${t(w === x.mole ? `sg_says_${w}_${sagaFact(x)}` : 'sg_says_' + w)}`)];
  if (id === 'depart') return [t(key), [0, 1, 2].map((i) => { const [at, run] = sagaTrain(x, i); return t('sg_depart_line', { n: i + 1, at: `${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}`, m: run - 60 }); }).join(' ')];
  if (id === 'queue') { const k = sagaQueue(x); return [t(key), `${t('sg_queue_a', { a: t('sg_man_' + k.a), b: t('sg_manto_' + k.b) })} ${t('sg_queue_k' + k.kind, { a: t('sg_manto_' + k.a), c: t('sg_man_' + k.c), d: t('sg_manto_' + k.c) })}`]; }
  if (id === 'coats') { const k = sagaCoats(x); return [t(key), [0, 1, 2].map((i) => `${t('sg_coat_' + i)}: ${t(i === k.here || (i === k.not && !k.one) ? 'sg_coats_here' : i === k.not ? 'sg_coats_not' : (k.one ? 'sg_coats_not' : 'sg_coats_in') + k.here)}`).join(' '), t(k.one ? 'sg_coats_one' : 'sg_coats_two')]; }
  const odds = id === 'clock' || id === 'parade' ? t('sg_odds_' + sagaOdds(c.s), { who: suspectName(loyal(x)) }) : '';
  return [t(key, v), ...(mask ? [mask] : []), ...(extra ? [t(extra, extra === 'sg_help' ? { ...v, who: suspectName(pal!) } : v)] : []), ...(night ? [night] : []), ...(odds ? [odds] : [])];
}
/** Was gleich nach einer Antwort geschieht; am Spieltisch hängt es davon ab, ob Nummer Vier geblufft hat. */
export const sagaAfter = (x: Saga, id: string, opt: number): string => t(id === 'poker' && !opt && !sagaBluff(x) ? 'sg_re_poker_bad' : id === 'dial' && opt < 3 && !sagaClick(x, opt) ? 'sg_re_dial_bad' : (id === 'queue' || id === 'week' || id === 'bells') && opt < 3 && !sagaRight(x, id, opt) ? `sg_re_${id}_bad` : id === 'coats' && opt < 3 && opt !== sagaCoats(x).hit ? 'sg_re_coats_bad' : id === 'depart' && opt < 3 && sagaTrain(x, opt) !== SAGA_TRAINS[0] ? 'sg_re_depart_bad' : `sg_re_${id}_${opt}`);
export const sagaCardOpen = (c: WinCtx): boolean => sagaOpen(c.s);
/** Folgen, die nicht in Zahlen stehen: Hinweis, Hilfe bei der Aufgabe, mehr Zeit, ein kleineres Heer drüben, eine leichtere Aufgabe später. */
const GAIN: Record<string, 'clue' | 'maybe' | 'guess' | 'step' | 'time' | 'thin' | 'later' | 'ifThin' | 'ifTime'> = { roofs_1: 'clue', robot_0: 'time', stars_0: 'step', detour_1: 'thin', icing_1: 'thin', paint_0: 'time', week_0: 'ifTime', week_1: 'ifTime', week_2: 'ifTime', week_3: 'time', queue_0: 'ifThin', queue_1: 'ifThin', queue_2: 'ifThin', queue_3: 'thin', parade_1: 'thin', depart_0: 'guess', depart_1: 'guess', depart_2: 'guess', depart_3: 'step', coats_0: 'maybe', coats_1: 'maybe', coats_2: 'maybe', coats_3: 'clue', pal_0: 'later', bluff_2: 'clue', caught_1: 'clue', archive_2: 'clue', vote_1: 'clue', poker_1: 'clue', waltz_1: 'clue', empty_2: 'clue', puzzle_1: 'clue', statue_1: 'clue', pizza_0: 'clue', phone_0: 'step', twin_0: 'step', trophy_0: 'step', suitcase_0: 'step', poster_0: 'step', words_0: 'step', perch_0: 'step', sketch_1: 'step', suitcase_1: 'time', eve_1: 'time', clocks_0: 'time', puzzle_2: 'time', rails_1: 'thin', choir_1: 'thin', movers_0: 'thin', match_1: 'thin', spa_1: 'thin', draft_2: 'time', drill_1: 'later', floor_1: 'later', soup_0: 'later', baker_1: 'later', waltz_0: 'later', siege_1: 'later' };
/** Was eine Aufgabe verlangt, in einem Wort: Danach lässt sich ein Weg wählen, der zum eigenen Land passt. */
export const SAGA_NEEDS: Record<string, 'build' | 'spy' | 'calm' | 'army' | 'gift' | 'war' | 'trade' | 'friends' | 'tech' | 'gold' | 'peace'> = {
  order: 'build', trace: 'spy', vow: 'calm', arms: 'army', calm: 'gift', spies: 'spy', war: 'war', seat: 'trade', witness: 'friends', seize: 'calm', glue: 'tech', stake: 'gold', calmly: 'peace', ring: 'army', hunt: 'spy', vigil: 'spy', bait: 'spy', court: 'calm',
  muster: 'army', strike: 'war', comb: 'war', scent: 'spy', pact: 'friends', swing: 'friends', handshake: 'gift', throne: 'spy', proof: 'spy', dues: 'gold', light: 'calm', echo: 'friends', stand: 'calm',
};
/** Die Aufgabe, zu der ein Schritt sicher führt, auch über eine Szene hinweg, in der alle Antworten gleich weitergehen. */
function leadsTo(next: string, deep = 0): string {
  if (sagaTask(next)) return next;
  const q = deep < 4 ? sagaScene(next) : undefined;
  return q && q.opt.every((o) => o.next === q.opt[0].next || o.next === 'muster') ? leadsTo(q.opt[0].next, deep + 1) : '';
}
/** Je Antwort, was danach verlangt wird; leer, wenn alle Antworten dasselbe verlangen. */
export function sagaNeeds(id: string): string[] {
  const all = sagaScene(id)!.opt.map((o) => SAGA_NEEDS[leadsTo(o.next)] ?? '');
  return new Set(all).size > 1 ? all : all.map(() => '');
}
/** Antworten, die eine Person meinen, zeigen ihr Gesicht; eine vierte Antwort meint niemanden. */
const FACES: Record<string, readonly CastId[]> = { trust: SUSPECTS, evening: SUSPECTS, trap: SUSPECTS, blast: SUSPECTS, hearing: SUSPECTS, brink: ['marshal', 'seven'] };
export const choiceFace = (id: string, i: number): CastId | undefined => FACES[id]?.[i];
/** Die Antworten der offenen Szene mit Zeichen und Folgen, für Karte und Film. */
export function sagaChoices(c: WinCtx): { label: string; sub: string; svg: string; off: boolean }[] {
  const { s } = c, x = s.saga!, q = sagaScene(x.at)!, st = s.stats[s.player], v = vars(c, x), fresh = untried(q.id, q.opt.length), needs = sagaNeeds(q.id);
  return q.opt.map((o, i) => {
    const no = sagaBlock(s, i), fx = o.fx ? effectText(o.fx, st.income, st.manpowerCap, c.fmt) : q.id === 'poker' && !i ? t('sg_orElse', { a: effectText({ gold: POT }, st.income, st.manpowerCap, c.fmt), b: effectText({ gold: STAKE_LOST }, st.income, st.manpowerCap, c.fmt) }) : q.id === 'dial' && i < 3 ? t('sg_ifRight', { a: effectText({ gold: DIAL }, st.income, st.manpowerCap, c.fmt) }) : '', sub = no ? t('sg_x_' + no) : [o.tone && t('sg_tone_' + o.tone), fx, GAIN[`${q.id}_${i}`] && t('sg_gain_' + GAIN[`${q.id}_${i}`], v), needs[i] && t('sg_then', { a: t('sg_need_' + needs[i]) })].filter(Boolean).join(' · ');
    const mark = (q.id === 'blast' || q.id === 'hearing' || q.id === 'trap') && i < 3 ? (x.clear.includes(SUSPECTS[i]) ? t('sg_free') : q.id !== 'trap' && status(x, SUSPECTS[i]) === 'hot' ? t('sg_hot') : '') : '';
    return { label: t(q.id === 'brink' && i === 2 && x.mercy ? 'sg_brink_cell' : `sg_${q.id}_${i}`, v), sub: [mark, fresh.includes(i) ? t('sg_al_fresh') : '', sub].filter(Boolean).join(' · '), svg: choiceFace(q.id, i) ? castHtml(choiceFace(q.id, i)!) : o.tone ? c.icon(TONE_ICON[o.tone]) : '', off: !!no };
  });
}
/** Steht die Szene am Ende einer Aufgabe, sagt sie zuerst, wie es ausging. Zwischenspiele dazwischen zählen nicht. */
export function sagaResult(c: WinCtx, x: Saga): { won: boolean; head: string; text: string } | undefined {
  const l = x.log.filter((k) => !sagaScene(k.id)?.during).at(-1), q = sagaTask(l?.id), won = !l?.opt;
  return q && x.at === (won ? q.won : q.lost) ? { won, head: t(won ? 'ev_sg_won' : 'ev_sg_lost', { x: sagaTitle(q.id) }), text: t(`sg_${q.id}_${won ? 'won' : 'lost'}`, vars(c, x)) } : undefined;
}
export function sagaCard(c: WinCtx): string {
  const { s, esc } = c, x = s.saga!, q = sagaScene(x.at)!, who = speaker(x), done = sagaResult(c, x);
  const btns = sagaChoices(c).map((o, i) => `<button data-cmd="${esc(JSON.stringify({ t: 'saga', opt: i }))}" ${o.off ? 'disabled' : ''}>${o.svg}<span>${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`).join('');
  return `<div class="offer dilemma sagacard" role="dialog"><div class="sagapic">${artHtml(q.art).replace('class="art"', 'class="topic"')}<span class="chap">${esc(`${t('sg_chapter', { n: q.ch })}: ${t('sg_ch' + q.ch)}`)}</span></div>
    <div class="speaker">${castHtml(who)}<span><b>${esc(castName(c, x, who))}</b><small>${esc(sceneRole(c, x, who))}</small></span></div>${done ? `<p class="deed${done.won ? ' won' : ''}">${c.icon(done.won ? 'Check' : 'X')}<span><b>${esc(done.head)}</b> ${esc(done.text)}</span></p>` : ''}<b>${esc(t('sg_' + q.id))}</b>${sceneText(c, x).map((p) => `<p>${esc(p)}</p>`).join('')}${btns}<button class="link" data-a="film" data-v="9">${esc(t('fm_watch'))}</button></div>`;
}
/** Teilt einen Szenentext in Untertitel: nur an Satzenden außerhalb wörtlicher Rede, je Stück bis etwa 150 Zeichen. */
export function sagaLines(text: string, max = 150): string[] {
  const out: string[] = []; let from = 0, end = 0, open = 0;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i]; if (c === '„' || (c === '“' && !open && /^$|\s/.test(text[i - 1] ?? ''))) open = 1; else if (open && (c === '“' || c === '”')) open = 0;
    if (i < text.length && !(c === ' ' && !open && /[.!?:…][“”]?$/.test(text.slice(Math.max(0, i - 2), i)) && text[i - 1] !== ':')) continue;
    if (end > from && i - from > max) { out.push(text.slice(from, end).trim()); from = end; }
    end = i;
  }
  if (text.slice(from).trim()) out.push(text.slice(from).trim());
  return out;
}
export interface SagaTold { id: string; ch: number; first: boolean; art: string; foe: number; name: string; role: string; face: string; lines: string[] }
/** Die offene Szene für den Film; first: Sie eröffnet ein Kapitel. */
export function sagaTold(c: WinCtx): SagaTold {
  const x = c.s.saga!, q = sagaScene(x.at)!, who = speaker(x);
  return { id: q.id, ch: q.ch, first: !x.log.some((l) => sagaScene(l.id)?.ch === q.ch), art: q.art, foe: x.foe, name: castName(c, x, who), role: who === 'marshal' ? c.name(x.foe) : sceneRole(c, x, who), face: castHtml(who, 'big'), lines: sceneText(c, x).flatMap((p) => sagaLines(p)) };
}

// ---------- Fenster „Aufträge“, Seite „Kampagne“ ----------
/** Auftrag im Klartext, etwa „Schließe 4 Ausbauten ab“. */
export function taskText(c: WinCtx, id: string, goal: number): string {
  return t(`sg_${id}_t`, { ...vars(c, c.s.saga!), t: goal, z: id === 'seize' || id === 'vow' || id === 'court' ? SEIZE_STAB : LIGHT_STAB });
}
/** Wohin der Auftrag führt: Fenster und Seite. */
const GO: Record<string, [string, string]> = { order: ['cities', 'towns'], trace: ['spy', ''], vow: ['state', 'laws'], glue: ['research', ''], arms: ['military', 'forces'], muster: ['military', 'forces'], spies: ['spy', ''], stake: ['trade', 'money'], calmly: ['council', 'powers'], ring: ['military', 'forces'], hunt: ['spy', ''], vigil: ['spy', ''], bait: ['spy', ''], court: ['state', 'laws'], throne: ['spy', ''], seat: ['trade', 'goods'], witness: ['council', 'powers'], pact: ['council', 'powers'], seize: ['state', 'laws'], light: ['state', 'laws'], war: ['military', 'plans'], strike: ['military', 'plans'], swing: ['council', 'powers'], handshake: ['council', 'powers'], echo: ['council', 'powers'], proof: ['spy', ''], dues: ['trade', 'money'], stand: ['state', 'laws'], comb: ['military', 'plans'], scent: ['spy', ''] };
export function sagaSituation(c: WinCtx): { cls: string; text: string; w: 'missions'; pg: 'saga' }[] {
  const q = sagaProgress(c.s);
  return q ? [{ cls: q.left < 120 && q.have < q.goal ? 'bad' : '', text: q.goal === 1 ? taskText(c, q.id, 1) : `${taskText(c, q.id, q.goal)} ${t(SAGA_DAYS.has(q.id) ? 'sg_ofDays' : 'sg_of', { v: q.have, t: q.goal })}, ${t('sg_left', { n: q.left })}.`, w: 'missions', pg: 'saga' }] : [];
}
/** Für den Rückblick nach dem Laden: Kapitel und Stand der Aufgabe, dazu die letzten Wendungen der Geschichte, neueste zuerst. */
export function sagaRecap(c: WinCtx, n = 3): { now: string; past: { day: number; cls: string; text: string }[] } | undefined {
  const x = c.s.saga; if (!x || x.end) return undefined;
  const v = vars(c, x), ch = `${t('sg_chapter', { n: x.ch })}: ${t('sg_ch' + x.ch)}`;
  return { now: `${ch}. ${x.open ? t('sg_backAsk') : sagaSituation(c)[0]?.text ?? t('sg_next')}`, past: x.log.filter((l) => l.day >= 0).slice(-n).reverse().map((l) => {
    const task = !!sagaTask(l.id); return { day: l.day, cls: task ? (l.opt ? 'bad' : 'good') : '', text: task ? t(`sg_${l.id}_${l.opt ? 'lost' : 'won'}`, v) : `${sagaTitle(l.id)}: ${sagaPick(c, l.id, l.opt)}` };
  }) };
}
function status(x: Saga, id: Suspect): string {
  if (x.found && id === x.mole) return 'guilty';
  if (x.blamed === id && id !== x.mole) return 'jailed';
  return x.clear.includes(id) || x.found ? 'free' : x.tail === id && id === x.mole ? 'hot' : 'open';
}
/** Woher man das weiß, etwa „Der Kellner …“; ältere Spielstände haben die Szene nicht notiert. */
function reason(x: Saga, id: CastId, st: string): string {
  const now = id === 'marshal' ? x.fate : id === 'voss' ? x.voss : id === 'seven' ? x.seven : undefined;
  if (now) return t(`sg_st_${id}_${now}`);
  if (!(SUSPECTS as readonly string[]).includes(id)) return '';
  if (st === 'guilty') return x.turned === undefined ? '' : t(x.turned ? 'sg_st_mole_turned' : x.mercy ? 'sg_st_mole_mercy' : 'sg_st_mole_tried');
  return st === 'hot' ? t('sg_why_hot') : st === 'free' && x.why?.[id as Suspect] ? t('sg_why_' + x.why[id as Suspect]) : '';
}
/** Text einer Postkarte nach dem Ende. Was der Marschall schreibt, hängt davon ab, was aus ihm wurde. */
export const mailText = (c: WinCtx, x: Saga, id: string): string => t(id === 'marshal' ? 'sg_mail_marshal_' + (x.fate ?? 'fled') : 'sg_mail_' + id, vars(c, x));
export function sagaHtml(c: WinCtx, winIndex: (id: string) => number): string {
  const { s, esc } = c, x = s.saga;
  if (!x) return '';
  const q = sagaProgress(s), v = vars(c, x), past = x.log.length || x.open ? x.ch : 1;
  const steps = Array.from({ length: SAGA_CHAPTERS }, (_, i) => i + 1).map((n) => `<li class="${n < past || x.end ? 'done' : n === past ? 'cur' : ''}"><i>${n}</i><span>${esc(n <= past ? t('sg_ch' + n) : '?')}</span></li>`).join('');
  const go = q && GO[q.id];
  const now = x.end
    ? `<div class="now pic">${artHtml('newyear')}<b>${esc(t('sg_e_' + x.end))}</b><span class="hint">${esc(t(`sg_e_${x.end}_t`))}</span></div>`
    : q ? `<div class="now pic">${artHtml(sagaTask(q.id)!.art)}<b>${esc(sagaTitle(q.id))}</b><span class="hint">${esc(taskText(c, q.id, q.goal))}</span><span class="bar ok"><i style="width:${Math.round((q.have / q.goal) * 100)}%"></i></span><span class="hint">${esc(`${t(SAGA_DAYS.has(q.id) ? 'sg_ofDays' : 'sg_of', { v: q.have, t: q.goal })}, ${t('sg_left', { n: q.left })}`)}</span></div>${go ? `<div class="row"><button data-a="win" data-v="${winIndex(go[0])}" data-p="${go[1]}">${c.icon('ArrowRight')}${esc(t('w_' + go[0]))}</button></div>` : ''}${sagaAid(c)}`
    : `<p class="hint">${esc(t('sg_next'))}</p>`;
  const met = (id: CastId) => (id === 'marshal' ? x.ch >= 2 : id === 'voss' ? x.ch >= 3 : id === 'seven' ? !!x.seven || x.at === 'seven' : true);
  const cast = (['mara', 'emil', 'otto', 'marshal', 'voss', 'seven', ...(x.bird ? ['bird' as const] : [])] as const).map((id) => {
    const seen = met(id), st = id === 'marshal' || id === 'voss' || id === 'seven' || id === 'bird' ? '' : status(x, id), why = seen ? reason(x, id, st) : '';
    return `<li class="${st}">${castHtml(seen ? id : 'unknown')}<span><b>${esc(seen ? castName(c, x, id) : t('sg_unknown'))}</b><small>${esc(seen ? castRole(c, x, id) : t('sg_r_unknown'))}</small>${st && (x.clear.length || x.found || x.blamed || x.tail) ? `<em>${esc(t('sg_' + st))}</em>` : ''}${why ? `<small class="${st ? '' : 'fate'}">${esc(why)}</small>` : ''}</span></li>`;
  }).join('');
  // Der Verlauf nach Kapiteln, das jüngste zuerst. Ein Zwischenspiel zählt zu dem Kapitel, in dem es kam.
  let last = 1, head = 0;
  const log = x.log.map((l) => ({ ...l, ch: (last = Math.max(last, (sagaScene(l.id) ?? sagaTask(l.id))?.ch ?? 1)) })).reverse().map((l) => {
    const task = SAGA_TASKS.some((k) => k.id === l.id), text = task ? t(`sg_${l.id}_${l.opt ? 'lost' : 'won'}`, v) : t(`sg_${l.id}_${l.opt}`, v);
    const top = l.ch === head ? '' : `<li class="part">${esc(`${t('sg_chapter', { n: l.ch })}: ${t('sg_ch' + l.ch)}`)}</li>`; head = l.ch;
    return `${top}<li class="${task ? (l.opt ? 'bad' : 'good') : ''}">${c.icon(task ? (l.opt ? 'X' : 'Check') : 'Feather')}<span><b>${esc(sagaTitle(l.id))}</b> ${esc(text)}<small>${esc(c.fdate(l.day))}</small></span></li>`;
  }).join('');
  const mail = (x.mail ?? []).map((m) => `<li>${castHtml(m.id as CastId)}<span>${esc(mailText(c, x, m.id))}<small>${esc(c.fdate(m.day))}</small></span></li>`).reverse().join('');
  return `<ol class="chapters">${steps}</ol><h3>${esc(t(x.end ? 'sg_ends' : 'sg_now'))}</h3>${now}${mail ? `<h3>${esc(t('sg_mail'))}</h3><ul class="sagamail">${mail}</ul>` : ''}<h3>${esc(t('sg_cast'))}</h3>${x.found && !x.clear.length ? '' : `<p class="hint">${esc(x.clear.length ? t('sg_trailHint') : t('sg_noTrail'))}</p>`}<ul class="castlist">${cast}</ul>${log ? `<h3>${esc(t('sg_story'))}</h3><ul class="sagalog">${log}</ul>` : ''}`;
}

// ---------- Ende ----------
/** Kleine Antworten mit Nachspiel: Höchstens so viele davon erzählt das Ende, die jüngsten zuerst. */
export const AFTER = ['clocks_0', 'cold_1', 'rumour_1', 'class_0', 'hiccup_0', 'stone_0', 'roofs_0', 'robot_2', 'stars_1', 'detour_1', 'golf_1', 'icing_1', 'paint_1', 'week_3', 'queue_3', 'parade_1', 'dial_3', 'depart_3', 'coats_3', 'hamster_2', 'fax_1', 'sketch_0', 'movers_1', 'piano_1', 'match_0', 'atlas_2', 'bucket_2', 'statue_2', 'twin_1', 'heir_0', 'heirLate_2', 'silence_2', 'bird_2', 'bite_2', 'hour_0', 'hour_2', 'wreck_1', 'wreck_2', 'empty_1', 'bird_1', 'chess_2', 'goat_2', 'vote_2', 'drill_2', 'soup_2', 'rails_0', 'baker_0', 'floor_0', 'poker_2', 'waltz_2', 'siege_2', 'bill_2', 'perfume_1', 'tango_0', 'gift_0', 'post_0', 'post_1', 'sugar_2', 'cuckoo_0', 'hedge_0', 'trophy_1', 'suitcase_1', 'suitcase_2', 'phone_1', 'perch_0', 'perch_2', 'stale_0', 'plan_0', 'choir_0', 'tulips_2', 'poster_1', 'puzzle_0', 'file_2', 'spa_2', 'draft_0', 'cat_0', 'eve_0', 'eve_1', 'eve_2'], AFTER_MAX = 3;
/** Ab so vielen selbst gelösten Rätseln in einer Partie gibt es am Schluss einen Pokal. */
const WISE = 3;
/** Was aus den Figuren wurde. */
export function sagaFates(c: WinCtx): [CastId, string][] {
  const x = c.s.saga!, v = vars(c, x);
  const mole = x.found ? t(x.turned ? 'sg_m_turned' : x.mercy ? 'sg_m_mercy' : 'sg_m_tried', { who: suspectName(x.mole) }) : t('sg_m_away', { who: suspectName(x.mole) });
  const wrong = x.blamed && x.blamed !== x.mole ? t('sg_m_wrong', { who: suspectName(x.blamed) }) : '';
  const later = x.end === 'zero' ? [] : x.log.map((l) => `${l.id}_${l.opt}`).filter((k) => AFTER.includes(k)).slice(-AFTER_MAX);
  const tone = x.end === 'zero' ? undefined : sagaTone(x), pal = SUSPECTS.find((id) => id !== x.mole && id !== x.blamed); // wer dir treu blieb, sagt, wie man sich an dich erinnert
  return [...(x.fate ? [['marshal', t('sg_f_' + x.fate, v)] as [CastId, string]] : []), [x.mole, mole], ...(wrong ? [[x.blamed!, wrong] as [CastId, string]] : []), ...(x.seven ? [['seven', t('sg_7_' + x.seven)] as [CastId, string]] : []), ...(x.chess && x.fate !== 'fled' ? [['marshal', t('sg_chess_end', v)] as [CastId, string]] : []), ['voss', t('sg_v_' + x.end)], ...(x.bird ? [['bird', t(x.end === 'zero' ? 'sg_bird_zero' : 'sg_bird_end')] as [CastId, string]] : []), ...(x.end !== 'zero' && pal && (x.wise?.length ?? 0) >= WISE ? [[pal, t('sg_wise', { n: x.wise!.length, who: suspectName(pal) })] as [CastId, string]] : []), ...(x.bond && x.bond !== x.mole ? [[x.bond, t('sg_bond_' + x.bond)] as [CastId, string]] : []), ...later.map((k) => { const who = k.startsWith('eve') ? sagaMate(x) : sagaScene(k.split('_')[0])!.who; return [who === 'unknown' || who === 'mole' ? pal ?? 'mara' : free(x, who), t('sg_fin_' + k)] as [CastId, string]; }), ...(tone && pal ? [[pal, t('sg_you_' + tone, { who: suspectName(pal) })] as [CastId, string]] : [])];
}
export const sagaWho = (c: WinCtx, id: CastId): { name: string; sub: string; face: string } => ({ name: castName(c, c.s.saga!, id), sub: castRole(c, c.s.saga!, id), face: castHtml(id, 'big') });
/** Ein Ende, das noch fehlt, als Anreiz für die nächste Partie: das nächste in der Reihe, die beiden Niederlagen zuletzt. */
export function endToTry(now: SagaEnd, seen: readonly string[]): SagaEnd | undefined {
  const at = SAGA_ENDS.indexOf(now), list = [...SAGA_ENDS.slice(at + 1), ...SAGA_ENDS.slice(0, at)].filter((e) => !seen.includes(e));
  return list.find((e) => e !== 'zero' && e !== 'call' && e !== 'tick') ?? list[0];
}
export function sagaEpilogue(c: WinCtx): string {
  const x = c.s.saga!, esc = c.esc, next = endToTry(x.end!, seenEnds());
  return `<div class="epilogue"><p>${esc(t(`sg_e_${x.end}_t`, vars(c, x)))}</p><ul>${sagaFates(c).map(([id, text]) => `<li>${castHtml(id)}<span>${esc(text)}</span></li>`).join('')}</ul><p class="hint">${esc(t('sg_menuGot', { n: seenEnds().length, m: SAGA_ENDS.length }))}<br>${esc(t('sg_al_t', albumCount()))}<br>${esc(wiseText())}</p>${next ? `<p class="next">${c.icon('Lightbulb')}<span><b>${esc(t('sg_tryEnd'))}</b> ${esc(t(`sg_e_${next}_s`))}</span></p>` : ''}</div>`;
}
