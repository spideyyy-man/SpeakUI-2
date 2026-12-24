import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag } from './kit';

const LINK = 'speakui.app/i/7KQ2';
type Mode = 'none' | 'box' | 'tick';
const AFTER: Array<{ id: Mode; label: string }> = [
  { id: 'none', label: 'Stays the same' },
  { id: 'box', label: 'Opens a message box' },
  { id: 'tick', label: 'Turns into a tick' },
];

/** The button's face: copy icon at rest, a tick for a moment after a press. */
function Face({ copied }: { copied: boolean }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={copied ? 'tick' : 'copy'}
        initial={{ opacity: 0, scale: 0.5, rotate: copied ? -45 : 0 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ type: 'spring', stiffness: 520, damping: 30 }}
        className="inline-flex items-center gap-2"
      >
        {copied ? <Check className="w-4 h-4 text-[#F5E642]" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy'}
      </motion.span>
    </AnimatePresence>
  );
}

/** A magnifier held over the Copy button, so a change that small can't be missed. */
function Loupe({ copied }: { copied: boolean }) {
  return (
    <div aria-hidden="true" className="relative shrink-0 w-[190px] h-[190px] sm:w-[240px] sm:h-[240px] [--zoom:2.2] sm:[--zoom:2.6]">
      <div className="absolute inset-0 rounded-full overflow-hidden bg-[#F7F7F2] border-2 border-[#F7F7F2] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.9),inset_0_0_0_6px_#1C1C1A]">
        <div
          className="absolute left-1/2 top-1/2 flex items-stretch border border-[#101010]/25 bg-[#F7F7F2]"
          style={{ transform: 'translate(-50%, -50%) scale(var(--zoom)) translateX(-43px)' } as CSSProperties}
        >
          <span className="w-[86px] px-3 flex items-center justify-end font-mono text-[13px] text-[#101010]">…/i/7KQ2</span>
          <span className="min-w-[104px] min-h-[44px] px-3 inline-flex items-center justify-center bg-[#101010] text-[#F7F7F2] text-sm font-semibold">
            <Face copied={copied} />
          </span>
        </div>
      </div>
      {['left-1/2 -top-4 w-px h-3', 'left-1/2 -bottom-4 w-px h-3', 'top-1/2 -left-4 h-px w-3', 'top-1/2 -right-4 h-px w-3'].map((c) => (
        <span key={c} className={`absolute bg-[#F7F7F2]/60 ${c}`} />
      ))}
      <span className="absolute right-0 bottom-1 font-mono text-[11px] text-[#333333]">×3</span>
    </div>
  );
}

function ShareCard({ mode, hold, onCopy, named }: { mode: Mode; hold: number; onCopy: () => void; named: boolean }) {
  const [copied, setCopied] = useState(named);
  const [box, setBox] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setCopied(named), [named]);

  const press = () => {
    onCopy();
    if (mode === 'box') return setBox(true);
    if (mode !== 'tick') return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), hold * 1000);
  };

  return (
    <div className="w-full flex flex-col-reverse sm:flex-row items-center justify-center gap-6 sm:gap-0">
    <div className="relative w-full max-w-[360px] bg-[#F7F7F2] text-[#101010] p-5 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <p className="m-0 font-display text-lg font-bold">Invite your team</p>
      <p className="m-0 mt-1 text-[13px] text-[#333333]">Anyone with the link can join the Harbour project.</p>
      <div className="mt-4 flex items-stretch border border-[#101010]/25">
        <span className="flex-1 min-w-0 px-3 flex items-center font-mono text-[13px] truncate">{LINK}</span>
        <motion.button
          type="button"
          onClick={press}
          whileTap={mode === 'tick' ? { scale: 0.94 } : undefined}
          aria-label={copied ? 'Copied' : 'Copy link'}
          className="relative min-w-[104px] min-h-[44px] px-3 inline-flex items-center justify-center gap-2 bg-[#101010] text-[#F7F7F2] text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]"
        >
          <Face copied={copied} />
        </motion.button>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Link copied' : ''}
      </span>
      {box && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#101010]/50">
          <div role="alertdialog" aria-label="Copied" className="bg-[#F7F7F2] border-2 border-[#101010] p-4 w-[220px] text-center">
            <p className="m-0 text-[15px] font-semibold">The link was copied to your clipboard.</p>
            <button type="button" autoFocus onClick={() => setBox(false)} className="mt-3 min-h-[40px] px-6 bg-[#101010] text-[#F7F7F2] text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]">
              OK
            </button>
          </div>
        </div>
      )}
      {named && (
        <>
          <Tag className="absolute right-4 -top-3">Feedback</Tag>
          <Tag className="absolute right-4 -bottom-3">Back to rest after 1.5 s</Tag>
        </>
      )}
    </div>
    <span aria-hidden="true" className="hidden sm:block shrink-0 w-12 h-px bg-[#F7F7F2]/50" />
    <Loupe copied={copied} />
    </div>
  );
}

/** The three choices as frames on a strip of film: what the button does after a press. */
function FilmStrip({ value, onPick }: { value: Mode; onPick: (m: Mode) => void }) {
  const holes = 'absolute inset-x-2 h-1.5 bg-[repeating-linear-gradient(90deg,#101010_0_7px,transparent_7px_16px)]';
  return (
    <div role="group" aria-label="After a press, the button" className="relative w-full max-w-[460px] grid grid-cols-3 gap-2 bg-[#1C1C1A] px-2 py-5">
      <span aria-hidden="true" className={`${holes} top-1.5`} />
      <span aria-hidden="true" className={`${holes} bottom-1.5`} />
      {AFTER.map((o) => {
        const on = value === o.id;
        const btn = 'inline-flex items-center gap-1 px-2 py-1 bg-[#101010] text-[#F7F7F2] text-[10px] font-semibold';
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            aria-label={o.label}
            onClick={() => onPick(o.id)}
            className={`flex flex-col gap-2 p-1.5 border-2 text-left transition-colors ${on ? 'border-[#F5E642]' : 'border-transparent hover:border-[#F7F7F2]/40'}`}
          >
            <span aria-hidden="true" className="relative h-[62px] flex items-center justify-center bg-[#F7F7F2] text-[#101010] overflow-hidden">
              {o.id === 'tick' ? (
                <span className={btn}>
                  <Check className="w-3 h-3 text-[#F5E642]" />
                  Copied
                </span>
              ) : (
                <span className={btn}>
                  <Copy className="w-3 h-3" />
                  Copy
                </span>
              )}
              {o.id === 'box' && (
                <span className="absolute inset-0 flex items-center justify-center bg-[#101010]/50">
                  <span className="bg-[#F7F7F2] border border-[#101010] px-2 py-1 text-[9px] font-semibold">Copied. OK</span>
                </span>
              )}
            </span>
            <span aria-hidden="true" className={`text-[12px] font-semibold leading-tight ${on ? 'text-[#F5E642]' : 'text-[#F7F7F2]'}`}>
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** A ruler from 0 to 5 seconds: the yellow bar is how long the tick stays. */
function Timeline({ hold }: { hold: number }) {
  return (
    <div aria-hidden="true" className="w-full max-w-[360px]">
      <div className="relative h-8 border-b border-[#A5A59D]">
        <span className="absolute left-0 bottom-0 h-8 w-px bg-[#F7F7F2]" />
        <motion.span
          className="absolute left-0 bottom-0 h-4 bg-[#F5E642]"
          initial={false}
          animate={{ width: `${(hold / 5) * 100}%` }}
          transition={{ type: 'spring', stiffness: 420, damping: 40 }}
        />
      </div>
      <div className="relative h-5">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="absolute top-1 -translate-x-1/2 font-mono text-[10px] text-[#A5A59D]" style={{ left: `${n * 20}%` }}>
            {n}s
          </span>
        ))}
      </div>
    </div>
  );
}

function MicroStage({ beat, done, showMe }: StageProps) {
  const [mode, setMode] = useState<Mode>('none');
  const [hold, setHold] = useState(0.3);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const presses = useRef(0);

  useEffect(() => {
    setHint('');
    presses.current = 0;
    if (beat === 'feedback') setMode('none');
    if (beat === 'timing') setMode('tick');
  }, [beat]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'feedback') setMode('tick');
    else if (beat === 'timing') setHold(1.5);
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const onCopy = () => {
    presses.current += 1;
    if (beat === 'blind' && presses.current > 1) setHint(`You pressed it ${presses.current} times. Still nothing to say it worked.`);
    if (beat === 'feedback') {
      if (mode === 'tick') pass('feedback', 'tick');
      else if (mode === 'box') setHint('A whole box, and a click to dismiss it, for a job this small.');
      else setHint('Still nothing. Choose what the button does after a press, then press it again.');
    }
    if (beat === 'timing') {
      if (hold < 0.8) setHint('Gone before your eyes got there. Did you see it?');
      else if (hold > 2.5) setHint('It sits there so long it looks stuck, and a second press seems to do nothing.');
      else pass('timing', 'timed', `${hold.toFixed(1)} seconds.`);
    }
  };

  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-6">
      <ShareCard mode={named ? 'tick' : beat === 'blind' ? 'none' : mode} hold={named ? 1.5 : hold} onCopy={onCopy} named={named} />
      {beat === 'feedback' && (
        <FilmStrip
          value={mode}
          onPick={(v) => {
            setMode(v);
            setHint('Now press Copy.');
          }}
        />
      )}
      {beat === 'timing' && <Timeline hold={hold} />}
      {beat === 'timing' && (
        <Slider
          label="Tick stays for"
          value={Math.round(hold * 10)}
          min={2}
          max={50}
          readout={`${hold.toFixed(1)} s`}
          onChange={(v) => {
            setHold(v / 10);
            setHint('Now press Copy.');
          }}
        />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const microInteractionsLesson: Lesson = {
  slug: 'micro-interactions',
  Stage: MicroStage,
  beats: [
    {
      id: 'blind',
      step: 'Press',
      kind: 'choice',
      say: 'Press Copy. Did the link copy?',
      options: [
        { label: 'Yes', reply: 'Maybe, but nothing on screen said so. Most people press again, or paste it somewhere to check.' },
        { label: 'No', reply: 'Maybe not. Nothing on screen changed, so there’s no way to tell.' },
        { label: 'I can’t tell', reply: 'Exactly. Nothing on screen changed, so most people press again, or paste it somewhere to check.' },
      ],
    },
    {
      id: 'feedback',
      step: 'Answer',
      kind: 'task',
      say: 'Make the button answer you.',
      detail: 'Choose what happens after a press, then press Copy.',
      replies: {
        tick: 'The icon turned into a tick, right where you were looking, then went back. Small job, small answer, and nothing to dismiss.',
        shown: 'A tick in place of the icon: a small answer right where you’re looking, with nothing to dismiss.',
      },
    },
    {
      id: 'timing',
      step: 'Timing',
      kind: 'task',
      say: 'How long should the tick stay?',
      detail: 'Set how long the tick stays, then press Copy to see it.',
      replies: {
        timed: 'Long enough to see, short enough that the button is ready again. Around one to two seconds.',
        shown: 'About 1.5 seconds: long enough to see, short enough that the button is ready again.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a micro-interaction.',
    plain:
      'A tiny piece of feedback built around one action: you press, the control answers in place (here the icon turns into a tick), and after a moment it goes back to rest. It confirms the action without interrupting you.',
    alsoCalled: ['Microinteraction', 'Button feedback', 'Stateful button', 'Success state', 'Inline confirmation'],
    seenIn: 'Copy buttons on GitHub and Stripe, like hearts on social apps, the send button in messaging apps and toggle switches.',
  },
  prompt:
    'Give every quick action an in-place confirmation instead of a modal or nothing: on click, scale the button to 0.96 on press, swap its icon to a check with a short spring (≈200ms) and change the label to "Copied", announce it in an aria-live="polite" region, then revert after about 1.5s. Keep the button’s width fixed so the label swap doesn’t shift the layout, and let a second press restart the timer. Under prefers-reduced-motion, swap the icon without scaling or rotating.',
};
