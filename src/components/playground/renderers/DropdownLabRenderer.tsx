import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileCode,
  FolderGit2,
  Layers,
  Search,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import type { PlaygroundProperties } from '@shared/types';

function resolveSpeakHighlight(tone: string): { bg: string; text: string; border: string } {
  if (tone === 'ink' || tone === 'lavender' || tone === 'secondary') {
    return {
      bg: '#101010',
      text: '#F7F7F2',
      border: '#101010',
    };
  }
  // Default Signal Yellow (#F5E642) signature highlight
  return {
    bg: '#F5E642',
    text: '#101010',
    border: '#101010',
  };
}

const BASE_ITEMS = [
  { id: 'inspect', label: 'Inspect Design Tokens', group: 'Core', shortcut: '⌘I', desc: 'View color, spacing, and typography scales', icon: Layers },
  { id: 'copy-css', label: 'Copy CSS Variables', group: 'Core', shortcut: '⌘C', desc: 'Export active properties to clipboard', icon: Copy },
  { id: 'react-spec', label: 'Generate Component Spec', group: 'Build', shortcut: '⌘G', desc: 'Structured prompt for coding agents', icon: FileCode },
  { id: 'motion-audit', label: 'Verify Reduced Motion', group: 'Build', shortcut: '⇧M', desc: 'Test prefers-reduced-motion fallback', icon: Sparkles },
  { id: 'branch', label: 'Compare Variation Branch', group: 'Share', shortcut: '⌘B', desc: 'Diff current props against defaults', icon: FolderGit2 },
  { id: 'share', label: 'Share Specimen Link', group: 'Share', shortcut: '⌘S', desc: 'Copy permalink with active variation', icon: Share2 },
  { id: 'export-json', label: 'Download Token JSON', group: 'Export', shortcut: '⌘E', desc: 'W3C design token format', icon: Download },
  { id: 'export-svg', label: 'Export Diagram Frame', group: 'Export', shortcut: '⇧E', desc: 'Crisp vector geometry snapshot', icon: Layers },
];

export function DropdownLabRenderer({ props }: { props: PlaygroundProperties }) {
  const mode = String(props.mode ?? 'standard');
  const triggerLabel = String(props.triggerLabel ?? 'Workspace Actions');
  const optionCount = Math.min(Math.max(Number(props.optionCount ?? 5), 3), 8);
  const alignment = String(props.alignment ?? 'start');
  const animationStyle = String(props.animationStyle ?? 'scale-fade');
  const borderRadius = Math.min(Math.max(Number(props.borderRadius ?? 6), 0), 20);
  const accentTone = String(props.accentTone ?? 'yellow');
  const accent = resolveSpeakHighlight(accentTone);

  const [isOpen, setIsOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSingle, setSelectedSingle] = useState<string>('inspect');
  const [selectedMulti, setSelectedMulti] = useState<string[]>(['inspect', 'react-spec']);
  const [nestedOpen, setNestedOpen] = useState(false);
  const [lastAction, setLastAction] = useState<string>('Inspect Design Tokens');

  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  // Outside-click dismissal (Fixes Audit B.2!)
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (ev: PointerEvent) => {
      const target = ev.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
        setNestedOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen]);

  const visibleItems = BASE_ITEMS.slice(0, optionCount).filter((item) =>
    mode === 'searchable' && query.trim().length > 0
      ? item.label.toLowerCase().includes(query.trim().toLowerCase()) ||
        item.group.toLowerCase().includes(query.trim().toLowerCase())
      : true
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, mode, optionCount]);

  const handleSelect = (id: string, label: string) => {
    setLastAction(label);
    if (mode === 'multi-select' || mode === 'checkbox') {
      setSelectedMulti((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setSelectedSingle(id);
    }
  };

  const pick = (idx: number) => {
    if (mode === 'nested' && idx === 0) setNestedOpen((v) => !v);
    else handleSelect(visibleItems[idx]!.id, visibleItems[idx]!.label);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setNestedOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (visibleItems.length ? (prev + 1) % visibleItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        visibleItems.length ? (prev - 1 + visibleItems.length) % visibleItems.length : 0
      );
    } else if (
      e.key === 'Enter' &&
      visibleItems[activeIndex] &&
      (e.target as HTMLElement).getAttribute('role') === 'combobox' // other buttons in here keep their own Enter
    ) {
      e.preventDefault();
      pick(activeIndex);
    }
  };

  const alignClass =
    alignment === 'center'
      ? 'items-center'
      : alignment === 'end'
        ? 'items-end'
        : 'items-start';

  const transitionStyle: React.CSSProperties =
    animationStyle === 'instant'
      ? { transition: 'none' }
      : animationStyle === 'slide-down'
        ? {
            transition:
              'opacity 170ms cubic-bezier(0.23, 1, 0.32, 1), transform 170ms cubic-bezier(0.23, 1, 0.32, 1)',
            transform: isOpen ? 'translateY(0)' : 'translateY(-8px)',
            opacity: isOpen ? 1 : 0,
            transformOrigin: 'top',
          }
        : {
            transition:
              'opacity 160ms cubic-bezier(0.23, 1, 0.32, 1), transform 160ms cubic-bezier(0.23, 1, 0.32, 1)',
            transform: isOpen ? 'scale(1) translateY(0)' : 'scale(0.96) translateY(-4px)',
            opacity: isOpen ? 1 : 0,
            transformOrigin: alignment === 'end' ? 'top right' : alignment === 'center' ? 'top center' : 'top left',
          };

  const isMega = mode === 'mega';
  const optionId = (id: string) => `${listId}-${id}`;
  // Focus stays on the trigger or the filter while the arrows move, so each names the option it points at.
  const pointsAt = {
    'aria-controls': isOpen ? listId : undefined,
    'aria-activedescendant': isOpen && visibleItems[activeIndex] ? optionId(visibleItems[activeIndex].id) : undefined,
  };

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={`w-full ${isMega ? 'max-w-lg' : 'max-w-md'} mx-auto flex flex-col ${alignClass} min-h-[268px] justify-start select-none`}
    >
      {/* Contextual Workspace Header Bar */}
      <div className="w-full mb-2 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
          Active: <strong className="text-[var(--ink-primary)]">{lastAction}</strong>
        </span>
        <span className="font-mono text-[10px] text-[var(--text-secondary)]">
          {isOpen ? 'Esc or click outside to close' : 'Click trigger to open'}
        </span>
      </div>

      {/* Trigger Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          role="combobox"
          aria-label={triggerLabel}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          {...pointsAt}
          onClick={() => setIsOpen((v) => !v)}
          style={{ borderRadius: `${Math.min(borderRadius, 12)}px` }}
          className="inline-flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold bg-[var(--bg-elevated)] text-[var(--ink-primary)] border-2 border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] hover:border-[#101010] transition-colors min-h-[42px]"
        >
          <span>{triggerLabel}</span>
          {mode === 'multi-select' && selectedMulti.length > 0 && (
            <span className="font-mono text-xs px-1.5 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] tabular-nums">
              {selectedMulti.length}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Selected pills in multi-select variation */}
      {mode === 'multi-select' && selectedMulti.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {selectedMulti.map((id) => {
            const item = BASE_ITEMS.find((b) => b.id === id);
            if (!item) return null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010] font-medium"
              >
                {item.label}
                <button
                  type="button"
                  aria-label={`Remove ${item.label}`}
                  onClick={() => handleSelect(item.id, item.label)}
                  className="-my-0.5 -mr-1.5 flex h-6 w-6 items-center justify-center hover:opacity-75"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Floating Menu Surface (Supports Multi-Column Mega Menu — Fixes Audit B.6!) */}
      {isOpen && (
        <div
          style={{
            borderRadius: `${borderRadius}px`,
            ...transitionStyle,
            boxShadow: '0 8px 24px rgba(16, 16, 16, 0.14)',
          }}
          className={`mt-2 w-full ${
            isMega ? 'max-w-[500px] p-3' : 'max-w-[335px] p-1.5'
          } bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] z-10`}
        >
          {mode === 'searchable' && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 mb-1.5 bg-[var(--bg-canvas)] border border-[var(--ink-primary)]">
              <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
              <input
                type="text"
                role="combobox"
                aria-expanded={isOpen}
                aria-autocomplete="list"
                {...pointsAt}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter commands..."
                aria-label="Filter dropdown options"
                className="w-full bg-transparent text-xs text-[var(--ink-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear filter"
                  onClick={() => setQuery('')}
                  className="-my-1 flex h-6 w-6 shrink-0 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {visibleItems.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
              No matching options for “{query}”
            </div>
          ) : isMega ? (
            <div id={listId} role="listbox" aria-label={triggerLabel} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {visibleItems.map((item, idx) => {
                const Icon = item.icon;
                const isFocused = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    id={optionId(item.id)}
                    aria-selected={selectedSingle === item.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item.id, item.label)}
                    style={{
                      borderRadius: `${Math.max(borderRadius - 3, 2)}px`,
                      backgroundColor: isFocused ? accent.bg : 'var(--bg-canvas)',
                      color: isFocused ? accent.text : 'var(--ink-primary)',
                    }}
                    className="p-2.5 border border-[var(--border-subtle)] text-left transition-colors flex items-start gap-2.5"
                  >
                    <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase opacity-70">
                        {item.group}
                      </span>
                      <span className="block text-xs font-semibold truncate">{item.label}</span>
                      <span className="block text-[11px] opacity-80 truncate mt-0.5">
                        {item.desc}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              id={listId}
              role="listbox"
              aria-label={triggerLabel}
              aria-multiselectable={mode === 'multi-select' || mode === 'checkbox' || undefined}
              className="space-y-0.5"
            >
              {visibleItems.map((item, idx) => {
                const Icon = item.icon;
                const isChecked =
                  mode === 'multi-select' || mode === 'checkbox'
                    ? selectedMulti.includes(item.id)
                    : selectedSingle === item.id;
                const isFocused = idx === activeIndex;
                const prevGroup = idx > 0 ? visibleItems[idx - 1]?.group : null;
                const showGroupHeader = mode === 'grouped' && item.group !== prevGroup;

                return (
                  <React.Fragment key={item.id}>
                    {showGroupHeader && (
                      <div
                        className={`px-2.5 pt-2 pb-1 text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] ${
                          idx > 0 ? 'border-t border-[var(--border-subtle)] mt-1' : ''
                        }`}
                      >
                        {item.group}
                      </div>
                    )}
                    <button
                      type="button"
                      role="option"
                      id={optionId(item.id)}
                      aria-selected={isChecked}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => pick(idx)}
                      style={{
                        borderRadius: `${Math.max(borderRadius - 3, 2)}px`,
                        backgroundColor: isFocused ? accent.bg : 'transparent',
                        color: isFocused ? accent.text : 'var(--ink-primary)',
                      }}
                      className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 text-left text-xs transition-colors"
                    >
                      <span className="flex items-start gap-2.5 min-w-0">
                        {(mode === 'checkbox' || mode === 'multi-select') && (
                          <span
                            className={`w-4 h-4 mt-0.5 border border-[#101010] flex items-center justify-center shrink-0 ${
                              isChecked ? 'bg-[#F5E642] text-[#101010]' : 'bg-[var(--bg-canvas)]'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3" />}
                          </span>
                        )}

                        {(mode === 'icons' || mode === 'custom' || mode === 'standard') && (
                          <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-85" />
                        )}

                        <span className="min-w-0">
                          <span className="block font-medium truncate">{item.label}</span>
                          {mode === 'custom' && (
                            <span className="block text-[11px] opacity-75 truncate mt-0.5">
                              {item.desc}
                            </span>
                          )}
                        </span>
                      </span>

                      <span className="flex items-center gap-1.5 shrink-0">
                        {mode === 'nested' && idx === 0 ? (
                          <ChevronRight className="w-3.5 h-3.5 opacity-80" />
                        ) : (
                          <>
                            {isChecked && mode !== 'checkbox' && mode !== 'multi-select' && (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <kbd className="font-mono text-[10px] px-1 py-0.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-subtle)]">
                              {item.shortcut}
                            </kbd>
                          </>
                        )}
                      </span>
                    </button>

                    {mode === 'nested' && idx === 0 && nestedOpen && (
                      <div className="ml-5 pl-2.5 my-1 border-l-2 border-[#F5E642] space-y-0.5">
                        {[
                          'W3C Design Tokens (.json)',
                          'CSS Custom Properties (.css)',
                          'Tailwind v4 Theme',
                        ].map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => handleSelect(sub, sub)}
                            className="w-full text-left px-2 py-1.5 text-[11px] text-[var(--text-secondary)] hover:text-[#101010] hover:bg-[#F5E642]"
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
