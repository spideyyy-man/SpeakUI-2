import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Bottom = 'flush' | 'clear';
type Side = 'under' | 'inset';

const INGREDIENTS = ['200 g strong flour', '7 g dried yeast', '1 tsp salt', '140 ml warm water', '2 tbsp olive oil'];

/** A kitchen counter: a bag of flour, a rolling pin, a bowl under a tea towel. */
function Counter({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 360 H700" fill="none" strokeWidth="5" />
          <path d="M40 360 v-80 l10 -14 h50 l10 14 v80Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M50 300 h50 v26 h-50Z" fill="#F5E642" strokeWidth="2" />
          <rect x="560" y="344" width="110" height="12" rx="6" fill="#C8C8C0" strokeWidth="2.5" />
          <path d="M574 330 q36 30 72 0Z" fill="#333333" strokeWidth="3" />
          <path d="M570 330 q40 -16 80 0" fill="#F7F7F2" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative flex min-h-[380px] items-center justify-center p-3 sm:px-[150px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function SafeAreaStage({ beat, done, showMe }: StageProps) {
  const [bottom, setBottom] = useState<Bottom>('flush');
  const [side, setSide] = useState<Side>('under');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { bottom: () => setBottom('clear'), side: () => setSide('inset') });
  const bottoming = beat === 'bottom';
  const siding = beat === 'side';
  const flush = bottoming && bottom === 'flush';
  const under = siding && side === 'under';
  const landscape = !bottoming;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Counter>
        {landscape ? (
          <div className="relative h-[200px] w-full max-w-[380px] overflow-hidden rounded-[30px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
            <span className="absolute left-0 top-1/2 z-10 h-[64px] w-[18px] -translate-y-1/2 rounded-r-[10px] bg-[#101010]" />
            <p className={`m-0 border-b-2 border-[#101010] bg-[#F5E642] py-1.5 text-[11px] font-semibold ${under ? 'px-2' : 'px-8'}`}>Dough Club · Focaccia · step 1 of 6</p>
            <ul className={`m-0 mt-1 grid list-none grid-cols-2 gap-x-4 py-1 text-[10px] ${under ? 'px-1' : 'px-8'}`}>
              {INGREDIENTS.map((it) => (
                <li key={it} className="border-b border-[#C8C8C0] py-1">
                  {it}
                </li>
              ))}
            </ul>
            <span className="absolute bottom-1.5 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-[#101010]" />
            {named && <Tag className="absolute right-6 top-9">Content clear of notch and bar</Tag>}
          </div>
        ) : (
          <div className="relative flex h-[360px] w-[230px] flex-col overflow-hidden rounded-[30px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
            <span className="absolute left-1/2 top-1.5 z-10 h-[18px] w-[70px] -translate-x-1/2 rounded-full bg-[#101010]" />
            <p className="m-0 flex justify-between px-4 pt-2 font-mono text-[9px] font-semibold">
              <span>9:41</span>
              <span>▮▮▮</span>
            </p>
            <p className="m-0 mt-3 border-b-2 border-[#101010] px-3 pb-1.5 text-[12px] font-semibold">Focaccia · 2 hours</p>
            <ul className="m-0 list-none px-3 py-1 text-[10px]">
              {INGREDIENTS.map((it) => (
                <li key={it} className="border-b border-[#C8C8C0] py-1.5">
                  {it}
                </li>
              ))}
            </ul>
            <div className={`mt-auto bg-[#101010] px-3 pt-2 ${flush ? 'pb-1' : 'pb-7'}`}>
              <p className="m-0 bg-[#F5E642] py-2 text-center text-[11px] font-semibold">Start cooking mode</p>
            </div>
            <span className={`absolute bottom-2 left-1/2 h-1 w-20 -translate-x-1/2 rounded-full ${flush ? 'bg-[#101010]' : 'bg-[#F7F7F2]'}`} />
          </div>
        )}
      </Counter>
      {bottoming && (
        <Toggles<Bottom>
          label="The button bar fixed to the bottom"
          options={[
            { id: 'flush', label: 'Sits right at the bottom edge' },
            { id: 'clear', label: 'Lifted above the phone’s swipe bar' },
          ]}
          value={bottom}
          onPick={(next) => {
            setBottom(next);
            if (next === 'clear') pass('clear');
            else setHint('The phone’s swipe-home bar sits on the button. Dmitri taps it and goes to his home screen instead.');
          }}
        />
      )}
      {siding && (
        <Toggles<Side>
          label="Turned sideways, the content starts"
          options={[
            { id: 'under', label: 'At the very edge of the screen' },
            { id: 'inset', label: 'Clear of the notch, colour still to the edge' },
          ]}
          value={side}
          onPick={(next) => {
            setSide(next);
            if (next === 'inset') pass('inset');
            else setHint('The camera notch bites into “200 g strong flour”. Is that 200 or 2,200?');
          }}
        />
      )}
      {(bottoming || siding) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const safeAreaLesson: Lesson = {
  slug: 'safe-area',
  Stage: SafeAreaStage,
  beats: [
    {
      id: 'bottom',
      step: 'Bottom',
      kind: 'task',
      say: 'Dmitri is baking focaccia from a recipe website on his phone, with floury hands. A big button at the bottom starts the step-by-step mode.',
      detail: 'Decide where the button bar sits.',
      replies: {
        clear: 'The bar’s dark background runs to the bottom edge, but the button itself sits above the phone’s swipe bar. One floury tap, and it starts.',
        shown: 'Keep buttons above the phone’s swipe bar, and let only the background colour reach the edge.',
      },
    },
    {
      id: 'side',
      step: 'Side',
      kind: 'task',
      say: 'He props the phone sideways against the flour bag.',
      detail: 'Decide where the content starts.',
      replies: {
        inset: 'The yellow header still fills the screen edge to edge, but the words start clear of the camera notch. Nothing is hidden.',
        shown: 'Pad content away from the notch and rounded corners, while backgrounds still fill the whole screen.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do you need to keep clear of notches and swipe bars?',
      options: [
        { label: 'Anything fixed to a screen edge: tab bars, headers, buttons', reply: 'Yes. Those are what the hardware covers.' },
        { label: 'Only the native iPhone app, not websites', reply: 'Websites that fill the screen hit the same notch and bar.' },
        { label: 'Background colours and photos', reply: 'Those should run to the edge. Only content stays clear.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called the safe area.',
    plain: 'The part of a phone screen not covered by the notch, rounded corners or swipe bar. Content stays inside it; backgrounds can run past it to the edges.',
    alsoCalled: ['Safe area insets', 'Notch insets', 'Display cutout'],
    seenIn: 'Every well-made mobile site and app on iPhones and Android phones with notches and gesture bars.',
  },
  prompt:
    'Respect the safe area on phones: add viewport-fit=cover to the viewport meta tag, then pad fixed bars and edge content with env(safe-area-inset-bottom), env(safe-area-inset-left) and env(safe-area-inset-right) (with max() fallbacks such as padding-bottom: max(12px, env(safe-area-inset-bottom))). Let backgrounds extend to the edges; keep text and buttons inside.',
};
