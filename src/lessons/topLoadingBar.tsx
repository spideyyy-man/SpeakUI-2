import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Wait = 'frozen' | 'bar';
type Quick = 'always' | 'delay';

/** A terraced street on bin day: wheelie bins at the kerb, a lamp post, front doors. */
function BinDay({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 350 H700 V362 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          {[0, 1].map((i) => (
            <g key={i}>
              <path d={`M${10 + i * 90} 350 V190 h80 V350`} fill="#C8C8C0" strokeWidth="3" />
              <path d={`M${30 + i * 90} 350 v-80 h40 v80`} fill={i ? '#101010' : '#F5E642'} strokeWidth="3" />
            </g>
          ))}
          {[0, 1].map((i) => (
            <g key={i}>
              <path d={`M${530 + i * 70} 350 l-4 -80 h52 l-4 80Z`} fill={i ? '#333333' : '#101010'} strokeWidth="3" />
              <path d={`M${524 + i * 70} 270 h56 v-10 h-56Z`} fill={i ? '#F5E642' : '#333333'} strokeWidth="2" />
              <circle cx={540 + i * 70} cy="352" r="6" fill="#101010" />
            </g>
          ))}
          <path d="M680 350 V210 M680 210 h-20 v10 h20" fill="none" strokeWidth="4" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function TopLoadingBarStage({ beat, done, showMe }: StageProps) {
  const [wait, setWait] = useState<Wait>('frozen');
  const [quick, setQuick] = useState<Quick>('always');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { wait: () => setWait('bar'), quick: () => setQuick('delay') });
  const waiting = beat === 'wait';
  const quicking = beat === 'quick';
  const bar = waiting ? wait === 'bar' : quicking ? quick === 'always' : true;
  const flicker = quicking && quick === 'always';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <BinDay>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Kirkby Council · bin collections</p>
          {bar && (
            <span className="absolute inset-x-0 top-[30px] h-[3px] bg-[#E8E8E2]">
              <span className={`block h-full bg-[#101010] ${flicker ? 'w-full opacity-60' : 'w-[62%]'}`} />
            </span>
          )}
          <div className="px-3 py-2.5 text-[11px] leading-snug">
            {quicking ? (
              <>
                <p className="m-0 font-semibold">12 Elm Terrace</p>
                <p className="m-0 mt-1 font-mono text-[10px] text-[#333333]">Tab: Recycling · loaded in 60 ms</p>
                <p className="m-0 mt-1.5">Blue bin: next Tuesday, 16 March.</p>
                {flicker && <p className="m-0 mt-1 font-mono text-[10px]">The bar blinks on and off with every tab</p>}
              </>
            ) : (
              <>
                <p className="m-0">Your address</p>
                <p className="m-0 mt-1 border-2 border-[#101010] px-2 py-1 font-mono">12 Elm Terrace, Kirkby</p>
                <p className="m-0 mt-2 bg-[#101010] py-1.5 text-center font-semibold text-[#F7F7F2]">Find my bin days</p>
                <p className="m-0 mt-2 font-mono text-[10px] text-[#333333]">Asking the council’s system · 4 s so far</p>
              </>
            )}
          </div>
          {named && <Tag className="absolute right-2 top-9">A thin bar, only when it’s slow</Tag>}
        </div>
      </BinDay>
      {waiting && (
        <Toggles<Wait>
          label="Kai presses “Find my bin days”. The old system takes 4 seconds"
          options={[
            { id: 'frozen', label: 'Nothing changes until it’s ready' },
            { id: 'bar', label: 'A thin bar creeps across the top' },
          ]}
          value={wait}
          onPick={(next) => {
            setWait(next);
            if (next === 'bar') pass('bar');
            else setHint('Kai presses again. And again. Did it hear him? Three searches queue up.');
          }}
        />
      )}
      {quicking && (
        <Toggles<Quick>
          label="Switching between tabs takes only 60 ms"
          options={[
            { id: 'always', label: 'The bar shows every time' },
            { id: 'delay', label: 'It shows only if loading takes over ⅓ s' },
          ]}
          value={quick}
          onPick={(next) => {
            setQuick(next);
            if (next === 'delay') pass('delay');
            else setHint('A flash at the top on every click. The fast page starts to feel jittery and slow.');
          }}
        />
      )}
      {(waiting || quicking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const topLoadingBarLesson: Lesson = {
  slug: 'top-loading-bar',
  Stage: TopLoadingBarStage,
  beats: [
    {
      id: 'wait',
      step: 'Wait',
      kind: 'task',
      say: 'Kai checks which bin goes out this week. The council’s old system takes four seconds to answer.',
      detail: 'Decide what he sees while the next page loads.',
      replies: {
        bar: 'A thin line creeps across the top of the page. Kai knows his click landed and waits.',
        shown: 'A thin bar moving across the top shows a new page is on its way, without hiding the current one.',
      },
    },
    {
      id: 'quick',
      step: 'Quick',
      kind: 'task',
      say: 'Switching between the Rubbish, Recycling and Garden tabs is fast: 60 milliseconds.',
      detail: 'Decide when the bar appears.',
      replies: {
        delay: 'Fast loads show nothing. The bar appears only when a page takes more than about a third of a second.',
        shown: 'Waiting a moment before showing the bar avoids a distracting flash on loads that are already fast.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a thin bar across the top fit?',
      options: [
        { label: 'Moving between pages in a web app', reply: 'Yes. It’s the browser’s own loading cue, brought into the page.' },
        { label: 'A form being saved', reply: 'Show it on the Save button, where the person is looking.' },
        { label: 'A big file upload', reply: 'People want a percentage and time left, close to the file.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a top loading bar.',
    plain: 'A thin bar across the very top of the page that creeps forward while the next page loads, shown only when loading is slow enough to notice.',
    alsoCalled: ['Page progress bar', 'NProgress bar', 'Route loading indicator'],
    seenIn: 'YouTube and GitHub between pages, and many single-page apps using NProgress.',
  },
  prompt:
    'Add a top loading bar for page changes: a 3px bar fixed to the top of the viewport that starts only if a navigation takes longer than 300ms, eases toward 80% while waiting, jumps to 100% and fades when the page arrives, and resets on errors. Mark it aria-hidden and set aria-busy on the main region instead, and keep it still for reduced motion.',
};
