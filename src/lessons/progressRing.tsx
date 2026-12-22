import { useState, type ReactNode } from 'react';
import { Footprints } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'number' | 'ring';
type Over = 'stop' | 'lap';

const GOAL = 8000;
const R = 52;
const C = 2 * Math.PI * R;

function Ring({ steps, laps }: { steps: number; laps: boolean }) {
  const part = steps / GOAL;
  const first = Math.min(1, part);
  const second = laps ? Math.max(0, Math.min(1, part - 1)) : 0;
  return (
    <svg viewBox="0 0 128 128" className="h-[150px] w-[150px]" aria-hidden="true">
      <circle cx="64" cy="64" r={R} fill="none" stroke="#E8E8E2" strokeWidth="12" />
      <circle cx="64" cy="64" r={R} fill="none" stroke="#F5E642" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${first * C} ${C}`} transform="rotate(-90 64 64)" />
      {second > 0 && (
        <circle cx="64" cy="64" r={R} fill="none" stroke="#101010" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${second * C} ${C}`} transform="rotate(-90 64 64)" />
      )}
    </svg>
  );
}

/** A park: a running path, trees, a bench and a drinking fountain. */
function Park({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 340 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 400 Q350 360 700 400 V420 Q350 380 0 420Z" fill="#C8C8C0" />
        <g {...ink}>
          {([[70, 200, 56], [150, 240, 40], [610, 210, 60]] as const).map(([x, y, r], i) => (
            <g key={i}>
              <path d={`M${x} 340 V${y}`} fill="none" strokeWidth="6" />
              <circle cx={x} cy={y - r * 0.6} r={r} fill={i === 1 ? '#F5E642' : '#C8C8C0'} strokeWidth="3" />
            </g>
          ))}
          <path d="M520 340 v-40 h14 v40 M516 300 h22" fill="#333333" strokeWidth="3" />
          <path d="M534 296 q14 -14 20 6" fill="none" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function ProgressRingStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('number');
  const [over, setOver] = useState<Over>('stop');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('ring'), over: () => setOver('lap') });
  const showing = beat === 'show';
  const overing = beat === 'over';
  const ring = !showing || show === 'ring';
  const steps = showing ? 6240 : 11200;
  const laps = !overing || over === 'lap';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Park>
        <div className="relative mx-auto flex h-[340px] w-[240px] flex-col items-center rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] pt-4 text-[#101010]">
          <p className="m-0 flex items-center gap-1 text-xs font-semibold">
            <Footprints aria-hidden="true" className="h-3.5 w-3.5" /> Oskar · today
          </p>
          <div className="relative mt-4 flex h-[150px] w-[150px] items-center justify-center">
            {ring && <Ring steps={steps} laps={laps} />}
            <p className="absolute inset-0 m-0 flex flex-col items-center justify-center">
              <span className="font-display text-[26px] font-bold leading-none">{steps.toLocaleString('en-GB')}</span>
              <span className="mt-1 text-[11px]">{ring ? `of ${GOAL.toLocaleString('en-GB')} steps` : 'steps'}</span>
            </p>
          </div>
          {ring && (
            <p className="m-0 mt-3 font-mono text-[11px]">
              {Math.round((steps / GOAL) * 100)}%{steps > GOAL && laps ? ' · second lap' : ''}
            </p>
          )}
          <p className="m-0 mt-2 px-4 text-center text-[11px]">{steps > GOAL ? 'Goal beaten by 3,200 steps.' : '1,760 to go: about a 15-minute walk.'}</p>
          {named && <Tag className="absolute right-2 top-10">How far round is how far there</Tag>}
        </div>
      </Park>
      {showing && (
        <Toggles<Show>
          label="Oskar’s steps so far, against his goal of 8,000"
          options={[
            { id: 'number', label: 'The number of steps' },
            { id: 'ring', label: 'A ring that fills toward the goal' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'ring') pass('ring');
            else setHint('6,240. Is that good? Oskar has to remember his goal and do the sum.');
          }}
        />
      )}
      {overing && (
        <Toggles<Over>
          label="Oskar walks 11,200 steps. The ring"
          options={[
            { id: 'stop', label: 'Stops at full' },
            { id: 'lap', label: 'Starts a second lap' },
          ]}
          value={over}
          onPick={(next) => {
            setOver(next);
            if (next === 'lap') pass('lap');
            else setHint('A full ring, the same as a day of exactly 8,000. His extra hour in the park doesn’t show.');
          }}
        />
      )}
      {(showing || overing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const progressRingLesson: Lesson = {
  slug: 'progress-ring',
  Stage: ProgressRingStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Oskar is trying to walk 8,000 steps a day. He checks the app on his lunch break.',
      detail: 'Decide how he sees how close he is.',
      replies: {
        ring: 'A ring three-quarters full around 6,240. Oskar sees he’s nearly there without doing any sums.',
        shown: 'A ring that fills toward the goal shows how close someone is at a glance, with the exact number in the middle.',
      },
    },
    {
      id: 'over',
      step: 'Over',
      kind: 'task',
      say: 'On Saturday Oskar walks round the whole park: 11,200 steps.',
      detail: 'Decide what the ring does past the goal.',
      replies: {
        lap: 'The ring fills, then a darker second lap starts over it: 140%. His big day looks like a big day.',
        shown: 'Starting a second lap in a darker shade shows how far past the goal someone went.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does a ring that fills work better than a bar?',
      options: [
        { label: 'One goal shown on its own: steps, storage, a download', reply: 'Yes. Compact, and it frames the number in the middle.' },
        { label: 'Comparing several amounts side by side', reply: 'Bars of the same length are easier to compare than rings.' },
        { label: 'A task with no known end', reply: 'Nothing to fill toward. Use a spinner instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a progress ring.',
    plain: 'A circle that fills clockwise toward a goal, with the amount in the middle. Past the goal, a second lap in a darker shade shows the extra.',
    alsoCalled: ['Circular progress', 'Progress circle', 'Activity ring'],
    seenIn: 'Apple Watch Activity rings, Fitbit and Google Fit goals, and storage meters in phone settings.',
  },
  prompt:
    'Show the daily step goal as a progress ring: an SVG circle with a 12px track and a round-capped stroke that fills clockwise from 12 o’clock using stroke-dasharray, with the step count and “of 8,000 steps” in the middle. Past 100%, draw a second lap in a darker colour. Animate the fill over 600ms on load (none for reduced motion) and use role="progressbar" with aria-valuenow, aria-valuemax and a text value.',
};
