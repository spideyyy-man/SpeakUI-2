import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Layout = 'stacked' | 'pinned';
type Change = 'all' | 'step';

const STEPS = [
  ['6 pm', 'The river is at 2.1 m, inside its banks.'],
  ['9 pm', 'It reaches the arches of the old bridge.'],
  ['Midnight', 'Water spills into Mill Street and the park.'],
] as const;
const NOW = 2;

function FloodMap({ upTo, highlight }: { upTo: number; highlight: number | null }) {
  const levels = [
    'M0 54 Q40 50 80 56 T160 52 V64 Q120 66 80 64 T0 64Z',
    'M0 48 Q40 42 80 50 T160 46 V68 Q120 72 80 70 T0 70Z',
    'M0 40 Q30 30 60 42 Q90 50 120 34 T160 38 V76 Q120 82 80 78 T0 80Z',
  ];
  return (
    <svg viewBox="0 0 160 110" className="block h-full w-full" aria-hidden="true">
      <rect width="160" height="110" fill="#E8E8E2" />
      {[[14, 14], [52, 10], [110, 12], [16, 88], [70, 90], [128, 86]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="22" height="14" fill="#C8C8C0" stroke="#101010" strokeWidth="0.8" />
      ))}
      <text x="56" y="36" fontSize="6" fill="#333333" fontFamily="monospace">MILL ST</text>
      {levels.map((d, i) =>
        i <= upTo ? (
          <path key={i} d={d} fill={highlight === i ? '#101010' : '#A5A59D'} opacity={highlight === null || highlight === i ? 0.85 : 0.35} stroke="#101010" strokeWidth="0.6" />
        ) : null,
      )}
      <path d="M96 40 v40 M106 40 v40" stroke="#101010" strokeWidth="2" />
      <path d="M92 40 h18" stroke="#101010" strokeWidth="1.5" />
    </svg>
  );
}

/** A newsroom: monitors, a stack of papers, a wall clock and a corkboard of cuttings. */
function Newsroom({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 120 h140 v110 h-140Z" fill="#C8C8C0" strokeWidth="3" />
          {([[34, 132], [80, 140], [120, 130], [44, 180], [96, 178]] as const).map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="30" height="38" fill={i === 2 ? '#F5E642' : '#F7F7F2'} strokeWidth="1.5" transform={`rotate(${(i % 2 ? 4 : -4)} ${x + 15} ${y + 19})`} />
          ))}
          <circle cx="630" cy="110" r="30" fill="#F7F7F2" strokeWidth="3" />
          <path d="M630 110 v-18 M630 110 h12" fill="none" strokeWidth="3" />
          <path d="M560 360 v-60 h120 v60" fill="none" strokeWidth="4" />
          <path d="M580 300 v-70 h80 v70" fill="#333333" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={40 + i * 3} y={334 - i * 10} width="100" height="10" fill="#F7F7F2" strokeWidth="1.5" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function ScrollytellingStage({ beat, done, showMe }: StageProps) {
  const [layout, setLayout] = useState<Layout>('stacked');
  const [change, setChange] = useState<Change>('all');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { layout: () => setLayout('pinned'), change: () => setChange('step') });
  const laying = beat === 'layout';
  const changing = beat === 'change';
  const pinned = !laying || layout === 'pinned';
  const stepped = !laying && (!changing || change === 'step');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Newsroom>
        <div className="relative mx-auto h-[350px] max-w-[340px] overflow-hidden border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">The Dales Courier · How the river rose</p>
          {pinned ? (
            <div className="relative">
              <div className="sticky top-0 h-[150px] border-b-2 border-[#101010]">
                <FloodMap upTo={stepped ? NOW : 2} highlight={stepped ? NOW : null} />
                <span className="absolute left-2 top-2 bg-[#101010] px-1 font-mono text-[10px] text-[#F7F7F2]">{stepped ? STEPS[NOW][0] : 'All night'}</span>
              </div>
              <div className="px-3 py-2 text-[11px] leading-snug">
                {STEPS.map(([time, text], i) => (
                  <p key={time} className={`m-0 mt-1.5 border-l-[3px] pl-2 ${stepped && i === NOW ? 'border-[#101010] bg-[#F5E642]' : 'border-[#C8C8C0]'} ${stepped && i < NOW ? 'text-[#333333]' : ''}`}>
                    <span className="font-semibold">{time}.</span> {text}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="px-3 py-2 text-[11px] leading-snug">
              <p className="m-0 font-mono text-[10px] text-[#333333]">↑ The map is two screens up</p>
              {STEPS.map(([time, text]) => (
                <p key={time} className="m-0 mt-2">
                  <span className="font-semibold">{time}.</span> {text} The council opened the rest centre at the school at 10 pm, and volunteers moved sandbags to the low houses on Mill Street.
                </p>
              ))}
            </div>
          )}
          {named && <Tag className="absolute right-2 top-9">The map stays, each paragraph moves it on</Tag>}
        </div>
      </Newsroom>
      {laying && (
        <Toggles<Layout>
          label="The map and the story"
          options={[
            { id: 'stacked', label: 'Map first, then the text below' },
            { id: 'pinned', label: 'The map stays put as the text scrolls over' },
          ]}
          value={layout}
          onPick={(next) => {
            setLayout(next);
            if (next === 'pinned') pass('pinned');
            else setHint('By “midnight”, the map is two screens up. Readers scroll back and forth to see which street flooded.');
          }}
        />
      )}
      {changing && (
        <Toggles<Change>
          label="As each paragraph comes into view, the map"
          options={[
            { id: 'all', label: 'Shows the whole night at once' },
            { id: 'step', label: 'Changes to match that paragraph' },
          ]}
          value={change}
          onPick={(next) => {
            setChange(next);
            if (next === 'step') pass('step');
            else setHint('Three flood lines on top of each other. Which one is 9 pm? Readers can’t tell.');
          }}
        />
      )}
      {(laying || changing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const scrollytellingLesson: Lesson = {
  slug: 'scrollytelling',
  Stage: ScrollytellingStage,
  beats: [
    {
      id: 'layout',
      step: 'Layout',
      kind: 'task',
      say: 'A local paper is explaining last winter’s flood, hour by hour, with a map of the town.',
      detail: 'Decide how the map and the words sit together.',
      replies: {
        pinned: 'The map stays pinned while the paragraphs scroll past it. The words and the picture are always side by side.',
        shown: 'Keeping the graphic pinned while the text scrolls past keeps words and picture together the whole way.',
      },
    },
    {
      id: 'change',
      step: 'Change',
      kind: 'task',
      say: 'Readers scroll from 6 pm to midnight.',
      detail: 'Decide what the map does as each paragraph arrives.',
      replies: {
        step: 'Each paragraph moves the map on one step: at “Midnight” only the midnight flood line is dark, and the time shows in the corner.',
        shown: 'Changing the graphic to match each paragraph turns scrolling into turning the pages of the story.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which stories suit a picture that changes as you scroll?',
      options: [
        { label: 'A sequence over time or space: a flood, an election, a journey', reply: 'Yes. Each step adds to the picture.' },
        { label: 'A short announcement', reply: 'One paragraph needs one picture, not a performance.' },
        { label: 'Reference pages people search', reply: 'People jump straight to an answer there. Pinned graphics get in the way.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called scrollytelling.',
    plain: 'Telling a story with a graphic that stays pinned while the text scrolls past, changing step by step to match each paragraph.',
    alsoCalled: ['Scroll-driven story', 'Sticky graphic', 'Scroll storytelling'],
    seenIn: 'The New York Times, The Guardian and The Pudding’s visual stories, and Apple product pages.',
  },
  prompt:
    'Build the flood story as scrollytelling: a map pinned with position: sticky while the paragraphs scroll past, and an IntersectionObserver that sets the active step when a paragraph crosses the middle of the screen. Each step updates the map (only that hour’s flood line dark, the time in the corner) and highlights its paragraph. On small screens stack the map above each step, and skip transitions for reduced motion.',
};
