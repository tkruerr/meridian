// Orden für Erfolge: Band je Thema, Metall nach Seltenheit, noch offene nur als dunkle Prägung.

import { poly, type Ctx } from '../render/scenes';
import { make } from './art';

const W = 46, H = 58, CX = 23, CY = 38;
type Metal = [light: string, mid: string, dark: string];
const GOLD: Metal = ['#fbe6a2', '#e0b03a', '#8a6420'], SILVER: Metal = ['#f3f5f7', '#a9b6c4', '#5f6d7d'], BRONZE: Metal = ['#f0c39a', '#b87a4a', '#6d4224'], BLANK: Metal = ['#33486a', '#24364f', '#17253a'];
const RARE = new Set(['warlord', 'empire', 'hannibal', 'legend', 'allTech', 'wonders', 'moon', 'emperor', 'oldEmpire', 'general', 'pacifist', 'tycoon', 'rich', 'southpole', 'giant']);
const COMMON = new Set(['firstBlood', 'conqueror', 'builder', 'scholar', 'trader', 'dictate', 'pocket', 'friend', 'overlord', 'admiral', 'tanks']);
/** Bandfarben je Symbol: Krieg rot, Wissen blau, Aufbau und Handel grün, Staat violett. */
const RIBBON: Record<string, [string, string]> = {
  swords: ['#a63a34', '#f4efe3'], flag: ['#a63a34', '#1b2a44'], medal: ['#7d2b33', '#e0b03a'], tank: ['#59663c', '#f4efe3'], plane: ['#4a7ea8', '#f4efe3'], ship: ['#23558a', '#f4efe3'],
  flask: ['#2f7f9c', '#f4efe3'], rocket: ['#4a4a92', '#e0b03a'], building: ['#3d7a5a', '#f4efe3'], trade: ['#3d7a5a', '#e0b03a'], coins: ['#8a6420', '#f4efe3'],
  handshake: ['#4a7ea8', '#e0b03a'], globe: ['#2f5f80', '#f4efe3'], star: ['#7a4f94', '#e0b03a'], crown: ['#7a4f94', '#f4efe3'], heart: ['#b0506a', '#f4efe3'], eye: ['#3b4252', '#a63a34'],
  anchor: ['#1f4f6b', '#e0b03a'], gear: ['#4b5563', '#e0b03a'], shield: ['#3f5c7a', '#f4efe3'], inf: ['#59663c', '#e0b03a'],
};

export function medalHtml(id: string, theme: string, symbol: string, on: boolean): string {
  const tier = RARE.has(id) ? 2 : COMMON.has(id) ? 0 : 1;
  return `<span class="medal ${on ? 'on' : ''}"><img alt="" src="${make(`medal${on ? theme : ''}${tier}${on}`, W, H, 2.5, (c) => draw(c, theme, tier, on))}">${symbol}</span>`;
}

function draw(c: Ctx, theme: string, tier: number, on: boolean): void {
  const [light, mid, dark] = on ? [BRONZE, SILVER, GOLD][tier] : BLANK, [r1, r2] = on ? RIBBON[theme] ?? RIBBON.medal : ['#1d2d45', '#263a57'];
  // Band, unten spitz zulaufend
  c.save(); c.beginPath(); c.moveTo(12, 0); c.lineTo(34, 0); c.lineTo(34, 16); c.lineTo(CX, 25); c.lineTo(12, 16); c.clip();
  c.fillStyle = r1; c.fillRect(12, 0, 22, 26); c.fillStyle = r2; c.fillRect(15, 0, 2.4, 26); c.fillRect(28.6, 0, 2.4, 26);
  if (tier === 2) c.fillRect(21.6, 0, 2.8, 26);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(CX, 0, 11, 26); c.restore();
  const metal = c.createLinearGradient(8, 22, 38, 54); metal.addColorStop(0, light); metal.addColorStop(0.5, mid); metal.addColorStop(1, dark);
  // Körper: Scheibe, achtstrahliger Stern oder Strahlenkranz
  c.fillStyle = metal;
  const n = [0, 8, 16][tier];
  if (n) {
    const p: number[] = [];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 14.5 : 19; p.push(CX + Math.cos(a) * r, CY + Math.sin(a) * r); }
    poly(c, ...p);
  } else { c.beginPath(); c.arc(CX, CY, 17, 0, 7); c.fill(); }
  c.beginPath(); c.arc(CX, 21.5, 2.6, 0, 7); c.fill();
  c.strokeStyle = dark; c.lineWidth = 1; c.beginPath(); c.arc(CX, CY, 13.6, 0, 7); c.stroke();
  c.fillStyle = on ? '#14213a' : '#111d30'; c.beginPath(); c.arc(CX, CY, 12.4, 0, 7); c.fill();
  c.strokeStyle = light; c.globalAlpha = on ? 0.9 : 0.35; c.lineWidth = 0.9; c.beginPath(); c.arc(CX, CY, 14.4, Math.PI * 0.95, Math.PI * 1.65); c.stroke(); c.globalAlpha = 1;
}
