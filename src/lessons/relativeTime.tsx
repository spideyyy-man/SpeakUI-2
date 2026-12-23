import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Now = 'stamp' | 'ago';
type Old = 'count' | 'date';

const POSTS = [
  { what: 'Lost: grey cat, answers to Pickle', where: 'Fern Road', stamp: '2026-03-21T14:02Z', ago: '12 min ago', old: false },
  { what: 'Found: child’s blue scooter', where: 'by the library', stamp: '2026-03-20T09:47Z', ago: 'Yesterday, 9:47', old: false },
  { what: 'Lost: house keys on a red fob', where: 'Elm Park', stamp: '2025-02-03T18:15Z', ago: '411 days ago', old: true },
] as const;

/** A street corner: a lamppost with a LOST CAT poster taped on, a garden fence, a hedge. */
function Corner({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M90 370 V190 M90 190 q0 -10 22 -10" fill="none" strokeWidth="6" />
          <path d="M104 182 h26 l-4 10 h-18Z" fill="#F5E642" strokeWidth="2.5" />
          <path d="M66 240 h48 v62 h-48Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M74 250 h32" fill="none" strokeWidth="4" />
          <path d="M80 286 l4 -16 l6 6 l6 -6 l4 16 q-10 6 -20 0Z" fill="#333333" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${540 + i * 22} 370 V300 l8 -10 l8 10 V370`} fill="#F7F7F2" strokeWidth="2" />
          ))}
          <path d="M534 320 h160 M534 350 h160" fill="none" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function RelativeTimeStage({ beat, done, showMe }: StageProps) {
  const [now, setNow] = useState<Now>('stamp');
  const [old, setOld] = useState<Old>('count');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { now: () => setNow('ago'), old: () => setOld('date') });
  const nowing = beat === 'now';
  const olding = beat === 'old';
  const stamps = nowing && now === 'stamp';
  const counting = olding && old === 'count';

  const label = (p: (typeof POSTS)[number]) => {
    if (stamps) return p.stamp;
    if (p.old && !counting) return '3 Feb 2025';
    return p.ago;
  };

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Corner>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-[11px] font-semibold">Fern Hill neighbours · Lost &amp; found</p>
          <ul className="m-0 list-none p-0">
            {POSTS.map((p, i) => (
              <li key={p.what} className={`border-b border-[#C8C8C0] px-3 py-2 text-[10px] ${olding && p.old ? 'bg-[#E8E8E2]' : ''}`}>
                <p className="m-0 font-semibold">{p.what}</p>
                <p className="m-0 mt-0.5 flex justify-between gap-2 text-[#333333]">
                  <span>{p.where}</span>
                  <span className={`font-mono text-[9px] ${i === 0 && !stamps ? 'bg-[#F5E642] px-1 text-[#101010]' : ''}`} title={p.stamp}>
                    {label(p)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
          <p className="m-0 px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {stamps ? 'Is 14:02 UTC recent? What time is it now?' : counting ? '411 days: about a year? Thirteen months?' : 'Hover or press any time for the exact moment'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">“12 min ago”, then a date</Tag>}
        </div>
      </Corner>
      {nowing && (
        <Toggles<Now>
          label="Each post shows when it went up as"
          options={[
            { id: 'stamp', label: 'An exact date and time' },
            { id: 'ago', label: 'How long ago, in words' },
          ]}
          value={now}
          onPick={(next) => {
            setNow(next);
            if (next === 'ago') pass('ago');
            else setHint('“2026-03-21T14:02Z”. Owen has to work out today’s date, the time zone and the gap before he knows if it’s fresh.');
          }}
        />
      )}
      {olding && (
        <Toggles<Old>
          label="For a post from last year"
          options={[
            { id: 'count', label: 'Keep counting the days' },
            { id: 'date', label: 'Switch to the date after a week' },
          ]}
          value={old}
          onPick={(next) => {
            setOld(next);
            if (next === 'date') pass('date');
            else setHint('“411 days ago” makes Owen do sums. Was that this February or last?');
          }}
        />
      )}
      {(nowing || olding) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const relativeTimeLesson: Lesson = {
  slug: 'relative-time',
  Stage: RelativeTimeStage,
  beats: [
    {
      id: 'now',
      step: 'Now',
      kind: 'task',
      say: 'Owen has just seen a grey cat in his garden. He opens the neighbourhood lost-and-found board to see if anyone is looking for one.',
      detail: 'Decide how each post says when it went up.',
      replies: {
        ago: '“12 min ago.” Owen knows at a glance the owner is probably still out searching, and replies straight away.',
        shown: 'Saying how long ago, in plain words, answers “is this recent?” without any arithmetic.',
      },
    },
    {
      id: 'old',
      step: 'Old',
      kind: 'task',
      say: 'Further down are posts from much longer ago.',
      detail: 'Decide how an old post shows its time.',
      replies: {
        date: 'After about a week it switches to the date: “3 Feb 2025”. Recent posts say how long ago; older ones say when. Hovering shows the exact time either way.',
        shown: 'Use words like “12 min ago” for recent things, then the date once counting stops being useful.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does “how long ago” work best?',
      options: [
        { label: 'Feeds, comments, messages, notifications and activity logs', reply: 'Yes. Where “how fresh is this?” is the question.' },
        { label: 'Invoices, bookings and legal records', reply: 'Those need the exact date and time.' },
        { label: 'An event happening next Tuesday', reply: 'Future dates need the day and time, not “in 6 days”.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called relative time.',
    plain: 'Showing when something happened as “12 min ago” or “Yesterday”, switching to a date for older things, with the exact time available on hover.',
    alsoCalled: ['Time ago', 'Relative timestamps', 'Humanised dates'],
    seenIn: 'Slack, X, GitHub, Gmail, Facebook and most comment threads.',
  },
  prompt:
    'Show post times as relative time with Intl.RelativeTimeFormat: “just now” under a minute, then “12 min ago”, “3 h ago”, “Yesterday, 9:47”, and the plain date (Intl.DateTimeFormat) after 7 days. Wrap each in <time datetime="ISO"> with the full local date and time in a title/tooltip, and refresh visible times every minute.',
};
