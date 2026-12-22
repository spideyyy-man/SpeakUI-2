import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Place = 'top' | 'side';
type Now = 'plain' | 'current';

const PARTS = ['Feed the starter', 'Mix and rest', 'Stretch and fold', 'Shape the loaf', 'Bake'];
const HERE = 2;

/** A bakery kitchen at dawn: a proving basket, a dough scraper, a jar of starter, an oven. */
function Bakery({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 360 H700" fill="none" strokeWidth="6" />
          <path d="M30 360 v-70 q0 -10 10 -10 h40 q10 0 10 10 v70" fill="#F7F7F2" strokeWidth="3" />
          <path d="M36 300 h48" fill="none" stroke="#F5E642" strokeWidth="10" />
          <path d="M42 286 q18 -14 36 0" fill="none" strokeWidth="2" />
          <ellipse cx="645" cy="352" rx="40" ry="10" fill="#C8C8C0" strokeWidth="3" />
          <path d="M612 350 q33 -36 66 0" fill="#F5E642" strokeWidth="3" />
          <path d="M628 336 l8 -7 M642 332 l8 -7 M656 336 l8 -7" fill="none" strokeWidth="2" />
          <path d="M605 150 h85 v150 h-85Z" fill="#333333" strokeWidth="4" />
          <path d="M617 180 h61 v80 h-61Z" fill="#101010" stroke="#F5E642" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[110px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function TableOfContentsStage({ beat, done, showMe }: StageProps) {
  const [place, setPlace] = useState<Place>('top');
  const [now, setNow] = useState<Now>('plain');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { place: () => setPlace('side'), now: () => setNow('current') });
  const placing = beat === 'place';
  const marking = beat === 'now';
  const side = !placing || place === 'side';
  const current = !placing && (!marking || now === 'current');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bakery>
        <div className="relative mx-auto max-w-[480px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Crumb &amp; Co · Sourdough from scratch</p>
          <div className="flex">
            {side && (
              <nav aria-label="In this guide" className="w-[118px] shrink-0 border-r-2 border-[#101010] px-2 py-2 text-[10px] sm:w-[140px] sm:text-[11px]">
                <p className="m-0 mb-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#333333]">In this guide</p>
                <ol className="m-0 list-none p-0">
                  {PARTS.map((part, i) => {
                    const on = current && i === HERE;
                    return (
                      <li key={part} className={`border-l-[3px] py-0.5 pl-1.5 ${on ? 'border-[#101010] bg-[#F5E642] font-semibold' : 'border-transparent'} ${current && i < HERE ? 'text-[#333333]' : ''}`}>
                        {i + 1}. {part}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            )}
            <div className="min-w-0 flex-1 px-3 py-2 text-[11px] leading-snug">
              {!side && <p className="m-0 mb-1.5 font-mono text-[10px] text-[#333333]">↑ The list of parts is 3 screens up</p>}
              <h3 className="m-0 text-[13px] font-semibold">3. Stretch and fold</h3>
              <p className="m-0 mt-1">Every 30 minutes, wet your hand, lift one side of the dough and fold it over. Turn the bowl and repeat four times.</p>
              <p className="m-0 mt-1.5">After four rounds the dough should feel smooth and hold its shape. If it still spreads, do one more.</p>
              <p className="m-0 mt-1.5 font-semibold">Next: 4. Shape the loaf</p>
            </div>
          </div>
          {named && <Tag className="absolute right-2 top-1">The parts, always there, you are here</Tag>}
        </div>
      </Bakery>
      {placing && (
        <Toggles<Place>
          label="The list of the guide’s five parts"
          options={[
            { id: 'top', label: 'At the top, then scrolled away' },
            { id: 'side', label: 'Down the side, staying put' },
          ]}
          value={place}
          onPick={(next) => {
            setPlace(next);
            if (next === 'side') pass('side');
            else setHint('Dough on her hands, Rosa has to scroll three screens up to jump to “Bake”.');
          }}
        />
      )}
      {marking && (
        <Toggles<Now>
          label="As Rosa scrolls, the list"
          options={[
            { id: 'plain', label: 'Stays the same' },
            { id: 'current', label: 'Marks the part she’s reading' },
          ]}
          value={now}
          onPick={(next) => {
            setNow(next);
            if (next === 'current') pass('current');
            else setHint('Five plain links. After a 30-minute rest, Rosa can’t remember which step she was on.');
          }}
        />
      )}
      {(placing || marking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const tableOfContentsLesson: Lesson = {
  slug: 'table-of-contents',
  Stage: TableOfContentsStage,
  beats: [
    {
      id: 'place',
      step: 'Place',
      kind: 'task',
      say: 'Rosa is baking her first sourdough from a long online guide. She’s halfway down, with dough on her hands.',
      detail: 'Decide where the list of the guide’s parts lives.',
      replies: {
        side: 'Down the side, staying put as she scrolls. “Bake” is always one tap away.',
        shown: 'A list of the parts that stays beside the text lets people jump around a long page from anywhere.',
      },
    },
    {
      id: 'now',
      step: 'Now',
      kind: 'task',
      say: 'Rosa leaves the dough to rest for 30 minutes and comes back to the page.',
      detail: 'Decide what the list does as she reads.',
      replies: {
        current: '“Stretch and fold” is highlighted, the steps before it fade back. She knows exactly where she left off.',
        shown: 'Highlighting the part being read shows where people are in a long page at a glance.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which pages need a list of their parts down the side?',
      options: [
        { label: 'Long guides, documentation and reports', reply: 'Yes. Pages people scan, jump around in and come back to.' },
        { label: 'A short news story', reply: 'Three paragraphs need no map.' },
        { label: 'A shop’s home page', reply: 'It’s a set of doors, not a document. Use the navigation instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a table of contents.',
    plain: 'A list of the headings in a long page, kept in view beside the text, that jumps to each part and highlights the one being read.',
    alsoCalled: ['On this page', 'Scrollspy', 'Jump links'],
    seenIn: 'Documentation sites like MDN and Stripe Docs, Wikipedia, and long reads on GOV.UK.',
  },
  prompt:
    'Add a table of contents to long guide pages: build it from the h2 headings, show it as a sticky sidebar on wide screens (and a collapsible “In this guide” box at the top on phones), link each item to its heading’s id, and highlight the section in view using IntersectionObserver with aria-current="true". Keep the scroll smooth unless reduced motion is on.',
};
