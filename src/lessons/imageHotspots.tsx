import { useState, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Find = 'list' | 'dots';
type Dot = 'faint' | 'clear';

const ITEMS = [
  { name: 'Linen sofa', price: '£899', x: 33, y: 58 },
  { name: 'Arc floor lamp', price: '£129', x: 57, y: 12 },
  { name: 'Jute rug', price: '£149', x: 52, y: 88 },
  { name: 'Oak side table', price: '£89', x: 77, y: 66 },
] as const;

/** An empty first flat: a mattress on the floor, a camping chair, one bare bulb. */
function Flat({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 370 v-24 q0 -6 6 -6 h140 q6 0 6 6 v24Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M30 340 q20 -14 44 0" fill="#C8C8C0" strokeWidth="2" />
          <path d="M560 370 l40 -70 M640 370 l-40 -70 M570 310 h60 l-6 -40 h-48Z" fill="none" strokeWidth="4" />
          <path d="M576 310 l6 -40 h36 l6 40Z" fill="#F5E642" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-5 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function Room() {
  return (
    <svg viewBox="0 0 200 120" className="block w-full" aria-hidden="true">
      <rect width="200" height="120" fill="#E8E8E2" />
      <path d="M0 86 H200 V120 H0Z" fill="#C8C8C0" />
      <ellipse cx="104" cy="106" rx="58" ry="9" fill="#A5A59D" stroke="#101010" strokeWidth="1.5" />
      <path d="M18 86 v-26 q0 -8 8 -8 h80 q8 0 8 8 v26Z" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
      <path d="M26 86 v-14 h80 v14" fill="#E8E8E2" stroke="#101010" strokeWidth="1.5" />
      <path d="M140 92 V18 q0 -8 -8 -8 h-14" fill="none" stroke="#101010" strokeWidth="2.5" />
      <path d="M108 10 q10 -2 14 8 h-22 q2 -8 8 -8Z" fill="#F5E642" stroke="#101010" strokeWidth="1.5" />
      <path d="M144 92 h22 M146 74 h18 v18 M164 74 v18" fill="none" stroke="#101010" strokeWidth="2" />
      <path d="M144 74 h22 v-4 h-22Z" fill="#333333" stroke="#101010" strokeWidth="1.5" />
      <path d="M180 86 v-30 q-10 -10 -4 -22 q10 8 6 22 q10 -14 14 -4 q-6 10 -14 12" fill="#333333" stroke="#101010" strokeWidth="1.5" />
    </svg>
  );
}

function ImageHotspotsStage({ beat, done, showMe }: StageProps) {
  const [find, setFind] = useState<Find>('list');
  const [dot, setDot] = useState<Dot>('faint');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { find: () => setFind('dots'), dot: () => setDot('clear') });
  const finding = beat === 'find';
  const dotting = beat === 'dot';
  const list = finding && find === 'list';
  const faint = dotting && dot === 'faint';
  const open = !list && !faint;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Flat>
        <div className="relative mx-auto max-w-[320px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 text-[11px]">
            <span className="font-semibold">Hearth Home · Rooms</span>
            <span className="font-mono text-[9px]">The calm lounge</span>
          </p>
          <div className="relative border-b-2 border-[#101010]">
            <Room />
            {!list &&
              ITEMS.map((it, i) => (
                <span
                  key={it.name}
                  className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${
                    faint ? 'h-2 w-2 bg-[#A5A59D]' : `h-[18px] w-[18px] border-2 border-[#101010] ${open && i === 1 ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'} shadow-[0_0_0_2px_#F7F7F2]`
                  }`}
                  style={{ left: `${it.x}%`, top: `${it.y}%` }}
                >
                  {!faint && <Plus aria-hidden="true" className="h-2.5 w-2.5" />}
                </span>
              ))}
            {open && (
              <span className="absolute left-[4%] top-[4%] flex items-center gap-2 border-2 border-[#101010] bg-[#F7F7F2] px-2 py-1 text-[10px] shadow-[3px_3px_0_rgba(16,16,16,0.2)]">
                <span>
                  <span className="block font-semibold">Arc floor lamp</span>
                  <span className="font-mono">£129</span>
                </span>
                <span className="bg-[#101010] px-1.5 py-0.5 font-semibold text-[#F7F7F2]">View</span>
              </span>
            )}
          </div>
          {list ? (
            <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-1 px-3 py-2 text-[10px]">
              {ITEMS.map((it) => (
                <li key={it.name} className="flex justify-between border-b border-[#C8C8C0]">
                  <span>{it.name}</span>
                  <span className="font-mono">{it.price}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 px-3 py-2 font-mono text-[11px] leading-tight text-[#333333]">{faint ? 'Four grey dots, somewhere on a grey room' : 'Tap any dot to see what it is and what it costs'}</p>
          )}
          {named && <Tag className="absolute right-2 -top-3">Tap a dot, see the thing</Tag>}
        </div>
      </Flat>
      {finding && (
        <Toggles<Find>
          label="Rufus likes the lamp in the photo"
          options={[
            { id: 'list', label: 'Products listed under the photo' },
            { id: 'dots', label: 'A dot on each thing, in the photo' },
          ]}
          value={find}
          onPick={(next) => {
            setFind(next);
            if (next === 'dots') pass('dots');
            else setHint('Which one is the lamp? “Arc floor lamp” or the table? He opens both to check.');
          }}
        />
      )}
      {dotting && (
        <Toggles<Dot>
          label="The dots look like"
          options={[
            { id: 'faint', label: 'Small, in the room’s own greys' },
            { id: 'clear', label: 'White, ringed, with a plus' },
          ]}
          value={dot}
          onPick={(next) => {
            setDot(next);
            if (next === 'clear') pass('clear');
            else setHint('The dots melt into the sofa and rug. Rufus doesn’t notice there’s anything to tap.');
          }}
        />
      )}
      {(finding || dotting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const imageHotspotsLesson: Lesson = {
  slug: 'image-hotspots',
  Stage: ImageHotspotsStage,
  beats: [
    {
      id: 'find',
      step: 'Find',
      kind: 'task',
      say: 'Rufus has just moved into his first flat, and owns a mattress and a camping chair. A furniture shop shows a whole room he loves.',
      detail: 'Decide how he finds out what each thing is.',
      replies: {
        dots: 'A small dot sits on the lamp, the sofa, the rug and the table. He taps the lamp: “Arc floor lamp, £129, View”, right where it stands.',
        shown: 'Putting a tappable dot on each item in the photo links what people see to what they can buy.',
      },
    },
    {
      id: 'dot',
      step: 'Dot',
      kind: 'task',
      say: 'Photos are busy, and every room is a different colour.',
      detail: 'Decide how the dots look.',
      replies: {
        clear: 'White dots with a dark ring and a plus. They stand out on light and dark furniture alike, and say “tap me”.',
        shown: 'A dot that contrasts with any background, with a plus to invite a tap, gets noticed without hiding the photo.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do tappable dots on a photo help?',
      options: [
        { label: 'Room sets, outfits, diagrams and maps with parts to explain', reply: 'Yes. Anywhere the picture is the menu.' },
        { label: 'A photo with one product in it', reply: 'The page is already about that product.' },
        { label: 'Thirty items in one small photo', reply: 'Too many dots hide the picture. Use a list.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are image hotspots.',
    plain: 'Small, clearly visible dots placed on things in a photo; tapping one opens a little card with what it is, its price and a link.',
    alsoCalled: ['Shoppable image', 'Tagged photo', 'Hotspots'],
    seenIn: 'IKEA and Made.com room sets, Instagram shopping tags, and museum and product diagrams.',
  },
  prompt:
    'Add image hotspots to the room photos: position each as a percentage of the image so they hold at any size, 24px white circles with a 2px dark ring and a plus, at least 44px tap target. Tapping opens a small card (name, price, View) beside the dot and closes on outside tap or Esc. Each hotspot is a button labelled with the product name, reachable by Tab.',
};
