import { useState, type ReactNode } from 'react';
import { Heart, Loader, Wifi } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Tap = 'wait' | 'now';
type Fail = 'silent' | 'back';

/** A train carriage: windows with hills going past, a luggage rack, seat backs. */
function Train({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[20, 560].map((x) => (
            <g key={x}>
              <rect x={x} y="200" width="120" height="80" rx="14" fill="#F7F7F2" strokeWidth="3" />
              <path d={`M${x + 2} 262 q30 -26 60 -6 q30 -22 56 2 V278 H${x + 2}Z`} fill="#C8C8C0" strokeWidth="2" />
              <path d={`M${x + 10} 224 h40 M${x + 60} 236 h44`} fill="none" stroke="#A5A59D" strokeWidth="2" />
            </g>
          ))}
          <path d="M10 186 H150 M550 186 H690" fill="none" strokeWidth="4" />
          <path d="M30 186 v-14 h40 v14Z" fill="#F5E642" strokeWidth="2" />
          {[30, 590].map((x) => (
            <path key={x} d={`M${x} 380 V310 q0 -16 16 -16 h56 q16 0 16 16 V380`} fill="#333333" strokeWidth="3" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function OptimisticUpdateStage({ beat, done, showMe }: StageProps) {
  const [tap, setTap] = useState<Tap>('wait');
  const [fail, setFail] = useState<Fail>('silent');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { tap: () => setTap('now'), fail: () => setFail('back') });
  const tapping = beat === 'tap';
  const failing = beat === 'fail';
  const waiting = tapping && tap === 'wait';
  const back = failing && fail === 'back';
  const silent = failing && fail === 'silent';
  const filled = !waiting && !back;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Train>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between px-3 pt-2.5 font-mono text-[11px] leading-tight text-[#333333]">
            <span>{failing ? 'In a tunnel · no signal' : 'Train Wi-Fi · 2 s to reply'}</span>
            <Wifi aria-hidden="true" className={`h-3 w-3 ${failing ? 'opacity-30' : ''}`} />
          </p>
          <svg viewBox="0 0 120 70" className="mx-3 mt-2 block border-2 border-[#101010]" aria-hidden="true">
            <rect width="120" height="70" fill="#C8C8C0" />
            <path d="M14 30 h92 v20 q0 10 -10 10 h-72 q-10 0 -10 -10Z" fill="#333333" stroke="#101010" strokeWidth="2" />
            {([[34, 30], [58, 26], [82, 30]] as const).map(([x, y]) => (
              <ellipse key={x} cx={x} cy={y} rx="11" ry="6" fill="#F7F7F2" stroke="#101010" strokeWidth="1.5" transform={`rotate(-15 ${x} ${y})`} />
            ))}
            <path d="M30 22 q4 -6 8 0 M74 22 q4 -6 8 0" fill="none" stroke="#F5E642" strokeWidth="2" />
          </svg>
          <div className="flex items-start justify-between gap-2 px-3 pt-2">
            <p className="m-0 text-[12px] font-semibold leading-tight">Miso aubergine traybake</p>
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#101010]">
              <Heart aria-hidden="true" className={`h-4 w-4 ${filled ? 'fill-[#101010]' : ''}`} />
              {waiting && <Loader aria-hidden="true" className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-[#F7F7F2]" />}
            </span>
          </div>
          <p className="m-0 px-3 font-mono text-[10px] text-[#333333]">35 min · serves 4</p>
          <p className="m-0 mt-2 px-3 font-mono text-[10px]">
            {waiting ? 'Saving… (waiting for the server)' : failing ? (back ? 'Not saved' : 'Saved ✓') : 'Saved ✓ · sending in the background'}
          </p>
          {silent && <p className="m-0 mt-1 px-3 font-mono text-[11px] leading-tight text-[#333333]">Behind the scenes: the save failed</p>}
          {back && (
            <p className="m-0 mx-3 mt-auto mb-3 flex items-center justify-between bg-[#101010] px-2.5 py-2 text-[10px] text-[#F7F7F2]">
              Couldn’t save: no signal
              <span className="font-semibold text-[#F5E642] underline">Retry</span>
            </p>
          )}
          {named && <Tag className="absolute right-2 top-[150px]">Filled now, undone if it fails</Tag>}
        </div>
      </Train>
      {tapping && (
        <Toggles<Tap>
          label="Sana taps the heart"
          options={[
            { id: 'wait', label: 'A spinner until the server answers' },
            { id: 'now', label: 'The heart fills at once' },
          ]}
          value={tap}
          onPick={(next) => {
            setTap(next);
            if (next === 'now') pass('now');
            else setHint('Two seconds of spinner. Sana thinks the tap missed, taps again, and unsaves it.');
          }}
        />
      )}
      {failing && (
        <Toggles<Fail>
          label="In the tunnel, the save fails"
          options={[
            { id: 'silent', label: 'The heart stays filled' },
            { id: 'back', label: 'The heart empties, with a Retry message' },
          ]}
          value={fail}
          onPick={(next) => {
            setFail(next);
            if (next === 'back') pass('back');
            else setHint('The heart says saved. Next week the recipe isn’t in her list, and she can’t remember its name.');
          }}
        />
      )}
      {(tapping || failing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const optimisticUpdateLesson: Lesson = {
  slug: 'optimistic-update',
  Stage: OptimisticUpdateStage,
  beats: [
    {
      id: 'tap',
      step: 'Tap',
      kind: 'task',
      say: 'Sana is browsing recipes on a train. The Wi-Fi takes two seconds to answer anything. She taps the heart to save a traybake for later.',
      detail: 'Decide what the heart does.',
      replies: {
        now: 'The heart fills the instant she taps, and the save goes off in the background. On a slow line, it still feels immediate.',
        shown: 'Showing the result straight away and confirming with the server afterwards makes slow connections feel instant.',
      },
    },
    {
      id: 'fail',
      step: 'Fail',
      kind: 'task',
      say: 'Then the train goes into a tunnel and a save fails.',
      detail: 'Decide what Sana sees.',
      replies: {
        back: 'The heart empties again and a message says it couldn’t save, with Retry. The screen never claims something that didn’t happen.',
        shown: 'If the server says no, undo the change on screen and say so, with a way to try again.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is it safe to show success before the server confirms?',
      options: [
        { label: 'Small actions that almost always work: likes, saves, ticks', reply: 'Yes. Rare failures are easy to undo and explain.' },
        { label: 'Paying for an order', reply: 'Never show money as done before the bank says so.' },
        { label: 'Deleting an account', reply: 'Too big to undo quietly. Confirm first, then show the result.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an optimistic update.',
    plain: 'Showing the result of an action straight away, before the server confirms it, and putting it back with a clear message if the server says no.',
    alsoCalled: ['Optimistic UI', 'Latency compensation', 'Instant feedback'],
    seenIn: 'Likes on Instagram and X, ticking tasks in Todoist and Linear, and messages in WhatsApp before they send.',
  },
  prompt:
    'Make the save heart optimistic: on tap, fill it and update the saved count immediately, then send the request. If it fails, roll the state back, show a toast “Couldn’t save: no signal” with Retry, and keep a queue so repeated taps don’t race. Only do this for small reversible actions, never payments or deletions.',
};
