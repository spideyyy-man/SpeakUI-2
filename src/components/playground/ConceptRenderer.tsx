import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Info,
  Maximize2,
  Monitor,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  TriangleAlert,
  X,
} from 'lucide-react';
import type {
  ConceptDetailDTO,
  PlaygroundControl,
  PlaygroundProperties,
  PrimitivePropertyValue,
} from '@shared/types';
import { MOTION_EASE, MOTION_TOKENS, useSpeakMotionSafe } from '@/lib/motion';
import {
  buildGuidedWalkthrough,
  explainPropertyChange,
  type GuidedWalkthroughStep,
} from '@/lib/conceptLabIntelligence';
import { renderSpecimenByType } from './SpecimenCanvas';

interface ErrorBoundaryState {
  hasError: boolean;
}

class PlaygroundErrorBoundary extends React.Component<
  { onReset: () => void; children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { onReset: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] text-center space-y-3">
          <TriangleAlert className="w-6 h-6 mx-auto text-[var(--ink-primary)]" />
          <div className="font-display text-sm font-bold">
            Laboratory recovered from an invalid property state
          </div>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
          >
            Reset Defaults
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function clampProperty(ctrl: PlaygroundControl, val: PrimitivePropertyValue): PrimitivePropertyValue {
  if (ctrl.type === 'slider' && typeof val === 'number') {
    const min = ctrl.min ?? 0;
    const max = ctrl.max ?? 100;
    return Math.min(Math.max(val, min), max);
  }
  return val;
}

export interface ConceptRendererLiveState {
  activeVariationTitle: string | null;
  effectiveProps: PlaygroundProperties;
}

export function ConceptRenderer({
  concept,
  compact = false,
  mode = 'laboratory',
  reducedMotion: reducedMotionProp = false,
  onStateChange,
  onExpand,
  initialVariationSlug,
}: {
  concept: ConceptDetailDTO;
  compact?: boolean;
  /** focus: the laboratory filling its container (the full-screen view), controls docked. */
  mode?: 'laboratory' | 'editorial' | 'focus';
  reducedMotion?: boolean;
  onStateChange?: (state: ConceptRendererLiveState) => void;
  /** editorial: makes the specimen a preview that opens full screen on the shown variation. */
  onExpand?: (variationSlug: string) => void;
  initialVariationSlug?: string;
}) {
  const reducedMotion = useSpeakMotionSafe(reducedMotionProp);
  const variations = concept.variations ?? [];
  const firstVarSlug =
    variations.find((v) => v.slug === initialVariationSlug)?.slug ?? variations[0]?.slug ?? '';
  const focus = mode === 'focus';
  const [activeVarSlug, setActiveVarSlug] = useState<string>(firstVarSlug);
  const [customProps, setCustomProps] = useState<PlaygroundProperties>({});
  const [stageFrame, setStageFrame] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [resetEpoch, setResetEpoch] = useState(0);
  const [showTechSpecs, setShowTechSpecs] = useState(false);
  const [showAllControls, setShowAllControls] = useState(false);
  const [controlsSheetOpen, setControlsSheetOpen] = useState(false);
  const [changeNotice, setChangeNotice] = useState<{ headline: string; explanation: string } | null>(
    null
  );

  // Optional Guided Walkthrough state (laboratory mode)
  const walkthroughSteps = useMemo(() => buildGuidedWalkthrough(concept), [concept]);
  const [walkthroughActive, setWalkthroughActive] = useState(false);
  const [walkthroughIdx, setWalkthroughIdx] = useState(0);

  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    setActiveVarSlug(firstVarSlug);
    setCustomProps({});
    setResetEpoch((n) => n + 1);
    setChangeNotice(null);
    setWalkthroughActive(false);
    setWalkthroughIdx(0);
    setShowAllControls(false);
  }, [concept.id, firstVarSlug]);

  const activeVariation = useMemo(
    () => variations.find((v) => v.slug === activeVarSlug) ?? variations[0] ?? null,
    [variations, activeVarSlug]
  );

  const baseProps = useMemo<PlaygroundProperties>(
    () => ({
      ...concept.playground.configuration,
      ...concept.playground.defaultProperties,
      ...(activeVariation?.configuration ?? {}),
    }),
    [concept.playground, activeVariation]
  );

  const effectiveProps = useMemo<PlaygroundProperties>(() => {
    const merged: PlaygroundProperties = {
      ...baseProps,
      ...customProps,
    };

    for (const ctrl of concept.playground.supportedControls) {
      const current = merged[ctrl.key];
      if (current !== undefined) {
        merged[ctrl.key] = clampProperty(ctrl, current);
      }
    }
    return merged;
  }, [baseProps, customProps, concept.playground.supportedControls]);

  useEffect(() => {
    onStateChange?.({
      activeVariationTitle: activeVariation?.title ?? null,
      effectiveProps,
    });
  }, [activeVariation?.title, effectiveProps, onStateChange]);

  const applyWalkthroughStep = (step: GuidedWalkthroughStep) => {
    if (step.variationSlug && variations.some((v) => v.slug === step.variationSlug)) {
      setActiveVarSlug(step.variationSlug);
    }
    setCustomProps(step.patchProps ? { ...step.patchProps } : {});
    setResetEpoch((n) => n + 1);
    if (step.focusControlKey) {
      const idx = concept.playground.supportedControls.findIndex(
        (c) => c.key === step.focusControlKey
      );
      if (idx >= 4) {
        setShowAllControls(true);
      }
    }
  };

  const startWalkthrough = () => {
    if (walkthroughSteps.length === 0) return;
    setWalkthroughActive(true);
    setWalkthroughIdx(0);
    setChangeNotice(null);
    applyWalkthroughStep(walkthroughSteps[0]!);
  };

  const stepWalkthrough = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= walkthroughSteps.length) return;
    setWalkthroughIdx(nextIdx);
    setChangeNotice(null);
    applyWalkthroughStep(walkthroughSteps[nextIdx]!);
  };

  const dismissWalkthrough = () => {
    setWalkthroughActive(false);
  };

  const handleSelectVariation = (slug: string, focusTab = false) => {
    const targetVar = variations.find((v) => v.slug === slug);
    setActiveVarSlug(slug);
    setCustomProps({});
    setResetEpoch((n) => n + 1);
    if (targetVar) {
      setChangeNotice({
        headline: `Variation → ${targetVar.title}`,
        explanation: targetVar.description,
      });
    }
    window.requestAnimationFrame(() => {
      const btn = tabButtonRefs.current[slug];
      btn?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      if (focusTab) {
        btn?.focus();
      }
    });
  };

  const handleReset = () => {
    setCustomProps({});
    setResetEpoch((n) => n + 1);
    setChangeNotice(null);
  };

  const handleReplay = () => {
    setResetEpoch((n) => n + 1);
  };

  const updateProp = (ctrl: PlaygroundControl, value: PrimitivePropertyValue) => {
    const prevVal = effectiveProps[ctrl.key];
    setCustomProps((prev) => ({ ...prev, [ctrl.key]: value }));
    setChangeNotice(
      explainPropertyChange({
        conceptTitle: concept.title,
        control: ctrl,
        previousValue: prevVal,
        nextValue: value,
      })
    );
  };

  const resetSingleProp = (ctrl: PlaygroundControl) => {
    setCustomProps((prev) => {
      const next = { ...prev };
      delete next[ctrl.key];
      return next;
    });
    setChangeNotice({
      headline: `Restored ${ctrl.label}`,
      explanation: `${ctrl.label} returned to its variation default (${String(baseProps[ctrl.key])}${
        ctrl.unit ?? ''
      }).`,
    });
  };

  const rendererType = activeVariation?.rendererType ?? concept.playground.rendererType;
  const isMotionRenderer =
    rendererType === 'motion-physics-lab' || rendererType === 'scroll-spatial-lab';

  const frameMaxWidth =
    stageFrame === 'mobile' ? '360px' : stageFrame === 'tablet' ? '640px' : '100%';

  const panelId = `var-tabpanel-${concept.slug}-${mode}`;
  const activeTabId = `var-tab-${concept.slug}-${mode}-${activeVariation?.slug ?? 'default'}`;
  const modifiedCount = Object.keys(customProps).length;

  const allControls = concept.playground.supportedControls;
  const activeWalkthroughStep = walkthroughActive ? walkthroughSteps[walkthroughIdx] ?? null : null;
  // Full screen has room for every control; the inline bench starts with the essential four.
  const hasHiddenControls = !focus && allControls.length > 4;
  const visibleControls =
    showAllControls || !hasHiddenControls ? allControls : allControls.slice(0, 4);

  const renderControlInput = (ctrl: PlaygroundControl) => {
    const rawVal = effectiveProps[ctrl.key];
    const isModified =
      ctrl.key in customProps && customProps[ctrl.key] !== baseProps[ctrl.key];
    const isHighlighted = activeWalkthroughStep?.focusControlKey === ctrl.key;
    const inputId = `ctrl-${concept.slug}-${mode}-${ctrl.key}`;

    const wrapperClass = isHighlighted
      ? 'p-2.5 -mx-2.5 bg-[#F5E642]/20 border border-[#101010] transition-colors'
      : 'transition-colors';

    if (ctrl.type === 'slider') {
      const min = ctrl.min ?? 0;
      const max = ctrl.max ?? 100;
      const numVal = typeof rawVal === 'number' ? rawVal : min;
      const pct =
        max > min ? Math.min(100, Math.max(0, ((numVal - min) / (max - min)) * 100)) : 0;

      return (
        <div key={ctrl.key} className={`space-y-1.5 ${wrapperClass}`}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor={inputId}
              className="font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 truncate"
            >
              {isModified && (
                <button
                  type="button"
                  onClick={() => resetSingleProp(ctrl)}
                  title={`Reset ${ctrl.label}`}
                  aria-label={`Reset ${ctrl.label}`}
                  className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0"
                />
              )}
              <span className="truncate">{ctrl.label}</span>
            </label>
            <span className="px-1.5 py-0.5 bg-[var(--bg-surface)] font-mono text-[11px] font-semibold text-[var(--ink-primary)] tabular-nums shrink-0">
              {numVal}
              {ctrl.unit ?? ''}
            </span>
          </div>
          <input
            id={inputId}
            type="range"
            min={min}
            max={max}
            step={ctrl.step ?? 1}
            value={numVal}
            style={{ '--range-progress': `${pct}%` } as React.CSSProperties}
            onChange={(e) => updateProp(ctrl, Number(e.target.value))}
          />
        </div>
      );
    }

    if (ctrl.type === 'select') {
      const opts = ctrl.options ?? [];
      if (opts.length <= 3) {
        return (
          <div key={ctrl.key} className={`space-y-1.5 ${wrapperClass}`}>
            <div className="text-xs font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
              {isModified && (
                <button
                  type="button"
                  onClick={() => resetSingleProp(ctrl)}
                  aria-label={`Reset ${ctrl.label}`}
                  className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0"
                />
              )}
              <span>{ctrl.label}</span>
            </div>
            <div
              role="group"
              aria-label={ctrl.label}
              className="grid bg-[var(--bg-surface)] p-0.5 border border-[var(--border-strong)] gap-0.5"
              style={{ gridTemplateColumns: `repeat(${opts.length}, minmax(0, 1fr))` }}
            >
              {opts.map((opt) => {
                const active = String(rawVal ?? '') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    title={opt.label}
                    onClick={() => updateProp(ctrl, opt.value)}
                    className={`px-1.5 py-1.5 text-[11px] truncate transition-colors min-h-[30px] ${
                      active
                        ? 'bg-[#101010] text-[#F5E642] font-semibold'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      return (
        <div key={ctrl.key} className={`space-y-1 ${wrapperClass}`}>
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-[var(--ink-primary)] flex items-center gap-1.5"
          >
            {isModified && (
              <span className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0" />
            )}
            <span>{ctrl.label}</span>
          </label>
          <div className="relative">
            <select
              id={inputId}
              value={String(rawVal ?? '')}
              onChange={(e) => updateProp(ctrl, e.target.value)}
              className="w-full appearance-none pl-2.5 pr-7 py-1.5 text-xs bg-[var(--bg-canvas)] text-[var(--ink-primary)] border border-[var(--border-strong)] min-h-[34px]"
            >
              {opts.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--ink-primary)]" />
          </div>
        </div>
      );
    }

    if (ctrl.type === 'toggle') {
      const checked = Boolean(rawVal);
      return (
        <div key={ctrl.key} className={`flex items-center justify-between gap-3 py-1 ${wrapperClass}`}>
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-[var(--ink-primary)] flex items-center gap-1.5"
          >
            {isModified && (
              <span className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0" />
            )}
            <span>{ctrl.label}</span>
          </label>
          <button
            id={inputId}
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => updateProp(ctrl, !checked)}
            className={`w-10 h-5.5 p-0.5 border border-[var(--border-strong)] transition-colors flex items-center shrink-0 ${
              checked ? 'bg-[#F5E642]' : 'bg-[var(--bg-surface)]'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 border border-[#101010] transition-transform duration-150 ${
                checked ? 'translate-x-4.5 bg-[#101010]' : 'translate-x-0 bg-[#FFFFFF]'
              }`}
            />
          </button>
        </div>
      );
    }

    if (ctrl.type === 'color') {
      const colorVal = String(rawVal ?? '#F5E642');
      return (
        <div key={ctrl.key} className={`flex items-center justify-between gap-3 py-0.5 ${wrapperClass}`}>
          <label htmlFor={inputId} className="text-xs font-medium text-[var(--ink-primary)]">
            {ctrl.label}
          </label>
          <div className="inline-flex items-center gap-2 px-2 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)]">
            <input
              id={inputId}
              type="color"
              value={colorVal}
              onChange={(e) => updateProp(ctrl, e.target.value)}
              className="w-5 h-5 p-0 border-0 bg-transparent cursor-pointer"
            />
            <span className="font-mono text-[11px] uppercase tabular-nums">{colorVal}</span>
          </div>
        </div>
      );
    }

    return (
      <div key={ctrl.key} className={`space-y-1 ${wrapperClass}`}>
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-[var(--ink-primary)] flex items-center gap-1.5"
        >
          {isModified && (
            <span className="w-2 h-2 bg-[#F5E642] border border-[#101010] shrink-0" />
          )}
          <span>{ctrl.label}</span>
        </label>
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          value={String(rawVal ?? '')}
          maxLength={80}
          onChange={(e) => updateProp(ctrl, e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-0 border-b-2 border-[var(--border-strong)] focus:bg-[#F5E642]/15 focus:outline-none transition-colors min-h-[34px]"
        />
      </div>
    );
  };

  // =========================================================================
  // EDITORIAL EXHIBITION PLINTH MODE (Used on Discover — hero-scale, zero dense chrome)
  // =========================================================================
  if (mode === 'editorial') {
    return (
      <div
        data-testid="concept-playground"
        className="flex flex-col border border-[var(--border-strong)] bg-[var(--bg-elevated)] overflow-hidden"
      >
        {/* Minimal Editorial Plate Caption Bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-canvas)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2.5 h-2.5 bg-[#F5E642] border border-[#101010] shrink-0" />
            <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
              Live specimen · {activeVariation?.title ?? concept.title}
            </span>
          </div>

          {isMotionRenderer && (
            <button
              type="button"
              onClick={handleReplay}
              className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[#F5E642] hover:text-[#101010] border border-[var(--border-strong)] transition-colors min-h-[30px]"
            >
              <Play className="w-3 h-3" />
              <span>Replay</span>
            </button>
          )}
        </div>

        {/* Hero-scale specimen; with onExpand it is a preview and the whole stage opens full screen */}
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={activeTabId}
          className="stage-dot-matrix p-6 sm:p-10 lg:p-12 min-h-[340px] sm:min-h-[420px] flex items-center justify-center overflow-x-auto bg-[var(--bg-canvas)] relative"
        >
          <motion.div
            key={`${concept.id}-${activeVariation?.slug ?? 'base'}-${resetEpoch}`}
            inert={Boolean(onExpand)}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0.72, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={MOTION_TOKENS.settle}
            className="w-full mx-auto max-w-2xl"
          >
            <PlaygroundErrorBoundary onReset={handleReset}>
              {renderSpecimenByType(rendererType, effectiveProps)}
            </PlaygroundErrorBoundary>
          </motion.div>
          {onExpand && (
            <button
              type="button"
              data-testid="specimen-expand"
              onClick={() => onExpand(activeVariation?.slug ?? '')}
              aria-label={`Play with ${concept.title} full screen`}
              className="group absolute inset-0 flex items-end justify-end p-3 sm:p-4 cursor-zoom-in hover:bg-[#101010]/[0.03] transition-colors focus-visible:outline-offset-[-6px]"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#101010] text-[#F7F7F2] text-sm font-semibold border-2 border-[#101010] transition-colors group-hover:bg-[#F5E642] group-hover:text-[#101010]">
                <Maximize2 className="w-4 h-4" />
                Play with it full screen
              </span>
            </button>
          )}
        </div>

        {/* Bottom Editorial Plate Variation Selector */}
        {variations.length > 0 && (
          <div className="px-4 sm:px-6 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-strong)] flex flex-col gap-2">
            <div
              role="tablist"
              aria-label={`${concept.title} variations`}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0"
            >
              {variations.map((v, idx) => {
                const selected = v.slug === activeVariation?.slug;
                const tabId = `var-tab-${concept.slug}-${mode}-${v.slug}`;
                return (
                  <button
                    key={v.id}
                    ref={(el) => {
                      tabButtonRefs.current[v.slug] = el;
                    }}
                    id={tabId}
                    type="button"
                    role="tab"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    aria-controls={panelId}
                    onClick={() => handleSelectVariation(v.slug)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        const next = variations[(idx + 1) % variations.length];
                        if (next) handleSelectVariation(next.slug, true);
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const prev = variations[(idx - 1 + variations.length) % variations.length];
                        if (prev) handleSelectVariation(prev.slug, true);
                      }
                    }}
                    className={`relative px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors min-h-[34px] inline-flex items-center gap-1.5 ${
                      selected
                        ? 'text-[#101010] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)] font-medium'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : `editorial-var-bg-${concept.id}`}
                        transition={MOTION_TOKENS.indicatorSpring}
                        className="absolute inset-0 bg-[#F5E642] border border-[#101010]"
                      />
                    )}
                    <span className="relative z-10 font-mono text-[10px] opacity-70 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="relative z-10">{v.title}</span>
                  </button>
                );
              })}
            </div>
            {activeVariation && (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {activeVariation.description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // INTERACTIVE DESIGN LABORATORY MODE (Full Workbench + Guided Walkthrough + Change Narrator)
  // =========================================================================
  return (
    <div
      data-testid="concept-playground"
      className={
        focus
          ? 'h-full min-h-0 flex flex-col bg-[var(--bg-elevated)]'
          : 'border-2 border-[var(--border-strong)] bg-[var(--bg-elevated)] overflow-hidden'
      }
    >
      {/* Top Laboratory Instrument Rail: Animated Variation Tabs + Guided Mode + Viewport + Replay + Reset */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-2.5 bg-[#101010] text-[#F7F7F2]">
        <div
          role="tablist"
          aria-label={`${concept.title} variations`}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0 flex-1"
        >
          {variations.map((v, idx) => {
            const selected = v.slug === activeVariation?.slug;
            const tabId = `var-tab-${concept.slug}-${mode}-${v.slug}`;
            return (
              <button
                key={v.id}
                ref={(el) => {
                  tabButtonRefs.current[v.slug] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls={panelId}
                onClick={() => handleSelectVariation(v.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = variations[(idx + 1) % variations.length];
                    if (next) handleSelectVariation(next.slug, true);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = variations[(idx - 1 + variations.length) % variations.length];
                    if (prev) handleSelectVariation(prev.slug, true);
                  }
                }}
                className={`relative px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors min-h-[34px] inline-flex items-center gap-1.5 ${
                  selected
                    ? 'text-[#101010] font-semibold'
                    : 'text-[#E8E8E2]/75 hover:text-[#F7F7F2] font-medium'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : `lab-var-pill-${concept.id}`}
                    transition={MOTION_TOKENS.indicatorSpring}
                    className="absolute inset-0 bg-[#F5E642] border border-[#F5E642]"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="relative z-10 font-mono text-[10px] opacity-70 tabular-nums"
                >
                  0{idx + 1}
                </span>
                <span className="relative z-10">{v.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-[#333333]">
          {!compact && !focus && walkthroughSteps.length > 0 && (
            <button
              type="button"
              data-testid="lab-walkthrough-toggle"
              onClick={() => (walkthroughActive ? dismissWalkthrough() : startWalkthrough())}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border transition-colors min-h-[34px] ${
                walkthroughActive
                  ? 'bg-[#F5E642] text-[#101010] border-[#F5E642] font-semibold'
                  : 'bg-[#1C1C1A] text-[#F5E642] border-[#F5E642]/70 hover:bg-[#F5E642] hover:text-[#101010]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{walkthroughActive ? 'Exit guide' : 'Guided walkthrough'}</span>
            </button>
          )}

          {!compact && (
            <div
              role="group"
              aria-label="Preview viewport width"
              className="hidden md:inline-flex bg-[#1C1C1A] border border-[#383834]"
            >
              {(
                [
                  { id: 'desktop', icon: Monitor, label: 'Desktop frame' },
                  { id: 'tablet', icon: Tablet, label: 'Tablet frame' },
                  { id: 'mobile', icon: Smartphone, label: 'Mobile frame' },
                ] as const
              ).map((vp) => {
                const Icon = vp.icon;
                const active = stageFrame === vp.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    aria-label={vp.label}
                    aria-pressed={active}
                    onClick={() => setStageFrame(vp.id)}
                    className={`p-1.5 transition-colors min-h-[32px] min-w-[32px] inline-flex items-center justify-center ${
                      active
                        ? 'bg-[#F5E642] text-[#101010]'
                        : 'text-[#A5A59D] hover:text-[#F7F7F2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          )}

          {isMotionRenderer && (
            <button
              type="button"
              onClick={handleReplay}
              title="Replay motion demonstration"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#1C1C1A] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border border-[#383834] transition-colors min-h-[34px]"
            >
              <Play className="w-3 h-3" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            data-testid="playground-reset-btn"
            title="Reset specimen and properties to variation defaults"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#1C1C1A] text-[#F7F7F2] hover:bg-[#F5E642] hover:text-[#101010] border border-[#383834] transition-colors min-h-[34px]"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Optional Interactive Guided Walkthrough Deck (Accessible, Non-Clipped, Restartable) */}
      <AnimatePresence initial={false}>
        {activeWalkthroughStep && (
          // One stable deck; only the step copy swaps, so controls keep keyboard focus between steps.
          <motion.div
            key="walkthrough-deck"
            data-testid="lab-walkthrough-deck"
            role="region"
            aria-label="Guided walkthrough step"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={MOTION_TOKENS.settle}
            className="px-4 sm:px-6 py-4 bg-[#F5E642] text-[#101010] border-b-2 border-[#101010] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeWalkthroughStep.id}
                aria-live="polite"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                transition={MOTION_TOKENS.micro}
                className="space-y-1.5 min-w-0"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 bg-[#101010] text-[#F5E642] text-xs font-semibold tracking-widest tabular-nums">
                    Step {walkthroughIdx + 1} of {walkthroughSteps.length}
                  </span>
                  <span className="text-xs font-semibold">
                    {activeWalkthroughStep.badge}
                  </span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
                  {activeWalkthroughStep.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#101010]/90 max-w-3xl leading-relaxed">
                  {activeWalkthroughStep.explanation}{' '}
                  <strong className="font-semibold">{activeWalkthroughStep.whatToNotice}</strong>
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={walkthroughIdx === 0}
                onClick={() => stepWalkthrough(walkthroughIdx - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#F7F7F2] text-[#101010] border border-[#101010] disabled:opacity-40 min-h-[36px]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              {walkthroughIdx < walkthroughSteps.length - 1 ? (
                <button
                  type="button"
                  data-testid="walkthrough-next-btn"
                  onClick={() => stepWalkthrough(walkthroughIdx + 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold bg-[#101010] text-[#F5E642] border border-[#101010] min-h-[36px]"
                >
                  <span>Next step</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startWalkthrough}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold bg-[#101010] text-[#F5E642] border border-[#101010] min-h-[36px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart Guide</span>
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss guided walkthrough"
                onClick={dismissWalkthrough}
                className="p-2 bg-transparent hover:bg-[#101010]/10 border border-[#101010] min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Variation Context Strip */}
      {activeVariation && !activeWalkthroughStep && (
        <div className={`${focus ? "hidden sm:flex" : "flex"} px-3.5 sm:px-4 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] items-center justify-between gap-3 text-xs`}>
          <span className="text-[var(--ink-secondary)] truncate">
            {activeVariation.description}
          </span>
          <span className="text-xs text-[var(--text-secondary)] shrink-0 hidden md:inline">
            {variations.length} Variations · {rendererType}
          </span>
        </div>
      )}

      {/* Stage-Dominant Workbench + Precision Interactive Instrument Rail */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className={
          focus
            ? 'flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)]'
            : compact
              ? 'flex flex-col'
              : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_336px]'
        }
      >
        {/* Left: Dominant Interactive Specimen Stage + Live "What Just Changed" Narrator */}
        <div className={`flex flex-col min-w-0 ${focus ? 'flex-1 min-h-0' : ''}`}>
          {/* data-specimen-stage: Escape pressed in here belongs to the specimen, not the full-screen view */}
          <div
            data-specimen-stage
            className={
              focus
                ? 'stage-dot-matrix p-4 sm:p-8 flex-1 min-h-0 flex overflow-auto overscroll-contain min-w-0 bg-[var(--bg-canvas)]'
                : 'stage-dot-matrix p-5 sm:p-8 min-h-[310px] sm:min-h-[360px] flex-1 flex items-center justify-center overflow-x-auto min-w-0 bg-[var(--bg-canvas)]'
            }
          >
            <motion.div
              key={`${concept.id}-${activeVariation?.slug ?? 'base'}-${resetEpoch}`}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0.78, scale: 0.992 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.18, ease: MOTION_EASE.settle }}
              style={{ width: frameMaxWidth }}
              // m-auto (not items-center) so a tall specimen scrolls from its top instead of clipping
              className={`${focus ? 'm-auto' : 'mx-auto'} max-w-full transition-[width] duration-200`}
            >
              <PlaygroundErrorBoundary onReset={handleReset}>
                {renderSpecimenByType(rendererType, effectiveProps)}
              </PlaygroundErrorBoundary>
            </motion.div>
          </div>

          {/* Live "What Just Changed" Pedagogical Narrator */}
          <div
            data-testid="lab-change-narrator"
            aria-live="polite"
            className="px-4 sm:px-5 py-3 border-t border-[var(--border-strong)] bg-[var(--bg-surface)] flex items-start gap-3 min-h-[58px]"
          >
            <span className="mt-0.5 w-5 h-5 bg-[#F5E642] text-[#101010] border border-[#101010] inline-flex items-center justify-center shrink-0">
              <Info className="w-3 h-3" />
            </span>
            <AnimatePresence mode="wait">
              {changeNotice ? (
                <motion.div
                  key={changeNotice.headline + changeNotice.explanation}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={MOTION_TOKENS.micro}
                  className="text-xs leading-relaxed text-[var(--ink-primary)]"
                >
                  <span className="text-xs font-bold px-1.5 py-0.5 bg-[#101010] text-[#F5E642] mr-2">
                    {changeNotice.headline}
                  </span>
                  <span>{changeNotice.explanation}</span>
                </motion.div>
              ) : (
                <motion.p
                  key="idle-prompt"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  className="text-xs leading-relaxed text-[var(--text-secondary)]"
                >
                  {focus
                    ? 'Switch a variation or change a control. This line explains what changed and why it matters.'
                    : 'Adjust any control on the right or switch a variation above—this instrument panel will explain what changed visually and why it matters.'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Precision Progressive Control Panel */}
        <aside
          aria-label="Interactive property inspector"
          className={
            focus
              ? 'bg-[var(--bg-elevated)] min-w-0 min-h-0 flex flex-col border-t-2 lg:border-t-0 lg:border-l-2 border-[var(--border-strong)]'
              : `p-4 sm:p-5 bg-[var(--bg-elevated)] min-w-0 ${
                  compact
                    ? 'border-t border-[var(--border-strong)]'
                    : 'border-t lg:border-t-0 lg:border-l border-[var(--border-strong)]'
                } flex flex-col justify-between gap-4`
          }
        >
          {/* Phones: the controls are a sheet under the specimen, so it stays in view while you tweak */}
          {focus && (
            <button
              type="button"
              aria-expanded={controlsSheetOpen}
              aria-controls={`${panelId}-controls`}
              onClick={() => setControlsSheetOpen((v) => !v)}
              className="lg:hidden flex items-center justify-between gap-3 px-4 min-h-[48px] text-sm font-semibold text-[var(--ink-primary)]"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                {controlsSheetOpen ? 'Hide controls' : `Tweak it · ${allControls.length} controls`}
                {modifiedCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] text-xs tabular-nums">
                    {modifiedCount} edited
                  </span>
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${controlsSheetOpen ? '' : 'rotate-180'}`}
              />
            </button>
          )}
          <div
            id={`${panelId}-controls`}
            className={
              focus
                ? `${controlsSheetOpen ? 'flex' : 'hidden'} lg:flex flex-col justify-between gap-4 p-4 sm:p-5 pt-1 lg:pt-5 max-h-[30dvh] lg:max-h-none lg:flex-1 overflow-y-auto overscroll-contain`
                : 'contents'
            }
          >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Controls · {allControls.length}
              </span>
              {modifiedCount > 0 ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-1.5 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] text-xs font-semibold hover:opacity-85"
                >
                  {modifiedCount} edited · Clear
                </button>
              ) : (
                <span className="text-xs text-[var(--text-secondary)]">
                  Live
                </span>
              )}
            </div>

            <div className="space-y-3.5">{visibleControls.map(renderControlInput)}</div>

            {hasHiddenControls && (
              <button
                type="button"
                aria-expanded={showAllControls}
                onClick={() => setShowAllControls((v) => !v)}
                className="w-full py-2 px-3 border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] text-xs font-medium text-[var(--ink-primary)] transition-colors"
              >
                {showAllControls
                  ? 'Show essential controls only'
                  : `Show ${allControls.length - 4} more controls`}
              </button>
            )}
          </div>

          {/* Secondary CSS / Property Readout */}
          <div className="pt-2.5 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              aria-expanded={showTechSpecs}
              onClick={() => setShowTechSpecs((s) => !s)}
              className="w-full flex items-center justify-between text-xs text-[var(--text-secondary)] hover:text-[var(--ink-primary)] py-1"
            >
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" />
                Computed properties
              </span>
              <span>{showTechSpecs ? 'Hide' : 'Inspect'}</span>
            </button>

            {showTechSpecs && (
              <pre className="mt-1.5 p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--ink-secondary)] overflow-x-auto leading-relaxed">
                {allControls
                  .map(
                    (c) =>
                      `${c.key}: ${JSON.stringify(effectiveProps[c.key])}${
                        c.unit ? ` /* ${c.unit} */` : ''
                      }`
                  )
                  .join('\n')}
              </pre>
            )}
          </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
