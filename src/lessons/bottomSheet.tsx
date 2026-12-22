import { useState, type ReactNode } from 'react';
import { Play, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Size = 'full' | 'tiny' | 'half';
type Away = 'x' | 'drag';

const ROOMS = [
  { n: 1, x: 6, y: 6, w: 40, h: 24 },
  { n: 2, x: 50, y: 6, w: 44, h: 24 },
  { n: 3, x: 6, y: 34, w: 28, h: 30 },
  { n: 4, x: 38, y: 34, w: 56, h: 30 },
  { n: 5, x: 6, y: 68, w: 88, h: 26 },
];

/** The museum floor plan on the guide’s screen, with you in room 4. */
const FloorPlan = () => (
  <svg viewBox="0 0 100 100" className="block w-full" aria-hidden="true">
    <rect width="100" height="100" fill="#E8E8E2" />
    {ROOMS.map((r) => (
      <g key={r.n}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.n === 4 ? '#F5E642' : '#F7F7F2'} stroke="#101010" strokeWidth="1.2" />
        <text x={r.x + 3} y={r.y + 7} fontSize="5" fontWeight="700" fill="#101010">
          {r.n}
        </text>
      </g>
    ))}
    <circle cx="66" cy="50" r="3" fill="#101010" />
    <circle cx="66" cy="50" r="6" fill="none" stroke="#101010" strokeWidth="1" />
  </svg>
);

/** The Hall of Giants: a long-necked skeleton on its plinth, rope posts, a painting on the wall. */
function Hall({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 460" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V460 H0Z" fill="#C8C8C0" />
        <g {...ink} fill="none" strokeWidth="4">
          <path d="M490 220 q40 -30 100 -10 q40 14 90 60" />
          <path d="M490 220 q-30 -60 -10 -130 q6 -16 20 -14" />
          <circle cx="504" cy="74" r="8" fill="#F7F7F2" />
          {[510, 535, 560, 585, 610].map((rx) => (
            <path key={rx} d={`M${rx} ${214 + (rx - 510) * 0.05} v24`} strokeWidth="2" />
          ))}
          <path d="M520 240 v110 M545 240 v110 M600 248 v102 M625 252 v98" strokeWidth="5" />
          <path d="M470 350 h190 v30 h-190Z" fill="#A5A59D" />
          <path d="M40 120 h110 v80 h-110Z" fill="#F7F7F2" strokeWidth="6" />
          <path d="M54 186 l30 -36 l20 20 l14 -10 l20 26Z" fill="#A5A59D" strokeWidth="2" />
          <path d="M60 380 v-50 M180 380 v-50 M60 336 q60 20 120 0" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:py-7">{children}</div>
    </div>
  );
}

function BottomSheetStage({ beat, done, showMe }: StageProps) {
  const [size, setSize] = useState<Size>('full');
  const [away, setAway] = useState<Away>('x');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { size: () => setSize('half'), away: () => setAway('drag') });
  const sizing = beat === 'size';
  const leaving = beat === 'away';
  const shownSize: Size = sizing ? size : 'half';
  const handle = !sizing && (!leaving || away === 'drag');
  const height = shownSize === 'full' ? '100%' : shownSize === 'tiny' ? '46px' : '56%';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Hall>
        <div className="relative mx-auto w-[240px] h-[380px] rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010] overflow-hidden">
          <p className="m-0 border-b-2 border-[#101010] bg-[#F7F7F2] px-3 py-2 text-xs font-semibold">Audio guide · Hall of Giants</p>
          <div className="px-2 pt-2">
            <FloorPlan />
          </div>
          {handle && <span aria-hidden="true" className="absolute inset-0 bg-[rgba(16,16,16,0.3)]" />}
          <div className="absolute inset-x-0 bottom-0 overflow-hidden rounded-t-[16px] border-t-2 border-[#101010] bg-[#F7F7F2] px-3 pb-3" style={{ height }}>
            {handle ? (
              <span aria-hidden="true" className="mx-auto mt-1.5 mb-1 block h-1.5 w-10 rounded-full bg-[#A5A59D]" />
            ) : (
              <span className="block h-2.5" />
            )}
            {leaving && away === 'x' && <X aria-label="Close" className="absolute right-2 top-1.5 h-3 w-3" />}
            <p className="m-0 font-display font-bold text-base leading-tight">Room 4 · Diplodocus</p>
            <p className="m-0 mt-0.5 font-mono text-[11px]">Track 12 · 2:40</p>
            <span className="mt-2 inline-flex items-center gap-1.5 bg-[#101010] text-[#F7F7F2] px-2.5 py-1 text-xs font-semibold">
              <Play aria-hidden="true" className="h-3.5 w-3.5" /> Play
            </span>
            <p className="m-0 mt-2 text-xs leading-snug">Twenty-six metres from nose to tail, and it ate only plants. Listen for how it held up that neck.</p>
            <p className="m-0 mt-2 text-xs leading-snug">Next: room 5, the flying reptiles, through the door on your right.</p>
          </div>
          {named && <Tag className="absolute right-2 top-10">Halfway up, pull down to close</Tag>}
        </div>
      </Hall>
      {sizing && (
        <Toggles<Size>
          label="How far the story rises"
          options={[
            { id: 'full', label: 'Over the whole screen' },
            { id: 'tiny', label: 'A thin strip' },
            { id: 'half', label: 'About halfway' },
          ]}
          value={size}
          onPick={(next) => {
            setSize(next);
            if (next === 'half') pass('half');
            else if (next === 'tiny') setHint('A sliver. The play button and the story are below the edge.');
            else setHint('The map is gone. Which way is room 5 again?');
          }}
        />
      )}
      {leaving && (
        <Toggles<Away>
          label="How Sam puts it away"
          options={[
            { id: 'x', label: 'A small × in the corner' },
            { id: 'drag', label: 'Pull down, or tap the map' },
          ]}
          value={away}
          onPick={(next) => {
            setAway(next);
            if (next === 'drag') pass('drag');
            else setHint('A tiny × at the top, far from a thumb holding the phone one-handed.');
          }}
        />
      )}
      {(sizing || leaving) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const bottomSheetLesson: Lesson = {
  slug: 'bottom-sheet',
  Stage: BottomSheetStage,
  beats: [
    {
      id: 'size',
      step: 'Size',
      kind: 'task',
      say: 'Sam taps the giant skeleton on the museum map. Its story slides up from the bottom.',
      detail: 'Decide how far up the story should come.',
      replies: {
        half: 'Halfway up: the story and the play button are in reach, and the map stays in view above it.',
        shown: 'Rising about halfway keeps the story in reach of the thumb and the map in view above it.',
      },
    },
    {
      id: 'away',
      step: 'Away',
      kind: 'task',
      say: 'Sam has heard the story and wants the map back.',
      detail: 'Choose how the story gets out of the way.',
      replies: {
        drag: 'A handle to pull down, and a tap on the map above. Both are where the thumb already is.',
        shown: 'A handle to pull down and a tap on the darkened map both put it away, right where the thumb is.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a panel rising from the bottom fit best?',
      options: [
        { label: 'Details over a map or list, on a phone', reply: 'Yes. The details are in thumb reach, and the place you came from stays in view.' },
        { label: 'A long form with many steps', reply: 'That needs a page of its own. A panel that pulls away loses the work too easily.' },
        { label: 'A warning that must be answered', reply: 'Something that must be answered belongs in a dialog in the centre, not a panel you can flick away.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a bottom sheet.',
    plain: 'A panel that slides up from the bottom of a phone screen over a map or list. It stops partway so the place you came from stays visible, and a pull down or a tap outside puts it away.',
    alsoCalled: ['Drawer', 'Action sheet', 'Half sheet'],
    seenIn: 'Google Maps when you tap a place, Apple Music’s player, and the share menu on your phone.',
  },
  prompt:
    'Build a bottom sheet for mobile: a panel that slides up from the bottom with rounded top corners and a visible drag handle. It snaps to about 50% height (and 90% when dragged up), keeps the map above visible behind a light scrim, and closes by dragging down, tapping the scrim, or pressing Escape. Trap focus while it’s open, return focus on close, respect the safe area, and show it as a side panel on wide screens.',
};
