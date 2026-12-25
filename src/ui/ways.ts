// „Was jetzt hilft“: Auswege aus einem Krieg, der schlecht läuft. Steht im Seitenfeld über den eigenen Kriegen.

import { PLEA_COST, alliesOf, cheapPeace, enemiesOf, foeRatio, inTrouble, lostShare, SUE_KINDS, SUE_STAB, sueBlock, sueList, greedyFoe, worstFoe, pleaBlock, yieldBlock, type Command } from '../sim';
import { t } from './i18n';
import { clauseText } from './peace';
import { signed, type WinCtx } from './windows';

const PEACES = 2; // so viele Friedensschlüsse stehen höchstens zur Wahl
export function waysHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player;
  if (!inTrouble(s)) return '';
  const out: string[] = [], foes = enemiesOf(s, p);
  const way = (icon: string, title: string, sub: string, attr: string) => out.push(`<button ${attr}>${c.icon(icon)}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`);
  const cmd = (x: Command) => `data-cmd="${esc(JSON.stringify(x))}"`;
  let n = 0;
  for (const e of foes) {
    const list = n < PEACES ? cheapPeace(s, e) : null;
    if (!list) continue;
    n++;
    way('Handshake', t('wy_peace', { c: c.name(e) }), list.length ? t('wy_peace_for', { list: list.map((x) => clauseText(c, p, e, x)).join(', ') }) : t('wy_peace_s'), cmd({ t: 'treaty', target: e, list }));
  }
  const worst = worstFoe(s), sue = n ? 'impossible' : sueBlock(s, worst), seen = new Set<string>();
  if (sue === '') for (const kind of SUE_KINDS) {
    const list = sueList(s, worst, kind), key = list ? [...list].sort().join() : '';
    if (!list || seen.has(key)) continue; // gleiche Pakete nur einmal zeigen
    seen.add(key);
    way(kind === 'land' ? 'MapPin' : kind === 'gold' ? 'Coins' : 'Shield', t('wy_sue_' + kind, { c: c.name(worst) }), t('wy_sue_s', { list: list.map((x) => clauseText(c, worst, p, x)).join(', '), st: signed(SUE_STAB) }), cmd({ t: 'sue', target: worst, kind }));
  }
  plea: for (const a of alliesOf(s, p)) for (const e of foes) if (pleaBlock(s, p, a, e) === '') { way('HeartHandshake', t('wy_plea', { a: c.name(a) }), t('wy_plea_s', { c: c.name(e), n: PLEA_COST }), cmd({ t: 'plea', target: a, foe: e })); break plea; }
  const lord = foes.find((e) => yieldBlock(s, p, e) === '');
  if (lord !== undefined) way('Crown', t('wy_yield', { c: c.name(lord) }), t('wy_yield_s'), `data-a="pick" data-v="${lord}"`);
  const lost = Math.round(lostShare(s) * 100), r = foeRatio(s), facts = [r >= 1.2 ? t('wy_ratio', { v: (r >= 10 ? Math.round(r) : Math.round(r * 10) / 10).toLocaleString(c.lang) }) : '', lost ? t('wy_lost', { n: lost }) : ''].filter(Boolean).join(' ');
  const note = sue === 'early' ? 'early' : seen.size && greedyFoe(s, worst) ? 'greedy' : out.length ? '' : 'none';
  return `<h3>${esc(t('wy'))}</h3>${facts ? `<p class="hint">${esc(facts)}</p>` : ''}${out.length ? `<div class="ways">${out.join('')}</div>` : ''}${note ? `<p class="hint">${esc(t('wy_' + note, { c: c.name(worst) }))}</p>` : ''}`;
}
