// Kartenwiedergabe: Alle REPLAY_INTERVAL Tage wird eine verkleinerte Besitzkarte festgehalten (lauflängenkodiert),
// damit Rangliste und Endbildschirm zeigen können, wie sich die Welt verändert hat. Reine Beobachtung, kein Zufall.

import { NONE, type GameState } from './types';

export const REPLAY_INTERVAL = 120;
export const REPLAY_STEP = 5; // jede 5. Zelle in beide Richtungen

/** Ein Bild: Tag und Lauflängen „Code:Länge“ (Basis 36). Code 0 = Meer, 1 = herrenlos, sonst Land + 2. */
export interface ReplayFrame { day: number; w: number; h: number; codes: Uint16Array }

export function replayFrameAt(s: GameState): string {
  const w = Math.floor(s.W / REPLAY_STEP), h = Math.floor(s.H / REPLAY_STEP), off = Math.floor(REPLAY_STEP / 2);
  const parts: string[] = [];
  let cur = -1, run = 0;
  const flush = () => { if (run > 0) parts.push(run > 1 ? `${cur.toString(36)}:${run.toString(36)}` : cur.toString(36)); };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * REPLAY_STEP + off) * s.W + x * REPLAY_STEP + off;
      const code = s.terrain[i] === 0 ? 0 : s.owner[i] === NONE ? 1 : s.owner[i] + 2;
      if (code === cur) run++;
      else { flush(); cur = code; run = 1; }
    }
  }
  flush();
  return `${s.day};${w};${h};${parts.join(',')}`;
}

export function decodeReplayFrame(str: string): ReplayFrame {
  const [d, w, h, body] = str.split(';');
  const W = Number(w), H = Number(h);
  const codes = new Uint16Array(W * H);
  let k = 0;
  for (const p of body.split(',')) {
    const [c, n] = p.split(':');
    const code = parseInt(c, 36), len = n ? parseInt(n, 36) : 1;
    codes.fill(code, k, Math.min(codes.length, k + len));
    k += len;
  }
  return { day: Number(d), w: W, h: H, codes };
}

export function recordReplay(s: GameState): void {
  if (s.day !== 1 && s.day % REPLAY_INTERVAL !== 0) return;
  (s.replay ??= []).push(replayFrameAt(s));
}
