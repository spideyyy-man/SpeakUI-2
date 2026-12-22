import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Say = 'welcome' | 'all' | 'offer';

const VIEW = 214;

/** A climber halfway up, for the opening picture. */
const Climber = () => (
  <svg viewBox="0 0 80 110" className="h-full w-auto" aria-hidden="true">
    <rect width="80" height="110" fill="#333333" />
    {[
      [14, 20],
      [52, 14],
      [30, 46],
      [62, 58],
      [18, 80],
      [48, 92],
    ].map(([hx, hy]) => (
      <circle key={`${hx}-${hy}`} cx={hx} cy={hy} r="4" fill="#F5E642" />
    ))}
    <g fill="none" stroke="#F7F7F2" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="40" cy="34" r="6" fill="#F7F7F2" />
      <path d="M40 40 V62 M40 46 L54 16 M40 46 L28 50 L30 46 M40 62 L30 80 M40 62 L50 74 L62 60" />
    </g>
  </svg>
);

/** A climbing gym: the leaning wall covered in holds, ropes hanging down, crash mats on the floor. */
function Gym({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#A5A59D] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 0 H700 V380 H0Z" fill="#C8C8C0" />
        <path d="M0 0 L120 0 L80 380 H0Z M700 0 L580 0 L620 380 H700Z" fill="#E8E8E2" stroke="#101010" strokeWidth="3" />
        {Array.from({ length: 22 }, (_, i) => {
          const left = i % 2 === 0;
          const hx = left ? 12 + ((i * 23) % 70) : 612 + ((i * 29) % 70);
          const hy = 20 + ((i * 41) % 340);
          return <circle key={i} cx={hx} cy={hy} r={4 + (i % 3) * 2} fill={['#F5E642', '#333333', '#101010'][i % 3]} />;
        })}
        <g {...ink}>
          <path d="M150 0 V300 M550 0 V260" fill="none" stroke="#333333" strokeWidth="3" />
          <path d="M0 380 h700 v60 h-700Z" fill="#333333" />
          <path d="M40 380 v-24 h220 v24 M440 380 v-24 h220 v24" fill="#262623" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[120px] sm:pt-8 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function HeroSectionStage({ beat, done, showMe }: StageProps) {
  const [say, setSay] = useState<Say>('welcome');
  const [tall, setTall] = useState(100);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { say: () => setSay('offer'), height: () => setTall(75) });
  const saying = beat === 'say';
  const sizing = beat === 'height';
  const words: Say = saying ? say : 'offer';
  const height = Math.round((VIEW * (sizing ? tall : 75)) / 100);

  let first: ReactNode;
  if (words === 'welcome') {
    first = (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-3 text-center">
        <p className="m-0 font-display font-bold text-xl sm:text-2xl leading-tight">Welcome to the Crag Hall website!</p>
        <span className="border-2 border-[#F7F7F2] px-3 py-1 text-xs font-semibold">Learn more</span>
      </div>
    );
  } else if (words === 'all') {
    first = (
      <div className="h-full px-3 py-2 text-[10px] sm:text-[11px] leading-snug">
        <p className="m-0">
          Open Mon–Fri 7–23, weekends 9–21 · Day pass €14 · Ten visits €120 · Founded 1998 by two climbers in an old tram depot · 240 routes · Kids’ club · Yoga on Sundays
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {['Classes', 'Prices', 'Shop', 'Parties', 'Jobs', 'News'].map((b) => (
            <span key={b} className="border border-[#F7F7F2] py-0.5 text-center">
              {b}
            </span>
          ))}
        </div>
      </div>
    );
  } else {
    first = (
      <div className="flex h-full items-stretch gap-2 pl-3">
        <div className="flex min-w-0 flex-1 flex-col justify-center py-2">
          <p className="m-0 font-display font-bold text-3xl sm:text-4xl leading-none">Climb tonight.</p>
          <p className="m-0 mt-2 text-xs leading-snug text-[#C8C8C0]">Your first session €12, shoes and a coach included.</p>
          <span className="mt-3 self-start bg-[#F5E642] text-[#101010] px-2.5 py-1.5 text-xs font-semibold">Book a first session</span>
        </div>
        <div className="hidden sm:block shrink-0">
          <Climber />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Gym>
        <div className="relative mx-auto max-w-[460px] border-[5px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center gap-1.5 border-b-2 border-[#101010] px-2 py-1 font-mono text-[11px]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#A5A59D]" />
            craghall.example
          </p>
          <div className="overflow-hidden" style={{ height: VIEW + 30 }}>
            <p className="m-0 flex h-[30px] items-center justify-between border-b border-[#C8C8C0] px-3 text-[11px] font-semibold">
              <span className="font-display font-bold text-sm">Crag Hall</span>
              <span>Classes · Prices · Visit</span>
            </p>
            <div className="overflow-hidden bg-[#101010] text-[#F7F7F2]" style={{ height }}>
              {first}
            </div>
            <div className="px-3 py-2">
              <p className="m-0 font-display font-bold text-sm">This week</p>
              <p className="m-0 mt-1 text-xs">Beginners · Tue and Thu, 7 pm</p>
              <p className="m-0 text-xs">Kids’ club · Sat, 10 am</p>
              <p className="m-0 text-xs">Bouldering league · Wed, 6 pm</p>
            </div>
          </div>
          {named && <Tag className="absolute right-3 -top-3">One promise, one button, more below</Tag>}
        </div>
      </Gym>
      {saying && (
        <Toggles<Say>
          label="What the first screen says"
          options={[
            { id: 'welcome', label: 'Welcome to our website' },
            { id: 'all', label: 'Everything at once' },
            { id: 'offer', label: 'One promise and one button' },
          ]}
          value={say}
          onPick={(next) => {
            setSay(next);
            if (next === 'offer') pass('offer');
            else if (next === 'all') setHint('Hours, prices, history and six buttons in one breath. Nobody knows where to look.');
            else setHint('Polite, but it says nothing. What is Crag Hall, and why should anyone stay?');
          }}
        />
      )}
      {sizing && (
        <Slider
          label="How much of the first screen it fills"
          value={tall}
          min={30}
          max={100}
          step={5}
          readout={`${tall}%`}
          onChange={(next) => {
            setTall(next);
            if (next >= 60 && next <= 85) pass('peek');
            else if (next > 85) setHint('It fills everything, and nothing peeks out below. People think the page ends here.');
            else setHint('A thin strip. The promise gets no room, and the page opens on the timetable.');
          }}
        />
      )}
      {(saying || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const heroSectionLesson: Lesson = {
  slug: 'hero-section',
  Stage: HeroSectionStage,
  beats: [
    {
      id: 'say',
      step: 'Say',
      kind: 'task',
      say: 'Crag Hall is a climbing gym. People land on its home page and leave within seconds.',
      detail: 'Choose what the big first block should say.',
      replies: {
        offer: 'Climb tonight, €12, shoes included, one button. In two seconds a visitor knows what this is and what to do.',
        shown: 'One promise, one button and a picture of it tell a visitor in two seconds what this is and what to do.',
      },
    },
    {
      id: 'height',
      step: 'Size',
      kind: 'task',
      say: 'The block now fills the whole screen. Nobody scrolls to the timetable.',
      detail: 'Size the first block so the promise lands and the page invites a scroll.',
      replies: {
        peek: 'Big enough to land the promise, with the timetable peeking out below, so people know there’s more.',
        shown: 'At about three quarters of the screen, the promise lands and the timetable peeks out to invite a scroll.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a big opening block belong?',
      options: [
        { label: 'The top of a home or landing page', reply: 'Yes. A first impression: one promise, one button, a picture that shows it.' },
        { label: 'Every page of a help centre', reply: 'People arrive there with a question. Put the answer first.' },
        { label: 'Inside a checkout', reply: 'They’ve already decided. A big block only pushes the pay button down.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a hero section.',
    plain: 'The big first block at the top of a home page: one clear promise, one main button and a picture, filling most of the first screen with a hint of more below.',
    alsoCalled: ['Hero banner', 'Above the fold', 'Masthead'],
    seenIn: 'The top of Apple’s product pages, Airbnb’s home page, and almost every landing page.',
  },
  prompt:
    'Build a hero section at the top of the home page: a headline that states the offer in under eight words, one supporting sentence, one primary button and an image showing the product in use. Make it about 75% of the viewport height (min-height in svh) so the next section peeks out, keep the text left-aligned and readable on phones, load the image eagerly with fixed dimensions, and don’t use a carousel.',
};
