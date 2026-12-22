import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { PlaygroundProperties } from '@shared/types';

export function MotionPhysicsLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'hover');
  const [replayKey, setReplayKey] = useState(0);
  const [springTarget, setSpringTarget] = useState<'left' | 'center' | 'right'>('right');
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepDir, setStepDir] = useState(1);
  const [morphTab, setMorphTab] = useState(0);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [progressPct, setProgressPct] = useState(65);

  const copyTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0, spotX: 50, spotY: 50 });

  // Clean up micro-interaction timers across rapid clicks and unmount (Fixes Audit B.10!)
  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (specimen === 'easing') {
    const curveType = String(props.curveType ?? 'expo-out');
    const durationMs = Math.min(Math.max(Number(props.durationMs ?? 650), 200), 1500);
    const travelDistance = Math.min(Math.max(Number(props.travelDistance ?? 220), 100), 280);
    const compareLinear = props.compareLinear !== false;

    const bezierMap: Record<
      string,
      { css: string; path: string; tuple: [number, number, number, number] }
    > = {
      'expo-out': {
        css: 'cubic-bezier(0.22, 1, 0.36, 1)',
        path: 'M 10 90 C 32 10, 46 10, 90 10',
        tuple: [0.22, 1, 0.36, 1],
      },
      'in-out': {
        css: 'cubic-bezier(0.65, 0, 0.35, 1)',
        path: 'M 10 90 C 62 90, 38 10, 90 10',
        tuple: [0.65, 0, 0.35, 1],
      },
      overshoot: {
        css: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        path: 'M 10 90 C 37 -15, 61 10, 90 10',
        tuple: [0.34, 1.56, 0.64, 1],
      },
      linear: {
        css: 'linear',
        path: 'M 10 90 L 90 10',
        tuple: [0, 0, 1, 1],
      },
    };
    const activeCurve = bezierMap[curveType] ?? bezierMap['expo-out']!;

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
            {activeCurve.css}
          </span>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
          >
            <Play className="w-3.5 h-3.5" />
            Replay Curve
          </button>
        </div>

        <div className="grid grid-cols-[100px_1fr] gap-4 items-center p-4 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)]">
          <svg
            viewBox="0 0 100 100"
            className="w-24 h-24 bg-[#101010] border border-[#101010] overflow-visible"
          >
            <line
              x1="10"
              y1="90"
              x2="90"
              y2="10"
              stroke="#A5A59D"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />
            <path
              d={activeCurve.path}
              fill="none"
              stroke="#F5E642"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <div className="space-y-4 overflow-hidden">
            <div>
              <div className="text-[11px] font-mono text-[var(--text-secondary)] mb-1.5">
                Active Curve ({durationMs}ms)
              </div>
              <div className="h-8 bg-[var(--bg-surface)] border border-[var(--ink-primary)] p-1 flex items-center">
                <motion.div
                  key={`active-${replayKey}-${curveType}-${durationMs}-${travelDistance}`}
                  initial={{ x: 0 }}
                  animate={{ x: Math.min(travelDistance, 195) }}
                  transition={{ duration: durationMs / 1000, ease: activeCurve.tuple }}
                  className="w-6 h-6 bg-[#F5E642] border border-[#101010]"
                />
              </div>
            </div>

            {compareLinear && (
              <div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)] mb-1.5">
                  Linear Reference
                </div>
                <div className="h-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1 flex items-center">
                  <motion.div
                    key={`linear-${replayKey}-${durationMs}-${travelDistance}`}
                    initial={{ x: 0 }}
                    animate={{ x: Math.min(travelDistance, 195) }}
                    transition={{ duration: durationMs / 1000, ease: 'linear' }}
                    className="w-6 h-6 bg-[var(--ink-primary)]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'stagger') {
    const staggerMs = Math.min(Math.max(Number(props.staggerMs ?? 45), 0), 150);
    const itemDurationMs = Math.min(Math.max(Number(props.itemDurationMs ?? 280), 120), 700);
    const offsetY = Math.min(Math.max(Number(props.offsetY ?? 14), 0), 36);
    const direction = String(props.direction ?? 'forward');

    const count = 6;
    const getDelay = (idx: number) => {
      if (direction === 'reverse') return ((count - 1 - idx) * staggerMs) / 1000;
      if (direction === 'center') return (Math.abs(idx - 2.5) * staggerMs) / 1000;
      return (idx * staggerMs) / 1000;
    };

    const totalBudgetMs = (count - 1) * staggerMs + itemDurationMs;

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
            Total sequence: <strong className="text-[var(--ink-primary)]">{totalBudgetMs}ms</strong>
          </span>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay Cascade
          </button>
        </div>

        <div
          key={`${replayKey}-${staggerMs}-${itemDurationMs}-${offsetY}-${direction}`}
          className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
        >
          {Array.from({ length: count }).map((_, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: offsetY }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: itemDurationMs / 1000,
                delay: getDelay(idx),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="p-3 bg-[var(--bg-elevated)] border border-[var(--ink-primary)]"
            >
              <span className="inline-block px-1.5 py-0.5 bg-[#F5E642] text-[#101010] font-mono text-[10px] font-semibold tabular-nums">
                +{Math.round(getDelay(idx) * 1000)}ms
              </span>
              <div className="text-xs font-bold mt-1.5">Item 0{idx + 1}</div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (specimen === 'spring') {
    const stiffness = Math.min(Math.max(Number(props.stiffness ?? 380), 80), 700);
    const damping = Math.min(Math.max(Number(props.damping ?? 28), 6), 60);
    const mass = Math.min(Math.max(Number(props.mass ?? 1), 0.5), 3);

    const targetX = springTarget === 'left' ? 0 : springTarget === 'center' ? 110 : 220;

    return (
      <div className="w-full max-w-md mx-auto space-y-5">
        <div className="flex items-center justify-center gap-2">
          {(['left', 'center', 'right'] as const).map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => setSpringTarget(pos)}
              className={`px-3.5 py-1.5 text-xs font-semibold capitalize border ${
                springTarget === pos
                  ? 'bg-[#101010] text-[#F5E642] border-[#101010]'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] border-[var(--border-subtle)]'
              }`}
            >
              Jump {pos}
            </button>
          ))}
        </div>

        <div className="p-4 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)]">
          <div className="w-[276px] mx-auto h-12 bg-[var(--bg-surface)] border border-[var(--ink-primary)] p-1.5 flex items-center">
            <motion.div
              animate={{ x: targetX }}
              transition={{ type: 'spring', stiffness, damping, mass }}
              className="w-11 h-9 bg-[#F5E642] text-[#101010] border-2 border-[#101010] flex items-center justify-center font-mono text-xs font-bold"
            >
              UI
            </motion.div>
          </div>
          <p className="text-center font-mono text-[11px] text-[var(--text-secondary)] mt-3 tabular-nums">
            stiffness: {stiffness} · damping: {damping} · mass: {mass}
          </p>
        </div>
      </div>
    );
  }

  if (specimen === 'micro') {
    const pressScale = Math.min(Math.max(Number(props.pressScale ?? 96), 88), 100) / 100;
    const feedbackDurationMs = Math.min(
      Math.max(Number(props.feedbackDurationMs ?? 1400), 500),
      3000
    );
    const accentTone = String(props.accentTone ?? 'yellow');
    const isInkAccent = accentTone === 'ink';

    const triggerCopy = () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      setCopied(true);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, feedbackDurationMs);
    };

    return (
      <div className="flex flex-wrap items-center justify-center gap-4 py-8">
        <motion.button
          type="button"
          whileTap={{ scale: pressScale }}
          onClick={triggerCopy}
          className={`inline-flex items-center gap-2.5 px-4 py-2.5 border-2 border-[var(--border-strong)] text-xs font-semibold min-w-[168px] justify-center min-h-[42px] transition-colors ${
            copied
              ? isInkAccent
                ? 'bg-[#101010] text-[#F5E642]'
                : 'bg-[#F5E642] text-[#101010]'
              : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              <span>Copied Token</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy CSS Snippet</span>
            </>
          )}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: pressScale }}
          onClick={() => setBookmarked((b) => !b)}
          aria-pressed={bookmarked}
          className={`inline-flex items-center gap-2 px-4 py-2.5 border-2 border-[var(--border-strong)] text-xs font-semibold min-h-[42px] transition-colors ${
            bookmarked
              ? isInkAccent
                ? 'bg-[#101010] text-[#F5E642]'
                : 'bg-[#F5E642] text-[#101010]'
              : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
          }`}
        >
          <Bookmark
            className="w-4 h-4"
            style={{ fill: bookmarked ? (isInkAccent ? '#F5E642' : '#101010') : 'none' }}
          />
          <span>{bookmarked ? 'Saved Reference' : 'Save Reference'}</span>
        </motion.button>
      </div>
    );
  }

  if (specimen === 'loading') {
    const loaderKind = String(props.loaderKind ?? 'shimmer');
    const cycleDurationMs = Math.min(Math.max(Number(props.cycleDurationMs ?? 1600), 600), 3000);
    const paused = Boolean(props.paused);
    const [localPaused, setLocalPaused] = useState<boolean | null>(null);
    const isPaused = localPaused ?? paused;

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            {isPaused ? 'Motion paused (static clarity)' : `Cycle: ${cycleDurationMs}ms`}
          </span>
          <button
            type="button"
            onClick={() => setLocalPaused(!isPaused)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-[var(--bg-elevated)] border border-[var(--ink-primary)]"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
        </div>

        <div className="p-5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] flex flex-col items-center justify-center min-h-[140px]">
          {loaderKind === 'progress' ? (
            <div className="w-full space-y-3">
              <div className="flex justify-between font-mono text-xs tabular-nums">
                <span>Indexing concepts</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-3 w-full bg-[var(--bg-surface)] overflow-hidden border border-[var(--ink-primary)]">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-[#F5E642] border-r border-[#101010] transition-[width] duration-300"
                />
              </div>
              <div className="flex gap-2 justify-end">
                {[25, 65, 100].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setProgressPct(v)}
                    className="px-2 py-1 text-[11px] font-mono bg-[var(--bg-canvas)] border border-[var(--ink-primary)]"
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
          ) : loaderKind === 'spinner' ? (
            <div className="relative w-24 h-6 flex items-center justify-center">
              <div className="w-full h-[2px] bg-[var(--ink-primary)]" />
              <div
                style={{
                  animationDuration: `${cycleDurationMs}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
                className="absolute w-4 h-4 bg-[#F5E642] border border-[#101010] animate-marker-align"
              />
            </div>
          ) : (
            <div className="w-full space-y-2.5">
              <div
                style={{
                  animationDuration: `${cycleDurationMs}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
                className="h-3.5 w-1/2 bg-[var(--bg-surface)] animate-pulse"
              />
              <div
                style={{
                  animationDuration: `${cycleDurationMs}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
                className="h-3 w-5/6 bg-[var(--bg-surface)] animate-pulse"
              />
              <div
                style={{
                  animationDuration: `${cycleDurationMs}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
                className="h-3 w-2/3 bg-[var(--bg-surface)] animate-pulse"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (specimen === 'view-transition') {
    const transitionPattern = String(props.transitionPattern ?? 'slide-x');
    const durationMs = Math.min(Math.max(Number(props.durationMs ?? 220), 80), 600);
    const distancePx = Math.min(Math.max(Number(props.distancePx ?? 18), 0), 40);

    const steps = [
      { title: '01 · Select Domain', body: 'Spatial direction matches forward/backward sequence progression.' },
      { title: '02 · Tune Controls', body: 'Short distances (12–20px) convey continuity without theatrical sweep.' },
      { title: '03 · Save Inventory', body: 'Stepping backward reverses the motion vector naturally.' },
    ];

    const initialProps =
      transitionPattern === 'crossfade'
        ? { opacity: 0 }
        : transitionPattern === 'depth'
          ? { opacity: 0, scale: 0.96 }
          : { opacity: 0, x: stepDir * distancePx };

    const exitProps =
      transitionPattern === 'crossfade'
        ? { opacity: 0 }
        : transitionPattern === 'depth'
          ? { opacity: 0, scale: 1.03 }
          : { opacity: 0, x: -stepDir * distancePx };

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        <div className="bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] p-5 min-h-[135px] overflow-hidden flex items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={stepIndex}
              initial={initialProps}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={exitProps}
              transition={{ duration: durationMs / 1000, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-1.5 w-full"
            >
              <span className="inline-block px-2 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] font-mono text-xs font-semibold">
                {steps[stepIndex]?.title}
              </span>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                {steps[stepIndex]?.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => {
              setStepDir(-1);
              setStepIndex((s) => Math.max(0, s - 1));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[var(--bg-elevated)] border border-[var(--ink-primary)] disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous
          </button>
          <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
            {stepIndex + 1} / {steps.length}
          </span>
          <button
            type="button"
            disabled={stepIndex === steps.length - 1}
            onClick={() => {
              setStepDir(1);
              setStepIndex((s) => Math.min(steps.length - 1, s + 1));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#101010] text-[#F5E642] font-semibold disabled:opacity-40"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (specimen === 'shared-morph') {
    const stiffness = Math.min(Math.max(Number(props.stiffness ?? 400), 150), 600);
    const damping = Math.min(Math.max(Number(props.damping ?? 30), 14), 50);
    const borderRadius = Math.min(Math.max(Number(props.borderRadius ?? 6), 0), 20);
    const items = ['Components', 'Motion', 'Optics', 'Layout'];

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        <div className="inline-flex p-1 bg-[var(--bg-surface)] border border-[var(--ink-primary)] gap-1">
          {items.map((label, idx) => {
            const active = morphTab === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setMorphTab(idx)}
                className="relative px-3 py-1.5 text-xs font-medium z-10"
              >
                {active && (
                  <motion.span
                    layoutId="shared-gliding-pill"
                    transition={{ type: 'spring', stiffness, damping }}
                    style={{ borderRadius: `${Math.max(borderRadius - 3, 0)}px` }}
                    className="absolute inset-0 bg-[#F5E642] border border-[#101010] -z-10"
                  />
                )}
                <span className={active ? 'text-[#101010] font-semibold' : 'text-[var(--text-secondary)]'}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[0, 1].map((idx) => {
            const isExpanded = expandedCard === idx;
            return (
              <motion.button
                layout
                key={idx}
                type="button"
                onClick={() => setExpandedCard(isExpanded ? null : idx)}
                transition={{ type: 'spring', stiffness, damping }}
                style={{ borderRadius: `${borderRadius}px` }}
                className={`p-3.5 text-left bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] ${
                  isExpanded ? 'col-span-2' : ''
                }`}
              >
                <motion.div layout="position" className="text-xs font-bold text-[var(--ink-primary)]">
                  Specimen 0{idx + 1} · {isExpanded ? 'Click to Collapse' : 'Click to Expand'}
                </motion.div>
                {isExpanded && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-[var(--text-secondary)] mt-2"
                  >
                    Shared FLIP layout interpolation smoothly morphs bounds from 1-column tile to 2-column detail panel.
                  </motion.p>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  if (specimen === 'magnetic') {
    const pullStrength = Math.min(Math.max(Number(props.pullStrength ?? 25), 0), 55) / 100;
    const showSpotlight = props.showSpotlight !== false;

    return (
      <div
        ref={stageRef}
        onMouseMove={(e) => {
          const rect = stageRef.current?.getBoundingClientRect();
          if (!rect) return;
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          setPointerOffset({
            x: Math.max(-14, Math.min(14, (e.clientX - cx) * pullStrength * 0.25)),
            y: Math.max(-14, Math.min(14, (e.clientY - cy) * pullStrength * 0.25)),
            spotX: ((e.clientX - rect.left) / rect.width) * 100,
            spotY: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        onMouseLeave={() => setPointerOffset({ x: 0, y: 0, spotX: 50, spotY: 50 })}
        style={{
          background: showSpotlight
            ? `radial-gradient(220px circle at ${pointerOffset.spotX}% ${pointerOffset.spotY}%, rgba(245, 230, 66, 0.35), transparent 70%)`
            : undefined,
        }}
        className="w-full max-w-md mx-auto h-[200px] border-2 border-[var(--ink-primary)] bg-[var(--bg-elevated)] flex flex-col items-center justify-center gap-3 select-none"
      >
        <motion.button
          type="button"
          animate={{ x: pointerOffset.x, y: pointerOffset.y }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#101010] text-[#F5E642] border-2 border-[#101010] text-sm font-semibold shadow-md"
        >
          <Sparkles className="w-4 h-4" />
          Move Pointer Around Stage
        </motion.button>
        <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
          Δx: {pointerOffset.x.toFixed(1)}px · Δy: {pointerOffset.y.toFixed(1)}px
        </span>
      </div>
    );
  }

  // Default: Hover Transitions Specimen
  const durationMs = Math.min(Math.max(Number(props.durationMs ?? 180), 50), 600);
  const liftPx = Math.min(Math.max(Number(props.liftPx ?? 3), 0), 10);
  const easingPreset = String(props.easingPreset ?? 'ease-out-expo');
  const borderGlow = props.borderGlow !== false;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const easingCss =
    easingPreset === 'linear'
      ? 'linear'
      : easingPreset === 'ease-in-out'
        ? 'cubic-bezier(0.65, 0, 0.35, 1)'
        : 'cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div className="w-full max-w-md mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 py-4">
      {[
        { title: 'Specimen Tile A', sub: 'Hover or focus to test lift & highlight' },
        { title: 'Specimen Tile B', sub: `${durationMs}ms · -${liftPx}px translateY` },
      ].map((card, idx) => {
        const active = hoveredIdx === idx;
        return (
          <button
            key={card.title}
            type="button"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            onFocus={() => setHoveredIdx(idx)}
            onBlur={() => setHoveredIdx(null)}
            style={{
              transform: active ? `translateY(-${liftPx}px)` : 'translateY(0px)',
              backgroundColor: active && borderGlow ? '#F5E642' : 'var(--bg-elevated)',
              color: active && borderGlow ? '#101010' : 'var(--ink-primary)',
              transition: `transform ${durationMs}ms ${easingCss}, background-color ${durationMs}ms ${easingCss}`,
            }}
            className="p-4 border-2 border-[var(--ink-primary)] text-left space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold">{card.title}</span>
              <ArrowRight
                style={{
                  transform: active ? 'translateX(3px)' : 'translateX(0px)',
                  transition: `transform ${durationMs}ms ${easingCss}`,
                }}
                className="w-4 h-4"
              />
            </div>
            <p className="text-xs opacity-80">{card.sub}</p>
          </button>
        );
      })}
    </div>
  );
}

export function ScrollSpatialLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'scroll');
  const [scrollRatio, setScrollRatio] = useState(0.35);
  const [cameraOverride, setCameraOverride] = useState<{ rx: number; rz: number } | null>(null);

  if (specimen === 'spatial-3d') {
    const cameraMode = String(props.cameraMode ?? 'perspective');
    const rotateX = cameraOverride?.rx ?? Number(props.rotateX ?? 24);
    const rotateZ = cameraOverride?.rz ?? Number(props.rotateZ ?? -22);
    const layerSpreadZ = Number(props.layerSpreadZ ?? 34);

    const isFlat = cameraMode === 'flat';
    const rx = isFlat ? 0 : rotateX;
    const rz = isFlat ? 0 : rotateZ;
    const spread = isFlat ? 0 : layerSpreadZ;

    const layers = [
      { name: '03 · Signal Yellow Marker', bg: '#F5E642', fg: '#101010', z: spread * 2 },
      { name: '02 · Elevated Studio Sheet', bg: '#FFFFFF', fg: '#101010', z: spread },
      { name: '01 · Near-Black Base Frame', bg: '#101010', fg: '#F7F7F2', z: 0 },
    ];

    return (
      <div className="w-full max-w-md mx-auto flex flex-col items-center gap-4 py-2">
        <div className="w-full flex items-center justify-between text-xs font-mono text-[var(--text-secondary)]">
          <span>
            Camera: <strong className="text-[var(--ink-primary)]">{cameraMode}</strong>
          </span>
          <button
            type="button"
            onClick={() => setCameraOverride({ rx: 0, rz: 0 })}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5E642] text-[#101010] border border-[#101010] font-semibold"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Camera
          </button>
        </div>

        <div
          onClick={() => setCameraOverride(null)}
          style={{
            perspective: cameraMode === 'perspective' ? '900px' : 'none',
          }}
          className="w-full h-[230px] flex items-center justify-center overflow-visible"
        >
          <div
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${rx}deg) rotateZ(${rz}deg)`,
              transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="relative w-56 h-36"
          >
            {[...layers].reverse().map((layer) => (
              <div
                key={layer.name}
                style={{
                  backgroundColor: layer.bg,
                  color: layer.fg,
                  transform: `translateZ(${layer.z}px) translateY(${-layer.z * 0.45}px)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="absolute inset-0 border-2 border-[#101010] p-3 flex flex-col justify-between shadow-lg"
              >
                <span className="font-mono text-[10px] font-semibold">{layer.name}</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  Z: +{layer.z}px
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'parallax') {
    const depthFactor = Number(props.depthFactor ?? 24) / 100;
    const layerGap = Number(props.layerGap ?? 18);
    const clampReduced = Boolean(props.clampReducedMotion);
    const effectiveDepth = clampReduced ? 0 : depthFactor;

    return (
      <div className="w-full max-w-md mx-auto space-y-2">
        <div className="font-mono text-[11px] text-[var(--text-secondary)] flex justify-between">
          <span>Scroll inside frame to test plane velocities</span>
          <span className="tabular-nums">{Math.round(scrollRatio * 100)}%</span>
        </div>
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            setScrollRatio(el.scrollTop / max);
          }}
          className="h-[220px] overflow-y-auto border-2 border-[var(--ink-primary)] bg-[var(--bg-canvas)] relative p-4"
        >
          <div className="h-[420px] relative flex flex-col justify-center gap-4">
            <div
              style={{
                transform: `translateY(${(scrollRatio - 0.5) * -120 * effectiveDepth}px)`,
              }}
              className="p-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]"
            >
              Background Plane · Moves at {(effectiveDepth * 0.5).toFixed(2)}× scroll velocity
            </div>

            <div
              style={{
                marginTop: `${layerGap}px`,
                transform: `translateY(${(scrollRatio - 0.5) * -220 * effectiveDepth}px)`,
              }}
              className="p-4 bg-[#F5E642] text-[#101010] border-2 border-[#101010] text-xs shadow-md"
            >
              <div className="font-display font-bold text-sm">Foreground Focal Plane</div>
              <p className="mt-1 opacity-85">
                {clampReduced
                  ? 'Reduced motion active: relative plane offsets clamped to 0px.'
                  : 'Foreground advances faster than distant planes, creating spatial depth.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Scroll-Triggered & Scrubbed Progress Specimen
  const scrollMode = String(props.scrollMode ?? 'scrubbed');
  const revealDistance = Number(props.revealDistance ?? 24);
  const showProgressBar = props.showProgressBar !== false;

  return (
    <div className="w-full max-w-md mx-auto space-y-2">
      <div className="border-2 border-[var(--ink-primary)] bg-[var(--bg-elevated)] overflow-hidden">
        {showProgressBar && (
          <div className="h-2 bg-[var(--bg-surface)] border-b border-[var(--ink-primary)] w-full">
            <div
              style={{ width: `${Math.max(6, scrollRatio * 100)}%` }}
              className="h-full bg-[#F5E642] transition-[width] duration-75"
            />
          </div>
        )}
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            setScrollRatio(el.scrollTop / max);
          }}
          className="h-[210px] overflow-y-auto p-4 space-y-4"
        >
          {[0, 1, 2, 3].map((chapter) => {
            const threshold = chapter / 3;
            const active = scrollRatio >= threshold - 0.15;
            return (
              <div
                key={chapter}
                style={{
                  opacity:
                    scrollMode === 'scrubbed'
                      ? 0.45 + 0.55 * (active ? 1 : 0.3)
                      : active
                        ? 1
                        : 0.35,
                  transform: active
                    ? 'translateY(0px)'
                    : `translateY(${Math.min(revealDistance, 20)}px)`,
                  transition: 'opacity 220ms ease-out, transform 220ms ease-out',
                }}
                className="p-3.5 bg-[var(--bg-canvas)] border border-[var(--ink-primary)]"
              >
                <span className="inline-block px-1.5 py-0.5 bg-[#F5E642] text-[#101010] font-mono text-[10px] font-semibold">
                  CHAPTER 0{chapter + 1}
                </span>
                <div className="text-xs font-semibold mt-1.5">
                  {chapter === 0
                    ? 'Scroll inside this viewport box'
                    : chapter === 1
                      ? 'Yellow progress rail scrubs continuously at top'
                      : chapter === 2
                        ? 'Threshold activates chapters cleanly'
                        : 'Native scroll speed stays 100% intact'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
