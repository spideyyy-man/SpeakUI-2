import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useSpeakMotionSafe } from '@/lib/motion';

interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  startDelayMs?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Zero-layout-shift typewriter text reveal.
 * - Reserves exact wrapped geometry via an invisible clone so surrounding elements never shift
 * - Natural cadence with subtle pause at punctuation, no flickering, cursor fades cleanly on completion
 * - Exposes full text immediately to screen readers via aria-label and respects reduced motion
 */
export function TypewriterText({
  text,
  speedMs = 20,
  startDelayMs = 120,
  reducedMotion: userReducedPref = false,
  className = '',
}: TypewriterTextProps) {
  const reducedMotion = useSpeakMotionSafe(userReducedPref);
  const containerRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.25 });
  const completedTextRef = useRef<string | null>(null);
  const [visibleLength, setVisibleLength] = useState<number>(() =>
    reducedMotion ? text.length : 0
  );

  useEffect(() => {
    if (reducedMotion) {
      setVisibleLength(text.length);
      completedTextRef.current = text;
      return;
    }

    if (!isInView) return;
    if (completedTextRef.current === text) {
      setVisibleLength(text.length);
      return;
    }

    let cancelled = false;
    let timerId = 0;
    let idx = 0;
    setVisibleLength(0);

    const step = () => {
      if (cancelled) return;
      idx += 1;
      setVisibleLength(idx);
      if (idx >= text.length) {
        completedTextRef.current = text;
        return;
      }
      const ch = text[idx - 1] ?? '';
      const extraPause = ch === '—' || ch === '.' || ch === ',' ? speedMs * 2.2 : 0;
      timerId = window.setTimeout(step, speedMs + extraPause);
    };

    timerId = window.setTimeout(step, startDelayMs);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [text, isInView, reducedMotion, speedMs, startDelayMs]);

  const isTyping = !reducedMotion && isInView && visibleLength < text.length;

  return (
    <span ref={containerRef} className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      {/* Reserve exact final wrapped dimensions — guarantees zero CLS */}
      <span aria-hidden="true" className="invisible select-none">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {text.slice(0, visibleLength)}
        {isTyping && (
          <span className="inline-block w-[2px] h-[0.95em] ml-[2px] align-[-0.12em] bg-[var(--ink-primary)]" />
        )}
      </span>
    </span>
  );
}
