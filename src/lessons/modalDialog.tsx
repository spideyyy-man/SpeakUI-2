import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Trash2 } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag, stageToggle } from './kit';

type Exit = 'escape' | 'cancel' | 'scrim';
const EXIT_HINT: Record<Exit, string> = {
  escape: 'Escape backed out, and nothing was deleted. Open it again and confirm.',
  cancel: 'Cancel kept the note. Open it again and confirm.',
  scrim: 'Tapping the dimmed area backed out. Open it again and confirm.',
};

type Dim = 'none' | 'dim' | 'blackout';
const DIMS: Array<{ id: Dim; label: string; alpha: number }> = [
  { id: 'none', label: 'None', alpha: 0 },
  { id: 'dim', label: 'Dim', alpha: 0.6 },
  { id: 'blackout', label: 'Blackout', alpha: 0.96 },
];
const DIM_HINT: Partial<Record<Dim, string>> = {
  none: 'With nothing dimmed, the window floats over a page that still looks usable, so people try to tap behind it.',
  blackout: 'Now you can’t see the note you’re deleting. Dim it, don’t hide it.',
};
const alphaOf = (d: Dim) => DIMS.find((x) => x.id === d)!.alpha;

type Way = 'ask' | 'quiet';
const MOMENTS: Array<{ id: string; text: string; fits: Way; hint: Record<Way, string> }> = [
  {
    id: 'account',
    text: 'Delete your account?',
    fits: 'ask',
    hint: {
      ask: 'Right: it can’t be undone, so it’s worth stopping for.',
      quiet: 'Quietly? Deleting an account can’t be undone. That’s worth stopping for.',
    },
  },
  {
    id: 'saved',
    text: 'Changes saved',
    fits: 'quiet',
    hint: {
      quiet: 'Right: good news shouldn’t cost a click.',
      ask: 'Stopping everything to say “saved” makes people click to dismiss good news.',
    },
  },
  {
    id: 'leave',
    text: 'Leave without saving?',
    fits: 'ask',
    hint: {
      ask: 'Right: one wrong tap would lose their work.',
      quiet: 'If it’s quiet, the work is gone before anyone reads it.',
    },
  },
  {
    id: 'tip',
    text: 'New: dark mode is here',
    fits: 'quiet',
    hint: {
      quiet: 'Right: a tip can wait.',
      ask: 'A tip that blocks the screen gets closed unread.',
    },
  },
];
const WAYS: Array<{ id: Way; label: string }> = [
  { id: 'ask', label: 'Stop and ask' },
  { id: 'quiet', label: 'Quiet message' },
];
const ITEMS = ['Oat milk', 'Lemons', 'Coffee beans', 'Bread'];
const ease = [0.23, 1, 0.32, 1] as const;

/** The confirmation window's face; `live` adds the real behaviour (focus kept inside, Escape, buttons). */
function ConfirmWindow({
  live,
  onClose,
  onConfirm,
  cancelRef,
  confirmRef,
}: {
  live: boolean;
  onClose?: (why: Exit) => void;
  onConfirm?: () => void;
  cancelRef?: RefObject<HTMLButtonElement | null>;
  confirmRef?: RefObject<HTMLButtonElement | null>;
}) {
  // Tab and Shift+Tab cycle between the two buttons, so focus never leaves the window.
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose?.('escape');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const onCancel = document.activeElement === cancelRef?.current;
      (onCancel ? confirmRef : cancelRef)?.current?.focus();
    }
  };
  return (
    <div
      role={live ? 'dialog' : undefined}
      aria-modal={live ? true : undefined}
      aria-labelledby={live ? 'confirm-title' : undefined}
      aria-describedby={live ? 'confirm-text' : undefined}
      onKeyDown={live ? onKey : undefined}
      className="w-full bg-[#F7F7F2] text-[#101010] border-2 border-[#101010] p-5 shadow-[0_2px_4px_rgba(16,16,16,0.2),0_24px_48px_-12px_rgba(0,0,0,0.6)]"
    >
      <p id={live ? 'confirm-title' : undefined} className="m-0 font-display text-xl font-bold leading-tight">
        Delete this note?
      </p>
      <p id={live ? 'confirm-text' : undefined} className="m-0 mt-2 text-[15px] text-[#333333]">
        “Shopping list” will be gone for good.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          ref={cancelRef}
          type="button"
          tabIndex={live ? 0 : -1}
          onClick={() => onClose?.('cancel')}
          className="min-h-[44px] border-2 border-[#101010] text-sm font-semibold hover:bg-[#E8E8E2] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
        >
          Cancel
        </button>
        <button
          ref={confirmRef}
          type="button"
          tabIndex={live ? 0 : -1}
          onClick={onConfirm}
          className="min-h-[44px] bg-[#101010] text-[#F7F7F2] border-2 border-[#101010] text-sm font-semibold hover:bg-[#333333] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
        >
          Delete note
        </button>
      </div>
    </div>
  );
}

/** A phone: dark bezel around whatever screen it holds. */
function Phone({ children, small = false }: { children: ReactNode; small?: boolean }) {
  return (
    <div
      className={`relative w-full bg-[#1C1C1A] shadow-[0_40px_80px_-32px_rgba(0,0,0,0.95),inset_0_0_0_1.5px_#333333] ${
        small ? 'p-1.5 rounded-[22px]' : 'p-2.5 rounded-[40px]'
      }`}
    >
      <div className={`relative overflow-hidden bg-[#F7F7F2] text-[#101010] ${small ? 'rounded-[16px]' : 'rounded-[31px]'}`}>{children}</div>
    </div>
  );
}

function StatusBar() {
  return (
    <div aria-hidden="true" className="relative shrink-0 flex items-center justify-between h-10 px-6 text-[13px] font-semibold tabular-nums">
      <span>9:41</span>
      <span className="absolute left-1/2 top-2.5 -translate-x-1/2 w-[88px] h-[25px] rounded-full bg-[#101010]" />
      <span className="flex items-end gap-[2px]">
        {[4, 6, 8, 10].map((h) => (
          <span key={h} className="w-[3px] bg-[#101010]" style={{ height: h }} />
        ))}
        <span className="ml-1.5 w-[22px] h-[11px] p-[1.5px] border-[1.5px] border-[#101010] rounded-[3px]">
          <span className="block h-full w-3/4 bg-[#101010] rounded-[1px]" />
        </span>
      </span>
    </div>
  );
}

/** A notes screen on a phone; the confirmation opens over it and dims it. */
function NoteScreen({
  deleted = false,
  open,
  alpha,
  live,
  onAsk,
  onClose,
  onConfirm,
  focusConfirm = false,
  named = false,
}: {
  deleted?: boolean;
  open: boolean;
  alpha: number;
  live: boolean;
  onAsk?: () => void;
  onClose?: (why: Exit) => void;
  onConfirm?: () => void;
  /** Moves focus to "Delete note" (used by "Show me"). */
  focusConfirm?: boolean;
  named?: boolean;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const goneRef = useRef<HTMLParagraphElement>(null);
  const wasOpen = useRef(false);

  // Opening puts focus on the safe choice; closing hands it back to the button that opened the window.
  useEffect(() => {
    if (!live) return;
    if (open) cancelRef.current?.focus({ preventScroll: true });
    // After a delete the button is gone, so focus lands on the confirmation instead.
    else if (wasOpen.current) (triggerRef.current ?? goneRef.current)?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open, live]);

  useEffect(() => {
    if (open && focusConfirm) confirmRef.current?.focus({ preventScroll: true });
  }, [open, focusConfirm]);

  return (
    <Phone>
    <div className="relative h-[440px] sm:h-[470px]">
      <div inert={open} className="h-full flex flex-col">
        <StatusBar />
        <div className="flex-1 min-h-0 px-5 pt-3 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Notes</p>
            <p className="m-0 mt-1 font-display text-2xl font-bold tracking-[-0.02em]">{deleted ? 'Notes' : 'Shopping list'}</p>
          </div>
          {!deleted && (
            <button
              ref={triggerRef}
              type="button"
              onClick={onAsk}
              tabIndex={live ? 0 : -1}
              className="inline-flex items-center gap-2 px-3 min-h-[44px] border-2 border-[#101010] text-sm font-semibold hover:bg-[#E8E8E2]"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
        {deleted ? (
          <p ref={goneRef} tabIndex={-1} className="m-auto inline-flex items-center gap-2 font-semibold outline-none">
            <Check className="w-5 h-5" aria-hidden="true" />
            Shopping list deleted
          </p>
        ) : (
          <ul className="m-0 mt-6 p-0 list-none space-y-3 text-[15px]">
            {ITEMS.map((it) => (
              <li key={it} className="flex items-center gap-3">
                <span aria-hidden="true" className="w-4 h-4 border-2 border-[#101010]" />
                {it}
              </li>
            ))}
          </ul>
        )}
        </div>
        <span aria-hidden="true" className="shrink-0 block mx-auto mb-2 w-[118px] h-[5px] rounded-full bg-[#101010]" />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            aria-hidden="true"
            onClick={() => onClose?.('scrim')}
            initial={live ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 transition-[background-color] duration-300"
            style={{ backgroundColor: `rgba(16,16,16,${alpha})` }}
          />
        )}
        {open && (
          <motion.div
            key="window"
            initial={live ? { opacity: 0, scale: 0.94 } : false}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease }}
            className="absolute inset-x-5 top-1/2 -translate-y-1/2"
          >
            <ConfirmWindow live={live} onClose={onClose} onConfirm={onConfirm} cancelRef={cancelRef} confirmRef={confirmRef} />
            {named && <Tag className="absolute -bottom-8 left-0">Focus stays in here</Tag>}
          </motion.div>
        )}
      </AnimatePresence>
      {named && <Tag className="absolute bottom-6 right-4">Backdrop (scrim)</Tag>}
    </div>
    </Phone>
  );
}

/** A small phone showing one message: undecided, blocking the screen, or as a quiet bar at the bottom. */
function MiniPhone({ text, way }: { text: string; way?: Way }) {
  return (
    <Phone small>
      <div aria-hidden="true" className="relative h-[210px] sm:h-[230px]">
        <div className="flex items-center justify-between h-6 px-3.5 text-[9px] font-semibold tabular-nums">
          <span>9:41</span>
          <span className="w-9 h-2.5 rounded-full bg-[#101010]" />
          <span className="w-4 h-2 border border-[#101010] rounded-[2px]" />
        </div>
        <div className="px-3 pt-2 space-y-2">
          <div className="h-2 w-1/2 bg-[#101010]" />
          <div className="h-1.5 w-full bg-[#E8E8E2]" />
          <div className="h-1.5 w-5/6 bg-[#E8E8E2]" />
          <div className="h-1.5 w-2/3 bg-[#E8E8E2]" />
          <div className="h-1.5 w-4/5 bg-[#E8E8E2]" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          {!way ? (
            <motion.div
              key="open"
              exit={{ opacity: 0 }}
              className="absolute inset-x-3 top-1/2 -translate-y-1/2 border-2 border-dashed border-[#A5A59D] bg-[#F7F7F2] px-2 py-3 text-[12px] font-semibold text-center"
            >
              {text}
            </motion.div>
          ) : way === 'ask' ? (
            <motion.div key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-[#101010]/60 flex items-center justify-center p-3">
              <motion.span
                initial={{ scale: 0.94 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2, ease }}
                className="w-full bg-[#F7F7F2] border-2 border-[#101010] px-2 py-3 text-[12px] font-semibold text-center"
              >
                {text}
              </motion.span>
            </motion.div>
          ) : (
            <motion.div
              key="quiet"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease }}
              className="absolute inset-x-2 bottom-3 bg-[#101010] text-[#F7F7F2] px-2.5 py-2 text-[11px] font-medium"
            >
              {text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Phone>
  );
}

function ModalStage({ beat, done, showMe }: StageProps) {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [focusConfirm, setFocusConfirm] = useState(false);
  const [dim, setDim] = useState<Dim>('none');
  const [ways, setWays] = useState<Record<string, Way>>({});
  const [hint, setHint] = useState('');
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setOpen(false);
    setFocusConfirm(false);
    setHint('');
  }, [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    const timers: number[] = [];
    if (beat === 'delete') {
      setOpen(true);
      timers.push(window.setTimeout(() => setFocusConfirm(true), 700));
      timers.push(
        window.setTimeout(() => {
          setOpen(false);
          setDeleted(true);
          done('shown');
        }, 1400)
      );
    } else if (beat === 'dim') {
      setDim('dim');
      done('shown');
    } else if (beat === 'decide') {
      setWays(Object.fromEntries(MOMENTS.map((m) => [m.id, m.fits])));
      done('shown');
    }
    return () => timers.forEach(clearTimeout);
  }, [showMe, beat, done]);

  const hintLine = (
    <p aria-live="polite" className="relative m-0 min-h-[1.5rem] text-sm text-center font-semibold text-[#F5E642] max-w-[44ch]">
      {hint}
    </p>
  );

  if (beat === 'delete') {
    return (
      <div className="relative w-full max-w-[340px] flex flex-col items-center gap-5">
        {/* The one question the screen stops to ask, set huge behind the phone */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-y-[56%] font-display font-bold leading-none text-[#1C1C1A] text-[400px] sm:text-[560px]"
        >
          ?
        </span>
        <div className="relative w-full">
        <NoteScreen
          deleted={deleted}
          open={open}
          alpha={alphaOf('dim')}
          live
          focusConfirm={focusConfirm}
          onAsk={() => {
            setOpen(true);
            setHint('');
          }}
          onClose={(why) => {
            setOpen(false);
            setHint(EXIT_HINT[why]);
          }}
          onConfirm={() => {
            setOpen(false);
            setDeleted(true);
            setHint('');
            done('deleted');
          }}
        />
        </div>
        {hintLine}
      </div>
    );
  }

  if (beat === 'decide') {
    const right = MOMENTS.filter((m) => ways[m.id] === m.fits).length;
    return (
      <div className="w-full max-w-[820px] flex flex-col items-center gap-6">
        <ul className="m-0 p-0 list-none w-full grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-7">
          {MOMENTS.map((m) => (
            <li key={m.id} className="min-w-0 flex flex-col items-center gap-3">
              <div className="w-full max-w-[172px]">
                <MiniPhone text={m.text} way={ways[m.id]} />
              </div>
              <div role="group" aria-label={m.text} className="w-full max-w-[172px] grid border-2 border-[#F7F7F2]">
                {WAYS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    aria-pressed={ways[m.id] === w.id}
                    onClick={() => {
                      const next = { ...ways, [m.id]: w.id };
                      setWays(next);
                      if (MOMENTS.every((x) => next[x.id] === x.fits)) {
                        setHint('');
                        done('sorted');
                      } else setHint(m.hint[w.id]);
                    }}
                    className={`${stageToggle(ways[m.id] === w.id)} !px-2 !text-[13px]`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="m-0 font-mono text-xs uppercase tracking-[0.16em] text-[#A5A59D]">{right} of 4 right</p>
        {hintLine}
      </div>
    );
  }

  // dim, and the steps after it: the window open over the note, as a picture to adjust
  const shownDim: Dim = beat === 'dim' ? dim : 'dim';
  return (
    <div className="w-full max-w-[640px] flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
      <div className="w-full max-w-[340px]">
        <p className="sr-only">A “Delete this note?” window open over the shopping list.</p>
        <NoteScreen open alpha={alphaOf(shownDim)} live={false} named={named} />
      </div>
      {beat === 'dim' && (
        <div className="flex flex-col items-center sm:items-start gap-4 sm:max-w-[220px]">
          <div role="group" aria-label="How dark behind it" className="flex sm:flex-col gap-2">
            {DIMS.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={dim === d.id}
                onClick={() => {
                  setDim(d.id);
                  if (d.id === 'dim') {
                    setHint('');
                    done('dim');
                  } else setHint(DIM_HINT[d.id] ?? '');
                }}
                className={`flex flex-col sm:flex-row items-center gap-2 sm:gap-3 p-1.5 sm:pr-5 border-2 text-sm font-semibold transition-colors ${
                  dim === d.id ? 'border-[#F5E642] text-[#F5E642]' : 'border-transparent text-[#F7F7F2] hover:border-[#F7F7F2]/40'
                }`}
              >
                {/* A thumbnail of the screen at this darkness */}
                <span aria-hidden="true" className="relative block w-14 h-14 bg-[#F7F7F2] overflow-hidden">
                  <span className="absolute inset-x-2 top-2 space-y-1.5">
                    <span className="block h-1.5 w-1/2 bg-[#101010]" />
                    <span className="block h-1 w-full bg-[#A5A59D]" />
                    <span className="block h-1 w-4/5 bg-[#A5A59D]" />
                  </span>
                  <span className="absolute inset-0" style={{ backgroundColor: `rgba(16,16,16,${d.alpha})` }} />
                  <span className="absolute inset-x-2.5 top-[55%] h-4 bg-[#F7F7F2] border border-[#101010]" />
                </span>
                {d.label}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center sm:text-left font-semibold text-[#F5E642]">
            {hint}
          </p>
        </div>
      )}
    </div>
  );
}

export const modalDialogLesson: Lesson = {
  slug: 'modal-dialog',
  Stage: ModalStage,
  beats: [
    {
      id: 'delete',
      step: 'Delete',
      kind: 'task',
      say: 'You’re done with this shopping list. Delete it.',
      detail: 'Press Delete, then confirm. (Tab, Escape or a tap on the dark area work too: try them.)',
      replies: {
        deleted:
          'Everything behind went dim and stopped responding: the screen asked one question and waited for your answer. Deleting can’t be undone, so it was worth the interruption.',
        shown:
          'The screen dimmed, asked one question and waited. Deleting can’t be undone, so it was worth the interruption.',
      },
    },
    {
      id: 'dim',
      step: 'Dim',
      kind: 'task',
      say: 'How dark should the page behind it go?',
      detail: 'Try each, and keep the one that makes the window stand out without hiding what you’re deleting.',
      replies: {
        dim: 'Dim: the window clearly sits on top and the page clearly can’t be used, yet you can still see the note you’re about to delete.',
        shown: 'Dim, about 60%: the window sits clearly on top, and you can still see what you’re deleting.',
      },
    },
    {
      id: 'decide',
      step: 'Decide',
      kind: 'task',
      say: 'Not everything deserves an interruption.',
      detail: 'For each message, choose whether it should stop everything and ask, or appear as a quiet message.',
      replies: {
        sorted:
          'Stop and ask only when the next tap can’t be taken back or something would be lost. Everything else gets a quiet message that doesn’t block the screen.',
        shown:
          'Delete your account and Leave without saving stop and ask; Changes saved and the dark mode tip appear quietly.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a modal dialog.',
    plain:
      'A window that opens on top of the screen, dims everything behind it and blocks it until you answer: confirm, cancel or close. Keyboard focus stays inside it until it closes, then goes back to the button that opened it.',
    alsoCalled: ['Modal', 'Dialog box', 'Popup', 'Confirmation dialog', 'Lightbox'],
    seenIn: '“Delete this?” confirmations, “Leave without saving?” prompts, sign-in windows and cookie choices.',
  },
  prompt:
    'Use a modal dialog only for actions that can’t be undone and short tasks that must be finished before continuing; use an inline message or toast for confirmations and tips. Build it with role="dialog", aria-modal="true" and aria-labelledby, over a backdrop scrim at about 60% opacity that still shows the page behind. On open, move focus into the dialog (to the safe choice, such as Cancel); keep Tab and Shift+Tab inside it; close on Escape, on Cancel and on a click on the scrim; make the page behind inert; and return focus to the button that opened it.',
};
