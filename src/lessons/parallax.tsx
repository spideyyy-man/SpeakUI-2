import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Mode = 'with' | 'slower' | 'faster';
/** How far the page scrolls at 100%, in px. */
const TRAVEL = 160;

function Scene({ scroll, mode, depth, named }: { scroll: number; mode: Mode; depth: number; named: boolean }) {
  // near: 0 = the sun (farthest) … 1 = the ground and words, which move with the page.
  const layer = (near: number): CSSProperties => {
    const k = (depth / 100) * (1 - near);
    const speed = mode === 'with' ? 1 : mode === 'slower' ? 1 - k : 1 + k;
    return { transform: `translate3d(0, ${(-(scroll / 100) * TRAVEL * speed).toFixed(1)}px, 0)` };
  };
  const svg = 'absolute left-0 top-0 w-full h-[600px]';
  return (
    <div role="img" aria-label="A mountain landscape at the top of a hiking page" className="relative w-full h-[260px] overflow-hidden bg-[#E8E8E2] outline outline-[6px] outline-[#333333]">
      <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMin slice" className={svg} style={layer(0)} aria-hidden="true">
        <circle cx="255" cy="100" r="22" fill="#F5E642" />
      </svg>
      <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMin slice" className={svg} style={layer(0.25)} aria-hidden="true">
        <path d="M0 150 L60 105 L110 140 L170 85 L230 135 L290 100 L340 130 L400 95 L400 600 L0 600 Z" fill="#A5A59D" />
      </svg>
      <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMin slice" className={svg} style={layer(0.6)} aria-hidden="true">
        <path d="M0 196 Q60 160 120 186 T240 180 T400 174 L400 600 L0 600 Z" fill="#333333" />
      </svg>
      <div className="absolute left-0 top-0 w-full" style={layer(1)}>
        <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMin slice" className={svg} aria-hidden="true">
          <path d="M0 228 Q100 212 200 226 T400 220 L400 600 L0 600 Z" fill="#101010" />
          {[28, 50, 344, 368].map((x, i) => (
            <path key={x} d={`M${x} ${226 - (i % 2 ? 34 : 26)} L${x + 11} ${228} L${x - 11} ${228} Z`} fill="#101010" />
          ))}
        </svg>
        <div className="absolute left-6 top-[252px] text-[#F7F7F2]">
          <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A5A59D]">Three days on foot</p>
          <p className="m-0 font-display text-[24px] font-bold leading-tight">Walk the high ridge</p>
          <p className="m-0 mt-1 text-[13px] text-[#A5A59D]">42 km, a hut every night, no car needed.</p>
        </div>
      </div>
      {named && (
        <>
          <Tag className="absolute left-3 top-3">Far: slower</Tag>
          <Tag className="absolute right-3 bottom-3">Near: with the page</Tag>
        </>
      )}
    </div>
  );
}

function ParallaxStage({ beat, done, showMe }: StageProps) {
  const [scroll, setScroll] = useState(0);
  const [mode, setMode] = useState<Mode>('with');
  const [depth, setDepth] = useState(30);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const settled = named || beat === 'words';

  useEffect(() => {
    setHint('');
    if (beat === 'amount') setDepth(70);
  }, [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'flat') {
      setMode('slower');
      setScroll(60);
    } else if (beat === 'amount') setDepth(20);
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const scrollBar = (
    <Slider
      label="Scroll the page"
      value={scroll}
      min={0}
      max={100}
      readout={`${scroll}%`}
      onChange={(v) => {
        setScroll(v);
        if (beat !== 'flat') return;
        if (mode === 'slower') pass('flat', 'deep');
        else if (mode === 'with') setHint('Everything slides up together, like a flat photo.');
        else setHint('The far hills race past the near ground. Your eye reads that as wrong.');
      }}
    />
  );

  return (
    <div className="w-full max-w-[440px] flex flex-col items-center gap-5">
      <Scene
        scroll={settled ? Math.max(scroll, 55) : scroll}
        mode={beat === 'flat' ? mode : 'slower'}
        depth={settled ? 22 : beat === 'flat' ? 30 : depth}
        named={named}
      />
      {(beat === 'flat' || beat === 'amount') && scrollBar}
      {beat === 'flat' && (
        <Toggles
          label="The far hills move"
          options={[
            { id: 'with', label: 'With the front' },
            { id: 'slower', label: 'Slower than the front' },
            { id: 'faster', label: 'Faster than the front' },
          ]}
          value={mode}
          onPick={(v) => {
            setMode(v);
            setHint('Now scroll.');
          }}
        />
      )}
      {beat === 'amount' && (
        <Slider
          label="How much slower the far layers move"
          value={depth}
          min={0}
          max={90}
          readout={`${depth}%`}
          onChange={(v) => {
            setDepth(v);
            if (v < 10) setHint('Barely there: it still feels flat.');
            else if (v > 35) setHint('Too much: the far hills lag so far behind that the scene seems to tear. Some people feel queasy.');
            else pass('amount', 'calm');
          }}
        />
      )}
      {(beat === 'flat' || beat === 'amount') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const parallaxLesson: Lesson = {
  slug: 'parallax-depth',
  Stage: ParallaxStage,
  beats: [
    {
      id: 'flat',
      step: 'Depth',
      kind: 'task',
      say: 'This mountain picture is painted in layers. Scroll down the page.',
      detail: 'Make the hills feel far away: choose how they move, then scroll.',
      replies: {
        deep: 'The far hills drift while the near ground slides past, the way hills crawl and fences race by from a train. Same picture, now it has depth.',
        shown: 'Far layers move slower than near ones, like hills crawling past a train window: the same picture, now with depth.',
      },
    },
    {
      id: 'amount',
      step: 'Amount',
      kind: 'task',
      say: 'This one is overdone.',
      detail: 'Find a difference that feels deep but calm, scrolling as you go.',
      replies: {
        calm: 'A small difference is enough: the scene feels deep, and calm enough to scroll past without noticing the trick.',
        shown: 'About a fifth slower is enough: deep, but calm enough to scroll past without noticing the trick.',
      },
    },
    {
      id: 'words',
      step: 'Words',
      kind: 'choice',
      say: 'Should the words float at a speed of their own too?',
      options: [
        { label: 'No, words move with the page', reply: 'Yes. Text that drifts against your scrolling is hard to read. Keep the depth for pictures.' },
        { label: 'Yes, the more layers the better', reply: 'Text moving against your scroll is hard to read and can make people queasy. Keep it for pictures.' },
        { label: 'Only on phones', reply: 'Phones are where it hurts most: small screens, quick thumbs. Keep words with the page everywhere.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called parallax.',
    plain:
      'The layers of a picture move at different speeds as you scroll: far things slower, near things with the page, the way distant hills crawl past a train window while the fence races by. A small difference reads as depth.',
    alsoCalled: ['Parallax scrolling', 'Depth layers', 'Multiplane scrolling', 'Scroll-linked motion'],
    seenIn: 'Apple’s product pages, the layered landscape on Firewatch’s website, and old cartoons shot on multiplane cameras.',
  },
  prompt:
    'Add restrained parallax to the hero illustration only: split it into 3–4 absolutely positioned layers inside an overflow:hidden frame and translate each on scroll by scrollY × (1 − depth), with depth from 0 (foreground, moves with the page) to about 0.25 (farthest layer), using transform: translate3d and a scroll-linked API (Framer Motion useScroll + useTransform, or CSS scroll-driven animations with animation-timeline: view()). Keep text and controls at page speed, keep differences under ~30%, make layers tall enough that no gaps show, and turn the effect off under prefers-reduced-motion.',
};
