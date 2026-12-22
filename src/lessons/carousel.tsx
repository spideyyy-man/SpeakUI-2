import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, useBeats } from './kit';

type Mover = 'timer' | 'hover' | 'you';

const DISHES: Array<{ name: string; price: string; art: ReactNode }> = [
  {
    name: 'Salmon',
    price: '€4',
    art: (
      <>
        <rect x="20" y="26" width="60" height="18" rx="9" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
        <path d="M16 28 q34 -24 68 0 q2 6 -6 6 h-56 q-8 0 -6 -6Z" fill="#A5A59D" stroke="#101010" strokeWidth="2" />
        <path d="M32 32 l8 -13 M46 33 l8 -15 M60 33 l7 -12" stroke="#F7F7F2" strokeWidth="2.5" />
      </>
    ),
  },
  {
    name: 'Egg',
    price: '€3',
    art: (
      <>
        <rect x="20" y="28" width="60" height="16" rx="8" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
        <rect x="16" y="14" width="68" height="17" rx="3" fill="#F5E642" stroke="#101010" strokeWidth="2" />
        <rect x="43" y="12" width="14" height="32" fill="#101010" />
      </>
    ),
  },
  {
    name: 'Maki',
    price: '€5',
    art: (
      <>
        {[32, 68].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="28" r="17" fill="#101010" />
            <circle cx={cx} cy="28" r="12.5" fill="#F7F7F2" />
            <circle cx={cx} cy="28" r="5" fill="#F5E642" stroke="#101010" strokeWidth="1.5" />
          </g>
        ))}
      </>
    ),
  },
  {
    name: 'Miso',
    price: '€2',
    art: (
      <>
        <path d="M40 11 q5 -5 0 -10 M52 11 q5 -5 0 -10 M64 11 q5 -5 0 -10" fill="none" stroke="#333333" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 20 h60 q0 26 -30 26 q-30 0 -30 -26Z" fill="#101010" />
        <ellipse cx="50" cy="20" rx="30" ry="6" fill="#C8C8C0" stroke="#101010" strokeWidth="2" />
        <rect x="42" y="16" width="7" height="6" fill="#F7F7F2" stroke="#101010" strokeWidth="1.5" />
      </>
    ),
  },
  {
    name: 'Hand roll',
    price: '€6',
    art: (
      <>
        <path d="M34 15 q8 -13 16 -4 q10 -9 16 4Z" fill="#F5E642" stroke="#101010" strokeWidth="2" />
        <path d="M28 14 h44 l-20 32 h-4Z" fill="#333333" stroke="#101010" strokeWidth="2" />
        <path d="M30 14 h40 l-5 7 h-30Z" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
      </>
    ),
  },
  {
    name: 'Edamame',
    price: '€3',
    art: (
      <>
        {[
          [36, 20, -14],
          [62, 24, 10],
          [46, 37, -4],
        ].map(([x, y, turn]) => (
          <g key={x} transform={`rotate(${turn} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="21" ry="8" fill="#C8C8C0" stroke="#101010" strokeWidth="2" />
            {[-10, 0, 10].map((dx) => (
              <circle key={dx} cx={x! + dx} cy={y} r="3.6" fill="#E8E8E2" stroke="#101010" strokeWidth="1.2" />
            ))}
          </g>
        ))}
      </>
    ),
  },
  {
    name: 'Mochi',
    price: '€4',
    art: (
      <>
        <path d="M14 43 q0 -25 22 -25 q22 0 22 25Z" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
        <path d="M44 43 q0 -22 20 -22 q20 0 20 22Z" fill="#E8E8E2" stroke="#101010" strokeWidth="2" />
        <path d="M26 27 q6 -5 12 -3 M57 29 q5 -4 10 -2" fill="none" stroke="#A5A59D" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
];

/** How much of the last plate is showing: 0 means it ends exactly at the frame. */
const cut = (view: number) => Math.round((view % 1) * 10) / 10;
const peeks = (view: number) => cut(view) >= 0.4 && cut(view) <= 0.7;

/** A conveyor-belt counter: a curtain over the kitchen hatch, the belt behind it, and your place at the bar in front. */
function SushiBar({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[720px]">
      <div aria-hidden="true" className="relative z-10 px-1 sm:px-3">
        <span className="block h-1.5 sm:h-2 -mx-1 sm:-mx-3 rounded-full bg-[#A5A59D]" />
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="flex-1 h-9 sm:h-[74px] bg-[#333333] flex items-center justify-center [clip-path:polygon(0_0,100%_0,97%_100%,3%_100%)]">
              <span className={`w-4 h-4 sm:w-8 sm:h-8 rounded-full border-2 sm:border-[3px] ${i === 2 ? 'border-[#F5E642] bg-[#F5E642]' : 'border-[#A5A59D]'}`} />
            </span>
          ))}
        </div>
      </div>
      <div className="relative -mt-2 sm:-mt-4">{children}</div>
      <div aria-hidden="true" className="relative hidden sm:flex h-[84px] items-start justify-between bg-[#C8C8C0] border-t-[6px] border-[#A5A59D] px-10">
        <svg width="62" height="62" viewBox="0 0 62 62" className="mt-1">
          <path d="M8 10 h40 l-5 46 h-30Z" fill="#F7F7F2" stroke="#101010" strokeWidth="2.5" />
          <ellipse cx="28" cy="10" rx="20" ry="5" fill="#A5A59D" stroke="#101010" strokeWidth="2.5" />
          <path d="M10 30 h36" stroke="#101010" strokeWidth="2.5" />
        </svg>
        <svg width="230" height="46" viewBox="0 0 230 46" className="mt-4">
          <path d="M6 16 L222 8 L222 12 L6 22Z M6 28 L222 22 L222 26 L6 34Z" fill="#101010" />
          <rect x="22" y="12" width="20" height="26" rx="3" fill="#F5E642" stroke="#101010" strokeWidth="2.5" />
        </svg>
        <svg width="44" height="66" viewBox="0 0 44 66" className="mt-0.5">
          <path d="M15 4 h14 v10 l8 12 v34 h-30 v-34 l8 -12Z" fill="#101010" />
          <rect x="11" y="32" width="22" height="16" fill="#F7F7F2" />
        </svg>
      </div>
    </div>
  );
}

function Belt({ view, at, still, named }: { view: number; at: number; still: boolean; named: boolean }) {
  return (
    <div role="group" aria-label="Dishes" aria-roledescription={named ? 'carousel' : undefined} className="overflow-hidden">
      <motion.ul
        className="flex m-0 p-0 list-none"
        initial={false}
        animate={{ x: `${(-at * 100) / view}%` }}
        transition={still ? { duration: 0 } : { duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
      >
        {DISHES.map((dish, i) => (
          <li
            key={dish.name}
            aria-hidden={i + 1 <= at || i >= at + view}
            className="shrink-0 flex flex-col items-center"
            style={{ width: `${100 / view}%` }}
          >
            <span className="w-full px-1 sm:px-3 pt-9 sm:pt-12">
              <svg viewBox="0 0 100 64" className="block w-full max-w-[190px] mx-auto overflow-visible" aria-hidden="true">
                <ellipse cx="50" cy="50" rx="47" ry="11" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
                <ellipse cx="50" cy="48" rx="36" ry="6.5" fill="none" stroke="#A5A59D" strokeWidth="1.5" />
                {dish.art}
              </svg>
            </span>
            <span aria-hidden="true" className="w-full h-5 bg-[#262623] border-y-2 border-[#101010] bg-[repeating-linear-gradient(90deg,transparent_0_22px,#333333_22px_24px)]" />
            <span className="w-full px-1 py-2.5 text-center text-[13px] sm:text-[15px] font-semibold leading-tight whitespace-nowrap">
              {dish.name} <span className="font-mono font-normal">{dish.price}</span>
            </span>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

const arrow =
  'inline-flex items-center justify-center w-11 h-11 bg-[#101010] text-[#F7F7F2] transition-colors hover:bg-[#F5E642] hover:text-[#101010] aria-disabled:bg-transparent aria-disabled:text-[#333333]';

function CarouselStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [size, setSize] = useState(3);
  const [chosen, setChosen] = useState<Mover>('timer');
  const [index, setIndex] = useState(0);
  const [over, setOver] = useState(false);
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      more: () => setSize(3.5),
      move: () => {
        setChosen('you');
        setIndex(1);
      },
    }
  );

  const view = beat === 'more' || peeks(size) ? size : 3.5;
  const mover: Mover = beat === 'move' ? chosen : 'you';
  const last = Math.ceil(DISHES.length - view);
  const at = Math.min(index, DISHES.length - view);
  const runs = beat === 'move' && !reducedMotion && (mover === 'timer' || (mover === 'hover' && !over));

  useEffect(() => {
    if (!runs) return;
    const timer = setInterval(() => setIndex((i) => (i >= last ? 0 : i + 1)), 1700);
    return () => clearInterval(timer);
  }, [runs, last]);

  const go = (to: number) => {
    if (to < 0 || to > last) return;
    setIndex(to);
    if (beat === 'move') pass('you');
  };

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <SushiBar>
        <div
          onPointerEnter={() => setOver(true)}
          onPointerLeave={() => setOver(false)}
          className="relative border-x-[6px] sm:border-x-[14px] border-[#333333] bg-[#E8E8E2] text-[#101010]"
        >
          <Belt view={view} at={at} still={reducedMotion} named={named} />
          {named && <Tag className="absolute right-2 -top-3 sm:top-8 z-20">Peek: there’s more</Tag>}
          {beat !== 'more' && mover === 'you' && (
            <div className="flex items-center justify-between gap-3 px-2 pb-2">
              <button type="button" aria-label="Previous dish" aria-disabled={index <= 0} onClick={() => go(index - 1)} className={arrow}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span className="flex items-center gap-2" role="img" aria-label={`Starting at dish ${index + 1} of ${DISHES.length}`}>
                {Array.from({ length: last + 1 }, (_, i) => (
                  <span key={i} className={`h-2.5 border border-[#101010] transition-[width] duration-200 ${i === index ? 'w-7 bg-[#F5E642]' : 'w-2.5'}`} />
                ))}
              </span>
              <button type="button" aria-label="Next dish" aria-disabled={index >= last} onClick={() => go(index + 1)} className={arrow}>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </SushiBar>

      {beat === 'more' && (
        <Slider
          label="Plates in view"
          value={size}
          min={2}
          max={4}
          step={0.1}
          readout={size.toFixed(1)}
          onChange={(next) => {
            setSize(next);
            if (peeks(next)) pass('peek');
            else if (cut(next) === 0) setHint('Every plate ends exactly at the frame, so the row looks finished.');
            else if (cut(next) < 0.4) setHint('That sliver looks like a mistake. Show enough to recognise a dish.');
            else setHint('Almost whole looks badly cropped. Cut it nearer the middle.');
          }}
        />
      )}
      {beat === 'move' && (
        <Toggles<Mover>
          label="What moves the belt"
          options={[
            { id: 'timer', label: 'A timer' },
            { id: 'hover', label: 'A timer that waits for the mouse' },
            { id: 'you', label: 'Only you' },
          ]}
          value={chosen}
          onPick={(next) => {
            setChosen(next);
            if (next === 'you') setHint('Now there are arrows. Go to the next dish.');
            else if (reducedMotion) setHint('You’ve asked for less motion, so it waits here. Elsewhere it would move on by itself.');
            else if (next === 'timer') setHint('It takes a dish away while you’re still reading its name.');
            else setHint('Better with a mouse. A thumb can’t hover, so on a phone it still runs off.');
          }}
        />
      )}
      {(beat === 'more' || beat === 'move') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const carouselLesson: Lesson = {
  slug: 'carousel',
  Stage: CarouselStage,
  beats: [
    {
      id: 'more',
      step: 'More',
      kind: 'task',
      say: 'Seven dishes ride this belt. It looks like three.',
      detail: 'Resize the plates until anyone can see that more are coming.',
      replies: {
        peek: 'The cut-off plate does the talking: there’s more this way. No label needed.',
        shown: 'Three and a half plates. The cut-off one says “there’s more this way” without a label.',
      },
    },
    {
      id: 'move',
      step: 'Move',
      kind: 'task',
      say: 'You’re still choosing, and the belt moves on.',
      detail: 'Decide what should move it, then go to the next dish.',
      replies: {
        you: 'It moved because you asked. Arrows work for a mouse, a thumb and a keyboard alike.',
        shown: 'With arrows it moves only when asked, and they work for a mouse, a thumb and a keyboard alike.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What belongs on a belt like this?',
      options: [
        { label: 'Extras to browse, like related dishes or photos', reply: 'Yes. Browsing is optional, so it’s fine that some of it waits out of sight.' },
        { label: 'The one offer everyone has to see', reply: 'Most people never move past the first few. Put that offer on the page itself, in plain view.' },
        { label: 'Steps to follow in order', reply: 'Step one would be gone when step three needs it. Stack steps so all of them stay visible.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a carousel.',
    plain:
      'A row of items that moves sideways inside a frame, so many fit in the space of a few. A piece of the next one shows there’s more, and it moves only when you move it.',
    alsoCalled: ['Slider', 'Slideshow', 'Swipeable row'],
    seenIn: 'Netflix’s rows of titles, the screenshots on an App Store page, and posts with several photos on Instagram.',
  },
  prompt:
    'Build a carousel for the related items: a horizontal list with CSS scroll-snap (snap to the start of each card) that also swipes on touch. Size the cards so 30–60% of the next one peeks in at the right edge at every width, never a whole number of cards. Add Previous and Next buttons of at least 44px that move by one card and are marked aria-disabled at the ends, plus a position marker. Do not autoplay. Label the region, set aria-roledescription="carousel", keep every card reachable by keyboard, and jump without animation under prefers-reduced-motion.',
};
