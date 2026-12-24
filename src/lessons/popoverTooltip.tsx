import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bold, Italic, Link, MessageSquare, Quote, Settings2, Undo2 } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag } from './kit';

const TOOLS: Array<{ id: string; name: string; Icon: ComponentType<{ className?: string }> }> = [
  { id: 'bold', name: 'Bold', Icon: Bold },
  { id: 'italic', name: 'Italic', Icon: Italic },
  { id: 'link', name: 'Add link', Icon: Link },
  { id: 'quote', name: 'Quote', Icon: Quote },
  { id: 'comment', name: 'Comment', Icon: MessageSquare },
  { id: 'undo', name: 'Undo', Icon: Undo2 },
];
const DELAY = 400;
const DAILY = [12, 18, 9, 22, 27, 15, 11, 19, 24, 16, 30, 21, 14, 26];
const WEEKLY = [116, 141, 157, 123];
type Period = 'Daily' | 'Weekly';

/** An icon button whose name appears in a small hint after a short hover, or at once on keyboard focus. */
function Tool({ tool, forced, onUse, onSeen }: { tool: (typeof TOOLS)[number]; forced: boolean; onUse: () => void; onSeen: () => void }) {
  const [show, setShow] = useState(false);
  const timer = useRef(0);
  const open = () => {
    setShow(true);
    onSeen();
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const visible = show || forced;
  return (
    <span className="relative">
      <button
        type="button"
        aria-label={tool.name}
        onPointerEnter={() => {
          clearTimeout(timer.current);
          timer.current = window.setTimeout(open, DELAY);
        }}
        onPointerLeave={() => {
          clearTimeout(timer.current);
          setShow(false);
        }}
        onFocus={open}
        onBlur={() => setShow(false)}
        onKeyDown={(e) => e.key === 'Escape' && setShow(false)}
        onClick={onUse}
        className="w-11 h-11 inline-flex items-center justify-center text-[#101010] hover:bg-[#E8E8E2] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642]"
      >
        <tool.Icon className="w-[18px] h-[18px]" />
      </button>
      <AnimatePresence>
        {visible && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-20 px-2 py-1 bg-[#101010] text-[#F7F7F2] text-xs font-semibold whitespace-nowrap"
          >
            {tool.name}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function ChartCard({ period, onPeriod, open, setOpen, named }: { period: Period; onPeriod: (p: Period) => void; open: boolean; setOpen: (o: boolean) => void; named: boolean }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [avg, setAvg] = useState(false);
  const bars = period === 'Daily' ? DAILY : WEEKLY;
  const top = Math.max(...bars);

  useEffect(() => {
    if (!open || named) return;
    popRef.current?.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!(e.target instanceof Node) || popRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, named, setOpen]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] p-4 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="m-0 font-display text-lg font-bold">Visitors</p>
          <p className="m-0 text-[13px] text-[#333333]">{period === 'Daily' ? 'Last 14 days' : 'Last 4 weeks'}</p>
        </div>
        <button
          ref={triggerRef}
          type="button"
          aria-label="Chart settings"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`w-11 h-11 inline-flex items-center justify-center hover:bg-[#E8E8E2] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642] ${open ? 'bg-[#E8E8E2]' : ''}`}
        >
          <Settings2 className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <div aria-hidden="true" className="mt-4 h-28 flex items-end gap-1">
        {bars.map((v, i) => (
          <motion.span key={`${period}-${i}`} layout initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} className="flex-1 bg-[#101010] origin-bottom" style={{ height: `${(v / top) * 100}%` }} />
        ))}
      </div>
      {avg && <span aria-hidden="true" className="absolute left-4 right-4 bottom-[64px] border-t-2 border-dashed border-[#A5A59D]" />}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={popRef}
            role="dialog"
            aria-label="Chart settings"
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return;
              e.stopPropagation();
              close();
            }}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16 }}
            className="absolute right-2 top-[60px] z-20 w-[220px] origin-top-right bg-[#F7F7F2] border-2 border-[#101010] p-3 shadow-[0_12px_32px_-8px_rgba(16,16,16,0.45)]"
          >
            <span aria-hidden="true" className="absolute -top-[7px] right-[18px] w-3 h-3 rotate-45 bg-[#F7F7F2] border-l-2 border-t-2 border-[#101010]" />
            <p className="m-0 mb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#333333]">Show</p>
            <div role="group" aria-label="Period" className="grid grid-cols-2 border-2 border-[#101010]">
              {(['Daily', 'Weekly'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={period === p}
                  onClick={() => onPeriod(p)}
                  className={`min-h-[40px] text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642] ${period === p ? 'bg-[#101010] text-[#F7F7F2]' : 'hover:bg-[#E8E8E2]'}`}
                >
                  {p}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 min-h-[36px] text-sm cursor-pointer">
              <input type="checkbox" checked={avg} onChange={(e) => setAvg(e.target.checked)} className="w-4 h-4 accent-[#101010]" />
              Show the average
            </label>
            {named && <Tag className="absolute -bottom-3 left-3 translate-y-full">Popover</Tag>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PopStage({ beat, done, showMe }: StageProps) {
  const [period, setPeriod] = useState<Period>('Daily');
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState('');
  const seen = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    setOpen(named);
  }, [beat, named]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'icons') done('shown');
    else if (beat === 'card') {
      setOpen(true);
      setPeriod('Weekly');
      done('shown');
    }
  }, [showMe, beat, done]);

  const editor = (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap border-b border-[#101010]/15 px-1 pt-1">
        {TOOLS.map((t) => (
          <Tool
            key={t.id}
            tool={t}
            forced={(named || beat === 'which') && t.id === 'comment'}
            onSeen={() => seen.current.add(t.id)}
            onUse={() => {
              if (beat !== 'icons') return;
              if (t.id !== 'comment') return setHint(`That was ${t.name}. Point at a button, or Tab to it, to see its name.`);
              setHint('');
              const n = seen.current.size;
              done('found', n > 1 ? `You read ${n} hints on the way.` : undefined);
            }}
          />
        ))}
        {named && <Tag className="absolute right-2 top-2">Tooltip</Tag>}
      </div>
      <p className="m-0 p-4 text-[15px] leading-relaxed">
        The east wing opens in May. <mark className="bg-[#F5E642]/60 text-inherit">Check the date with Rui before this goes out.</mark>
      </p>
    </div>
  );

  return (
    <div className="w-full max-w-[740px] flex flex-col items-center gap-5">
      {/* The museum's content desk on a desktop monitor: newsletter editor and visitor numbers */}
      <div className="w-full flex flex-col items-center">
        <div className="w-full p-2.5 sm:p-3 bg-[#1C1C1A] rounded-[14px] ring-1 ring-[#F7F7F2]/10 shadow-[0_48px_90px_-40px_rgba(0,0,0,0.95)]">
          <div className="flex min-h-[320px] rounded-[6px] bg-[#E8E8E2] text-[#101010]">
            <aside aria-hidden="true" className="hidden sm:flex w-[138px] shrink-0 flex-col gap-1 p-3 border-r border-[#A5A59D]/60 text-xs">
              <p className="m-0 mb-3 font-display text-sm font-bold leading-tight">Rio Museum</p>
              {['Pages', 'Newsletter', 'Visitors', 'Shop'].map((s) => {
                const on = s === (beat === 'card' ? 'Visitors' : 'Newsletter');
                return (
                  <span key={s} className={`px-2 py-1.5 ${on ? 'bg-[#101010] text-[#F7F7F2] font-semibold' : 'text-[#333333]'}`}>
                    {s}
                  </span>
                );
              })}
            </aside>
            <div className="flex-1 min-w-0 px-3 sm:px-6 pt-10 pb-6 flex flex-col gap-6">
      {(beat === 'icons' || beat === 'which' || named) && editor}
      {(beat === 'card' || named) && (
        <ChartCard
          period={named ? 'Weekly' : period}
          onPeriod={(p) => {
            setPeriod(p);
            if (beat === 'card' && p === 'Weekly') done('changed');
          }}
          open={open}
          setOpen={setOpen}
          named={named}
        />
      )}
            </div>
          </div>
        </div>
        <span aria-hidden="true" className="block w-24 h-10 bg-[#333333] [clip-path:polygon(28%_0,72%_0,86%_100%,14%_100%)]" />
        <span aria-hidden="true" className="block w-48 h-2.5 rounded-full bg-[#333333]" />
      </div>
      {(beat === 'icons' || beat === 'card') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const popoverTooltipLesson: Lesson = {
  slug: 'popover-tooltip',
  Stage: PopStage,
  beats: [
    {
      id: 'icons',
      step: 'Icons',
      kind: 'task',
      say: 'Leave a note on the highlighted sentence.',
      detail: 'One of these buttons adds a comment. Find it without guessing.',
      replies: {
        found:
          'Each button named itself in a small label after you paused on it, or straight away when you reached it with Tab, then got out of the way.',
        shown: 'It’s the speech bubble. Pause on any button, or Tab to it, and a small label names it, then gets out of the way.',
      },
    },
    {
      id: 'card',
      step: 'Settings',
      kind: 'task',
      say: 'Show this chart by week instead of by day.',
      detail: 'The chart’s settings are behind the small icon in its corner.',
      replies: {
        changed:
          'A small card opened right beside the chart, and the chart changed underneath while it stayed open. Nothing dimmed: Escape or a click elsewhere closes it.',
        shown: 'A small card opens beside the chart, and the chart changes underneath it. Nothing dims; Escape or a click elsewhere closes it.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'What can live in a label that appears when you point at something?',
      options: [
        {
          label: 'The name of an icon button',
          reply: 'Yes. A few words that name or explain, nothing to click. It must also appear on keyboard focus, and the button still needs its own accessible name.',
        },
        {
          label: 'A Delete button',
          reply: 'You can’t reach a button inside something that vanishes when your pointer leaves, and phones have no pointer at all. Controls belong in a card that opens on a click.',
        },
        {
          label: 'An error message',
          reply: 'An error has to stay visible until it’s fixed, and phones can’t point. Put it next to the field it’s about.',
        },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are tooltips and popovers.',
    plain:
      'Small boxes anchored to something on the page that don’t block the rest of it. A tooltip is a short label that appears on hover or keyboard focus and holds only words; a popover opens on a click and can hold a few controls.',
    alsoCalled: ['Tooltip', 'Popover', 'Hint', 'Flyout', 'Popup card'],
    seenIn: 'Icon toolbars in Google Docs and Figma, chart and filter settings, colour pickers and profile cards.',
  },
  prompt:
    'Give every icon-only button an aria-label and a tooltip that appears after a ~400ms hover delay or immediately on keyboard focus, closes on Escape, on blur, or when the pointer leaves both the button and the tooltip, and contains text only. For small settings or pickers use a popover: a button with aria-expanded and aria-haspopup="dialog" that opens a non-modal role="dialog" anchored to it, moves focus inside on open, closes on Escape (returning focus to the trigger) and on outside click, and never dims the page. Position both with collision detection (e.g. Floating UI) so they flip instead of overflowing.',
};
