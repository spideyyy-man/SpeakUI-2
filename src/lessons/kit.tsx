import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { StageProps } from './types';

/**
 * The wiring every stage needs: each beat passes once, the hint clears on a new beat, and "Show me" solves the task.
 * `solve` maps a task beat's id to the state change that shows its answer.
 */
export function useBeats({ beat, done, showMe }: Omit<StageProps, 'reducedMotion'>, solve: Record<string, () => void>) {
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const solvers = useRef(solve);
  solvers.current = solve;

  useEffect(() => setHint(''), [beat]);

  const pass = (outcome: string, note?: string) => {
    if (passed.current.has(beat)) return;
    passed.current.add(beat);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    const show = solvers.current[beat];
    if (showMe === 0 || !show) return;
    show();
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return { hint, setHint, pass, named: beat === 'name' || beat === 'use' || beat === 'save' };
}

/** The outline every drawing in a scene shares: spread it on an svg `<g>` or shape. */
export const ink = { stroke: '#101010', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** A yellow label the stage pins to part of the demo ("Primary", "Sidebar"…). */
export function Tag({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`pointer-events-none inline-flex items-center px-2 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] text-xs font-semibold whitespace-nowrap ${className}`}
    >
      {children}
    </motion.span>
  );
}

/** Controls that belong to the stage (Play, switches) rather than to the demo itself. */
export const stageBtn =
  'inline-flex items-center justify-center gap-2 px-4 min-h-[44px] border-2 border-[#F7F7F2] text-[#F7F7F2] text-sm font-semibold transition-colors hover:bg-[#F5E642] hover:text-[#101010] hover:border-[#F5E642] disabled:opacity-50';

export const stageToggle = (on: boolean, tone: Tone = 'ink') =>
  `px-4 min-h-[44px] text-sm font-semibold transition-colors ${
    tone === 'paper'
      ? on
        ? 'bg-[#101010] text-[#F5E642]'
        : 'text-[#101010] hover:bg-[#E8E8E2]'
      : on
        ? 'bg-[#F5E642] text-[#101010]'
        : 'text-[#F7F7F2] hover:bg-[#F7F7F2]/10'
  }`;

/** ink: on the black stage. paper: printed on a light specimen. */
export type Tone = 'ink' | 'paper';

/** A labelled range input in the stage's style. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  readout,
  tone = 'ink',
  className = '',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  readout?: string;
  tone?: Tone;
  className?: string;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={`w-full max-w-[360px] space-y-2 ${className}`}>
      <label htmlFor={id} className={`flex items-baseline justify-between gap-3 text-sm font-semibold ${tone === 'paper' ? 'text-[#101010]' : 'text-[#F7F7F2]'}`}>
        {label}
        {readout && <span className="font-mono tabular-nums">{readout}</span>}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--range-progress': `${pct}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

/** A named row of pressable options; one is on at a time. */
export function Toggles<T extends string>({
  label,
  options,
  value,
  onPick,
  tone = 'ink',
  className = '',
}: {
  label: string;
  options: ReadonlyArray<{ id: T; label: ReactNode }>;
  value: T | null;
  onPick: (id: T) => void;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`inline-flex flex-wrap justify-center border-2 ${tone === 'paper' ? 'border-[#101010]' : 'border-[#F7F7F2]'} ${className}`}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onPick(o.id)} className={stageToggle(value === o.id, tone)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** The stage's own feedback line, announced politely. */
export function Hint({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="m-0 min-h-[1.5rem] max-w-[46ch] text-center text-sm font-semibold text-[#F5E642]">
      {children}
    </p>
  );
}
