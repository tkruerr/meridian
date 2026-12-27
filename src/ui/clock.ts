// Die Zeitmaschine: Karten für das Kennenlernen und die Ankunft, das Fenster mit Zahnrädern und Notizbuch, und der Sprung selbst.
// Frühere Stände liegen nur im Speicher: Nach dem Laden einer Partie muss die Maschine erst wieder einen Monat warmlaufen.

import { decodeSave, encodeSave } from '../save/format';
import { CLK_DINO, CLK_KEEP, CLK_NEED, CLK_STEP, clockBuilt, clockJump, clockPrice, clockReady, type ClockNote, type GameState } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { TICK_FILM } from './ticktock';
import { t } from './i18n';
import { cityName, type WinCtx } from './windows';

let snaps: { day: number; bytes: Uint8Array }[] = [], game = '', busy = false, warm = -1;
const key = (s: GameState): string => `${s.relSeed}|${s.player}|${s.startDate}|${s.scenarioId}`;
/** Jeden Monat einen Stand festhalten, solange es die Maschine gibt. Gepackt wird nebenbei, das Spiel läuft weiter. */
export function clockKeep(s: GameState): void {
  if (!clockBuilt(s) || busy || s.result) return;
  if (game !== key(s)) { game = key(s); snaps = []; warm = -1; }
  snaps = snaps.filter((x) => x.day <= s.day);
  if (warm < 0 || warm > s.day) warm = s.day;
  if (snaps.length && s.day - snaps[snaps.length - 1].day < CLK_STEP) return;
  busy = true;
  const day = s.day, id = game;
  void encodeSave(s, 'clock').then(({ bytes }) => { if (id === game) snaps = [...snaps.filter((x) => x.day !== day), { day, bytes }].sort((a, b) => a.day - b.day).slice(-CLK_KEEP - 1); }).catch(() => { /* dann eben nächsten Monat */ }).finally(() => { busy = false; });
}
export function clockForget(): void { snaps = []; game = ''; }
/** Mögliche Ziele: mindestens zehn Tage zurück, höchstens drei */
export const clockGoals = (s: GameState): number[] => (game === key(s) ? snaps.filter((x) => s.day - x.day >= 10).map((x) => x.day).slice(-CLK_KEEP) : []);
export async function clockLeap(s: GameState, day: number): Promise<GameState | null> {
  const x = snaps.find((y) => y.day === day);
  if (!x || !clockReady(s) || !clockGoals(s).includes(day)) return null;
  const { state } = await decodeSave(x.bytes);
  clockJump(state, s);
  snaps = snaps.filter((y) => y.day <= day);
  return state;
}
/** Eine Zeile des Notizbuchs */
export const clockLine = (c: WinCtx, n: ClockNote): string => n.k === 'world' ? t('ev_world_' + n.id, n.cont ? { cont: t('cont_' + n.cont) } : {}) : t('clk_n_' + n.k, { a: n.a >= 0 ? c.name(n.a) : '', b: n.b >= 0 ? c.name(n.b) : '', ...(n.city !== undefined ? { city: cityName(c.s, n.city, c.lang) } : {}) });
const notes = (c: WinCtx, list: readonly ClockNote[]): string => `<ul class="clknotes">${list.map((n) => `<li class="${n.ok === undefined ? '' : n.ok ? 'yes' : 'no'}"><time>${c.esc(c.fdate(n.day))}</time><span>${c.esc(clockLine(c, n))}</span>${n.ok === undefined ? '' : `<b>${c.esc(t(n.ok ? 'clk_yes' : 'clk_no'))}</b>`}</li>`).join('')}</ul>`;
const gears = (n: number): string => `<div class="clkgears" aria-hidden="true">${Array.from({ length: CLK_NEED }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;

export function clockCard(c: WinCtx): string {
  const { s, esc } = c, k = s.clock!, meet = k.card === 'meet', price = clockPrice(s), poor = s.countries[s.player].treasury < price;
  const btn = (act: string, pic: 'Check' | 'Hourglass' | 'ArrowLeft', a: string, b: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'clock', act }))}" ${off ? 'disabled' : ''}>${c.icon(pic)}<span>${esc(a)}<small>${esc(b)}</small></span></button>`;
  const wrap = (h: string, body: string, btns: string, hint: string) => `<div class="offer dilemma waraim" role="dialog">${topicHtml(meet ? 'clk_meet' : 'clk_back', `film:${TICK_FILM}`)}<div class="whois">${castHtml('tilda')}<b>${esc(h)}</b></div>${body}<div class="aims"><button data-a="film" data-v="${TICK_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t(meet ? 'tkt_go_meet' : 'tkt_go_back'))}</small></span></button>${btns}</div><p class="hint">${esc(hint)}</p></div>`;
  if (meet) return wrap(t('clk_meet_h'), `<p>${esc(t('clk_meet_t'))}</p>${gears(0)}`, btn('yes', 'Hourglass', t('clk_yes_b'), poor ? t('pe_no_gold', { v: c.fmt(price) }) : t('clk_yes_s', { v: c.fmt(price) }), poor) + btn('no', 'ArrowLeft', t('clk_no_b'), t('clk_no_s')), t('clk_meet_n', { n: CLK_NEED, date: c.fdate(k.until!) }));
  return wrap(t('clk_back_h'), `<p>${esc(t('clk_back_t', { date: c.fdate(s.day), was: c.fdate(k.from!) }))} ${esc(t('clk_g_' + k.gift!, { n: CLK_DINO }))}</p>${k.memo?.length ? `<p><strong>${esc(t('clk_book'))}</strong></p>${notes(c, k.memo)}` : `<p>${esc(t('clk_calm'))}</p>`}`, btn('ok', 'Check', t('clk_ok'), t('clk_ok_s')), t('clk_back_n'));
}
/** Fenster an der Seite: Zahnräder, Ziele und das Notizbuch */
export function clockHtml(c: WinCtx, leaping: boolean): string {
  const { s, esc } = c;
  if (!clockBuilt(s) || s.clock!.card === 'back') return '';
  const k = s.clock!, ready = clockReady(s), goals = clockGoals(s), memo = k.memo ?? [];
  const go = goals.map((d) => `<button data-a="leap" data-v="${d}" ${leaping ? 'disabled' : ''}>${c.icon('Hourglass')}<span>${esc(t('clk_go', { date: c.fdate(d) }))}</span></button>`).join('');
  return `<div class="clockbox"><div class="whois">${castHtml('tilda')}<b>${esc(t('clk_h'))}</b><i>${k.gears}/${CLK_NEED}</i></div>${gears(k.gears)}${ready ? (go ? `<p class="hint">${esc(t('clk_where'))}</p><div class="clkgo">${go}</div>` : `<p class="hint">${esc(t('clk_warm'))}</p>`) : `<p class="hint">${esc(t('clk_hint', { n: CLK_NEED - k.gears }))}</p>`}${memo.length ? `<p class="hint"><strong>${esc(t('clk_book'))}</strong></p>${notes(c, memo)}` : ''}</div>`;
}
