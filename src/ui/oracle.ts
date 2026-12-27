// Die Tipprunde: Karte mit der Frage und den Tipps der drei Minister, Siegerehrung und die Tabelle unter „Aufträge“.

import { ORACLE_LAUGH, ORACLE_SEASON, ORACLE_TIPS, ORACLE_WHO, ORACLE_WISH, oracleAsk, oracleBest, oracleGold, oracleMen, oracleRank, oracleResult, type OracleQ, type OracleTip, type OracleWho } from '../sim';
import { make } from './art';
import { castHtml } from './cast';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, type WinCtx } from './windows';

const GOLD = '#ffd75e', RED = '#e0523a', BLUE = '#3f9ad6', GREEN = '#58a860', PAPER = '#fff3dc', WOOD = '#8a5a30';
/** Der Tisch der Tipprunde: Globus, vier Tippzettel, eine Tasse; mit `cup` steht der Pokal darauf, mit `hat` liegt der Verliererhut bereit */
const tablePic = (k: 'ask' | 'cup' | 'hat'): string => make('oracle-' + k, 320, 96, 3, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#22315e'); g.addColorStop(1, '#8a5a6a'); c.fillStyle = g; c.fillRect(0, 0, 320, 96); c.lineJoin = c.lineCap = 'round';
  for (let i = 0; i < 24; i++) oval(c, 'rgba(255,255,255,.5)', (i * 53) % 320, (i * 17) % 40, 0.8 + (i % 3) * 0.4);
  glow(c, 'rgba(255,215,130,.55)', 160, 40, 110); box(c, WOOD, 0, 70, 320, 26, 0); line(c, '#a8743f', 2, 0, 71, 320, 71); for (let i = 0; i < 5; i++) line(c, 'rgba(60,30,10,.35)', 1, i * 70, 82, i * 70 + 48, 82);
  [[46, RED, -0.16], [92, GREEN, 0.1], [228, BLUE, -0.08], [274, GOLD, 0.15]].forEach(([x, f, r]) => { c.save(); c.translate(x as number, 74); c.rotate(r as number); box(c, PAPER, -15, -9, 30, 19, 2); box(c, f as string, -15, -9, 30, 4, 1); for (let q = 0; q < 2; q++) line(c, '#8a8296', 1.4, -10, 1 + q * 4, 8 - q * 6, 1 + q * 4); c.restore(); });
  if (k === 'ask') { box(c, '#5a3a1e', 148, 70, 24, 7, 2); line(c, '#5a3a1e', 4, 160, 62, 160, 72); oval(c, BLUE, 160, 38, 26); for (const [x, y, a, b] of [[150, 28, 9, 6], [168, 44, 8, 11], [147, 48, 5, 4]]) oval(c, '#6cc07a', x, y, a, b, 0.4); oval(c, 'rgba(255,255,255,.35)', 150, 26, 7, 4, -0.6); c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(160, 38, 30, -1.1, 2.1); c.stroke(); c.fillStyle = GOLD; c.font = '700 30px sans-serif'; c.textAlign = 'center'; c.fillText('?', 205, 46); c.fillText('?', 114, 40); }
  else if (k === 'cup') { glow(c, 'rgba(255,230,140,.9)', 160, 36, 56); c.strokeStyle = '#e6b030'; c.lineWidth = 5; for (const q of [-1, 1]) { c.beginPath(); c.arc(160 + q * 23, 28, 10, 0, 7); c.stroke(); } c.fillStyle = GOLD; c.beginPath(); c.moveTo(136, 12); c.lineTo(184, 12); c.quadraticCurveTo(182, 50, 160, 52); c.quadraticCurveTo(138, 50, 136, 12); c.fill(); oval(c, '#e6b030', 160, 12, 24, 4); box(c, '#e6b030', 156, 50, 8, 14, 1); box(c, '#a86f14', 143, 62, 34, 10, 2); for (let i = 0; i < 26; i++) box(c, [RED, GREEN, BLUE, PAPER][i % 4], (i * 61) % 316, (i * 29) % 66, 4, 6, 1); }
  else { c.save(); c.translate(160, 66); oval(c, '#fff', 0, 0, 40, 9); oval(c, '#fff', 0, -16, 25, 21); oval(c, '#fff', 14, -42, 7, 13, 0.3); oval(c, '#fff', 20, -56, 10, 9); c.fillStyle = '#f0983a'; c.beginPath(); c.moveTo(27, -60); c.lineTo(45, -55); c.lineTo(27, -50); c.fill(); oval(c, '#14203a', 22, -58, 1.8); oval(c, '#e8e2ee', -10, -15, 13, 9, 0.3); box(c, RED, -25, -8, 50, 5, 2); c.restore(); }
});
const label = (c: WinCtx, q: OracleQ, tip: OracleTip): string => tip === 'a' || tip === 'b' ? c.name(q[tip]!) : t(tip === 'no' ? 'ora_nope' : 'ora_' + tip);
const question = (c: WinCtx, q: OracleQ): string => t('ora_q_' + q.kind, { a: q.a === undefined ? '' : c.name(q.a), b: q.b === undefined ? '' : c.name(q.b), date: c.fdate(q.due), land: t('cont_' + c.s.countries[c.s.player].continent), n: q.kind === 'climb' ? q.n! : 0 });
/** Warum tippt er so? Aus der Begründung lässt sich lesen, wie es wirklich steht. */
const reason = (c: WinCtx, q: OracleQ, who: OracleWho, tip: OracleTip): string => t(`ora_${who}_${q.kind}_${tip === 'a' || tip === 'b' ? (who === 'mara' && q.kind === 'war' ? 'b' : 'x') : tip}`, { c: tip === 'a' || tip === 'b' ? c.name(q[tip]!) : '' });
const NAMES: Record<OracleWho, string> = { mara: 'Mara', emil: 'Emil', otto: 'Otto' };
function table(c: WinCtx): string {
  const x = c.s.oracle!, top = Math.max(...x.pts);
  return `<div class="orapts">${[t('ora_you'), ...ORACLE_WHO.map((w) => NAMES[w])].map((n, i) => `<span class="${i ? '' : 'me'} ${top > 0 && x.pts[i] === top ? 'lead' : ''}">${i ? castHtml(ORACLE_WHO[i - 1]) : flag(c, c.s.player)}<b>${x.pts[i]}</b><small>${c.esc(n)}</small></span>`).join('')}</div>`;
}
export function oracleCard(c: WinCtx): string {
  const { s, esc } = c, x = s.oracle!, q = oracleAsk(s);
  if (!q) return endCard(c);
  const btn = (tip: OracleTip): string => {
    const pic = tip === 'a' || tip === 'b' ? flag(c, q[tip]!) : c.icon(tip === 'peace' ? 'Handshake' : tip === 'yes' ? 'Check' : 'X');
    return `<div class="oratip"><button data-cmd="${esc(JSON.stringify({ t: 'oracle', tip }))}">${pic}<span>${esc(label(c, q, tip))}</span></button>${x.joker ? '' : `<button class="joker" title="${esc(t('ora_joker_s'))}" data-cmd="${esc(JSON.stringify({ t: 'oracle', tip, joker: true }))}">${c.icon('Star')}${esc(t('ora_joker'))}</button>`}</div>`;
  };
  return `<div class="offer dilemma waraim oracle" role="dialog"><img class="topic" alt="" src="${tablePic('ask')}"><b>${esc(t('ora'))}</b><p class="hint">${esc(t('ora_no', { n: x.q.indexOf(q) + 1, m: ORACLE_SEASON }))}</p><p><strong>${esc(question(c, q))}</strong></p>
    <ul class="orasay">${ORACLE_WHO.map((w, i) => `<li>${castHtml(w)}<q>${esc(reason(c, q, w, q.tips[i]))}</q></li>`).join('')}</ul>${ORACLE_TIPS[q.kind].map(btn).join('')}<p class="hint">${esc(t(x.n <= 2 ? 'ora_rules' : 'ora_rules_s'))}</p></div>`;
}
function endCard(c: WinCtx): string {
  const { s, esc, fmt } = c, best = oracleBest(s), won = best === 'me';
  const wish = (w: OracleWho): string => `<button data-cmd="${esc(JSON.stringify({ t: 'oracleWish', who: w }))}">${castHtml(w)}<span>${esc(t('ora_w_' + w))}<small>${esc(t(`ora_w_${w}_s`, { v: w === 'mara' ? ORACLE_WISH.mara : fmt(w === 'emil' ? oracleGold(s) : oracleMen(s)) }))}</small></span></button>`;
  return `<div class="offer dilemma waraim oracle" role="dialog"><img class="topic" alt="" src="${tablePic(won ? 'cup' : 'hat')}"><b>${esc(won ? t('ora_won_h') : t('ora_lost_h', { x: NAMES[best as OracleWho] }))}</b>${table(c)}<p>${esc(t(won ? 'ora_won' : 'ora_lost'))}</p><div class="aims">${won ? ORACLE_WHO.map(wish).join('') : `<button data-cmd="${esc(JSON.stringify({ t: 'oracleWish', who: best }))}">${c.icon('Laugh')}<span>${esc(t('ora_hat'))}<small>${esc(t('ora_hat_s', { v: ORACLE_LAUGH }))}</small></span></button>`}</div></div>`;
}
/** Tabelle, laufende Tipps mit dem Stand von heute und die schon entschiedenen Fragen */
export function oracleHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.oracle;
  if (!x || !x.n) return '';
  const row = (q: OracleQ): string => {
    const now = q.got === undefined && !q.off ? (q.kind === 'climb' ? (oracleRank(s) < q.n! ? 'yes' : 'no') : oracleResult(s, q)) : null, mine = q.me === undefined ? t('ora_none') : t('ora_mine', { x: label(c, q, q.me) });
    const tail = q.off ? t('ora_off') : q.got !== undefined ? t('ora_got', { x: label(c, q, q.got) }) : now ? t('ora_now', { x: label(c, q, now), date: c.fdate(q.due) }) : '';
    return `<li class="${q.got === undefined ? '' : q.me === q.got ? 'on' : 'off'}">${q.a !== undefined && q.b !== undefined ? `<button class="link" data-a="pick" data-v="${q.a}">${flag(c, q.a)}</button><button class="link" data-a="pick" data-v="${q.b}">${flag(c, q.b)}</button>` : c.icon('CircleQuestionMark')}<span><b>${esc(question(c, q))}</b><small>${esc(mine + (q.joker ? ` (${t('ora_joker')})` : ''))}</small><small>${esc(tail)}</small></span></li>`;
  };
  return `<h3>${esc(t('ora_season', { n: x.season }))}${x.cups ? ` · ${esc(t(x.cups === 1 ? 'ora_cup1' : 'ora_cups', { n: x.cups }))}` : ''}</h3><p class="hint">${esc(t('ora_rules'))}</p>${table(c)}${x.q.length ? `<ul class="oraq">${[...x.q].reverse().map(row).join('')}</ul>` : `<p class="hint">${esc(t('ora_soon', { date: c.fdate(x.next) }))}</p>`}`;
}
