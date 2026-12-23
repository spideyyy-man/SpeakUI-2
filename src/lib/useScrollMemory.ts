import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** How far down each visited page was, by history entry. */
const positions = new Map<string, number>();
const WAIT_MS = 4000;

/** A new section opens at its top; Back and Forward return to where the reader was, once the page is long enough. */
export function useScrollMemory(section: string) {
  const { key } = useLocation();
  const arrival = useNavigationType();
  const current = useRef({ key, section });
  const restoring = useRef(false);

  // Before the browser can report the new page's own scrolling under the old page's name.
  useLayoutEffect(() => {
    // A filter replaces the entry without moving the page.
    if (current.current.section === section && current.current.key !== key) positions.set(key, window.scrollY);
    current.current = { key, section };
  }, [key, section]);

  useEffect(() => {
    // The browser's own attempt comes before a list has loaded.
    window.history.scrollRestoration = 'manual';
    const remember = () => {
      if (!restoring.current) positions.set(current.current.key, window.scrollY);
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  useEffect(() => {
    const target = arrival === 'POP' ? (positions.get(key) ?? 0) : 0;
    if (target === 0) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const until = Date.now() + WAIT_MS;
    let timer = 0;
    const stop = () => {
      restoring.current = false;
      window.clearTimeout(timer);
      for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.removeEventListener(type, stop);
    };
    const attempt = () => {
      if (document.documentElement.scrollHeight - window.innerHeight >= target) {
        window.scrollTo({ top: target, behavior: 'instant' });
        stop();
      } else if (Date.now() < until) timer = window.setTimeout(attempt, 50);
      else stop();
    };
    restoring.current = true;
    // A reader who starts moving is not pulled back.
    for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(type, stop, { passive: true });
    attempt();
    return stop;
    // Only moving to another section counts: `key` and `arrival` also change with every filter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);
}
