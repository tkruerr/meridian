// Der dritte Weg auf der Karte einer Entscheidung: offen mit Grund, sonst gesperrt mit dem, was noch fehlt.

import { canChoose, THIRD_FAME, THIRD_GEN, THIRD_LEVELS, THIRD_STAB, thirdOf, thirdOpen, type ThirdNeed } from '../sim';
import { t } from './i18n';
import { FAME_ICON } from './fame';
import type { WinCtx } from './windows';

const BY = { gen: 'Medal', ally: 'Handshake', stab: 'Heart' } as const;
const icon = (n: ThirdNeed): string => (typeof n === 'string' ? BY[n] : 'fame' in n ? FAME_ICON[n.fame] : 'tech' in n ? 'FlaskConical' : n.b === 'port' ? 'Anchor' : 'GraduationCap');
export function needText(n: ThirdNeed, open: boolean): string {
  const k = open ? 'th_by_' : 'th_no_';
  if (typeof n === 'string') return t(k + n, { n: n === 'gen' ? THIRD_GEN : THIRD_STAB });
  return 'fame' in n ? t(k + 'fame', { x: t('fa_' + n.fame), n: THIRD_FAME }) : 'tech' in n ? t(k + 'tech', { x: t('tech_' + n.tech) }) : t(k + 'b', { x: t('b_' + n.b), n: THIRD_LEVELS });
}
export function thirdButton(c: WinCtx, kind: string, fx: string): string {
  const x = thirdOf(kind);
  if (!x || !c.s.cities) return '';
  const open = thirdOpen(c.s, kind);
  return `<button class="third" data-a="dilemma" data-v="2" ${canChoose(c.s, 2) ? '' : 'disabled'}>${c.icon(icon(x.need))}<span>${c.esc(t('dl2_' + kind))}<em>${c.esc(needText(x.need, open))}</em>${fx}</span></button>`;
}
