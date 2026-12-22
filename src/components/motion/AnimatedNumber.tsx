import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useSpeakMotionSafe } from '@/lib/motion';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Smooth zero-to-value animated numeric counter.
 * - Starts from 0 once the element becomes visible
 * - Uses smooth cubic ease-out
 * - Formats integers, decimals, and suffixes cleanly with tabular-nums
 * - Never replays unnecessarily for the same value; respects reduced-motion
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 820,
  reducedMotion: userReducedPref = false,
  className = '',
}: AnimatedNumberProps) {
  const reducedMotion = useSpeakMotionSafe(userReducedPref);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const animatedTargetRef = useRef<number | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(() => (reducedMotion ? value : 0));

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(value);
      animatedTargetRef.current = value;
      return;
    }

    if (!isInView) return;
    if (animatedTargetRef.current === value) return;

    const from = animatedTargetRef.current === null ? 0 : displayValue;
    const to = value;
    animatedTargetRef.current = value;

    if (from === to) {
      setDisplayValue(to);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth exponential/cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;
      setDisplayValue(progress >= 1 ? to : current);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isInView, reducedMotion, durationMs]);

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(decimals > 0 ? Number(displayValue.toFixed(decimals)) : Math.round(displayValue));

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
