import React from 'react';
import { motion } from 'framer-motion';
import { MOTION_TOKENS } from '@/lib/motion';

/**
 * SpeakUI Wordmark & Geometric Interface Symbol
 * Avoids speech bubbles, microphones, or AI clichés:
 * Combines a crisp architectural UI frame bracket with an offset Signal Yellow (#F5E642) token block.
 */
export function SpeakUISymbol({
  size = 24,
  animated = false,
}: {
  size?: number;
  animated?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center shrink-0 select-none"
    >
      <span className="w-full h-full rounded-[3px] bg-[var(--ink-primary)] flex items-center justify-start pl-[18%]">
        <span className="w-[46%] h-[56%] border-l-2 border-y-2 border-[var(--bg-canvas)]" />
      </span>
      <motion.span
        initial={animated ? { y: -10, opacity: 0 } : false}
        animate={animated ? { y: 0, opacity: 1 } : undefined}
        transition={MOTION_TOKENS.drop}
        className="absolute -right-[2px] -top-[2px] w-[42%] h-[42%] bg-[#F5E642] border-[1.5px] border-[#101010]"
      />
    </span>
  );
}

export function SpeakUIWordmark({
  size = 'md',
  animated = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}) {
  const textClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl'
      : size === 'sm'
        ? 'text-base'
        : 'text-lg';
  const boxSize = size === 'lg' ? 28 : size === 'sm' ? 20 : 23;

  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <SpeakUISymbol size={boxSize} animated={animated} />
      <span
        className={`font-display font-bold tracking-[-0.04em] leading-none text-[var(--ink-primary)] inline-flex items-baseline ${textClass}`}
      >
        <span>Speak</span>
        <span className="inline-block px-1 py-0.5 ml-0.5 bg-[#F5E642] text-[#101010] text-[0.82em] font-mono font-semibold tracking-tight -translate-y-[1px] border border-[#101010] transition-transform duration-150 group-hover:translate-x-[1.5px]">
          UI
        </span>
      </span>
    </span>
  );
}

/**
 * Brand-specific Loading Pattern (Section 15):
 * A Signal Yellow marker aligns itself along a Near-Black structural baseline—no generic circular spinners.
 */
export function SpeakUILoader({ label = 'Aligning specimen…' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="py-16 flex flex-col items-center justify-center gap-3.5"
    >
      <div className="relative w-24 h-5 flex items-center justify-center">
        <div className="w-full h-[2px] bg-[var(--ink-primary)]" />
        <div className="absolute w-3.5 h-3.5 bg-[#F5E642] border-[1.5px] border-[#101010] animate-marker-align" />
      </div>
      <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
        {label}
      </span>
    </div>
  );
}
