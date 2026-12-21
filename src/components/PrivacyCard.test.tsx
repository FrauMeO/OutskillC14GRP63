// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PrivacyCard from './PrivacyCard';
import { PRIVACY_CARD_LINES, hasSeenPrivacyCard, markPrivacyCardSeen } from '../lib/privacyCard';

vi.mock('react-router-dom', () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
const show = () => act(async () => root.render(<PrivacyCard />));
const card = () => host.querySelector('aside');

describe('the small privacy note', () => {
  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    localStorage.clear();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.restoreAllMocks();
  });

  it('tells a first-time visitor the facts and asks for nothing', async () => {
    await show();
    expect(card()?.querySelector('h2')?.textContent).toBe(PRIVACY_CARD_LINES[0]);
    const text = card()?.textContent?.replace(/\s+/g, ' ') ?? '';
    expect(text).toContain('No ads and no tracking tools, and our app sets no cookies of its own.');
    expect(text).toContain('After you log in, your browser keeps you signed in.');
    expect(text).toContain('Written reflections come from an AI called Claude, and they stay off until you say yes.');
    expect([...host.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Got it']);
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/privacy#browser');
  });

  it('is a small corner note, not a dialog that covers the page', async () => {
    await show();
    expect(host.querySelector('[role=dialog]')).toBeNull();
    expect(card()?.getAttribute('aria-modal')).toBeNull();
    expect(card()?.className).toContain('fixed');
    expect(card()?.className).toContain('sm:w-96');
    expect(card()?.className).not.toMatch(/inset-0|h-screen|min-h-screen/);
  });

  it('rotates the opening line', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    await show();
    expect(card()?.querySelector('h2')?.textContent).toBe(PRIVACY_CARD_LINES[3]);
  });

  it('closes on Got it and is remembered', async () => {
    await show();
    await act(async () => host.querySelector('button')?.click());
    expect(card()).toBeNull();
    expect(hasSeenPrivacyCard()).toBe(true);
  });

  it('does not show to someone who already closed it', async () => {
    markPrivacyCardSeen();
    await show();
    expect(card()).toBeNull();
  });
});
