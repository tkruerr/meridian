// Handelsnetz im Handelsfenster: Karte mit Linien von der eigenen Hauptstadt zu jedem Handelspartner.
import { t } from './i18n';
import { worldPics } from './seachart';
import { tradeNet, type LinkKind } from './tradenet';
import { flag, type WinCtx } from './windows';

const ORDER: readonly LinkKind[] = ['offer', 'buy', 'sell', 'pact'];
export function tradeNetHtml(c: WinCtx, offers: readonly number[]): string {
  const { s, esc } = c, pics = worldPics(s);
  if (!pics) return '';
  const n = tradeNet(s, s.player, offers);
  if (!n.partners.length) return '';
  const [hx, hy] = n.home, f = (v: number) => v.toFixed(1), px = (x: number, y: number) => `left:${(((x - n.x) / n.w) * 100).toFixed(2)}%;top:${(((y - n.y) / n.h) * 100).toFixed(2)}%`;
  const lines = ORDER.flatMap((k) => n.partners.filter((q) => q.kinds.includes(k)).map((q) => {
    const dx = q.fx - hx, dy = q.fy - hy, side = dx < 0 ? -1 : 1, bend = (k === 'sell' ? 0.34 : k === 'buy' ? -0.14 : 0.18) * side, mx = (hx + q.fx) / 2 + dy * bend, my = (hy + q.fy) / 2 - dx * bend;
    // Gekauftes fließt zu dir, Verkauftes von dir weg
    return `<path class="tn-${k}" vector-effect="non-scaling-stroke" d="${k === 'buy' ? `M${f(q.fx)} ${f(q.fy)}Q${f(mx)} ${f(my)} ${f(hx)} ${f(hy)}` : `M${f(hx)} ${f(hy)}Q${f(mx)} ${f(my)} ${f(q.fx)} ${f(q.fy)}`}"/>`;
  })).join('');
  const flags = n.partners.map((q) => { const label = `${c.name(q.id)}: ${q.kinds.map((k) => t('tn_' + k)).join(', ')}`; return `<button data-a="pick" data-v="${q.id}" class="tn-${q.kinds.includes('pact') ? 'pact' : q.kinds[0]}" style="${px(q.fx, q.fy)}" title="${esc(label)}" aria-label="${esc(label)}">${flag(c, q.id)}</button>`; }).join('');
  const used = ORDER.filter((k) => n.partners.some((q) => q.kinds.includes(k))).reverse();
  return `<h3>${esc(t('tn'))}</h3><div class="tradenet" role="group" aria-label="${esc(t('tn'))}"><svg viewBox="${f(n.x)} ${f(n.y)} ${f(n.w)} ${f(n.h)}" preserveAspectRatio="none" aria-hidden="true">${pics}${lines}</svg><i style="${px(hx, hy)}">${flag(c, s.player)}</i>${flags}</div><p class="chartkey">${used.map((k) => `<span><i class="line tn-${k}"></i>${esc(t('tn_' + k))}</span>`).join('')}</p>${used.includes('offer') ? `<p class="hint">${esc(t('tn_tip'))}</p>` : ''}`;
}
