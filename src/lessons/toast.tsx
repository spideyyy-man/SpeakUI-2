import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Archive } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag } from './kit';

const MAIL = [
  { id: 'weekly', from: 'Harbour Weekly', subject: 'This week: lanterns, ferries and fish' },
  { id: 'rui', from: 'Rui', subject: 'Saturday? Bring the good camera' },
  { id: 'train', from: 'Night Train Co.', subject: 'Your tickets for 12 April' },
  { id: 'shop', from: 'Lantern Shop', subject: '20% off everything until Sunday' },
  { id: 'ana', from: 'Ana', subject: 'Photos from the pier' },
];
const PROMOS = ['weekly', 'shop'];
const TOAST_MS = 6000;

/** A laptop with a mail app open: folders on the left (Archive fills up as you clear), the inbox on the right. */
function Inbox({ gone, onArchive, children }: { gone: Set<string>; onArchive: (id: string) => void; children?: ReactNode }) {
  const folders: Array<[string, number]> = [
    ['Inbox', MAIL.length - gone.size],
    ['Starred', 0],
    ['Sent', 0],
    ['Archive', gone.size],
  ];
  return (
    <div className="w-full">
      <div className="relative mx-[3%] p-2 sm:p-2.5 pb-3 sm:pb-3 bg-[#1C1C1A] rounded-t-[14px] shadow-[inset_0_0_0_1.5px_#333333]">
        <span aria-hidden="true" className="absolute left-1/2 top-[3px] -translate-x-1/2 w-1 h-1 rounded-full bg-[#333333]" />
        <div className="@container relative h-[360px] flex overflow-hidden bg-[#F7F7F2] text-[#101010]">
          <div aria-hidden="true" className="hidden @min-[480px]:flex w-[150px] shrink-0 flex-col gap-0.5 p-3 bg-[#E8E8E2] text-[13px]">
            <span className="mb-3 px-2 font-display text-base font-bold">Mail</span>
            {folders.map(([f, n], i) => (
              <span key={f} className={`flex items-center justify-between px-2 py-1.5 ${i === 0 ? 'bg-[#101010] text-[#F7F7F2] font-semibold' : ''}`}>
                {f}
                {n > 0 && <span className="font-mono text-[11px] tabular-nums">{n}</span>}
              </span>
            ))}
          </div>
          <div className="relative flex-1 min-w-0">
      <p className="m-0 px-4 pt-4 pb-2 font-display text-lg font-bold">Inbox</p>
      <ul aria-label="Inbox" className="m-0 p-0 list-none">
        <AnimatePresence initial={false}>
          {MAIL.filter((m) => !gone.has(m.id)).map((m) => (
            <motion.li
              key={m.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 56 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="flex items-center gap-3 pl-4 pr-1 border-t border-[#101010]/10 overflow-hidden"
            >
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-semibold truncate">{m.from}</span>
                <span className="block text-[12px] text-[#333333] truncate">{m.subject}</span>
              </span>
              <button
                type="button"
                aria-label={`Archive ${m.from}`}
                onClick={() => onArchive(m.id)}
                className="w-11 h-11 shrink-0 inline-flex items-center justify-center hover:bg-[#E8E8E2] outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
              >
                <Archive className="w-4 h-4" aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {children}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="relative h-3 sm:h-3.5 bg-[#333333] rounded-b-[10px] shadow-[0_32px_60px_-20px_rgba(0,0,0,0.95)]">
        <span className="absolute left-1/2 top-0 -translate-x-1/2 w-20 h-1.5 rounded-b-md bg-[#1C1C1A]" />
      </div>
    </div>
  );
}

/** A small message that slides up, offers Undo, pauses while you point at it, and leaves on its own. */
function Toast({ text, onUndo, onGone, named }: { text: string; onUndo: () => void; onGone: () => void; named: boolean }) {
  const [left, setLeft] = useState(TOAST_MS);
  const paused = useRef(false);
  useEffect(() => {
    if (named) return;
    const t = window.setInterval(() => !paused.current && setLeft((l) => l - 100), 100);
    return () => window.clearInterval(t);
  }, [named]);
  useEffect(() => {
    if (left <= 0) onGone();
  }, [left, onGone]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      className="absolute left-3 right-3 bottom-3 @min-[480px]:right-auto @min-[480px]:w-[330px] z-10 bg-[#101010] text-[#F7F7F2] shadow-[0_12px_32px_-8px_rgba(16,16,16,0.6)]"
    >
      <div className="flex items-center gap-3 pl-4 pr-1 min-h-[52px]">
        <span className="flex-1 text-[14px]">{text}</span>
        <button type="button" onClick={onUndo} className="min-h-[44px] px-4 text-[14px] font-bold text-[#F5E642] hover:bg-[#333333] outline-none focus-visible:ring-2 focus-visible:ring-[#F5E642]">
          Undo
        </button>
      </div>
      <span aria-hidden="true" className="block h-[3px] bg-[#F5E642] origin-left" style={{ transform: `scaleX(${Math.max(0, left) / TOAST_MS})` }} />
      {named && (
        <>
          <Tag className="absolute right-2 -top-3">Undo, not “Are you sure?”</Tag>
          <Tag className="absolute left-2 -top-3">Leaves after 6 s</Tag>
        </>
      )}
    </motion.div>
  );
}

function ToastStage({ beat, done, showMe }: StageProps) {
  const [gone, setGone] = useState<Set<string>>(() => new Set());
  const [asking, setAsking] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: string; key: number } | null>(null);
  const [hint, setHint] = useState('');
  const clicks = useRef(0);
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    setAsking(null);
    clicks.current = 0;
    setGone(new Set(named ? ['weekly'] : []));
    setToast(named ? { id: 'weekly', key: 0 } : null);
  }, [beat, named]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'confirm') {
      setAsking(null);
      setGone(new Set(PROMOS));
    } else if (beat === 'undo') {
      setGone(new Set());
      setToast({ id: 'rui', key: Date.now() });
    } else return;
    passed.current.add(beat);
    done('shown');
  }, [showMe, beat, done]);

  const archive = (id: string) => {
    clicks.current += 1;
    if (beat === 'confirm') return setAsking(id);
    if (beat !== 'undo') return;
    setGone((g) => new Set(g).add(id));
    setToast({ id, key: Date.now() });
    setHint('');
  };

  const confirm = () => {
    clicks.current += 1;
    const next = new Set(gone).add(asking!);
    setGone(next);
    setAsking(null);
    if (PROMOS.every((p) => next.has(p))) pass('confirm', 'archived', `That took ${clicks.current} clicks for two messages.`);
    else if (!PROMOS.includes(asking!)) setHint('That one wasn’t a promotion, but it’s gone now. Archive the two promotions.');
  };

  const undo = () => {
    if (!toast) return;
    setGone((g) => {
      const n = new Set(g);
      n.delete(toast.id);
      return n;
    });
    setToast(null);
    if (beat === 'undo') pass('undo', 'undone');
  };

  const from = MAIL.find((m) => m.id === toast?.id)?.from;

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <Inbox gone={gone} onArchive={archive}>
        {asking && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#101010]/55">
            <div role="alertdialog" aria-label="Archive this conversation?" className="w-[250px] bg-[#F7F7F2] border-2 border-[#101010] p-4">
              <p className="m-0 font-semibold text-[15px]">Archive this conversation?</p>
              <p className="m-0 mt-1 text-[13px] text-[#333333]">{MAIL.find((m) => m.id === asking)?.from}</p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clicks.current += 1;
                    setAsking(null);
                  }}
                  className="min-h-[40px] px-3 text-sm font-semibold hover:bg-[#E8E8E2] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]"
                >
                  Cancel
                </button>
                <button type="button" autoFocus onClick={confirm} className="min-h-[40px] px-3 bg-[#101010] text-[#F7F7F2] text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]">
                  Archive
                </button>
              </div>
            </div>
          </div>
        )}
        <div aria-live="polite">
          <AnimatePresence>
            {toast && <Toast key={toast.key} text={`${from} archived`} onUndo={undo} onGone={() => setToast(null)} named={named} />}
          </AnimatePresence>
        </div>
      </Inbox>
      {(beat === 'confirm' || beat === 'undo') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const toastLesson: Lesson = {
  slug: 'toast-notification',
  Stage: ToastStage,
  beats: [
    {
      id: 'confirm',
      step: 'Ask',
      kind: 'task',
      say: 'Clear the two promotions out of this inbox.',
      detail: 'Archive the newsletter and the shop offer.',
      replies: {
        archived: 'Every archive stopped you with a question you were always going to answer “yes” to.',
        shown: 'Each archive stops you with “Are you sure?”: a question you were always going to answer “yes” to.',
      },
    },
    {
      id: 'undo',
      step: 'Instant',
      kind: 'task',
      say: 'Now archive Rui’s message, then change your mind.',
      detail: 'Archiving is instant this time. Bring the message back.',
      replies: {
        undone:
          'No question first: it just happened, and a small message offered Undo. It waits while you point at it, then leaves by itself.',
        shown: 'It happens at once, and a small message offers Undo. It waits while you point at it, then leaves by itself.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'Which of these belongs in a message like that?',
      options: [
        { label: '“Message archived”, with Undo', reply: 'Yes. A quick, reversible result that doesn’t need you to stop: say it, offer Undo, and get out of the way.' },
        {
          label: '“Password must be 8 characters”',
          reply: 'That belongs next to the password box, and it must stay until it’s fixed. A message that slides away would leave you guessing which box was wrong.',
        },
        { label: '“Your card was declined”', reply: 'That blocks the purchase, so it belongs where you pay, and it stays until you act. A message that slides away is too easy to miss.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a toast.',
    plain:
      'A small, short-lived message that pops up at the edge of the screen to confirm something just happened, often with an Undo, and then leaves on its own. Problems you must fix belong inline, next to what caused them.',
    alsoCalled: ['Snackbar', 'Notification', 'Flash message', 'Undo bar', 'Inline status'],
    seenIn: 'Gmail’s “Conversation archived · Undo”, Google Docs, Slack and the “Copied” messages across most apps.',
  },
  prompt:
    'Replace “Are you sure?” dialogs for reversible actions with an immediate action plus a toast: render it in an aria-live="polite" region at the bottom of the viewport (above any bottom nav), with a short message and an Undo button, auto-dismiss after 5–8 seconds, pause the timer on hover and focus, and never move focus to it. Show at most one at a time, queuing the rest. Keep validation errors and blocking failures inline next to their field or action instead of in a toast.',
};
