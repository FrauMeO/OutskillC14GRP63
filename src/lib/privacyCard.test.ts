import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  PRIVACY_CARD_KEY,
  PRIVACY_CARD_LINES,
  PRIVACY_CARD_VERSION,
  hasSeenPrivacyCard,
  markPrivacyCardSeen,
  parseSeen,
  pickPrivacyLine,
} from './privacyCard';
import { findBannedWords, visibleStrings } from './publicCopy';

const root = join(__dirname, '..', '..');
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

describe('remembering that the privacy note was closed', () => {
  it('is not seen until the person closes it', () => {
    expect(parseSeen(null)).toBe(false);
    expect(parseSeen('')).toBe(false);
    expect(hasSeenPrivacyCard(fakeStore())).toBe(false);
    expect(hasSeenPrivacyCard(null)).toBe(false);
  });

  it('saves the version and the time, and reads it back', () => {
    const store = fakeStore();
    markPrivacyCardSeen(new Date('2026-12-14T15:00:00.000Z'), store);
    expect(JSON.parse(store.data.get(PRIVACY_CARD_KEY)!)).toEqual({ v: PRIVACY_CARD_VERSION, at: '2026-12-14T15:00:00.000Z' });
    expect(hasSeenPrivacyCard(store)).toBe(true);
  });

  it('shows the note again when the entry is damaged or is for older facts', () => {
    expect(parseSeen('not json')).toBe(false);
    expect(parseSeen('null')).toBe(false);
    expect(parseSeen('{}')).toBe(false);
    expect(parseSeen(JSON.stringify({ v: PRIVACY_CARD_VERSION - 1, at: 'x' }))).toBe(false);
  });

  it('does not throw when the browser refuses storage', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(hasSeenPrivacyCard(blocked)).toBe(false);
    expect(() => markPrivacyCardSeen(new Date(), blocked)).not.toThrow();
  });
});

describe("the note's rotating opening line", () => {
  it('has six different lines', () => {
    expect(PRIVACY_CARD_LINES).toHaveLength(6);
    expect(new Set(PRIVACY_CARD_LINES).size).toBe(6);
    expect(PRIVACY_CARD_LINES[0]).toBe('Nothing to accept here.');
  });

  it('can pick every line and never falls off either end', () => {
    PRIVACY_CARD_LINES.forEach((line, i) => expect(pickPrivacyLine(i / 6)).toBe(line));
    expect(pickPrivacyLine(0.9999)).toBe(PRIVACY_CARD_LINES[5]);
    expect(pickPrivacyLine(1)).toBe(PRIVACY_CARD_LINES[5]);
    expect(pickPrivacyLine(-1)).toBe(PRIVACY_CARD_LINES[0]);
  });

  it('follows the public word rules, in the lines and in the note itself', () => {
    for (const line of PRIVACY_CARD_LINES) expect(findBannedWords(line), line).toEqual([]);
    for (const text of visibleStrings(read('src/components/PrivacyCard.tsx'))) expect(findBannedWords(text), text).toEqual([]);
  });
});

describe('what the note says matches what the app does', () => {
  it('the app still has no advertising, analytics or tracking package', () => {
    const deps = Object.keys(JSON.parse(read('package.json')).dependencies);
    expect(deps.filter((d) => /analytics|gtag|segment|posthog|pixel|sentry|hotjar|apollo|mixpanel|amplitude/i.test(d))).toEqual([]);
  });

  it('the privacy page says the same things, and that closing the note is remembered', () => {
    const privacy = read('src/pages/Privacy.tsx');
    expect(privacy).toContain('Our app does not set cookies of its own.');
    expect(privacy).toContain('does not contain advertising, analytics or tracking tools');
    expect(privacy).toContain('Claude, an AI model made by Anthropic');
    expect(privacy).toContain('If you close the small privacy note on our public pages');
  });

  it('is on every signed-out page', () => {
    expect(read('src/components/PublicLayout.tsx')).toContain('<PrivacyCard />');
  });
});
