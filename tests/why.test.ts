import { describe, expect, it } from 'vitest';
import { whySpot, whyText } from '../src/ui/why';

const b = (why: string | undefined, title: string, textContent: string) => ({ dataset: { why }, title, textContent });

describe('Grund am grauen Knopf', () => {
  it('nimmt den genauen Grund vor dem Tooltip und wiederholt nichts, was schon auf dem Knopf steht', () => {
    expect(whyText(b('Zu wenig Gold', 'Baut Panzer', 'Panzer'))).toBe('Zu wenig Gold');
    expect(whyText(b(undefined, 'Baut Panzer', 'Panzer'))).toBe('Baut Panzer');
    expect(whyText(b('Zu wenig Gold', '', 'Bauen Zu wenig Gold'))).toBe('');
    expect(whyText(b(undefined, '', 'Bauen'))).toBe('');
  });
  it('bleibt am Rand ganz im Bild und zeigt trotzdem auf den Knopf', () => {
    const top = whySpot({ left: 340, top: 10, bottom: 50, width: 44 }, 280, 60, 390, 844);
    expect(top.below).toBe(true);
    expect(top.x + 280).toBeLessThanOrEqual(382);
    expect(top.x + top.tip).toBeCloseTo(362, 0);
    const mid = whySpot({ left: 100, top: 400, bottom: 440, width: 100 }, 200, 60, 390, 844);
    expect(mid).toMatchObject({ below: false, y: 330, x: 50, tip: 100 });
  });
});
