import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { hasSeenPrivacyCard, markPrivacyCardSeen, pickPrivacyLine } from '../lib/privacyCard';

// A small corner note on the signed-out pages. It is not a dialog: it never takes focus, never
// covers the page and asks for nothing, because there is nothing to consent to here.
// Nothing renders during prerender or before the browser is read, so the static HTML and the
// rotating line can never disagree.
export default function PrivacyCard() {
  const [line, setLine] = useState<string | null>(null);

  useEffect(() => {
    if (!hasSeenPrivacyCard()) setLine(pickPrivacyLine(Math.random()));
  }, []);

  if (line === null) return null;

  const close = () => {
    markPrivacyCardSeen();
    setLine(null);
  };

  return (
    <aside
      aria-labelledby="privacy-card-title"
      className="fixed inset-x-3 bottom-3 z-20 max-h-[80vh] overflow-y-auto rounded-xl border border-line bg-white p-3 text-base text-spruce shadow-lg sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-96 sm:p-4"
    >
      <h2 id="privacy-card-title" className="font-display text-lg font-bold leading-snug sm:text-xl">
        {line}
      </h2>
      <p className="mt-2">
        No ads and no tracking tools, and our app sets no cookies of its own. After you log in, your browser keeps you signed in.
        Written reflections come from an AI called Claude, and they stay off until you say yes.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <button
          type="button"
          onClick={close}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-spruce px-5 font-semibold text-mist hover:bg-spruce-soft"
        >
          Got it
        </button>
        <Link to="/privacy#browser" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          Read the details
        </Link>
      </div>
    </aside>
  );
}
