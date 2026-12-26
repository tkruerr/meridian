// Text und Knopf für den nächsten Schritt zu einem Ziel (sim/stride.ts).

import type { Stride } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const WHAT: Partial<Record<Stride['act'], string>> = { build: 'b_', wonder: 'wo_', study: 'tech_' };
export function strideText(c: WinCtx, x: Stride): string {
  const city = x.city === undefined ? '' : c.s.cities![x.city][c.lang];
  const line = t('zs_' + x.act, { what: x.what ? t((WHAT[x.act] ?? '') + x.what) : '', c: x.c === undefined ? '' : c.name(x.c), city, n: x.n ?? 0 });
  return line + (x.cost > 0 ? ` (${t('zs_gold', { g: c.fmt(x.cost) })})` : '') + (x.days ? `. ${t(x.days === 1 ? 'zs_wait1' : 'zs_wait', { n: x.days })}` : '');
}
export function strideHtml(c: WinCtx, x: Stride | null): string {
  if (!x) return '';
  const body = `${c.icon('Lightbulb')}<span>${c.esc(strideText(c, x))}</span>`;
  return x.cmds.length ? `<button class="stride" data-cmd="${c.esc(JSON.stringify(x.cmds))}" ${x.days ? 'disabled' : ''}>${body}</button>` : x.c === undefined ? '' : `<button class="stride" data-a="pick" data-v="${x.c}">${body}</button>`;
}
