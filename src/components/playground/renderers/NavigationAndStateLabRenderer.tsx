import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Folder,
  HelpCircle,
  Home,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import type { PlaygroundProperties } from '@shared/types';

export function NavigationShellLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'navbar');
  const [activeNav, setActiveNav] = useState(0);
  const [currentPage, setCurrentPage] = useState(2);

  if (specimen === 'sidebar') {
    const collapsed = Boolean(props.collapsed);
    const sidebarWidth = Math.min(Math.max(Number(props.sidebarWidth ?? 220), 180), 280);
    const showBadges = props.showBadges !== false;
    const [manualCollapsed, setManualCollapsed] = useState<boolean | null>(null);
    const isCollapsed = manualCollapsed ?? collapsed;

    const links = [
      { label: 'Discover', icon: Compass, badge: '01' },
      { label: 'Inventory', icon: Layers, badge: '24' },
      { label: 'Calendar', icon: Calendar, badge: '' },
      { label: 'Settings', icon: Settings, badge: '' },
    ];

    return (
      <div className="w-full max-w-lg mx-auto h-[250px] overflow-hidden border-2 border-[var(--ink-primary)] bg-[var(--bg-canvas)] flex">
        <aside
          style={{ width: isCollapsed ? '58px' : `${sidebarWidth}px` }}
          className="bg-[var(--bg-surface)] border-r border-[var(--border-strong)] p-2.5 flex flex-col justify-between transition-[width] duration-200 shrink-0"
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 py-1.5 mb-2">
              {!isCollapsed && (
                <span className="font-display text-xs font-bold tracking-tight text-[var(--ink-primary)]">
                  SpeakUI
                </span>
              )}
              <button
                type="button"
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                onClick={() => setManualCollapsed(!isCollapsed)}
                className="p-1 hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </div>

            {links.map((item, idx) => {
              const Icon = item.icon;
              const active = activeNav === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => setActiveNav(idx)}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 text-xs transition-colors border ${
                    active
                      ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)] border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!isCollapsed && showBadges && item.badge && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#101010] text-[#F5E642] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="px-2 py-1 font-mono text-[10px] text-[var(--text-secondary)] truncate">
            {isCollapsed ? '58px' : `${sidebarWidth}px`}
          </div>
        </aside>

        <div className="flex-1 p-5 flex flex-col justify-between bg-[var(--bg-elevated)]">
          <div>
            <div className="font-mono text-[11px] uppercase text-[var(--text-secondary)]">
              Active Destination
            </div>
            <div className="font-display text-base font-bold mt-0.5">
              {links[activeNav]?.label} Surface
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
              Toggle the rail button or width slider to inspect how canvas room expands without losing one-click wayfinding.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setManualCollapsed(null)}
            className="self-start text-[11px] font-mono uppercase underline text-[var(--ink-primary)]"
          >
            Sync with inspector toggle
          </button>
        </div>
      </div>
    );
  }

  if (specimen === 'states') {
    const viewState = String(props.viewState ?? 'skeleton');
    const rowCount = Math.min(Math.max(Number(props.rowCount ?? 3), 2), 5);
    const animateShimmer = props.animateShimmer !== false;
    const [overrideState, setOverrideState] = useState<string | null>(null);
    const current = overrideState ?? viewState;

    return (
      <div className="w-full max-w-md mx-auto space-y-3">
        {overrideState && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setOverrideState(null)}
              className="text-[11px] font-mono uppercase underline text-[var(--ink-primary)]"
            >
              Return to inspector state ({viewState})
            </button>
          </div>
        )}
        <div className="border-2 border-[var(--ink-primary)] bg-[var(--bg-elevated)] p-4 min-h-[210px] flex flex-col justify-center">
          {current === 'skeleton' && (
            <div className="space-y-3" aria-busy="true" aria-label="Loading concepts">
              {Array.from({ length: rowCount }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                >
                  <div className="space-y-2 flex-1">
                    <div
                      className={`h-3 w-2/5 bg-[var(--bg-surface)] ${
                        animateShimmer ? 'animate-pulse' : ''
                      }`}
                    />
                    <div
                      className={`h-2.5 w-4/5 bg-[var(--bg-surface)] ${
                        animateShimmer ? 'animate-pulse' : ''
                      }`}
                    />
                  </div>
                  <div className="h-6 w-14 bg-[#F5E642]/40" />
                </div>
              ))}
            </div>
          )}

          {current === 'loaded' && (
            <div className="space-y-2.5">
              {['Dropdown Menu', 'Backdrop Blur', 'Visual Hierarchy', 'Spring Physics', 'CSS Grid']
                .slice(0, rowCount)
                .map((name, i) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-3 p-2.5 bg-[var(--bg-canvas)] border border-[var(--ink-primary)]"
                  >
                    <div>
                      <div className="text-xs font-bold text-[var(--ink-primary)]">{name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        Geometry matches skeleton height (zero layout shift)
                      </div>
                    </div>
                    <span className="font-mono text-[10px] px-2 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010]">
                      v1.{i}
                    </span>
                  </div>
                ))}
            </div>
          )}

          {current === 'empty' && (
            <div className="text-center py-6 px-4 space-y-2.5">
              <BookOpen className="w-6 h-6 mx-auto text-[var(--ink-primary)]" />
              <div className="font-display text-sm font-bold">Nothing collected yet.</div>
              <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
                Your first discovery is waiting—explore an interactive specimen to begin your archive.
              </p>
              <button
                type="button"
                onClick={() => setOverrideState('loaded')}
                className="mt-1 px-4 py-2 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
              >
                Preview Populated State
              </button>
            </div>
          )}

          {current === 'no-results' && (
            <div className="text-center py-6 px-4 space-y-2.5">
              <RotateCcw className="w-5 h-5 mx-auto text-[var(--ink-primary)]" />
              <div className="font-display text-sm font-bold">No concepts match current filters</div>
              <p className="text-xs text-[var(--text-secondary)]">
                Try broadening your domain filter or clearing the search query.
              </p>
              <button
                type="button"
                onClick={() => setOverrideState('loaded')}
                className="mt-1 px-3.5 py-1.5 text-xs border border-[var(--ink-primary)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-medium"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (specimen === 'wayfinding') {
    const separator = String(props.separator ?? 'slash');
    const collapseMiddle = Boolean(props.collapseMiddle);
    const totalPages = Math.min(Math.max(Number(props.totalPages ?? 8), 3), 12);
    const safePage = Math.min(currentPage, totalPages);
    const [expandedCrumb, setExpandedCrumb] = useState(false);
    const [activeCrumbIdx, setActiveCrumbIdx] = useState(3);

    const crumbs = ['Library', 'UI Components', 'Navigation', 'Breadcrumbs'];
    const activeTrail = crumbs.slice(0, activeCrumbIdx + 1);
    const shownCrumbs =
      collapseMiddle && !expandedCrumb && activeTrail.length >= 4
        ? [
            { label: activeTrail[0]!, idx: 0 },
            { label: '…', idx: -1 },
            { label: activeTrail[activeTrail.length - 1]!, idx: activeTrail.length - 1 },
          ]
        : activeTrail.map((label, idx) => ({ label, idx }));

    // Dynamic sliding 3-page window (Fixes Audit B.5!)
    const windowStart = Math.max(1, Math.min(safePage - 1, totalPages - 2));
    const pageButtons = [windowStart, windowStart + 1, windowStart + 2].filter(
      (p) => p <= totalPages
    );

    return (
      <div className="w-full max-w-md mx-auto space-y-5 py-4">
        <div className="space-y-1.5">
          <nav
            aria-label="Breadcrumb specimen"
            className="px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--ink-primary)] flex items-center flex-wrap gap-1.5 text-xs"
          >
            <Home className="w-3.5 h-3.5 text-[var(--text-secondary)] mr-1" />
            {shownCrumbs.map((c, i) => {
              const isLast = i === shownCrumbs.length - 1;
              return (
                <React.Fragment key={`${c.label}-${i}`}>
                  {c.idx === -1 ? (
                    <button
                      type="button"
                      aria-label="Expand collapsed path"
                      onClick={() => setExpandedCrumb(true)}
                      className="px-1.5 py-0.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-subtle)] font-mono"
                    >
                      …
                    </button>
                  ) : isLast ? (
                    <span aria-current="page" className="font-bold text-[var(--ink-primary)]">
                      {c.label}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveCrumbIdx(c.idx)}
                      className="text-[var(--text-secondary)] hover:text-[var(--ink-primary)] underline-offset-4 hover:underline"
                    >
                      {c.label}
                    </button>
                  )}
                  {!isLast &&
                    (separator === 'chevron' ? (
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    ) : (
                      <span className="text-[var(--text-secondary)] font-mono">/</span>
                    ))}
                </React.Fragment>
              );
            })}
          </nav>

          {activeCrumbIdx < 3 && (
            <button
              type="button"
              onClick={() => setActiveCrumbIdx(3)}
              className="font-mono text-[11px] underline text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
            >
              Restore full 4-level trail
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--bg-elevated)] border border-[var(--ink-primary)]">
          <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 border border-[var(--ink-primary)] bg-[var(--bg-canvas)] disabled:opacity-35"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {pageButtons.map((p) => (
              <button
                key={p}
                type="button"
                aria-current={safePage === p ? 'page' : undefined}
                onClick={() => setCurrentPage(p)}
                className={`w-7 h-7 text-xs font-mono tabular-nums border ${
                  safePage === p
                    ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-bold'
                    : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 border border-[var(--ink-primary)] bg-[var(--bg-canvas)] disabled:opacity-35"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default: Navigation Bar Specimen
  const navStyle = String(props.navStyle ?? 'editorial');
  const height = Math.min(Math.max(Number(props.height ?? 60), 48), 76);
  const itemSpacing = Math.min(Math.max(Number(props.itemSpacing ?? 20), 10), 32);
  const showHairline = props.showHairline !== false;
  const indicatorStyle = String(props.indicatorStyle ?? 'pill');

  const navLinks = ['Discover', 'Inventory', 'Calendar', 'Insights'];

  return (
    <div className="w-full py-6">
      <header
        style={{ height: `${height}px` }}
        className={`w-full px-4 flex items-center justify-between transition-[height,background-color,border-color] ${
          navStyle === 'floating'
            ? 'rounded-full bg-[var(--bg-elevated)] border-2 border-[var(--border-strong)] max-w-lg mx-auto shadow-md'
            : `bg-[var(--bg-elevated)] ${
                showHairline ? 'border-b-2 border-[var(--border-strong)]' : ''
              }`
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-[#F5E642] border border-[#101010]" />
          <span className="font-display text-sm font-bold">SpeakUI</span>
        </div>

        <nav style={{ gap: `${itemSpacing}px` }} className="flex items-center">
          {navLinks.map((item, idx) => {
            const active = activeNav === idx;
            return (
              <button
                key={item}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveNav(idx)}
                className={`text-xs transition-colors py-1.5 px-2.5 ${
                  indicatorStyle === 'pill'
                    ? active
                      ? 'bg-[#F5E642] text-[#101010] border border-[#101010] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                    : indicatorStyle === 'underline'
                      ? active
                        ? 'text-[var(--ink-primary)] font-bold border-b-2 border-[#F5E642]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                      : active
                        ? 'text-[var(--ink-primary)] font-bold'
                        : 'text-[var(--text-secondary)]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </nav>

        {navStyle !== 'floating' && (
          <span className="hidden sm:inline-flex px-2.5 py-1 text-[11px] font-semibold bg-[#101010] text-[#F7F7F2]">
            Studio
          </span>
        )}
      </header>
    </div>
  );
}

export function InteractiveStateLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'modal');

  const [modalOpen, setModalOpen] = useState(true);
  const [popoverOpen, setPopoverOpen] = useState(true);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<number[]>([0]);
  const [toasts, setToasts] = useState<Array<{ id: number; text: string; undone?: boolean }>>([
    { id: 1, text: 'Added "Modal Dialog" to Inventory' },
  ]);

  const dialogRef = useRef<HTMLDivElement>(null);

  // Reset tooltip visibility cleanly when switching between popover & tooltip modes
  const overlayKind = String(props.overlayKind ?? 'popover');
  useEffect(() => {
    if (overlayKind === 'tooltip') {
      setTooltipVisible(false);
    }
  }, [overlayKind]);

  if (specimen === 'popover') {
    const placement = String(props.placement ?? 'top');
    const offsetPx = Math.min(Math.max(Number(props.offsetPx ?? 10), 4), 20);
    const showArrow = props.showArrow !== false;
    const [densityVal, setDensityVal] = useState(16);

    const isOpen = overlayKind === 'popover' ? popoverOpen : tooltipVisible;

    return (
      <div
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setPopoverOpen(false);
            setTooltipVisible(false);
          }
        }}
        className="min-h-[250px] flex flex-col items-center justify-center relative py-8"
      >
        <div
          className={`relative flex items-center justify-center ${
            placement === 'right' ? 'flex-row gap-3' : 'flex-col'
          }`}
        >
          {isOpen && placement === 'top' && (
            <div
              role={overlayKind === 'tooltip' ? 'tooltip' : 'dialog'}
              style={{ marginBottom: `${offsetPx}px` }}
              className="relative px-3.5 py-2.5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] shadow-lg max-w-[240px] text-xs"
            >
              {overlayKind === 'tooltip' ? (
                <div className="flex items-center gap-2">
                  <span>Inspect token contrast</span>
                  <kbd className="font-mono text-[10px] px-1 bg-[#F5E642] text-[#101010] border border-[#101010]">
                    ⇧C
                  </kbd>
                </div>
              ) : (
                <div className="space-y-2 w-48">
                  <div className="font-bold text-[var(--ink-primary)]">Grid Gutter</div>
                  <input
                    type="range"
                    min={8}
                    max={32}
                    value={densityVal}
                    onChange={(e) => setDensityVal(Number(e.target.value))}
                    aria-label="Popover gutter slider"
                  />
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                    Current: {densityVal}px
                  </div>
                </div>
              )}
              {showArrow && (
                <span className="w-2.5 h-2.5 bg-[var(--bg-elevated)] border-r-2 border-b-2 border-[var(--ink-primary)] rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
              )}
            </div>
          )}

          {/* Proper Hover/Focus + MouseLeave/Blur dismissal for Tooltip (Fixes Audit B.4!) */}
          <button
            type="button"
            onClick={() => {
              if (overlayKind === 'popover') setPopoverOpen((v) => !v);
            }}
            onMouseEnter={() => overlayKind === 'tooltip' && setTooltipVisible(true)}
            onMouseLeave={() => overlayKind === 'tooltip' && setTooltipVisible(false)}
            onFocus={() => overlayKind === 'tooltip' && setTooltipVisible(true)}
            onBlur={() => overlayKind === 'tooltip' && setTooltipVisible(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] hover:bg-[#F5E642] hover:text-[#101010] text-xs font-semibold transition-colors min-h-[42px]"
          >
            {overlayKind === 'tooltip' ? (
              <>
                <HelpCircle className="w-4 h-4" />
                <span>Hover or Focus Trigger</span>
              </>
            ) : (
              <>
                <Sliders className="w-4 h-4" />
                <span>{popoverOpen ? 'Close Popover' : 'Open Popover'}</span>
              </>
            )}
          </button>

          {isOpen && (placement === 'bottom' || placement === 'right') && (
            <div
              role={overlayKind === 'tooltip' ? 'tooltip' : 'dialog'}
              style={
                placement === 'bottom'
                  ? { marginTop: `${offsetPx}px` }
                  : { marginLeft: `${offsetPx}px` }
              }
              className="relative px-3.5 py-2.5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] shadow-lg max-w-[240px] text-xs"
            >
              {overlayKind === 'tooltip' ? (
                <span>Read-only hint anchored {placement}</span>
              ) : (
                <div className="space-y-2 w-48">
                  <div className="font-bold text-[var(--ink-primary)]">Stage Spacing</div>
                  <input
                    type="range"
                    min={8}
                    max={32}
                    value={densityVal}
                    onChange={(e) => setDensityVal(Number(e.target.value))}
                    aria-label="Stage spacing slider"
                  />
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                    {densityVal}px gap
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (specimen === 'accordion') {
    const allowMultiple = Boolean(props.allowMultiple);
    const borderStyle = String(props.borderStyle ?? 'hairline');
    const paddingScale = Math.min(Math.max(Number(props.paddingScale ?? 16), 10), 24);

    const sections = [
      {
        q: 'When should I use progressive disclosure?',
        a: 'When secondary specifications would overwhelm first-time scanning, yet need to stay reachable without leaving the page.',
      },
      {
        q: 'Single-expand vs multi-expand behavior?',
        a: 'Single-expand keeps vertical height tight; multi-expand lets readers compare two open sections side by side.',
      },
      {
        q: 'Required keyboard semantics?',
        a: 'Each header uses a native <button> with aria-expanded="true|false" and aria-controls pointing to the region.',
      },
    ];

    const toggleIndex = (idx: number) => {
      if (allowMultiple) {
        setOpenAccordions((prev) =>
          prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
        );
      } else {
        setOpenAccordions((prev) => (prev.includes(idx) ? [] : [idx]));
      }
    };

    return (
      <div
        className={`w-full max-w-md mx-auto ${
          borderStyle === 'cards'
            ? 'space-y-2'
            : 'border-2 border-[var(--ink-primary)] bg-[var(--bg-elevated)] divide-y divide-[var(--ink-primary)] overflow-hidden'
        }`}
      >
        {sections.map((sec, idx) => {
          const isOpen = openAccordions.includes(idx);
          return (
            <div
              key={sec.q}
              className={
                borderStyle === 'cards'
                  ? 'border border-[var(--ink-primary)] bg-[var(--bg-elevated)] overflow-hidden'
                  : ''
              }
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleIndex(idx)}
                style={{ padding: `${paddingScale}px` }}
                className="w-full flex items-center justify-between gap-3 text-left text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] transition-colors"
              >
                <span>{sec.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div
                  style={{
                    paddingLeft: `${paddingScale}px`,
                    paddingRight: `${paddingScale}px`,
                    paddingBottom: `${paddingScale}px`,
                  }}
                  className="text-xs text-[var(--text-secondary)] leading-relaxed"
                >
                  {sec.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (specimen === 'toast') {
    const toastTone = String(props.toastTone ?? 'success');
    const position = String(props.position ?? 'bottom-right');
    const includeAction = props.includeAction !== false;

    const spawnToast = () => {
      setToasts((prev) => [
        ...prev.slice(-2),
        { id: Date.now(), text: `Saved specimen snapshot #${prev.length + 1}` },
      ]);
    };

    return (
      <div className="w-full max-w-lg mx-auto h-[230px] border-2 border-[var(--ink-primary)] bg-[var(--bg-canvas)] relative p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
            Viewport · aria-live="polite"
          </span>
          <button
            type="button"
            onClick={spawnToast}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
          >
            <Bell className="w-3.5 h-3.5" />
            Trigger Action
          </button>
        </div>

        <div
          aria-live="polite"
          className={`flex flex-col gap-2 max-w-xs w-full ${
            position === 'top-center' ? 'mx-auto mb-auto mt-3' : 'ml-auto mt-auto'
          }`}
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-2.5 px-3 py-2.5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] shadow-md text-xs"
            >
              <span className="flex items-center gap-2 min-w-0">
                {toastTone === 'warning' ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--ink-primary)] shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ink-primary)] shrink-0" />
                )}
                <span className="truncate font-medium">
                  {t.undone ? 'Action undone' : t.text}
                </span>
              </span>

              <span className="flex items-center gap-1.5 shrink-0">
                {includeAction && !t.undone && (
                  <button
                    type="button"
                    onClick={() =>
                      setToasts((prev) =>
                        prev.map((item) => (item.id === t.id ? { ...item, undone: true } : item))
                      )
                    }
                    className="font-mono text-[11px] font-semibold px-1.5 py-0.5 bg-[#F5E642] text-[#101010] border border-[#101010]"
                  >
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                  className="text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: Modal / Drawer Specimen with Genuine Keyboard Tab Focus Trap (Fixes Audit B.3!)
  const scrimOpacity = Math.min(Math.max(Number(props.scrimOpacity ?? 65), 20), 90);
  const scrimBlur = Math.min(Math.max(Number(props.scrimBlur ?? 6), 0), 16);
  const dialogWidth = Math.min(Math.max(Number(props.dialogWidth ?? 440), 300), 540);
  const borderRadius = Math.min(Math.max(Number(props.borderRadius ?? 6), 0), 20);
  const dismissOnBackdrop = props.dismissOnBackdrop !== false;
  const variant = String(props.variant ?? 'confirm');

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setModalOpen(false);
      return;
    }
    if (e.key === 'Tab' && dialogRef.current) {
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey) {
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  };

  return (
    <div className="w-full h-[290px] border-2 border-[var(--ink-primary)] bg-[var(--bg-canvas)] relative overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 p-5 flex flex-col justify-between pointer-events-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Folder className="w-4 h-4" />
            <span>Underlying Workspace Layer</span>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-3.5 py-1.5 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
          >
            Open {variant === 'drawer' ? 'Side Drawer' : 'Modal Dialog'}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 opacity-60">
          <div className="h-16 bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
          <div className="h-16 bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
          <div className="h-16 bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
        </div>
      </div>

      {modalOpen && (
        <div
          onClick={() => {
            if (dismissOnBackdrop) setModalOpen(false);
          }}
          style={{
            backgroundColor: `rgba(16, 16, 16, ${scrimOpacity / 100})`,
            backdropFilter: `blur(${scrimBlur}px)`,
          }}
          className={`absolute inset-0 z-10 flex ${
            variant === 'drawer' ? 'justify-end' : 'items-center justify-center p-4'
          }`}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Specimen modal dialog"
            onKeyDown={handleDialogKeyDown}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: variant === 'drawer' ? '260px' : `min(100%, ${dialogWidth}px)`,
              borderRadius: variant === 'drawer' ? '0px' : `${borderRadius}px`,
            }}
            className={`bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] p-5 shadow-2xl ${
              variant === 'drawer' ? 'h-full flex flex-col justify-between border-l-2' : 'space-y-3'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-bold text-[var(--ink-primary)]">
                  {variant === 'form'
                    ? 'Create Design Token'
                    : variant === 'drawer'
                      ? 'Property Inspector'
                      : 'Archive Concept?'}
                </h4>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setModalOpen(false)}
                  className="p-1 text-[var(--text-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {variant === 'form'
                  ? 'Scoped tokens keep warm white and dark surfaces synchronized.'
                  : 'Tab focus cycles strictly inside this dialog. Press Escape or Cancel to return.'}
              </p>
              {variant === 'form' && (
                <input
                  type="text"
                  defaultValue="--signal-yellow"
                  aria-label="Token name"
                  className="w-full mt-2 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--ink-primary)] text-xs font-mono text-[var(--ink-primary)]"
                />
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3 py-1.5 text-xs text-[var(--ink-primary)] border border-[var(--ink-primary)] bg-[var(--bg-canvas)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className={`px-3.5 py-1.5 text-xs font-semibold border border-[#101010] ${
                  variant === 'confirm'
                    ? 'bg-[#101010] text-[#F5E642]'
                    : 'bg-[#F5E642] text-[#101010]'
                }`}
              >
                {variant === 'confirm' ? 'Confirm Archive' : 'Save Token'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
