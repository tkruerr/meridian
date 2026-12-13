import { createElement, Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar } from 'lucide';
import { loadScenario } from './data/scenario';
import { MapView, armyPos, CELL } from './render/map';
import { applyCommand, atWar, canDeclareWar, createGame, dateOf, hasTruce, recruitCost, tick, type GameEvent, type GameState } from './sim';
import { initI18n, lang, setLang, t } from './ui/i18n';

const SPEEDS = [0, 1, 3, 8, 20]; // Spieltage pro Sekunde
const ICONS = { Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar };
const icon = (n: keyof typeof ICONS) => { const e = createElement(ICONS[n]); e.setAttribute('class', 'i'); return e.outerHTML; };
const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (v: number) => {
  const a = Math.abs(v);
  const loc = lang() === 'de' ? 'de-DE' : 'en-US';
  if (a >= 1e9) return (v / 1e9).toLocaleString(loc, { maximumFractionDigits: 1 }) + (lang() === 'de' ? ' Mrd.' : 'B');
  if (a >= 1e6) return (v / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 }) + (lang() === 'de' ? ' Mio.' : 'M');
  if (a >= 1e4) return Math.round(v / 1e3).toLocaleString(loc) + (lang() === 'de' ? ' Tsd.' : 'k');
  return v.toLocaleString(loc, { maximumFractionDigits: a < 10 ? 1 : 0 });
};
const rgb = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`;

let s: GameState;
const view = new MapView();
let speed = 0;
let lastSpeed = 2;
let started = false;
const selected = new Set<number>();
const log: { day: number; key: string; ids: Record<string, number>; cls: string }[] = [];
let gameOver = false;
// Solange eine Maustaste auf der Oberfläche gedrückt ist, wird sie nicht neu aufgebaut,
// sonst verschwindet der Knopf zwischen Drücken und Loslassen und der Klick geht verloren.
let uiHeld = false;
let pending: '' | 'dynamic' | 'full' = '';
const offers = new Set<number>();
const ui = document.getElementById('ui')!;

async function boot() {
  initI18n();
  document.documentElement.lang = lang();
  const scn = await loadScenario('modern');
  s = createGame(scn, (Date.now() % 1e9) | 0);
  await view.init(document.getElementById('map')!, s);
  bindInput();
  render();
  let acc = 0, last = performance.now();
  view.app.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (started && speed > 0) {
      acc += dt * SPEEDS[speed];
      let steps = 0;
      while (acc >= 1 && steps < 4) {
        tick(s);
        handleEvents(s.events);
        acc -= 1;
        steps++;
      }
      if (steps === 4) acc = 0;
      if (steps) renderDynamic();
    }
    view.update(s, selected);
  });
}

function name(id: number) { return s.countries[id]?.name[lang()] ?? '?'; }

function handleEvents(evs: GameEvent[]) {
  const p = s.player;
  for (const e of evs) {
    let key = '', cls = '';
    let ids: Record<string, number> = {};
    switch (e.type) {
      case 'war': key = 'ev_war'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'bad' : ''; break;
      case 'peace': key = 'ev_peace'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'good' : ''; offers.delete(e.a === p ? e.b : e.a); break;
      case 'capital': key = 'ev_capital'; ids = { by: e.by, c: e.country }; cls = e.country === p ? 'bad' : e.by === p ? 'good' : ''; break;
      case 'eliminated':
        key = 'ev_eliminated'; ids = { c: e.country }; cls = e.country === p ? 'bad' : '';
        offers.delete(e.country);
        if (p >= 0 && e.country === p) { gameOver = true; speed = 0; selected.clear(); }
        break;
      case 'peaceOffer': if (e.to === p) offers.add(e.from); break;
      case 'peaceRejected': if (e.from === p || e.to === p) { key = 'ev_peaceRejected'; ids = { from: e.from, to: e.to }; } break;
      case 'armyDestroyed': if (e.owner === p) { key = 'ev_armyDestroyed'; cls = 'bad'; selected.delete(e.armyId); } break;
      case 'recruitFailed': key = 'ev_recruitFailed_' + e.reason; cls = 'bad'; break;
      case 'noPath': if (e.owner === p) { key = 'ev_noPath'; cls = 'bad'; } break;
    }
    if (!key) continue;
    if (p >= 0 && !cls && !['war', 'peace', 'capital', 'eliminated'].includes(e.type)) continue;
    log.unshift({ day: s.day, key, ids, cls });
  }
  log.length = Math.min(log.length, 60);
  if (evs.length) render();
}

function bindInput() {
  let downAt: { x: number; y: number } | null = null;
  const el = view.app.canvas;
  el.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  el.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    const r = el.getBoundingClientRect();
    onTap(e.clientX - r.left, e.clientY - r.top, e.shiftKey);
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (gameOver) return;
    if (e.code === 'Space') { e.preventDefault(); setSpeed(speed ? 0 : lastSpeed); }
    else if (e.key >= '1' && e.key <= '4') setSpeed(Number(e.key));
    else if (e.key === 'Escape') { selected.clear(); render(); }
  });
  ui.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('button')) uiHeld = true; });
  const release = () => {
    if (!uiHeld) return;
    uiHeld = false;
    // erst nach dem click-Ereignis neu aufbauen
    setTimeout(() => {
      const p = pending;
      pending = '';
      if (p === 'full') render(); else if (p === 'dynamic') renderDynamic();
    }, 0);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  ui.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const a = b.dataset.a!, v = Number(b.dataset.v);
    act(a, v);
  });
}

function onTap(sx: number, sy: number, shift: boolean) {
  const cell = view.cellAt(s, sx, sy);
  // Armee in der Nähe?
  const p = view.viewport.toWorld(sx, sy);
  let hit = -1, best = Infinity;
  for (const a of s.armies) {
    if (a.owner !== s.player) continue;
    const [x, y] = armyPos(s, a.cell, a.next, a.progress, s.W);
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < Math.max(CELL * 1.6, 14 / view.viewport.scale.x) && d < best) { best = d; hit = a.id; }
  }
  if (hit >= 0) {
    if (!shift) selected.clear();
    if (selected.has(hit)) selected.delete(hit); else selected.add(hit);
    render();
    return;
  }
  if (cell < 0) return;
  const o = s.owner[cell];
  const neutral = o !== 0xffff && o !== s.player && !atWar(s, s.player, o);
  if (selected.size && started && !neutral) {
    applyCommand(s, s.player, { t: 'move', ids: [...selected], cell });
    handleEvents(s.events.splice(0));
    return;
  }
  view.selectedCountry = o === 0xffff ? -1 : o;
  view.invalidate();
  render();
}

function setSpeed(v: number) { speed = v; if (v) lastSpeed = v; render(); }

function act(a: string, v: number) {
  const p = s.player;
  switch (a) {
    case 'speed': if (gameOver) return; setSpeed(v); return;
    case 'spectate': gameOver = false; s.player = -1; selected.clear(); offers.clear(); view.selectedCountry = -1; view.invalidate(); setSpeed(2); return;
    case 'restart': location.reload(); return;
    case 'lang': setLang(lang() === 'de' ? 'en' : 'de'); document.documentElement.lang = lang(); view.invalidate(); break;
    case 'play': s.player = v; started = true; speed = 2; view.invalidate(); break;
    case 'watch': s.player = -1; started = true; speed = 2; break;
    case 'recruit': { const army = applyCommand(s, p, { t: 'recruit' }); if (army) { const last = s.armies[s.armies.length - 1]; selected.clear(); selected.add(last.id); } break; }
    case 'war': applyCommand(s, p, { t: 'declareWar', target: v }); view.invalidate(); break;
    case 'peace': applyCommand(s, p, { t: 'offerPeace', target: v }); break;
    case 'accept': applyCommand(s, p, { t: 'acceptPeace', target: v }); offers.delete(v); view.invalidate(); break;
    case 'reject': applyCommand(s, p, { t: 'rejectPeace', target: v }); offers.delete(v); break;
    case 'all': selected.clear(); for (const x of s.armies) if (x.owner === p) selected.add(x.id); break;
    case 'deselect': selected.clear(); break;
    case 'merge': applyCommand(s, p, { t: 'merge', ids: [...selected] }); pruneSel(); break;
    case 'split': for (const id of [...selected]) applyCommand(s, p, { t: 'split', id }); break;
    case 'disband': for (const id of [...selected]) applyCommand(s, p, { t: 'disband', id }); pruneSel(); break;
  }
  handleEvents(s.events.splice(0));
  render();
}

function pruneSel() { for (const id of [...selected]) if (!s.armies.some((a) => a.id === id)) selected.delete(id); }

// ---------- Oberfläche ----------

function render() {
  if (uiHeld) { pending = 'full'; return; }
  pruneSel();
  const parts: string[] = [];
  parts.push(`<div class="top">${topBar()}</div>`);
  if (!started) parts.push(startPanel());
  else {
    const side = sidePanel();
    if (side) parts.push(`<div class="side">${side}</div>`);
    for (const f of offers) parts.push(`<div class="offer">${esc(t('offer', { from: name(f) }))}<button data-a="accept" data-v="${f}">${icon('Handshake')}${esc(t('accept'))}</button><button data-a="reject" data-v="${f}">${esc(t('reject'))}</button></div>`);
    if (log.length) parts.push(`<div class="log">${log.slice(0, 30).map((l) => `<p class="${l.cls}"><span class="d">${esc(dateOf(s, l.day))}</span>${esc(logText(l))}</p>`).join('')}</div>`);
    if (gameOver) parts.push(`<div class="start over" role="dialog"><h1>${esc(t('overTitle'))}</h1><p>${esc(t('overText', { name: name(s.player), date: dateOf(s) }))}</p>
      <div class="row"><button data-a="spectate">${esc(t('overWatch'))}</button><button data-a="restart" aria-pressed="true">${icon('Play')}${esc(t('overRestart'))}</button></div></div>`);
  }
  ui.innerHTML = parts.join('');
}

function logText(l: (typeof log)[number]): string {
  const o: Record<string, string> = {};
  for (const k in l.ids) o[k] = name(l.ids[k]);
  return t(l.key, o);
}

/** Aktualisiert Leiste und Seitenpanel, aber nur, wenn sich ihr Inhalt wirklich geändert hat. */
function renderDynamic() {
  if (uiHeld) { if (!pending) pending = 'dynamic'; return; }
  pruneSel();
  const top = ui.querySelector('.top');
  if (top) { const h = topBar(); if (top.getAttribute('data-h') !== h) { top.innerHTML = h; top.setAttribute('data-h', h); } }
  const side = ui.querySelector('.side');
  if (side) { const h = sidePanel(); if (side.getAttribute('data-h') !== h) { side.innerHTML = h; side.setAttribute('data-h', h); } }
}

function topBar(): string {
  const p = s.player;
  const sp = SPEEDS.map((_, i) => { const tip = esc(i === 0 ? t('pauseKey') : t('speedKey', { n: i, days: SPEEDS[i] })); return `<button data-a="speed" data-v="${i}" aria-pressed="${speed === i}" title="${tip}" aria-label="${tip}">${i === 0 ? icon('Pause') : i === 1 ? icon('Play') + '1' : icon('FastForward') + i}</button>`; }).join('');
  let stats = '';
  if (p >= 0 && !s.countries[p].alive) {
    const c = s.countries[p];
    stats = `<span class="stat"><span class="flag" style="background:${rgb(c.color)}"></span><b>${esc(c.name[lang()])}</b> ✝</span>`;
  } else if (p >= 0) {
    const c = s.countries[p], st = s.stats[p];
    const armyBtn = c.alive && st.armies > 0
      ? `<button class="stat" data-a="all" title="${esc(t('selectAll'))}" aria-label="${esc(t('selectAll'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b></button>`
      : `<span class="stat" title="${esc(t('army'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b></span>`;
    stats = `<span class="stat"><span class="flag" style="background:${rgb(c.color)}"></span><b>${esc(c.name[lang()])}</b></span>
      <span class="stat" title="${esc(t('gold'))}">${icon('Coins')}<b>${fmt(c.treasury)}</b> (${st.income - st.upkeep >= 0 ? '+' : ''}${fmt(st.income - st.upkeep)})</span>
      <span class="stat" title="${esc(t('manpower'))}">${icon('Users')}<b>${fmt(c.manpower)}</b></span>
      ${armyBtn}`;
  } else stats = `<span class="stat"><b>meridian</b></span>`;
  return `${stats}<span class="grow"></span><span class="stat">${icon('Calendar')}${esc(dateOf(s))}</span>
    <span class="speed">${sp}</span><button data-a="lang">${icon('Languages')}${esc(t('lang'))}</button>`;
}

function startPanel(): string {
  const c = view.selectedCountry;
  return `<div class="start"><h1>meridian</h1><p>${esc(t('pick'))}</p>
    ${c >= 0 ? `<div class="row"><button data-a="play" data-v="${c}" aria-pressed="true">${icon('Play')}${esc(t('play', { name: name(c) }))}</button></div>` : ''}
    <div class="row"><button data-a="watch">${esc(t('watch'))}</button></div><p class="hint">${esc(t('help'))}</p></div>`;
}

function sidePanel(): string {
  const p = s.player;
  const out: string[] = [];
  if (gameOver) return '';
  const list = s.armies.filter((a) => selected.has(a.id));
  if (list.length && p >= 0) {
    const men = list.reduce((x, a) => x + a.strength, 0);
    out.push(`<h2>${icon('Shield')}${esc(t('armies', { n: list.length, men: fmt(men) }))}</h2><p class="hint">${esc(t('armyHint'))}</p>
      <div class="row"><button data-a="merge" ${list.length < 2 ? 'disabled' : ''}>${esc(t('merge'))}</button><button data-a="split">${esc(t('split'))}</button><button data-a="disband">${esc(t('disband'))}</button><button data-a="deselect">${esc(t('deselect'))}</button></div>`);
  }
  const c = view.selectedCountry;
  if (c >= 0) {
    const k = s.countries[c], st = s.stats[c];
    out.push(`<h2><span class="flag" style="width:16px;height:16px;border-radius:3px;background:${rgb(k.color)}"></span>${esc(k.name[lang()])}</h2>
      <dl><dt>${esc(t('pop'))}</dt><dd>${fmt(st.pop)}</dd>
      <dt>${esc(t('cells'))}</dt><dd>${fmt(st.area)} ${esc(t('area'))}</dd>
      <dt>${esc(t('income'))}</dt><dd>${fmt(st.income)}</dd>
      <dt>${esc(t('army'))}</dt><dd>${fmt(st.armyStrength)}</dd>
      <dt>${esc(t('tech'))}</dt><dd>${k.tech.toFixed(2)}</dd>
      ${c === p ? '' : p >= 0 && atWar(s, p, c) ? `<dt>${esc(t('atWar'))}</dt><dd>⚔</dd>` : p >= 0 && hasTruce(s, p, c) ? `<dt>${esc(t('truce'))}</dt><dd>✓</dd>` : ''}</dl>`);
    if (started && p >= 0) {
      if (c === p) out.push(`<div class="row"><button data-a="recruit">${icon('Plus')}${esc(t('recruit', { cost: fmt(recruitCost(s, p)) }))}</button><button data-a="all">${esc(t('selectAll'))}</button></div>`);
      else if (atWar(s, p, c)) out.push(`<div class="row"><button data-a="peace" data-v="${c}">${icon('Handshake')}${esc(t('peace'))}</button></div>`);
      else out.push(`<div class="row"><button class="war" data-a="war" data-v="${c}" ${canDeclareWar(s, p, c) ? '' : 'disabled'}>${icon('Swords')}${esc(t('declare'))}</button></div>`);
    }
  } else if (started && p >= 0 && !selected.size) {
    out.push(`<div class="row"><button data-a="recruit">${icon('Plus')}${esc(t('recruit', { cost: fmt(recruitCost(s, p)) }))}</button><button data-a="all">${esc(t('selectAll'))}</button></div><p class="hint">${esc(t('help'))}</p>`);
  }
  return out.join('');
}

boot().catch((e) => { ui.innerHTML = `<p id="loading">${esc(e?.message ?? e)}</p>`; console.error(e); });
