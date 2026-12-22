import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Hourglass } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Kind = 'spin' | 'bar';
const JOBS: Array<{ id: string; name: string; want: Kind; wrong: string; caption: string }> = [
  { id: 'photos', name: 'Uploading 240 photos', want: 'bar', wrong: 'It takes minutes, and the app knows how many photos are done. A spinner hides all of that.', caption: '128 of 240' },
  { id: 'password', name: 'Checking your password', want: 'spin', wrong: 'There’s nothing to count in a one-second check: a bar would jump from empty to full.', caption: 'Signing in' },
  { id: 'video', name: 'Exporting a 2-minute video', want: 'bar', wrong: 'The app knows how far through the video it is, so show it. A spinner on a long wait looks stuck.', caption: '0:48 of 2:00' },
];

function Spinner({ turn = 1, size = 28 }: { turn?: number; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-full border-[3px] border-[#F7F7F2]/20 border-t-[#F5E642] animate-spin"
      style={{ width: size, height: size, animationDuration: `${turn}s` }}
    />
  );
}

function Bar({ caption, still }: { caption: string; still?: boolean }) {
  return (
    <span className="flex-1 flex flex-col gap-1.5">
      <span aria-hidden="true" className="relative block h-1.5 bg-[#F7F7F2]/15 overflow-hidden">
        <motion.span
          className="absolute inset-y-0 left-0 bg-[#F5E642]"
          initial={{ width: still ? '53%' : '8%' }}
          animate={{ width: still ? '53%' : ['8%', '92%'] }}
          transition={still ? undefined : { duration: 6, ease: 'linear', repeat: Infinity }}
        />
      </span>
      <span className="font-mono text-[11px] text-[#A5A59D]">{caption}</span>
    </span>
  );
}

/** A laptop late at night: menu bar with the app's name and the time, the keyboard deck under the screen. */
function Laptop({ app, children }: { app: string; children: ReactNode }) {
  return (
    <div className="w-full max-w-[700px] flex flex-col items-center">
      <div className="w-[94%] p-2 sm:p-3 rounded-t-[16px] bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10">
        <div className="relative overflow-hidden rounded-[4px] bg-[#262623] min-h-[300px] flex flex-col">
          <div aria-hidden="true" className="relative z-20 flex items-center justify-between px-3 h-6 bg-[#101010] font-mono text-[10px] text-[#A5A59D]">
            <span className="font-semibold text-[#E8E8E2]">{app}</span>
            <span>Thu 23:40</span>
          </div>
          <div className="relative flex-1 flex items-center justify-center p-3 sm:p-8">{children}</div>
        </div>
      </div>
      <div aria-hidden="true" className="w-full h-3.5 rounded-b-[14px] bg-[#333333] flex justify-center">
        <span className="w-20 h-1.5 rounded-b-[6px] bg-[#262623]" />
      </div>
    </div>
  );
}

/** The editor behind the export dialog: media bin, the last frame in the preview, three tracks of clips. */
const Editor = () => (
  <div aria-hidden="true" className="absolute inset-0 flex flex-col">
    <div className="flex-1 flex gap-2 p-2">
      <div className="hidden sm:grid w-28 grid-cols-2 content-start gap-1.5 p-1.5 bg-[#1C1C1A]">
        {['#333333', '#F5E642', '#A5A59D', '#333333', '#E8E8E2', '#333333'].map((c, i) => (
          <span key={i} className="h-8" style={{ background: c, opacity: 0.6 }} />
        ))}
      </div>
      <div
        className="flex-1 bg-[#101010]"
        style={{ backgroundImage: 'radial-gradient(circle at 30% 60%, #F5E642 0 3px, transparent 4px), radial-gradient(circle at 55% 52%, #F5E642 0 3px, transparent 4px), radial-gradient(circle at 75% 64%, #F5E642 0 3px, transparent 4px), linear-gradient(#101010 0 62%, #1C1C1A 62%)' }}
      />
    </div>
    <div className="relative h-20 bg-[#1C1C1A] p-2 space-y-1.5">
      {[
        ['18%', '30%', '22%'],
        ['40%', '35%'],
        ['12%', '50%', '20%'],
      ].map((row, r) => (
        <div key={r} className="flex gap-1 h-4">
          {row.map((w, i) => (
            <span key={i} style={{ width: w }} className={r === 2 ? 'bg-[#A5A59D]/40' : 'bg-[#333333]'} />
          ))}
        </div>
      ))}
      <span className="absolute top-1 bottom-1 left-[48%] w-0.5 bg-[#F5E642]" />
    </div>
    <span className="absolute inset-0 bg-[#101010]/55" />
  </div>
);

/** A browser tab on the train company's search page. */
function Browser({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-[440px] bg-[#141413] ring-1 ring-[#F7F7F2]/10 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div aria-hidden="true" className="flex items-center gap-2 px-3 h-8 bg-[#101010]">
        <span className="w-2 h-2 rounded-full bg-[#333333]" />
        <span className="w-2 h-2 rounded-full bg-[#333333]" />
        <span className="ml-2 px-3 py-1 bg-[#1C1C1A] text-[10px] text-[#E8E8E2] truncate">Lisbon → Madrid · Tickets</span>
      </div>
      <div className="p-3 sm:p-4 space-y-4">{children}</div>
    </div>
  );
}

function LoadStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [picks, setPicks] = useState<Record<string, Kind | undefined>>({});
  const [turn, setTurn] = useState(30);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'match') setPicks(Object.fromEntries(JOBS.map((j) => [j.id, j.want])));
    else if (beat === 'pace') setTurn(10);
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  if (beat === 'frozen') {
    return (
      <Laptop app="Cutroom">
        <Editor />
        <div className="relative w-full max-w-[380px] bg-[#1C1C1A] text-[#F7F7F2] p-6 flex items-center gap-4 ring-1 ring-[#F7F7F2]/15 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
          <Hourglass className="w-7 h-7 text-[#A5A59D]" aria-hidden="true" />
          <span>
            <span className="block font-semibold">Exporting your video…</span>
            <span className="block text-[13px] text-[#A5A59D]">Harbour-Lights-final.mp4</span>
          </span>
        </div>
      </Laptop>
    );
  }

  if (beat === 'match') {
    return (
      <div className="w-full max-w-[700px] flex flex-col items-center gap-4">
        <Laptop app="Activity">
        <div className="w-full max-w-[440px] flex flex-col gap-3">
        {JOBS.map((j) => {
          const pick = picks[j.id];
          return (
            <div key={j.id} className="bg-[#1C1C1A] text-[#F7F7F2] p-4 flex flex-col gap-3">
              <div className="flex items-center gap-3 min-h-[34px]">
                <span className="w-[150px] shrink-0 text-[14px] font-semibold">{j.name}</span>
                {pick === 'spin' && <Spinner size={22} />}
                {pick === 'bar' && <Bar caption={j.caption} />}
              </div>
              <Toggles
                className="self-start"
                label={j.name}
                options={[
                  { id: 'spin', label: 'A spinner' },
                  { id: 'bar', label: 'A bar that fills' },
                ]}
                value={pick ?? null}
                onPick={(k) => {
                  const next = { ...picks, [j.id]: k };
                  setPicks(next);
                  if (k !== j.want) return setHint(j.wrong);
                  if (JOBS.every((x) => next[x.id] === x.want)) pass('match', 'matched');
                  else setHint('');
                }}
              />
            </div>
          );
        })}
        </div>
        </Laptop>
        <Hint>{hint}</Hint>
      </div>
    );
  }

  const t = named ? 1 : turn / 10;
  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-6">
      <Laptop app="Browser">
        <Browser>
          <div className="relative w-full bg-[#1C1C1A] text-[#F7F7F2] p-6 flex items-center gap-4">
            <Spinner turn={t} />
            <span className="block font-semibold">Finding trains…</span>
            {named && <Tag className="absolute right-3 -top-3">Unknown wait</Tag>}
          </div>
          {named && (
            <div className="relative w-full bg-[#1C1C1A] text-[#F7F7F2] p-6 flex items-center gap-4">
              <Bar caption="128 of 240 photos" still />
              <Tag className="absolute right-3 -top-3">Known amount</Tag>
            </div>
          )}
        </Browser>
      </Laptop>
      {beat === 'pace' && (
        <>
          <Slider
            label="One turn every"
            value={turn}
            min={2}
            max={40}
            readout={`${(turn / 10).toFixed(1)} s`}
            onChange={(v) => {
              setTurn(v);
              if (v < 6) setHint('Frantic. It looks like something has gone wrong.');
              else if (v > 14) setHint('So slow it looks stuck.');
              else pass('pace', 'paced');
            }}
          />
          {reducedMotion && <p className="m-0 text-center text-[13px] text-[#A5A59D]">Your device asks for less motion, so the spinner holds still here.</p>}
          <Hint>{hint}</Hint>
        </>
      )}
    </div>
  );
}

export const loadingLesson: Lesson = {
  slug: 'skeleton-loading-motion',
  Stage: LoadStage,
  beats: [
    {
      id: 'frozen',
      step: 'Wait',
      kind: 'choice',
      say: 'You’ve been looking at this for a while. Is it still working?',
      options: [
        { label: 'Still working', reply: 'Maybe, but nothing on screen moves or changes, so you’re trusting it blindly.' },
        { label: 'Frozen', reply: 'Maybe. With nothing moving, working and frozen look exactly the same.' },
        { label: 'No way to tell', reply: 'Right. With nothing moving, working and frozen look exactly the same.' },
      ],
    },
    {
      id: 'match',
      step: 'Match',
      kind: 'task',
      say: 'Three waits. Choose what each one shows.',
      detail: 'For each job, pick a spinner or a bar that fills.',
      replies: {
        matched: 'When the app can count what’s done, a bar shows how far along it is. When it can’t, or the wait is a second or two, a spinner just says “still working”.',
        shown: 'A bar when the app can count what’s done; a spinner when it can’t, or when the wait is a second or two.',
      },
    },
    {
      id: 'pace',
      step: 'Pace',
      kind: 'task',
      say: 'This spinner feels wrong. Fix its pace.',
      detail: 'Set how long one turn takes.',
      replies: {
        paced: 'About one turn a second, at a steady speed: lively enough to say “working”, calm enough not to say “panic”.',
        shown: 'About one turn a second, at a steady speed: lively, but calm.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are loading indicators.',
    plain:
      'Motion that tells you the app is still working. A spinner loops forever because the wait is unknown; a progress bar fills because the app knows how much is done. A steady, unhurried loop reads as busy rather than broken.',
    alsoCalled: ['Spinner', 'Loader', 'Progress bar', 'Activity indicator', 'Determinate and indeterminate progress', 'Infinite loop'],
    seenIn: 'File uploads in Google Drive, video exports, sign-in buttons and the throbber in every browser tab.',
  },
  prompt:
    'Show a loading indicator for any wait over ~300ms. For measurable work (uploads, exports, multi-step jobs) render a determinate <progress> or role="progressbar" with aria-valuenow/min/max and a text count ("128 of 240"); for short or unmeasurable waits use an indeterminate spinner with role="status" and a visually hidden label, rotating linearly at about one turn per second. Put the spinner where the result will appear (inside the button for a submit), keep the trigger disabled while it runs, and under prefers-reduced-motion replace rotation with a slow opacity pulse or a static label.',
};
