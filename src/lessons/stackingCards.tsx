import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Pin = 'scroll' | 'stack';
type Peek = 'cover' | 'peek';

const CLASSES = [
  { t: 'Morning flow', d: 'Mon–Fri · 7:00 · 45 min', bg: 'bg-[#F5E642]' },
  { t: 'Hatha', d: 'Tue & Thu · 18:30 · 60 min', bg: 'bg-[#F7F7F2]' },
  { t: 'Yin', d: 'Sun · 17:00 · 75 min', bg: 'bg-[#C8C8C0]' },
] as const;

function Card({ c }: { c: (typeof CLASSES)[number] }) {
  return (
    <div className={`h-[170px] rounded-[12px] border-2 border-[#101010] p-3 ${c.bg} shadow-[0_-4px_0_rgba(16,16,16,0.12)]`}>
      <p className="m-0 font-display text-[16px] font-bold">{c.t}</p>
      <p className="m-0 mt-0.5 font-mono text-[9px]">{c.d}</p>
      <svg viewBox="0 0 60 40" className="mt-3 h-[52px] w-[78px]" aria-hidden="true">
        <circle cx="30" cy="8" r="5" fill="#101010" />
        <path d="M30 13 v12 M16 18 l14 -2 l14 2 M12 36 q18 -12 36 0" fill="none" stroke="#101010" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <p className="m-0 mt-2 flex items-center justify-between text-[10px]">
        <span className="font-mono">£12 drop-in</span>
        <span className="bg-[#101010] px-2 py-1 font-semibold text-[#F7F7F2]">Book</span>
      </p>
    </div>
  );
}

/** A yoga studio: rolled mats by the wall, a tall plant in a pot, a window. */
function Studio({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          <path d="M40 200 h120 v110 h-120Z M100 200 v110 M40 255 h120" fill="#F7F7F2" strokeWidth="4" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M${44 + i * 40} 370 v-56 h30 v56`} fill={i === 1 ? '#F5E642' : '#A5A59D'} strokeWidth="2.5" />
              <ellipse cx={59 + i * 40} cy="314" rx="15" ry="5" fill={i === 1 ? '#F5E642' : '#A5A59D'} strokeWidth="2.5" />
            </g>
          ))}
          <path d="M590 370 l-8 -50 h56 l-8 50Z" fill="#333333" strokeWidth="3" />
          <path d="M610 320 q-40 -50 -10 -110 M610 320 q30 -60 10 -120 M610 320 q-10 -40 40 -80" fill="none" strokeWidth="3" />
          <path d="M600 210 q-20 -6 -22 -24 q20 4 22 24Z M620 200 q20 -10 22 -28 q-20 6 -22 28Z M650 240 q18 -2 26 -18 q-20 0 -26 18Z" fill="#A5A59D" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function StackingCardsStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [pin, setPin] = useState<Pin>('scroll');
  const [peekState, setPeekState] = useState<Peek>('cover');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { pin: () => setPin('stack'), peek: () => setPeekState('peek') });
  const pinning = beat === 'pin';
  const peeking = beat === 'peek';
  const scrolling = pinning && pin === 'scroll';
  const peek = !pinning && !(peeking && peekState === 'cover');
  const [t1, t2, t3] = peek ? ([8, 40, 72] as const) : ([8, 8, 8] as const);
  const [s1, s2] = peek ? ([0.9, 0.95] as const) : ([1, 1] as const);
  const [c1, c2, c3] = CLASSES;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Studio>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] bg-[#F7F7F2] px-3 pb-1.5 pt-3 text-xs font-semibold">Stillpoint Yoga · Classes</p>
          <div className="relative flex-1 overflow-hidden">
            {scrolling ? (
              <div className="absolute inset-x-2 top-0 flex flex-col gap-2" style={{ transform: 'translateY(-250px)' }}>
                {CLASSES.map((c) => (
                  <Card key={c.t} c={c} />
                ))}
              </div>
            ) : (
              <>
                <div className="absolute inset-x-2 origin-top" style={{ top: t1, transform: `scale(${s1})` }}>
                  <Card c={c1} />
                </div>
                <div className="absolute inset-x-2 origin-top" style={{ top: t2, transform: `scale(${s2})` }}>
                  <Card c={c2} />
                </div>
                <motion.div
                  key={`${peek}-${reducedMotion}`}
                  className="absolute inset-x-2 top-0"
                  initial={false}
                  animate={reducedMotion ? { y: t3 + 70 } : { y: [250, t3, t3] }}
                  transition={reducedMotion ? { duration: 0 } : { duration: 3.2, times: [0, 0.5, 1], repeat: Infinity, ease: 'easeOut' }}
                >
                  <Card c={c3} />
                </motion.div>
              </>
            )}
          </div>
          <p className="m-0 border-t-2 border-[#101010] bg-[#F7F7F2] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {scrolling ? 'Two cards gone off the top. When was Hatha?' : peek ? 'Older cards pinned, titles peeking like folder tabs' : 'Each pins; the next slides over and hides it'}
          </p>
          {named && <Tag className="absolute right-2 bottom-11 z-10">Cards pin and pile up</Tag>}
        </div>
      </Studio>
      {pinning && (
        <Toggles<Pin>
          label="As Sunita’s visitors scroll, the class cards"
          options={[
            { id: 'scroll', label: 'Scroll past, one after another' },
            { id: 'stack', label: 'Each pins, and the next slides over it' },
          ]}
          value={pin}
          onPick={(next) => {
            setPin(next);
            if (next === 'stack') pass('stack');
            else setHint('By the time Yin appears, Morning flow and Hatha have scrolled away. Comparing times means scrolling up and down.');
          }}
        />
      )}
      {peeking && (
        <Toggles<Peek>
          label="The cards underneath are"
          options={[
            { id: 'cover', label: 'Completely covered' },
            { id: 'peek', label: 'Shrunk back, titles still showing' },
          ]}
          value={peekState}
          onPick={(next) => {
            setPeekState(next);
            if (next === 'peek') pass('peek');
            else setHint('Only the top card shows. Nobody can tell there are two more classes underneath.');
          }}
        />
      )}
      {(pinning || peeking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const stackingCardsLesson: Lesson = {
  slug: 'stacking-cards',
  Stage: StackingCardsStage,
  beats: [
    {
      id: 'pin',
      step: 'Pin',
      kind: 'task',
      say: 'Sunita runs a small yoga studio. On its phone site, her three classes are big cards, one below another, and people compare them as they scroll.',
      detail: 'Decide what the cards do as people scroll.',
      replies: {
        stack: 'Each card pins near the top and the next slides up over it, like dealing cards onto a pile. Scrolling feels like flicking through a deck.',
        shown: 'Pinning each card and sliding the next one over it turns a long scroll into a pile you flick through.',
      },
    },
    {
      id: 'peek',
      step: 'Peek',
      kind: 'task',
      say: 'The pile is growing.',
      detail: 'Decide what’s left showing of the cards underneath.',
      replies: {
        peek: 'Older cards shrink back a touch with their titles still showing. Morning flow and Hatha stay in sight above Yin.',
        shown: 'Leave each covered card’s title edge showing, so people can see what’s in the pile.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do cards that pin and pile up work?',
      options: [
        { label: 'A few big feature, class or project cards', reply: 'Yes. A handful of rich cards, read one at a time.' },
        { label: 'Forty search results', reply: 'Pinning dozens of cards makes scrolling slow and heavy. Use a plain list.' },
        { label: 'A checkout form', reply: 'People need to see and fix every field freely, not have them pinned and covered.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are stacking cards.',
    plain: 'Cards that pin in place as you scroll while the next one slides over them, leaving a growing pile with each title still peeking out.',
    alsoCalled: ['Sticky card stack', 'Card stack on scroll', 'Stacked cards'],
    seenIn: 'Apple and Linear feature pages, agency portfolios and pricing sections on award-winning sites.',
  },
  prompt:
    'Make the class cards stack on scroll: give each card position: sticky with top: calc(1rem + index * 1.5rem), and scale the cards underneath to 0.9–0.95 as the next one arrives (Framer Motion useScroll + useTransform, or a CSS scroll-driven animation). Keep each title edge visible, use 3–6 cards, and turn the scaling off for prefers-reduced-motion.',
};
