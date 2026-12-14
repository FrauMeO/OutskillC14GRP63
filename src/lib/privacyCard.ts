// The small privacy note on the signed-out pages (src/components/PrivacyCard.tsx).
// Build Your Pillars sets no cookies of its own and has no advertising, analytics or tracking
// tools (see /privacy, "Cookies and browser storage"), so the note asks for nothing: it tells
// people that, and says the AI reflections stay off until they say yes. Pure rules plus guarded
// storage. Closing the note is remembered in this browser only: `byp.privacyCard` = {v, at}.
// `v` is the version of the note's facts. Bump PRIVACY_CARD_VERSION when they change, and the
// note is shown once more.

export const PRIVACY_CARD_KEY = 'byp.privacyCard';
export const PRIVACY_CARD_VERSION = 1;

type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function parseSeen(raw: string | null | undefined, version = PRIVACY_CARD_VERSION): boolean {
  if (!raw) return false;
  try {
    const r = JSON.parse(raw) as { v?: unknown } | null;
    return !!r && typeof r === 'object' && r.v === version;
  } catch {
    return false;
  }
}

function defaultStore(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function hasSeenPrivacyCard(store: Store | null = defaultStore()): boolean {
  try {
    return parseSeen(store?.getItem(PRIVACY_CARD_KEY));
  } catch {
    return false;
  }
}

export function markPrivacyCardSeen(now: Date = new Date(), store: Store | null = defaultStore()): void {
  try {
    store?.setItem(PRIVACY_CARD_KEY, JSON.stringify({ v: PRIVACY_CARD_VERSION, at: now.toISOString() }));
  } catch {
    /* storage refused: the note is closed for this page only */
  }
}

// The opening line rotates (Miah, 2026-12-14). These are gentle jokes only: every fact a person
// relies on sits in the fixed text below the line.
export const PRIVACY_CARD_LINES = [
  'Nothing to accept here.',
  'Your browser can relax.',
  'This is the whole cookie notice.',
  'No cookies were baked for this page.',
  'A quiet place, kept quiet.',
  'We saved you a click. There is nothing to click.',
] as const;

// `random` is a number from 0 up to, not including, 1.
export function pickPrivacyLine(random: number, lines: readonly string[] = PRIVACY_CARD_LINES): string {
  const i = Math.min(lines.length - 1, Math.max(0, Math.floor(random * lines.length)));
  return lines[i] ?? '';
}
