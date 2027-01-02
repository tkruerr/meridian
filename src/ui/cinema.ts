// Filmbühne: Zwischensequenzen im Vollbild mit bewegtem Bild, Sprecher, Untertitel und Antworten. Die Karte steht so lange
// still und wird nicht gezeichnet. Ein Film liefert Einstellung für Einstellung (next), damit Antworten den Verlauf ändern.
// Liegt außerhalb von #ui, damit der Neuaufbau der Oberfläche die Szene nicht unterbricht.

import { audio, type Sfx } from './audio';
import { chapShort } from './chap';
import { FILM_K, filmGap, filmLevel } from './filmpace';
import { FilmSet, view, type Shot } from './filmset';
import { filmCue } from './cues';
import { t } from './i18n';
import { drawPeek, PEEK_IN, PEEK_ODDS, PEEK_REST, PEEK_STAY, peekable, peekAt, peekFound, type PeekId, peekPick } from './peek';
import { type Mood, sceneMood } from './score';
import { snap, snapParty } from './snaps';

export interface Pick { icon: string; /** Taste, die diese Antwort sofort wählt */ key?: string; svg?: string; label: string; sub?: string; cls?: string; off?: boolean; /** Fläche im Bild (x, y, Breite, Höhe der 1000 breiten Kulisse), die diese Antwort beim Antippen auslöst */ spot?: readonly [number, number, number, number]; /** nur im Bild, kein Knopf darunter */ bare?: boolean; go: () => void }
export interface Beat {
  tap?: boolean; // Auf den Augenblick kommt es an: Tippen irgendwo oder Leertaste wählt die erste Antwort
  shot: Shot; // gleiche Einstellung (dasselbe Objekt oder dieselbe Kulisse) läuft ohne Schnitt weiter
  chap?: string; // Ort und Datum oben links
  who?: { name: string; sub?: string; flag?: string; face?: string };
  text: string;
  talk?: boolean; // Figur im Bild spricht: Mund bewegt sich, solange der Text erscheint
  hint?: { face: string; text: string }; // Berater flüstert
  grip?: boolean; // am Handy bleibt der Ausschnitt nach der Antwort derselbe
  meter?: { label: string; v: number; text: string; delta?: number };
  title?: string; // große Überschrift
  picks?: Pick[];
  ms?: number; // läuft von selbst weiter
  hold?: boolean; // mit ms: Tippen überspringt nichts, hier heißt es zuschauen
  sound?: Sfx;
  score?: Mood; // Musik ab hier, sonst entscheidet die Kulisse
}
export interface Film { next: () => Beat | null; playable?: boolean }

const el = Object.assign(document.createElement('div'), { className: 'film', hidden: true });
el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
const set = new FilmSet(), still = matchMedia('(prefers-reduced-motion: reduce)');
const queue: Film[] = [];
let film: Film | null = null, beat: Beat | null = null, raf = 0, shotAt = 0, beatAt = 0, size = '', shown = 0, last = 0, cut = 0, lastEnd = -Infinity, back: Element | null = null;
let picked = false; // Die Entscheidung ist gefallen, „Später entscheiden“ entfällt
let spotN = 0, spots = '', grip = false; // Lage der Tippflächen über dem Bild
let guest: { id: PeekId; left: boolean; at: number; hit?: number } | null = null, guestAt = -Infinity, guestFilm: Film | null = null; // Zaungast am Bildrand (peek.ts)
let hooks = { open: () => {}, close: () => {}, icon: (_: string) => '' };
const CPS = 52, CUT_MS = 420;
const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function mountCinema(h: typeof hooks): void {
  hooks = h; document.body.append(el); let away = 0; // wer kurz woandershin schaut, verpasst nichts: Der Film hält so lange an
  document.addEventListener('visibilitychange', () => { const now = performance.now(); if (document.hidden) away = now; else if (away) { const d = now - away; away = 0; beatAt += d; shotAt += d; cut += d; last += d; } });
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (b?.disabled) return;
    if (b?.dataset.f === 'peek') return spotted();
    if (b?.dataset.pick) return choose(Number(b.dataset.pick));
    if (b?.dataset.f === 'skip') return skip();
    if (b?.dataset.f === 'later') return close();
    advance();
  });
  addEventListener('keydown', (e) => {
    if (!film || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopImmediatePropagation();
    if (e.key === 'Tab') return trap(e);
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement instanceof HTMLButtonElement && el.contains(document.activeElement)) return; // der Knopf selbst löst aus
    if (/^F\d+$/.test(e.key)) { e.preventDefault(); return; }
    if (e.repeat) return;
    const own = beat?.picks?.findIndex((p) => p.key === e.key) ?? -1; if (own >= 0) { e.preventDefault(); choose(own); return; }
    if (e.key === 'Escape') { e.preventDefault(); if (film.playable) close(); else skip(); }
    else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); advance(); }
    else if (e.key >= '1' && e.key <= '9') choose(Number(e.key) - 1);
  }, true);
}
export const filmOpen = (): boolean => !!film;
/** Was im Film gerade zu sehen ist: Kulisse oder Art der Einstellung. */
/** Name der Kulisse für Klang und Musik, wenn es mehrere Bilder gibt mit deren Kennung: 'midnight:3'. */
export function shotKey(x: Shot): string {
  if (x.k === 'scene') return x.kind;
  const o = x as unknown as Record<string, unknown>, id = ['id', 'op', 'act', 'what', 'how', 'n', 'page'].map((f) => o[f]).find((v) => typeof v === 'string' || typeof v === 'number');
  return id === undefined ? x.k : `${x.k}:${id}`;
}
export const filmKind = (): string => (beat ? shotKey(beat.shot) : '');
/** Millisekunden seit dem letzten Film; hält kurze Filme auf Abstand. */
export const sinceFilm = (): number => (film ? 0 : performance.now() - lastEnd);
export function playFilm(f: Film, first = false): void {
  if (film) { if (first) queue.unshift(f); else if (queue.length < 2) queue.push(f); return; }
  film = f; picked = grip = false; spotN = 0; back = document.activeElement; hooks.open(); document.body.classList.add('filming'); audio.play('curtain');
  el.setAttribute('aria-label', t('fm_label'));
  el.innerHTML = `<canvas></canvas><i class="bar"></i><i class="bar low"></i><span class="chap"></span><div class="tools"><button data-f="later">${esc(t('fm_later'))}</button><button data-f="skip">${hooks.icon('FastForward')}${esc(t('fm_skip'))}</button></div><h2></h2><div class="spots"><div></div><button class="peek" data-f="peek" tabindex="-1" aria-label="${esc(t('zg_who'))}" hidden></button></div><span class="found" role="status"></span><div class="fbox"></div>`;
  el.hidden = false; size = spots = ''; show(film.next());
  raf ||= requestAnimationFrame(loop);
}
export function stopFilms(): void { queue.length = 0; if (film) close(); }

const same = (a: Shot, b: Shot) => a === b || (a.k === b.k && a.k !== 'scene' && a.k !== 'globe') || (a.k === 'scene' && b.k === 'scene' && a.kind === b.kind);
function show(b: Beat | null): void {
  if (!b) return close();
  const now = performance.now();
  if (!beat || !same(beat.shot, b.shot)) { shotAt = now; cut = now; if (beat) set.clear(); }
  shown = still.matches || beat?.text === b.text ? b.text.length : 0; beat = b; beatAt = now;
  audio.setFilm(true, b.score ?? sceneMood(shotKey(b.shot)), b.shot.k === 'band');
  if (guest && !guest.hit) guest = null; if (guestFilm !== film && now - guestAt > PEEK_REST * 1000 && peekable(b) && Math.random() < PEEK_ODDS) { guest = { id: peekPick(Math.random), left: Math.random() < 0.5, at: now + PEEK_IN * 1000 }; guestAt = now; guestFilm = film; }
  if (b.sound) audio.play(filmCue(b.shot.k, b.sound, !!b.picks || (b.ms ?? 9999) < 3000));
  const photo = snap(b.shot); if (photo) { b.chap = photo; const f = snapParty(); if (f) queue.push(f); }
  const q = (s: string) => el.querySelector<HTMLElement>(s)!, m = b.meter, held = document.activeElement?.closest('.spots') ? document.activeElement.getAttribute('data-pick') : null;
  const chap = q('.chap'); chap.textContent = b.chap ?? ''; if (chap.scrollWidth > chap.clientWidth) chap.textContent = chapShort(b.chap ?? ''); // am Handy zählt der Spielstand mehr als das Datum
  q('h2').textContent = b.title ?? '';
  q('[data-f="later"]').hidden = !film!.playable || (picked && !b.picks); q('[data-f="skip"]').hidden = !!b.picks;
  if (b.picks) grip = !!b.grip || b.picks.some((p) => p.bare || p.cls === 'say' || (p.spot && p.cls?.startsWith('num'))); else if (b.grip) grip = true; // beim Tippen ins Bild springt der Ausschnitt am Handy nicht zwischen Zug und Antwort
  el.classList.toggle('steady', grip && !b.picks); el.classList.toggle('board', grip && (b.picks?.filter((p) => p.sub).length ?? 0) < 5); el.classList.toggle('left', grip && !b.picks && !b.title); el.classList.toggle('asking', !!b.picks); el.classList.toggle('silent', !b.text && !b.picks);
  q('.fbox').innerHTML = `${b.who ? `<div class="who">${b.who.face ?? ''}${b.who.flag ?? ''}<b>${esc(b.who.name)}</b>${b.who.sub ? `<small>${esc(b.who.sub)}</small>` : ''}</div>` : ''}
    <p class="line" aria-live="polite" aria-label="${esc(b.text)}"><span aria-hidden="true"></span><span class="rest" aria-hidden="true"></span></p>
    ${m ? `<div class="mood film-mood"><span>${esc(m.label)}</span><i style="--x:${Math.max(0, Math.min(100, m.v))}%"></i><b class="${m.delta ? (m.delta > 0 ? 'good' : 'bad') : ''}">${esc(m.text)}</b></div>` : ''}
    ${b.hint ? `<div class="whisper">${b.hint.face}<span>${esc(b.hint.text)}</span></div>` : ''}
    ${b.picks ? `<div class="fpicks">${b.picks.map((p, i) => p.bare ? '' : `<button data-pick="${i}" class="${p.cls ?? ''}" ${p.off ? 'disabled' : ''}>${p.svg ?? hooks.icon(p.icon)}<span><b>${esc(p.label)}</b>${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</span></button>`).join('')}</div>` : b.ms ? '' : `<small class="go">${esc(t(matchMedia('(pointer: coarse)').matches ? 'fm_tap' : 'fm_go'))}</small>`}`;
  q('.spots>div').innerHTML = (b.picks ?? []).map((p, i) => (p.spot && !p.off ? `<button data-pick="${i}" aria-label="${esc(p.label)}" ${p.bare ? '' : 'tabindex="-1"'} style="left:${p.spot[0]}px;top:${p.spot[1]}px;width:${p.spot[2]}px;height:${p.spot[3]}px"></button>` : '')).join('');
  const n = b.picks?.filter((p) => p.spot).length ?? 0; q('.spots').classList.toggle('new', n > 0 && !spotN); if (b.picks) spotN = n; // kurz aufleuchten: Hier kannst du tippen
  if (held) el.querySelector<HTMLElement>(`.spots [data-pick="${held}"]`)?.focus({ preventScroll: true });
  type(); if (!el.contains(document.activeElement)) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
}
function type(): void {
  const [a, b] = el.querySelectorAll<HTMLElement>('.line span'); if (!beat || !a) return;
  a.textContent = beat.text.slice(0, shown); b.textContent = beat.text.slice(shown); el.classList.toggle('typed', shown >= beat.text.length);
}
/** Der Zaungast ist entdeckt: Er freut sich, und der Film läuft weiter */
function spotted(): void {
  if (!guest || guest.hit) return; guest.hit = performance.now(); const x = peekFound(guest.id); audio.play(x.done ? 'triumph' : 'cheer'); const m = el.querySelector<HTMLElement>('.found'); if (!m) return;
  m.textContent = x.text; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on');
}
/** Weiter: erst den Text zu Ende zeigen, dann die nächste Einstellung. */
function advance(): void {
  if (!film || !beat) return;
  if (beat.tap && beat.picks) { if (performance.now() - beatAt > 600) choose(0); return; }
  if (beat.hold && beat.ms) return;
  if (shown < beat.text.length) { shown = beat.text.length; type(); return; }
  if (!beat.picks) show(film.next());
}
function choose(i: number): void {
  const p = beat?.picks?.[i]; if (!film || !p || p.off) return;
  const f = film; beat!.picks = undefined; picked = true; p.go(); if (film === f) show(f.next());
}
/** Bis zur nächsten Frage oder zum Schluss springen. */
function skip(): void {
  if (!film || beat?.picks) return;
  for (let i = 0; i < 40; i++) { const b = film.next(); if (!b) return close(); if (b.picks) { show(b); shown = b.text.length; type(); return; } }
  close();
}
function close(): void {
  film = beat = guest = null; audio.setFilm(false); set.clear(); lastEnd = performance.now(); const n = queue.shift();
  if (n) { playFilm(n); return; }
  cancelAnimationFrame(raf); raf = 0; el.hidden = true; el.innerHTML = ''; document.body.classList.remove('filming');
  if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
  hooks.close();
}
function trap(e: KeyboardEvent): void {
  const l = [...el.querySelectorAll<HTMLButtonElement>('button:not([hidden]):not(:disabled):not([tabindex="-1"])')]; if (!l.length) return;
  const i = l.indexOf(document.activeElement as HTMLButtonElement); e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
}
function loop(now: number): void {
  raf = requestAnimationFrame(loop);
  if (!beat || now - last < 30) return;
  filmGap(now - last); const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const cv = el.querySelector('canvas')!, w = cv.clientWidth, h = cv.clientHeight, k = Math.min(FILM_K[filmLevel()], window.devicePixelRatio || 1); if (!w || !h) return;
  if (size !== `${w}x${h}x${k}`) { size = `${w}x${h}x${k}`; cv.width = Math.round(w * k); cv.height = Math.round(h * k); set.clear(); spots = ''; const l = el.querySelector<HTMLElement>('.spots')!; l.style.top = `${cv.offsetTop}px`; l.style.left = `${cv.offsetLeft}px`; l.style.width = `${w}px`; l.style.height = `${h}px`; }
  if (shown < beat.text.length && now - beatAt > 250) { const was = shown | 0; shown = Math.min(beat.text.length, shown + dt * CPS); if ((shown | 0) !== was) { shown |= 0; if (shown <= was) shown = was + 1; type(); if (beat.talk && shown % 3 === 0) audio.play('voice'); } }
  if (beat.picks?.some((p) => p.spot)) { const [z, x, y] = view(w, h, still.matches ? 6 : Math.max(0, now - shotAt) / 1000), m = `matrix(${z.toFixed(3)},0,0,${z.toFixed(3)},${x.toFixed(1)},${y.toFixed(1)})`; if (m !== spots) el.querySelector<HTMLElement>('.spots>div')!.style.transform = spots = m; }
  const c = cv.getContext('2d')!; set.paint(c, beat.shot, { t: Math.max(0, now - shotAt) / 1000, b: Math.max(0, now - beatAt) / 1000, talk: !!beat.talk && shown < beat.text.length, w, h, k, still: still.matches });
  const pb = el.querySelector<HTMLElement>('.peek')!; if (guest) {
    const u = (now - guest.at) / 1000, hit = guest.hit ? (now - guest.hit) / 1000 : undefined, on = u > 0 && u < PEEK_STAY && !guest.hit;
    if (on === pb.hidden) { pb.hidden = !on; const a = peekAt(w, h, guest.left), r = 46 * a.k; Object.assign(pb.style, { left: `${a.x - r}px`, top: `${a.y - r}px`, width: `${2 * r}px`, height: `${2 * r}px` }); }
    if (hit !== undefined ? hit > 1.4 : u > PEEK_STAY) guest = null; else if (u > 0) { c.setTransform(k, 0, 0, k, 0, 0); drawPeek(c, guest.id, w, h, guest.left, u, hit); }
  } else if (!pb.hidden) pb.hidden = true;
  const dark = 1 - (now - cut) / CUT_MS; if (dark > 0 && !still.matches) { c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = `rgba(5,9,18,${dark})`; c.fillRect(0, 0, w, h); }
  if (beat.ms && now - beatAt > beat.ms) show(film!.next());
}
