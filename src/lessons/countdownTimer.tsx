import { useEffect, useState, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'none' | 'clock' | 'left';
type Warn = 'quiet' | 'warn';

const HOLD = 600;
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Seconds left on the hold, ticking down once a second and starting over at zero. */
function useTicking(from: number, run: boolean) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    setLeft(from);
    if (!run) return;
    const id = window.setInterval(() => setLeft((v) => (v > 1 ? v - 1 : from)), 1000);
    return () => window.clearInterval(id);
  }, [from, run]);
  return left;
}

/** A concert hall: the stage arch, curtains, music stands and the first rows of seats. */
function Hall({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#262623] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M40 440 V120 Q350 -30 660 120 V440" fill="#333333" />
        <path d="M40 120 q40 160 0 320 M660 120 q-40 160 0 320" fill="#141413" />
        <path d="M60 300 H640 V330 H60Z" fill="#A5A59D" />
        <g {...ink} stroke="#C8C8C0" fill="none" strokeWidth="3">
          {[230, 330, 430].map((sx) => (
            <path key={sx} d={`M${sx} 300 v-50 M${sx - 16} 250 h32 l-4 -18 h-24Z`} />
          ))}
        </g>
        {[360, 392, 424].map((ry, r) =>
          Array.from({ length: 12 }, (_, i) => (
            <path key={`${r}-${i}`} d={`M${30 + i * 56 + r * 10} ${ry} h40 v-14 q-20 -10 -40 0Z`} fill="#141413" stroke="#333333" strokeWidth="2" />
          )),
        )}
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-10 sm:pb-[100px]">{children}</div>
    </div>
  );
}

function CountdownTimerStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('none');
  const [warn, setWarn] = useState<Warn>('quiet');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('left'), warn: () => setWarn('warn') });
  const showing = beat === 'show';
  const warning = beat === 'warn';
  const how: Show = showing ? show : 'left';
  const late = !showing;
  const loud = late && (!warning || warn === 'warn');
  const left = useTicking(late ? 58 : 582, how === 'left');
  const share = left / HOLD;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Hall>
        <div className="relative mx-auto max-w-[360px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[11px]">hallticket.example/checkout</p>
          <div className="px-3 py-3">
            <p className="m-0 font-display font-bold text-lg leading-tight">Rosalind Quartet</p>
            <p className="m-0 text-xs">Friday 20:00 · Corn Exchange</p>
            <div aria-hidden="true" className="mt-2 grid grid-cols-12 gap-[3px]">
              {Array.from({ length: 48 }, (_, i) => (
                <span key={i} className={`h-2.5 ${i === 33 || i === 34 ? 'bg-[#F5E642] ring-1 ring-[#101010]' : i % 5 === 0 || i % 7 === 2 ? 'bg-[#A5A59D]' : 'bg-[#E8E8E2]'}`} />
              ))}
            </div>
            <p className="m-0 mt-2 text-xs">Row F, seats 11–12 · €58</p>
            {how === 'clock' && <p className="m-0 mt-2 text-xs font-semibold">Seats held until 20:47</p>}
            {how === 'left' && (
              <div className={`mt-2 border-2 border-[#101010] px-2 py-1.5 ${loud ? 'bg-[#F5E642]' : ''}`}>
                <p className="m-0 flex items-center justify-between gap-2 text-xs font-semibold">
                  <span>{loud ? 'Under a minute left' : 'Seats held for you'}</span>
                  <span className="font-mono text-sm">{mmss(left)}</span>
                </p>
                <span aria-hidden="true" className="mt-1 block h-1 bg-[#E8E8E2]">
                  <span className="block h-full bg-[#101010]" style={{ width: `${share * 100}%` }} />
                </span>
                {loud && (
                  <span className="mt-1.5 inline-flex items-center gap-1 border-2 border-[#101010] bg-[#F7F7F2] px-2 py-0.5 text-[11px] font-semibold">
                    <Plus aria-hidden="true" className="h-3 w-3" /> 5 more minutes
                  </span>
                )}
              </div>
            )}
            <span className="mt-3 block bg-[#101010] text-[#F7F7F2] py-2 text-center text-xs font-semibold">Pay €58</span>
          </div>
          {named && <Tag className="absolute right-3 -top-3">Time left, a warning, a way out</Tag>}
        </div>
      </Hall>
      {showing && (
        <Toggles<Show>
          label="The ten-minute hold is shown as"
          options={[
            { id: 'none', label: 'Not at all' },
            { id: 'clock', label: 'The time it ends' },
            { id: 'left', label: 'Minutes and seconds left' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'left') pass('left');
            else if (next === 'clock') setHint('Held until 20:47. And it’s now… Meera has to check her phone and subtract.');
            else setHint('Ten minutes later the seats are gone, and nobody told Meera there was a limit.');
          }}
        />
      )}
      {warning && (
        <Toggles<Warn>
          label="With under a minute left"
          options={[
            { id: 'quiet', label: 'Nothing changes' },
            { id: 'warn', label: 'It turns yellow and offers more time' },
          ]}
          value={warn}
          onPick={(next) => {
            setWarn(next);
            if (next === 'warn') pass('warn');
            else setHint('The numbers tick quietly to zero while Meera hunts for her card. The seats vanish mid-typing.');
          }}
        />
      )}
      {(showing || warning) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const countdownTimerLesson: Lesson = {
  slug: 'countdown-timer',
  Stage: CountdownTimerStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Meera picked two seats for Friday’s concert. The site holds them for ten minutes while she pays.',
      detail: 'Decide how she sees how long they’re held.',
      replies: {
        left: '“09:42”, ticking down, with a thin bar emptying. She knows at a glance how long she has.',
        shown: 'Minutes and seconds left, ticking down, tell people how long they have without any sums.',
      },
    },
    {
      id: 'warn',
      step: 'Warn',
      kind: 'task',
      say: 'Meera is still looking for her bank card. Under a minute is left.',
      detail: 'Decide what happens near the end.',
      replies: {
        warn: 'The box turns yellow, says “Under a minute left”, and offers five more minutes. She takes them and finds the card.',
        shown: 'A clear change near the end, with a way to get more time, stops people losing what they chose.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is a ticking clock on screen fair?',
      options: [
        { label: 'When something is really held for a short time', reply: 'Yes. Seats, a basket with limited stock, a sign-in about to expire.' },
        { label: 'To make a sale feel urgent', reply: 'Fake clocks that start over when you reload are a trick people spot, and regulators call it misleading.' },
        { label: 'On every page of a shop', reply: 'If everything is urgent, nothing is. People learn to ignore it.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a countdown timer.',
    plain: 'A clock showing how much time is left, in minutes and seconds, for something really held for you. Good ones warn you near the end and let you ask for more.',
    alsoCalled: ['Hold timer', 'Expiry timer', 'Session timer'],
    seenIn: 'Ticket sites like Ticketmaster, airline seat holds, and banking apps before they sign you out.',
  },
  prompt:
    'Show a countdown timer for the seat hold: “Seats held for you” with mm:ss counting down from 10:00 in tabular numbers and a thin bar emptying. At 1:00 turn the box to the warning colour, change the label to “Under a minute left” and offer a “+5 minutes” button. Announce the warning once with aria-live="polite" (not every second), and release the seats only when the server says the hold has ended.',
};
