// Staatshaushalt als Bild: Links fließt das Einkommen in die Schatzkammer, rechts fließen die Ausgaben hinaus.
import { t } from './i18n';
import { cashParts, cashTotals, incomeShift, type CashKey } from '../sim';
import { cashName } from './cashname';
import { stakesHtml } from './stakes';
import { ledger } from './ledger';
import { hint, wholeGold, type WinCtx } from './windows';

const H = 100, W = 200, FULL = 64; // Höhe des dickeren Stroms in Prozent des Bildes

export function budgetHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, L = ledger(s, s.player), sum = (l: [string, number][]) => l.reduce((x, y) => x + y[1], 0);
  const left: [string, number, string][] = L.inc.map(([k, v]) => [k, v, 'in']), right: [string, number, string][] = L.out.map(([k, v]) => [k, v, 'out']);
  if (L.net > 0.005) right.push(['save', L.net, 'save']); else if (L.net < -0.005) left.push(['drain', -L.net, 'drain']);
  const all = Math.max(sum(L.inc), sum(L.out), 0.01), thick = (v: number) => Math.max(0.9, (v / all) * FULL);
  const flow = (rows: [string, number, string][], x0: number, x1: number) => {
    let y = H / 2 - rows.reduce((a, r) => a + thick(r[1]), 0) / 2;
    return rows.map(([, v, cls], i) => {
      const w = thick(v), slot = H / rows.length, e = Math.min(w, slot * 0.8), a = slot * (i + 0.5) - e / 2, m = (x0 + x1) / 2, b = y;
      y += w;
      return `<path class="${cls}" d="M${x0} ${a.toFixed(1)}C${m} ${a.toFixed(1)} ${m} ${b.toFixed(1)} ${x1} ${b.toFixed(1)}V${(b + w).toFixed(1)}C${m} ${(b + w).toFixed(1)} ${m} ${(a + e).toFixed(1)} ${x0} ${(a + e).toFixed(1)}Z"/>`;
    }).join('');
  };
  const list = (rows: [string, number, string][], title: string) => `<ul aria-label="${esc(title)}">${rows.map(([k, v, cls]) => `<li class="${cls}" title="${esc(t('lg_h_' + k))}"><span>${esc(t('lg_' + k))}</span><b>${esc(fmt(v))}</b></li>`).join('')}</ul>`;
  const n = Math.max(left.length, right.length, 3), over = L.net < -0.005;
  const full = L.net + (s.fillPay ?? 0), filling = over && full > 0 && L.days > 60; // das Minus kommt nur von neuen Soldaten
  const text = !over ? t('lg_good', { v: fmt(Math.max(0, L.net)) }) : filling ? t('goldFill', { v: `+${fmt(full)}` }) : L.days < 1 ? t('lg_broke', { v: fmt(-L.net) }) : t('lg_bad', { v: fmt(-L.net), n: Math.round(L.days) });
  return `<h3>${esc(t('lg'))}</h3><div class="ledger" style="--n:${n}"><div class="lsum"><span>${esc(t('lg_in'))} <b>${esc(fmt(sum(L.inc)))}</b></span><span>${esc(t('lg_out'))} <b>${esc(fmt(sum(L.out)))}</b></span></div>
    <div class="flows">${list(left, t('lg_in'))}<div class="pic"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${flow(left, 0, W / 2)}${flow(right, W, W / 2)}</svg><i class="coin${over ? ' over' : ''}">${c.icon('Coins')}<b>${esc(fmt(wholeGold(s.countries[s.player].treasury)))}</b></i></div>${list(right, t('lg_out'))}</div></div><p class="${over && !filling ? 'bad' : ''}">${esc(text)}</p>${hint(c, t('lg_hint'))}${shiftHtml(c)}${stakesHtml(c)}${cashHtml(c)}`;
}
/** Was sich am Einkommen seit einem Monat verändert hat, Grund für Grund (shift.ts). */
export function shiftHtml(c: WinCtx): string {
  const { esc, fmt } = c, x = incomeShift(c.s);
  if (!x) return '';
  return `<h3>${esc(t('ish'))}</h3><p>${esc(t('ish_line', { date: c.fdate(x.from), was: fmt(x.was), now: fmt(x.now) }))}</p><div class="cashbook last shift">${x.parts.map(([k, v]) => `<div><span>${esc(t('ish_' + k))}</span><b class="${v > 0 ? 'good' : 'bad'}">${v > 0 ? '+' : '−'}${esc(fmt(Math.abs(v)))}</b><small>${esc(t('ish_h_' + k))}</small></div>`).join('')}</div>${hint(c, t('ish_hint'))}`;
}
const PARTS = 3; // so viele Posten nennt jeder Bereich
function partsHtml(c: WinCtx, key: CashKey): string {
  const sum = new Map<string, number>();
  for (const [tag, v] of cashParts(c.s, key)) { const n = cashName(key, tag); if (n !== t('kbk_' + key)) sum.set(n, (sum.get(n) ?? 0) + v); } // gleiche Namen zusammen
  const top = [...sum].filter(([, v]) => Math.abs(v) >= 0.05).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, PARTS);
  return top.length ? `<small>${top.map(([n, v]) => `<span>${c.esc(n)} <i class="${v > 0 ? 'good' : 'bad'}">${v > 0 ? '+' : '−'}${c.esc(c.fmt(Math.abs(v)))}</i></span>`).join('')}</small>` : '';
}
/** Kassenbuch: einmalige Zahlungen, die im täglichen Haushalt nicht vorkommen. */
function cashHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, rows = cashTotals(s), last = s.cash?.last ?? [];
  if (!rows.length) return '';
  const amount = (v: number, sign: string, cls: string) => `<b class="${cls}">${v < 0.05 ? '' : sign + esc(fmt(v))}</b>`;
  return `<h3>${esc(t('kbk'))}</h3><div class="cashbook"><div class="head"><span>${esc(t('kbk_year'))}</span><span>${esc(t('kbk_in'))}</span><span>${esc(t('kbk_out'))}</span></div>${rows.map((r) => `<div title="${esc(t('kbk_h_' + r.key))}"><span>${esc(t('kbk_' + r.key))}</span>${amount(r.in, '+', 'good')}${amount(r.out, '−', 'bad')}${partsHtml(c, r.key)}</div>`).join('')}</div>
    <div class="cashbook last"><div class="head"><span>${esc(t('kbk_last'))}</span></div>${last.map(([day, key, v, tag]) => `<div><span>${esc(c.fdate(day))} · ${esc(cashName(key, tag))}</span>${amount(Math.abs(v), v > 0 ? '+' : '−', v > 0 ? 'good' : 'bad')}</div>`).join('')}</div>${hint(c, t('kbk_hint'))}`;
}
