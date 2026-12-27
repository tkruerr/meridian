// Selbst befehligen: drei Abschnitte, oben der Feind, unten die eigenen Verbände. Erst einen Verband antippen, dann den Abschnitt.

import { leadChief, LEAD_BEATS, LEAD_GROUNDS, LEAD_ROUNDS, LEAD_WIN, type LeadChief, type LeadGround, type LeadLane } from '../sim';
import { howitzer, soldier, tank } from '../render/scenes';
import { make } from './art';
import { castHtml } from './cast';
import { t } from './i18n';
import { box, oval } from './slips';
import { flag, type WinCtx } from './windows';

const KIND = ['inf', 'tank', 'art'] as const;
const unit = (k: number, foe = false): string => `<img alt="" src="${make(`ld-${k}${foe ? 'f' : ''}`, 44, 34, 3, (c) => {
  const body = foe ? '#d8604a' : '#6fb1e0', light = foe ? '#ffb09a' : '#cfe8fa'; c.save(); c.lineCap = c.lineJoin = 'round'; c.translate(22, 31); if (foe) c.scale(-1, 1);
  if (k === 0) for (const [x, q] of [[-10, 0.42], [10, 0.42], [0, 0.5]]) { c.save(); c.translate(x, 0); c.scale(q, q); soldier(c, body, 0.4, 0); c.restore(); }
  else if (k === 1) { c.scale(0.36, 0.36); tank(c, body, light); } else { c.scale(0.42, 0.42); howitzer(c, body, light, 0); }
  c.restore();
})}">`;
const ground = (g: LeadGround): string => `<img class="ldground" alt="" src="${make('ld-' + g, 120, 40, 2, (c) => {
  c.fillStyle = g === 'wood' ? '#2f5a3c' : g === 'plain' ? '#b99a4a' : '#7a6a58'; c.fillRect(0, 0, 120, 40);
  if (g === 'wood') for (let i = 0; i < 9; i++) { const x = 6 + i * 14, y = 34 - (i % 3) * 4; box(c, '#4a3220', x - 1.5, y - 4, 3, 8, 0); c.fillStyle = i % 2 ? '#4f8a56' : '#3f7a4a'; c.beginPath(); c.moveTo(x - 9, y - 3); c.lineTo(x, y - 25); c.lineTo(x + 9, y - 3); c.fill(); }
  else if (g === 'plain') { c.strokeStyle = '#e0c270'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * 5.2, 40); c.lineTo(i * 5.2 + ((i * 7) % 5) - 2, 22 + ((i * 5) % 7)); c.stroke(); } }
  else { c.fillStyle = '#9a8a74'; c.beginPath(); c.moveTo(0, 40); c.lineTo(30, 8); c.lineTo(56, 36); c.lineTo(84, 4); c.lineTo(120, 40); c.fill(); c.fillStyle = '#e8e4da'; c.beginPath(); c.moveTo(84, 4); c.lineTo(76, 14); c.lineTo(84, 12); c.lineTo(93, 14); c.fill(); oval(c, '#5f5244', 30, 34, 9, 5); }
})}">`;

/** Der General drüben: ein Tier mit Mütze, je nach Gewohnheit (lead.ts) */
const chiefFace = (id: LeadChief): string => `<img class="ldchief" alt="" src="${make('ldc-' + id, 56, 56, 3, (c) => {
  const [fur, dark, lite] = { bull: ['#8a5236', '#5e3524', '#e6c3a0'], badger: ['#5d6470', '#2b2f38', '#f2efe8'], hamster: ['#e0a458', '#b97a34', '#fff0d8'], fox: ['#e07a35', '#8f4318', '#fff3e4'], parrot: ['#3fa45b', '#26733c', '#ffd34d'] }[id];
  const tri = (col: string, ...p: number[]) => { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
  box(c, '#3a2430', 0, 0, 56, 56, 0); oval(c, '#54323c', 28, 32, 26, 24); box(c, '#6d3a30', 10, 47, 36, 14, 6); oval(c, '#f0b83a', 28, 52, 2, 2);
  if (id === 'bull') { tri('#efe6d2', 14, 26, 3, 20, 6, 12, 16, 20); tri('#efe6d2', 42, 26, 53, 20, 50, 12, 40, 20); }
  else if (id === 'fox') { tri(fur, 13, 28, 12, 8, 26, 20); tri(fur, 43, 28, 44, 8, 30, 20); } else if (id !== 'parrot') { oval(c, dark, 14, 21, 6, 6); oval(c, dark, 42, 21, 6, 6); }
  oval(c, fur, 28, 33, 17, 16);
  if (id === 'badger') { oval(c, lite, 28, 34, 5, 16); oval(c, dark, 20, 32, 4.5, 10); oval(c, dark, 36, 32, 4.5, 10); }
  if (id === 'hamster') { oval(c, lite, 17, 40, 8, 7); oval(c, lite, 39, 40, 8, 7); }
  if (id === 'fox') { tri(lite, 12, 36, 28, 50, 44, 36, 28, 40); }
  if (id === 'bull') { oval(c, lite, 28, 42, 11, 7); oval(c, dark, 24, 42, 1.8, 2.2); oval(c, dark, 32, 42, 1.8, 2.2); }
  if (id === 'parrot') { oval(c, '#f4f4ee', 20, 32, 6, 6); oval(c, '#f4f4ee', 36, 32, 6, 6); tri(lite, 21, 36, 35, 36, 28, 48); }
  else if (id !== 'bull') oval(c, '#241a1a', 28, id === 'fox' ? 48 : 41, 3, 2.2);
  for (const q of [20, 36]) { oval(c, '#fff', q, 31, 3.4, 3.6); oval(c, '#1c1c22', q + 0.6, 31.6, 1.7, 2); }
  if (id === 'hamster') { box(c, '#fff', 26, 43, 4, 4, 1); }
  box(c, '#4c5a3a', 13, 11, 30, 10, 5); box(c, '#2f3a26', 11, 19, 34, 4, 2); oval(c, '#f0b83a', 28, 15, 2.6, 2.6);
})}">`;

let draft: LeadLane[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], hand = 0, key = '';
const left = (mine: LeadLane, k: number): number => mine[k] - draft[0][k] - draft[1][k] - draft[2][k];
const nextHand = (mine: LeadLane): void => { if (left(mine, hand) < 1) { const k = [0, 1, 2].find((x) => left(mine, x) > 0); if (k !== undefined) hand = k; } };
/** Verband wählen, in einen Abschnitt stellen, zurücknehmen */
export function leadTap(mine: LeadLane | undefined, what: 'hand' | 'lane' | 'back', v: number): void {
  if (!mine) return;
  if (what === 'hand') hand = v; else if (what === 'lane') { nextHand(mine); if (left(mine, hand) > 0) draft[v][hand]++; nextHand(mine); } else { const at = Math.floor(v / 3), k = v % 3; if (draft[at][k]) draft[at][k]--; hand = k; }
}
export function leadCard(c: WinCtx, city: string): string {
  const { s, esc } = c, x = s.clash!, l = x.lead!, now = `${l.seed}.${l.round}`;
  if (key !== now) { key = now; draft = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; hand = 0; }
  nextHand(l.mine);
  const many = (k: number, n: number, foe = false): string => unit(k, foe).repeat(n), log = l.log.at(-1);
  const old = (e: NonNullable<typeof log>): string => `<div class="ldlog"><b>${esc(t('ld_r' + (l.log.length - 1)))}</b><div class="ldlanes">${e.res.map((r, i) => `<div class="r${r}"><span>${e.foe[i].map((n, k) => many(k, n, true)).join('') || '·'}</span><em>${esc(t('ld_res' + (r + 1)))}</em><span>${e.mine[i].map((n, k) => many(k, n)).join('') || '·'}</span></div>`).join('')}</div></div>`;
  const score = `<span class="ldscore ${l.score > 0 ? 'good' : l.score < 0 ? 'bad' : ''}">${esc(t('ld_score', { v: l.score > 0 ? '+' + l.score : l.score < 0 ? '−' + -l.score : '0' }))}</span>`;
  const top = `<div class="whois">${castHtml('otto')}<b>${esc(t(l.done ? (l.score >= LEAD_WIN ? 'ld_win' : l.score <= -LEAD_WIN ? 'ld_lose' : 'ld_even') : 'ld_h', { n: l.round + 1, m: LEAD_ROUNDS, city }))}</b></div>`;
  if (l.done) return `<div class="offer dilemma waraim ldcard" role="dialog">${top}<p>${esc(t(l.score >= LEAD_WIN ? 'ld_win_t' : l.score <= -LEAD_WIN ? 'ld_lose_t' : 'ld_even_t', { c: c.name(x.foe) }))} ${score}</p>${log ? old(log) : ''}<div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'lead', act: 'end' }))}">${c.icon('Check')}<span>${esc(t('ld_end'))}<small>${esc(t('ld_end_s'))}</small></span></button></div></div>`;
  const chief = leadChief(s, x.foe), all = [0, 1, 2].every((k) => left(l.mine, k) === 0);
  const lanes = l.ground.map((g, i) => {
    const hid = l.plan[i].reduce((a, b) => a + b, 0) - l.seen[i].reduce((a, b) => a + b, 0);
    return `<div class="ldlane"><div class="foe" title="${esc(t('ld_foe'))}">${l.seen[i].map((n, k) => many(k, n, true)).join('')}${'<i>?</i>'.repeat(hid)}</div><button class="ldspot" data-a="ldl" data-v="${i}" ${all ? 'disabled' : ''}>${ground(g)}<b>${esc(t('ld_g_' + g))}</b>${unit(LEAD_GROUNDS.indexOf(g))}</button><div class="own">${draft[i].map((n, k) => `<button data-a="ldr" data-v="${i * 3 + k}" title="${esc(t('ld_back'))}">${unit(k)}</button>`.repeat(n)).join('')}</div></div>`;
  }).join('');
  const pool = KIND.map((id, k) => `<button class="${hand === k && !all ? 'sel' : ''}" data-a="ldk" data-v="${k}" ${left(l.mine, k) < 1 ? 'disabled' : ''}>${unit(k)}<span><b>${left(l.mine, k)}× ${esc(t('ld_' + id))}</b><small>${esc(t('ld_beats', { x: t('ld_' + KIND[LEAD_BEATS[k]]) }))}</small></span></button>`).join('');
  return `<div class="offer dilemma waraim ldcard" role="dialog">${top}${log ? old(log) : `<p>${esc(t('ld_t'))}</p>`}<div class="ldside">${chiefFace(chief)}<small><b>${esc(t('ld_c_' + chief))}</b>${esc(t('ld_h_' + chief))} ${esc(t('ld_spy', { n: l.spot }))}</small>${flag(c, x.foe)}${score}</div><div class="ldlanes">${lanes}</div><div class="ldpool">${pool}</div>`
    + `<div class="aims"><button class="war" data-cmd="${esc(JSON.stringify({ t: 'lead', act: 'fight', lanes: draft }))}" ${all ? '' : 'disabled'}>${c.icon('Swords')}<span>${esc(t('ld_go'))}<small>${esc(t(all ? 'ld_go_s' : 'ld_go_no'))}</small></span></button></div><p class="hint">${esc(t('ld_note'))}</p></div>`;
}
