import { useState, type ReactNode } from 'react';
import { MousePointer2 } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Hold = 'grow' | 'keep';
type Fill = 'stretch' | 'contain' | 'cover';

const FIT: Record<Fill, string> = { stretch: 'none', contain: 'xMidYMid meet', cover: 'xMidYMid slice' };

/** A wide beach photo, 3 to 1. */
function Beach({ fill }: { fill: Fill }) {
  return (
    <svg viewBox="0 0 300 100" preserveAspectRatio={FIT[fill]} className="block w-full h-full bg-[#333333]" aria-hidden="true">
      <rect width="300" height="100" fill="#E8E8E2" />
      <circle cx="180" cy="26" r="12" fill="#F5E642" stroke="#101010" strokeWidth="2" />
      <path d="M0 56 H300 V76 H0Z" fill="#A5A59D" />
      <path d="M0 76 H300 V100 H0Z" fill="#F5E642" />
      <g {...ink}>
        <path d="M128 92 V54" fill="none" />
        <path d="M102 56 q26 -26 52 0Z" fill="#F7F7F2" />
        <circle cx="168" cy="86" r="8" fill="#F7F7F2" />
      </g>
    </svg>
  );
}

/** A square photo of a framed print. */
const Print = ({ tone }: { tone: string }) => (
  <svg viewBox="0 0 100 100" className="block w-full h-full" aria-hidden="true">
    <rect width="100" height="100" fill={tone} />
    <g {...ink}>
      <path d="M18 18 h64 v64 h-64Z" fill="#F7F7F2" strokeWidth="5" />
      <path d="M28 70 l16 -22 l12 14 l8 -8 l10 16Z" fill="#A5A59D" />
    </g>
  </svg>
);

/** A framing shop: sample frames on the wall above the counter where the shop’s website runs on a screen. */
function FrameShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 80" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M0 10 H700" stroke="#333333" strokeWidth="4" />
        <g {...ink}>
          {[
            [40, 60, 50],
            [130, 40, 70],
            [206, 70, 44],
            [480, 50, 50],
            [560, 80, 40],
            [622, 44, 60],
          ].map(([fx, fw, fh]) => (
            <g key={fx}>
              <path d={`M${fx! + fw! / 2} 10 L${fx! + 6} 18 M${fx! + fw! / 2} 10 L${fx! + fw! - 6} 18`} fill="none" strokeWidth="1.5" />
              <rect x={fx} y="18" width={fw} height={fh} fill="#F7F7F2" strokeWidth="5" stroke={fx! % 3 ? '#101010' : '#A5A59D'} />
            </g>
          ))}
        </g>
      </svg>
      <div className="px-3 py-3 sm:px-14 sm:pt-0 sm:pb-6">
        <div className="relative border-[6px] border-[#101010] bg-[#F7F7F2]">{children}</div>
      </div>
      <div aria-hidden="true" className="h-5 sm:h-7 border-t-2 border-[#101010] bg-[#A5A59D]" />
    </div>
  );
}

function AspectRatioStage({ beat, done, showMe }: StageProps) {
  const [hold, setHold] = useState<Hold>('grow');
  const [fill, setFill] = useState<Fill>('stretch');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { jump: () => setHold('keep'), fit: () => setFill('cover') });
  const jumping = beat === 'jump';
  const fitting = beat === 'fit';
  const kept: Hold = jumping ? hold : 'keep';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <FrameShop>
        <p className="m-0 px-3 py-1.5 border-b-2 border-[#101010] text-xs font-semibold">framesandprints.shop</p>
        {fitting ? (
          <div className="p-3 sm:p-4">
            <p className="m-0 mb-2 text-sm font-semibold">Recently framed</p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="aspect-square border-2 border-[#101010]">
                <Print tone="#C8C8C0" />
              </div>
              <div className="aspect-square border-2 border-[#101010]">
                <Print tone="#A5A59D" />
              </div>
              <div className="aspect-square border-2 border-[#101010] overflow-hidden">
                <Beach fill={fill} />
              </div>
            </div>
            <p className="m-0 mt-2 grid grid-cols-3 gap-2 sm:gap-3 text-xs">
              <span>Oak, 30 × 30</span>
              <span>Ash, 30 × 30</span>
              <span>Your beach photo</span>
            </p>
          </div>
        ) : (
          <div className="relative p-3 sm:p-4 grid grid-cols-[1fr_1.1fr] gap-3 sm:gap-5 items-start min-h-[250px]">
            <div className="border-2 border-[#101010] bg-[#E8E8E2]" style={kept === 'keep' ? { aspectRatio: '4 / 5' } : undefined}>
              {kept === 'keep' ? <Print tone="#C8C8C0" /> : <div className="h-[200px]"><Print tone="#C8C8C0" /></div>}
            </div>
            <div className="relative text-sm">
              <p className="m-0 font-display font-bold text-lg sm:text-xl">Oak frame, 40 × 50</p>
              <p className="m-0 mt-1 font-mono">€68</p>
              <div className="mt-3 flex flex-col gap-2" style={kept === 'grow' ? { marginTop: 92 } : undefined}>
                <span className="block bg-[#F5E642] border-2 border-[#101010] px-3 py-2 font-semibold text-center">Add to basket</span>
                <span className="block border-2 border-[#101010] px-3 py-2 font-semibold text-center">Remove from basket</span>
              </div>
              {kept === 'grow' && <span className="absolute left-0 right-0 top-[76px] h-[42px] border-2 border-dashed border-[#101010]" />}
              <MousePointer2 aria-hidden="true" className="absolute left-[46%] top-[96px] w-6 h-6 fill-[#F7F7F2] text-[#101010]" />
              {kept === 'grow' && <p className="m-0 mt-2 text-xs font-semibold">You aimed at Add. The photo arrived, and you hit Remove.</p>}
            </div>
          </div>
        )}
        {named && <Tag className="absolute right-3 -top-3">The shape is known before the picture</Tag>}
      </FrameShop>
      {jumping && (
        <Toggles<Hold>
          label="While the photo is loading"
          options={[
            { id: 'grow', label: 'No space until it arrives' },
            { id: 'keep', label: 'Space kept in its shape' },
          ]}
          value={hold}
          onPick={(next) => {
            setHold(next);
            if (next === 'keep') pass('keep');
            else setHint('The photo arrived late and pushed everything down, right under your finger.');
          }}
        />
      )}
      {fitting && (
        <Toggles<Fill>
          label="A wide photo in a square spot"
          options={[
            { id: 'stretch', label: 'Squash it in' },
            { id: 'contain', label: 'Shrink it to fit' },
            { id: 'cover', label: 'Fill and trim the sides' },
          ]}
          value={fill}
          onPick={(next) => {
            setFill(next);
            if (next === 'cover') pass('cover');
            else if (next === 'contain') setHint('Whole, but with thick bars above and below. The row looks broken.');
            else setHint('The sun is an egg and the umbrella is a pencil. Never squash a photo.');
          }}
        />
      )}
      {(jumping || fitting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const aspectRatioLesson: Lesson = {
  slug: 'aspect-ratio',
  Stage: AspectRatioStage,
  beats: [
    {
      id: 'jump',
      step: 'Hold',
      kind: 'task',
      say: 'You reached for “Add to basket”. The page jumped, and you removed it instead.',
      detail: 'Decide what the page does while the photo is still on its way.',
      replies: {
        keep: 'The space was there before the photo, in the photo’s shape. Nothing moved, and you hit Add.',
        shown: 'Keeping a space in the photo’s shape means nothing moves when it arrives, so taps land where you aim.',
      },
    },
    {
      id: 'fit',
      step: 'Fit',
      kind: 'task',
      say: 'A customer sends a wide beach photo. The row has square spots.',
      detail: 'Choose how the wide photo fills its square.',
      replies: {
        cover: 'The square is filled and nothing is distorted. Only the empty sand at the sides is trimmed.',
        shown: 'Filling the square and trimming the sides keeps the row even and nothing distorted.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What should always have its shape set in advance?',
      options: [
        { label: 'Every photo, video and embed', reply: 'Yes. Anything that loads late should have its space ready, in its shape.' },
        { label: 'Only the photo at the top', reply: 'A late photo further down still shoves the page while people read or tap.' },
        { label: 'Nothing, browsers sort it out', reply: 'Only if they know the width and height. Without them, the page jumps.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an aspect ratio.',
    plain: 'The shape of a box, written as width to height, like 4:5 or 16:9. Setting it keeps space ready before a picture loads, so the page doesn’t jump.',
    alsoCalled: ['Ratio box', 'Fixed proportions', 'Width to height ratio'],
    seenIn: 'Every YouTube embed (16:9), Instagram posts (4:5 and 1:1), and product photos in online shops.',
  },
  prompt:
    'Give every image and video on this page a fixed aspect ratio so space is reserved before it loads: set width and height attributes on img and video, or the CSS aspect-ratio property on their wrapper (4/5 for products, 16/9 for videos, 1/1 for thumbnails). Fill the box with object-fit: cover and a sensible object-position, never stretch. Show a neutral placeholder colour or blurred preview while loading, keep a cumulative layout shift under 0.1, and give each image meaningful alt text.',
};
