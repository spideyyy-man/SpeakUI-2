import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Scroll = 'away' | 'stay';
type Next = 'stack' | 'push';

const ROWS = [
  ['Northern Rail', '£12.40'],
  ['Kettle & Co', '£64.99'],
  ['Greggs', '£3.15'],
  ['Spotify', '£11.99'],
  ['Co-op', '£22.80'],
] as const;

function Head({ day, className = '' }: { day: string; className?: string }) {
  return <p className={`m-0 border-b-2 border-[#101010] bg-[#E8E8E2] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${className}`}>{day}</p>;
}

/** A launderette: a row of round-doored machines, a bench, a basket of washing. */
function Launderette({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[10, 95, 545, 630].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 370 V250 h75 V370Z`} fill="#F7F7F2" strokeWidth="3" />
              <path d={`M${x} 270 h75`} fill="none" strokeWidth="2" />
              <circle cx={x + 37} cy="318" r="27" fill={i === 1 ? '#F5E642' : '#C8C8C0'} strokeWidth="3" />
              <circle cx={x + 37} cy="318" r="17" fill="none" stroke="#F7F7F2" strokeWidth="3" />
              <circle cx={x + 60} cy="260" r="3" fill="#101010" />
            </g>
          ))}
          <path d="M18 250 l4 -22 h56 l4 22Z" fill="#C8C8C0" strokeWidth="2" />
          <path d="M28 228 q10 -12 20 0 q10 -10 18 2" fill="#F7F7F2" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function StickySectionHeadersStage({ beat, done, showMe }: StageProps) {
  const [scroll, setScroll] = useState<Scroll>('away');
  const [next, setNext] = useState<Next>('stack');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { scroll: () => setScroll('stay'), next: () => setNext('push') });
  const scrolling = beat === 'scroll';
  const nexting = beat === 'next';
  const away = scrolling && scroll === 'away';
  const stack = nexting && next === 'stack';
  const pushing = !scrolling;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Launderette>
        <div className="relative mx-auto h-[350px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">Moneta · March payments</p>
          <div className="relative">
            {stack && (
              <>
                <Head day="Sat 14 March" />
                <Head day="Fri 13 March" />
                <Head day="Thu 12 March" />
              </>
            )}
            {pushing && !stack && (
              <div className="relative h-[38px] overflow-hidden">
                <Head day="Fri 13 March" className="absolute inset-x-0 -top-[9px]" />
                <Head day="Thu 12 March" className="absolute inset-x-0 top-[13px]" />
              </div>
            )}
            {!pushing && !away && <Head day="Thu 12 March" />}
            {away && <p className="m-0 border-b border-[#C8C8C0] px-3 py-1 font-mono text-[11px] leading-tight text-[#333333]">↑ The day is 3 screens up</p>}
            <ul className="m-0 list-none p-0">
              {ROWS.map(([shop, cost]) => (
                <li key={shop} className={`flex justify-between border-b border-[#C8C8C0] px-3 py-2 text-[11px] ${shop === 'Kettle & Co' ? 'bg-[#F5E642]' : ''}`}>
                  <span>{shop}</span>
                  <span className="font-mono">{cost}</span>
                </li>
              ))}
            </ul>
            {!stack && <Head day="Wed 11 March" />}
            {!stack && (
              <p className="m-0 flex justify-between px-3 py-2 text-[11px]">
                <span>Tesco</span>
                <span className="font-mono">£41.06</span>
              </p>
            )}
          </div>
          {named && <Tag className="absolute right-2 bottom-3">Stays till the next pushes it</Tag>}
        </div>
      </Launderette>
      {scrolling && (
        <Toggles<Scroll>
          label="Halfway down, the day headings"
          options={[
            { id: 'away', label: 'Scroll away with the list' },
            { id: 'stay', label: 'The current one stays pinned at the top' },
          ]}
          value={scroll}
          onPick={(next) => {
            setScroll(next);
            if (next === 'stay') pass('stay');
            else setHint('The heading is three screens up. Zara scrolls back to find the date, then loses her place in the list.');
          }}
        />
      )}
      {nexting && (
        <Toggles<Next>
          label="When the next day reaches the top"
          options={[
            { id: 'stack', label: 'The headings pile up under each other' },
            { id: 'push', label: 'The new heading pushes the old one off' },
          ]}
          value={next}
          onPick={(next) => {
            setNext(next);
            if (next === 'push') pass('push');
            else setHint('Three days stacked at the top already. Scroll another week and they’ll fill half the screen.');
          }}
        />
      )}
      {(scrolling || nexting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const stickySectionHeadersLesson: Lesson = {
  slug: 'sticky-section-headers',
  Stage: StickySectionHeadersStage,
  beats: [
    {
      id: 'scroll',
      step: 'Scroll',
      kind: 'task',
      say: 'Zara is checking March’s payments on her phone while her washing spins. Halfway down she spots £64.99 at Kettle & Co.',
      detail: 'Decide what tells her which day it was.',
      replies: {
        stay: 'The heading for that day stays pinned at the top of the list: Thursday 12 March, right above the payment she’s looking at.',
        shown: 'Keeping the current group’s heading pinned at the top tells people where they are in a long list without scrolling back.',
      },
    },
    {
      id: 'next',
      step: 'Next',
      kind: 'task',
      say: 'She keeps scrolling into earlier days.',
      detail: 'Decide what happens when the next heading arrives.',
      replies: {
        push: 'The next day’s heading slides up and pushes the old one off. Only one is ever pinned, so the list keeps its room.',
        shown: 'Letting each new heading push the previous one away keeps a single heading pinned, never a growing pile.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do headings that stay at the top help?',
      options: [
        { label: 'Long grouped lists: statements, contacts, chats by day', reply: 'Yes. The group name is always in view.' },
        { label: 'A short list that fits on one screen', reply: 'Every heading is already visible.' },
        { label: 'A page that already pins a big bar at the top', reply: 'Two pinned layers eat the screen. Keep it to one.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are sticky section headers.',
    plain: 'Group headings in a long list that stay pinned to the top while their group scrolls past, each pushed off by the next.',
    alsoCalled: ['Sticky headers', 'Pinned group headings', 'Sticky list headers'],
    seenIn: 'Bank apps, the iPhone Contacts list, chat apps’ date headings, and Spotify’s release lists.',
  },
  prompt:
    'Make the day headings in the payments list sticky section headers: give each heading position: sticky; top: 0 inside its own group element, so the next group’s heading naturally pushes it off. Give them an opaque background and a bottom border so rows don’t show through, keep them under any app bar, and use real <h3> headings.',
};
