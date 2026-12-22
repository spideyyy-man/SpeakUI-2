import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Place = 'wall' | 'bar';
type Ask = 'nudge' | 'equal';

/** A bike repair shop: a bike up on the stand, tools on a pegboard, a tyre leaning on the wall. */
function Workshop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M560 60 h120 v150 h-120Z" fill="#E8E8E2" />
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={572 + (i % 6) * 20} cy={74 + Math.floor(i / 6) * 34} r="2" fill="#A5A59D" />
        ))}
        <g {...ink} fill="none" strokeWidth="4">
          <path d="M586 90 v40 M582 86 h8" />
          <path d="M624 84 l20 50 M640 84 l-12 30" />
          <circle cx="660" cy="170" r="12" />
          <circle cx="80" cy="300" r="46" />
          <circle cx="80" cy="300" r="6" fill="#101010" />
          <circle cx="210" cy="300" r="46" />
          <path d="M80 300 l50 -70 h60 l20 70 M130 230 l30 70 l50 -70 M190 230 v-20 h-12" />
          <path d="M145 300 v70 M120 370 h50" strokeWidth="5" />
          <circle cx="640" cy="330" r="36" strokeWidth="8" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-8 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function CookieBannerStage({ beat, done, showMe }: StageProps) {
  const [place, setPlace] = useState<Place>('wall');
  const [ask, setAsk] = useState<Ask>('nudge');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { place: () => setPlace('bar'), ask: () => setAsk('equal') });
  const placing = beat === 'place';
  const asking = beat === 'ask';
  const where: Place = placing ? place : 'bar';
  const fair = !placing && (!asking || ask === 'equal');
  const wall = where === 'wall';

  const buttons = fair ? (
    <div className="mt-2 grid grid-cols-2 gap-1.5">
      <span className="border-2 border-[#101010] bg-[#101010] text-[#F7F7F2] py-1.5 text-center text-xs font-semibold">Accept all</span>
      <span className="border-2 border-[#101010] bg-[#101010] text-[#F7F7F2] py-1.5 text-center text-xs font-semibold">Reject all</span>
      <span className="col-span-2 text-center text-[11px] underline">Choose which ones</span>
    </div>
  ) : (
    <div className="mt-2 flex items-center justify-between gap-2">
      <span className="text-[10px] text-[#A5A59D] underline">Settings</span>
      <span className="border-2 border-[#101010] bg-[#F5E642] px-4 py-1.5 text-xs font-bold">Accept all and continue</span>
    </div>
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Workshop>
        <div className="relative mx-auto max-w-[360px] min-h-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[11px]">spokes.example</p>
          <div className="px-3 py-3">
            <p className="m-0 font-display font-bold text-lg leading-tight">Spokes Bike Repair</p>
            <p className="m-0 mt-1 text-xs">Flat tyres fixed while you wait.</p>
            <dl className="m-0 mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
              <dt className="font-semibold">Mon–Fri</dt>
              <dd className="m-0">8:00–18:30</dd>
              <dt className="font-semibold">Sat</dt>
              <dd className="m-0">9:00–14:00</dd>
              <dt className="font-semibold">Sun</dt>
              <dd className="m-0">Closed</dd>
            </dl>
            <p className="m-0 mt-2 text-xs">Canal Street 12 · 555 0190</p>
          </div>
          {wall && <span aria-hidden="true" className="absolute inset-0 top-[30px] bg-[rgba(16,16,16,0.6)] backdrop-blur-[2px]" />}
          <div
            className={`absolute border-2 border-[#101010] bg-[#F7F7F2] px-3 py-2.5 ${wall ? 'inset-x-4 top-[60px]' : 'inset-x-0 bottom-0 border-x-0 border-b-0'}`}
          >
            <p className="m-0 text-xs font-semibold">We use cookies</p>
            <p className="m-0 mt-0.5 text-[11px] leading-snug">Some keep the site working. Others count visits and show you ads elsewhere.</p>
            {buttons}
          </div>
          {named && <Tag className="absolute right-2 top-1">Out of the way, yes and no alike</Tag>}
        </div>
      </Workshop>
      {placing && (
        <Toggles<Place>
          label="The question about cookies"
          options={[
            { id: 'wall', label: 'Covers the whole page' },
            { id: 'bar', label: 'Sits along the bottom' },
          ]}
          value={place}
          onPick={(next) => {
            setPlace(next);
            if (next === 'bar') pass('bar');
            else setHint('The opening hours are right there, blurred. Leo has to answer a question first to read them.');
          }}
        />
      )}
      {asking && (
        <Toggles<Ask>
          label="The answers"
          options={[
            { id: 'nudge', label: 'A big Accept, a small Settings link' },
            { id: 'equal', label: 'Accept and Reject, the same size' },
          ]}
          value={ask}
          onPick={(next) => {
            setAsk(next);
            if (next === 'equal') pass('equal');
            else setHint('Yes is one bright click. No is a faint link and four screens of switches. Regulators in Europe have fined sites for exactly this.');
          }}
        />
      )}
      {(placing || asking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const cookieBannerLesson: Lesson = {
  slug: 'cookie-banner',
  Stage: CookieBannerStage,
  beats: [
    {
      id: 'place',
      step: 'Place',
      kind: 'task',
      say: 'Leo’s chain snapped on the way to work. He opens the repair shop’s site on his phone to see if it’s open.',
      detail: 'Decide where the question about cookies appears.',
      replies: {
        bar: 'Along the bottom, the hours stay readable. Leo sees “Open till 18:30” and answers the question when he’s ready.',
        shown: 'Asking along the bottom lets people read the page first and answer when they choose.',
      },
    },
    {
      id: 'ask',
      step: 'Answers',
      kind: 'task',
      say: 'Leo doesn’t want to be followed by bike ads all week.',
      detail: 'Lay out the answers so saying no is as easy as saying yes.',
      replies: {
        equal: 'Accept all and Reject all, side by side, the same size. One click either way, and the choice is honest.',
        shown: 'Two equal buttons make no as quick as yes, and a link below lets people choose one by one.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does a site need to ask like this?',
      options: [
        { label: 'Before cookies that count visits or follow people for ads', reply: 'Yes. Those need a clear yes first, and a no must be just as easy.' },
        { label: 'For the cookie that keeps your basket', reply: 'Cookies the site needs to work don’t need asking. Just say so in the privacy page.' },
        { label: 'On every page someone opens', reply: 'Ask once, remember the answer, and put a link in the footer to change it later.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a cookie banner.',
    plain: 'The box that asks visitors whether a site may use cookies that track them. Good ones stay out of the way and make saying no as easy as saying yes.',
    alsoCalled: ['Consent banner', 'Cookie notice', 'Consent manager'],
    seenIn: 'The first visit to almost any European website, often built with tools like Cookiebot or OneTrust.',
  },
  prompt:
    'Add a cookie banner: a bar fixed to the bottom of the page that doesn’t block reading, with a one-line explanation, “Accept all” and “Reject all” buttons of equal size and weight, and a “Choose” link to per-category switches (analytics, ads; essential always on). Set no non-essential cookies until the user accepts, remember the choice for 6 months, add a footer link to change it, and make it keyboard and screen-reader accessible.',
};
