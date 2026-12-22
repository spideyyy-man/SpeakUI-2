import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCode2,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { PlaygroundProperties } from '@shared/types';

export function ButtonAndControlLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'button');

  const [clickCount, setClickCount] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [inputValue, setInputValue] = useState('backdrop-blur');
  const [switches, setSwitches] = useState<Record<string, boolean>>({
    reducedMotion: false,
    tabularNums: true,
    focusRings: true,
  });
  const [selectedRadio, setSelectedRadio] = useState('editorial');

  if (specimen === 'tabs') {
    const tabVariant = String(props.tabVariant ?? 'segmented');
    const tabCount = Math.min(Math.max(Number(props.tabCount ?? 3), 2), 4);
    const borderRadius = Math.min(Math.max(Number(props.borderRadius ?? 6), 0), 16);
    const fullWidth = Boolean(props.fullWidth);

    const tabs = [
      { title: 'Interactive', body: 'Manipulate live properties directly to build visual intuition before reading syntax.' },
      { title: 'Vocabulary', body: 'Learn exact engineering terms—such as Roving Tabindex or Backdrop Scrim—used by teams.' },
      { title: 'Accessibility', body: 'Keyboard ArrowLeft/ArrowRight navigation moves smoothly across role="tab" items.' },
      { title: 'Tokens', body: 'Semantic CSS custom properties ensure warm white and dark surfaces stay consistent.' },
    ].slice(0, tabCount);

    const safeActive = Math.min(activeTab, tabs.length - 1);

    return (
      <div className="w-full max-w-md mx-auto space-y-4">
        <div
          role="tablist"
          aria-label="Specimen views"
          style={{
            borderRadius: tabVariant === 'segmented' ? `${borderRadius}px` : undefined,
          }}
          className={`${fullWidth ? 'flex w-full' : 'inline-flex'} ${
            tabVariant === 'segmented'
              ? 'p-1 bg-[var(--bg-surface)] border border-[var(--border-strong)] gap-1'
              : tabVariant === 'underline'
                ? 'border-b-2 border-[var(--border-subtle)] gap-5 w-full'
                : 'gap-2 flex-wrap'
          }`}
        >
          {tabs.map((tab, idx) => {
            const selected = idx === safeActive;
            return (
              <button
                key={tab.title}
                type="button"
                role="tab"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                onClick={() => setActiveTab(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') setActiveTab((idx + 1) % tabs.length);
                  if (e.key === 'ArrowLeft') setActiveTab((idx - 1 + tabs.length) % tabs.length);
                }}
                style={{
                  borderRadius:
                    tabVariant !== 'underline' ? `${Math.max(borderRadius - 2, 0)}px` : undefined,
                }}
                className={`${fullWidth ? 'flex-1' : ''} px-3.5 py-2 text-xs font-medium transition-colors ${
                  tabVariant === 'segmented'
                    ? selected
                      ? 'bg-[#F5E642] text-[#101010] border border-[#101010] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
                    : tabVariant === 'underline'
                      ? selected
                        ? 'text-[var(--ink-primary)] font-bold border-b-4 border-[#F5E642] -mb-[2px] pb-2.5'
                        : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)] pb-2.5'
                      : selected
                        ? 'bg-[#101010] text-[#F5E642] border border-[var(--border-strong)] font-semibold'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                }`}
              >
                {tab.title}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          style={{ borderRadius: `${borderRadius}px` }}
          className="p-4 bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-sm text-[var(--ink-primary)]"
        >
          <div className="font-mono text-[11px] uppercase text-[var(--text-secondary)] mb-1">
            Panel 0{safeActive + 1} · {tabs[safeActive]?.title}
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            {tabs[safeActive]?.body}
          </p>
        </div>
      </div>
    );
  }

  if (specimen === 'input') {
    const inputMode = String(props.inputMode ?? 'search');
    const validationState = String(props.validationState ?? 'normal');
    const borderRadius = Math.min(Math.max(Number(props.borderRadius ?? 4), 0), 16);
    const showHelper = props.showHelper !== false;

    return (
      <div className="w-full max-w-sm mx-auto space-y-2">
        <label
          htmlFor="specimen-field"
          className="block font-mono text-xs uppercase tracking-wider font-semibold text-[var(--ink-primary)]"
        >
          {inputMode === 'search'
            ? 'Search Design Vocabulary'
            : inputMode === 'prefix'
              ? 'Concept Slug'
              : 'Component Display Name'}
        </label>

        <div
          style={{ borderRadius: `${borderRadius}px` }}
          className={`flex items-center bg-[var(--bg-elevated)] border-2 transition-colors overflow-hidden min-h-[42px] ${
            validationState === 'error'
              ? 'border-[var(--border-strong)] bg-[#F5E642]/20'
              : 'border-[var(--border-strong)] focus-within:bg-[#F5E642]/15'
          }`}
        >
          {inputMode === 'search' && (
            <Search className="w-4 h-4 ml-3 text-[var(--text-secondary)] shrink-0" />
          )}
          {inputMode === 'prefix' && (
            <span className="px-3 py-2 text-xs font-mono bg-[var(--bg-surface)] text-[var(--ink-primary)] border-r border-[var(--border-strong)]">
              speakui.app/
            </span>
          )}
          <input
            id="specimen-field"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            aria-invalid={validationState === 'error'}
            aria-describedby="specimen-field-msg"
            placeholder="e.g. staggered-animation…"
            className="w-full px-3 py-2 text-sm bg-transparent text-[var(--ink-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
          {inputValue && (
            <button
              type="button"
              aria-label="Clear input"
              onClick={() => setInputValue('')}
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {inputMode === 'search' && (
            <kbd className="mr-2.5 px-1.5 py-0.5 text-[10px] font-mono bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-subtle)]">
              ⌘K
            </kbd>
          )}
        </div>

        {showHelper && (
          <div id="specimen-field-msg" className="flex items-center gap-1.5 text-xs pt-0.5">
            {validationState === 'error' ? (
              <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#101010] text-[#F5E642] font-mono text-[11px]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                Use lowercase letters and hyphens only (no spaces).
              </span>
            ) : validationState === 'valid' ? (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] font-mono text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Slug format is valid and available.
              </span>
            ) : (
              <span className="text-[var(--text-secondary)]">
                Persistent labels remain readable even after typing begins.
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (specimen === 'selection-controls') {
    const controlFamily = String(props.controlFamily ?? 'switch');
    const accentTone = String(props.accentTone ?? 'yellow');
    const showDescriptions = props.showDescriptions !== false;
    const isInkAccent = accentTone === 'ink';

    const items = [
      { key: 'reducedMotion', label: 'Respect Reduced Motion', desc: 'Replaces large spatial sweeps with calm opacity dissolves.' },
      { key: 'tabularNums', label: 'Tabular Numeric Alignment', desc: 'Locks digit widths so counters never jitter horizontally.' },
      { key: 'focusRings', label: 'High-Contrast Focus Rings', desc: 'Displays a crisp Signal Yellow focus halo during keyboard navigation.' },
    ];

    if (controlFamily === 'radio') {
      const radios = [
        { id: 'editorial', label: 'Editorial Spacious', desc: 'Generous breathing room for focused reading.' },
        { id: 'studio', label: 'Studio Balanced', desc: 'Side-by-side interactive stage and property controls.' },
        { id: 'compact', label: 'Archive Compact', desc: 'High-density index rows for large collections.' },
      ];
      return (
        <div role="radiogroup" aria-label="Density preset" className="w-full max-w-md mx-auto space-y-2">
          {radios.map((r) => {
            const active = selectedRadio === r.id;
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedRadio(r.id)}
                className={`w-full flex items-start gap-3 p-3.5 border text-left transition-colors ${
                  active
                    ? isInkAccent
                      ? 'bg-[#101010] text-[#F7F7F2] border-2 border-[var(--border-strong)]'
                      : 'bg-[#F5E642]/35 border-2 border-[var(--border-strong)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  className={`w-4 h-4 mt-0.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    active && isInkAccent
                      ? 'border-[#F5E642] bg-[#101010]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  {active && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isInkAccent ? 'bg-[#F5E642]' : 'bg-[var(--ink-primary)]'
                      }`}
                    />
                  )}
                </span>
                <span>
                  <span className="block text-xs font-bold">{r.label}</span>
                  {showDescriptions && (
                    <span
                      className={`block text-[11px] mt-0.5 ${
                        active && isInkAccent ? 'text-[#E8E8E2]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {r.desc}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="w-full max-w-md mx-auto space-y-2.5">
        {items.map((item) => {
          const checked = Boolean(switches[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              role={controlFamily === 'switch' ? 'switch' : 'checkbox'}
              aria-checked={checked}
              onClick={() => setSwitches((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
              className="w-full flex items-center justify-between gap-4 p-3.5 bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-left"
            >
              <span>
                <span className="block text-xs font-bold text-[var(--ink-primary)]">{item.label}</span>
                {showDescriptions && (
                  <span className="block text-[11px] text-[var(--text-secondary)] mt-0.5">{item.desc}</span>
                )}
              </span>

              {controlFamily === 'switch' ? (
                <span
                  className={`w-11 h-6 p-0.5 border border-[var(--border-strong)] transition-colors flex items-center shrink-0 ${
                    checked
                      ? isInkAccent
                        ? 'bg-[#101010]'
                        : 'bg-[#F5E642]'
                      : 'bg-[var(--bg-surface)]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 border border-[#101010] transition-transform duration-150 ${
                      checked
                        ? isInkAccent
                          ? 'translate-x-5 bg-[#F5E642]'
                          : 'translate-x-5 bg-[#101010]'
                        : 'translate-x-0 bg-[#FFFFFF]'
                    }`}
                  />
                </span>
              ) : (
                <span
                  className={`w-4.5 h-4.5 border border-[var(--border-strong)] flex items-center justify-center shrink-0 ${
                    checked
                      ? isInkAccent
                        ? 'bg-[#101010] text-[#F5E642]'
                        : 'bg-[#F5E642] text-[#101010]'
                      : 'bg-[var(--bg-canvas)]'
                  }`}
                >
                  {checked && <Check className="w-3 h-3" />}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Default: Interactive Button Hierarchy Specimen SHOWN IN REALISTIC UI CONTEXT (Section 4!)
  const label = String(props.label ?? 'Publish Changes');
  const size = String(props.size ?? 'md');
  const borderRadius = Math.min(Math.max(Number(props.borderRadius ?? 4), 0), 24);
  const tone = String(props.tone ?? 'yellow');
  const iconPlacement = String(props.iconPlacement ?? 'right');
  const hoverEffect = String(props.hoverEffect ?? 'lift');
  const isLoading = Boolean(props.isLoading);

  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs min-h-[34px]'
      : size === 'lg'
        ? 'px-6 py-3 text-base min-h-[48px]'
        : 'px-4.5 py-2.5 text-sm min-h-[42px]';

  const toneClasses =
    tone === 'secondary'
      ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] border-2 border-[var(--border-strong)] hover:bg-[var(--bg-surface)] font-medium'
      : tone === 'ghost'
        ? 'bg-transparent text-[var(--ink-primary)] border border-transparent hover:bg-[var(--bg-surface)] font-medium'
        : tone === 'danger'
          ? 'bg-[#101010] text-[#F5E642] border-2 border-[var(--border-strong)] font-semibold'
          : 'bg-[#F5E642] text-[#101010] border-2 border-[#101010] font-semibold';

  const hoverClasses =
    hoverEffect === 'lift'
      ? 'hover:-translate-y-0.5 active:translate-y-0'
      : hoverEffect === 'brighten'
        ? 'hover:bg-[#101010] hover:text-[#F5E642]'
        : 'group';

  return (
    <div className="w-full max-w-md mx-auto border-2 border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-4 h-4 text-[var(--ink-primary)] shrink-0" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)] truncate">
            Release v2.4 · Design Tokens
          </span>
        </div>
        <span className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono text-[10px] uppercase shrink-0">
          {tone === 'danger' ? 'High Risk' : isLoading ? 'Busy' : 'Staged'}
        </span>
      </div>

      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
        Notice how the target button’s surface fill, border weight, and size establish its exact priority relative to the quiet neighboring action.
      </p>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setClickCount(0)}
          style={{ borderRadius: `${borderRadius}px` }}
          className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors min-h-[38px]"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isLoading}
          aria-busy={isLoading}
          onClick={() => setClickCount((c) => c + 1)}
          style={{ borderRadius: `${borderRadius}px` }}
          className={`inline-flex items-center justify-center gap-2 transition-[transform,background-color,color,border-color] duration-150 disabled:opacity-70 disabled:cursor-not-allowed ${sizeClasses} ${toneClasses} ${hoverClasses}`}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            iconPlacement === 'left' && <Sparkles className="w-4 h-4" />
          )}
          <span>{label}</span>
          {!isLoading && iconPlacement === 'right' && (
            <ArrowRight
              className={`w-4 h-4 transition-transform duration-150 ${
                hoverEffect === 'nudge' ? 'group-hover:translate-x-1' : ''
              }`}
            />
          )}
        </button>
      </div>

      <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
        <span>
          Triggered <strong className="text-[var(--ink-primary)]">{clickCount}</strong>{' '}
          {clickCount === 1 ? 'time' : 'times'}
        </span>
        <span>{isLoading ? 'aria-busy="true"' : 'Click or Enter / Space'}</span>
      </div>
    </div>
  );
}
