import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Fit = 'shrink' | 'chop' | 'clamp';

const BOOKS = [
  { title: 'The Salt Road', who: 'Priya', text: 'I picked this up on a rainy Tuesday and missed my stop twice. The ending made me cry on the bus, and I’m not even sorry. Read it slowly; the last chapter is worth the wait.' },
  { title: 'Moth Season', who: 'Gus', text: 'Strange, quiet and funny. The moth chapters are the best thing I read all year.' },
  { title: 'Small Engines', who: 'Ana', text: 'A manual for fixing lawnmowers that turns into a love story halfway through. I have no idea how it works, but it does. My dad has borrowed it twice and still hasn’t given it back.' },
  { title: 'North of Here', who: 'Lou', text: 'Too long in the middle, but the first and last hundred pages are perfect. Skip to the storm if you get stuck around the farm.' },
];

const clampStyle = (lines: number): CSSProperties => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' });

/** A second-hand bookshop: tall shelves, a ladder, a cat on a pile of books. */
function Bookshop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[20, 600].map((sx) => (
            <g key={sx}>
              <path d={`M${sx} 40 h80 v340 h-80Z`} fill="#C8C8C0" strokeWidth="4" />
              {[110, 190, 270, 350].map((sy, r) => (
                <g key={sy}>
                  <path d={`M${sx} ${sy} h80`} strokeWidth="4" fill="none" />
                  {[0, 1, 2, 3, 4].map((b) => (
                    <rect key={b} x={sx + 6 + b * 14} y={sy - 50 - ((b + r) % 3) * 6} width="11" height={50 + ((b + r) % 3) * 6} fill={['#F7F7F2', '#333333', '#F5E642', '#E8E8E2'][(b + r) % 4]} strokeWidth="1.5" />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <path d="M520 380 l40 -300 M560 380 l40 -300 M526 330 h40 M534 270 h40 M542 210 h40 M550 150 h40" fill="none" strokeWidth="4" />
          <path d="M120 380 v-22 h70 v22Z M126 358 v-16 h60 v16Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M140 342 q0 -26 20 -26 q20 0 20 26Z M146 320 l4 -10 l6 8 M168 318 l6 -8 l4 10" fill="#333333" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[118px] sm:pt-8 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function TruncationStage({ beat, done, showMe }: StageProps) {
  const [fit, setFit] = useState<Fit>('shrink');
  const [lines, setLines] = useState(1);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { fit: () => setFit('clamp'), lines: () => setLines(3) });
  const fitting = beat === 'fit';
  const sizing = beat === 'lines';
  const how: Fit = fitting ? fit : 'clamp';
  const shown = sizing ? lines : 3;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bookshop>
        <div className="relative border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Pages &amp; Paws · what readers said</p>
          <ul className="m-0 p-2 sm:p-3 list-none grid grid-cols-2 gap-2 items-start">
            {BOOKS.map((b) => (
              <li key={b.title} className="border-2 border-[#101010] bg-[#E8E8E2] px-2 py-1.5">
                <span className="block text-xs font-bold leading-tight">{b.title}</span>
                {how === 'shrink' && <span className="mt-1 block h-[46px] overflow-hidden text-[7px] leading-[1.15]">{b.text}</span>}
                {how === 'chop' && <span className="mt-1 block h-[46px] overflow-hidden text-[11px] leading-[15px]">{b.text}</span>}
                {how === 'clamp' && (
                  <>
                    <span className="mt-1 block text-[11px] leading-[15px]" style={clampStyle(shown)}>
                      {b.text}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-semibold underline">Read more</span>
                  </>
                )}
                <span className="mt-1 block font-mono text-[10px]">— {b.who}</span>
              </li>
            ))}
          </ul>
          {named && <Tag className="absolute right-3 -top-3">Three lines, then “…”</Tag>}
        </div>
      </Bookshop>
      {fitting && (
        <Toggles<Fit>
          label="Long reviews"
          options={[
            { id: 'shrink', label: 'Shrink the letters to fit' },
            { id: 'chop', label: 'Cut off at the edge' },
            { id: 'clamp', label: 'A few lines, “…” and Read more' },
          ]}
          value={fit}
          onPick={(next) => {
            setFit(next);
            if (next === 'clamp') pass('clamp');
            else if (next === 'chop') setHint('“The ending made me cry on the”… and nothing says there’s more.');
            else setHint('Everything fits, in letters nobody can read without glasses.');
          }}
        />
      )}
      {sizing && (
        <Slider
          label="Lines before the “…”"
          value={lines}
          min={1}
          max={8}
          step={1}
          readout={`${lines}`}
          onChange={(next) => {
            setLines(next);
            if (next >= 2 && next <= 4) pass('few');
            else if (next > 4) setHint('The long reviews run on and the short ones stop early. The cards no longer line up.');
            else setHint('One line: “I picked this up on a…”. Not enough to make anyone curious.');
          }}
        />
      )}
      {(fitting || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const truncationLesson: Lesson = {
  slug: 'truncation',
  Stage: TruncationStage,
  beats: [
    {
      id: 'fit',
      step: 'Fit',
      kind: 'task',
      say: 'The bookshop shows four reader reviews on its home page. Some are a line long, some a whole paragraph.',
      detail: 'Decide what happens to the long ones.',
      replies: {
        clamp: 'A few lines, a “…” where it stops, and Read more for the rest. The cards stay tidy and nothing is lost.',
        shown: 'Showing a few lines, ending in “…” with Read more below, keeps the cards even and the full review one click away.',
      },
    },
    {
      id: 'lines',
      step: 'Lines',
      kind: 'task',
      say: 'Pick how much of each review shows before the “…”.',
      detail: 'Enough to make people curious, not so much that the cards stop lining up.',
      replies: {
        few: 'Two to four lines give each review a real sentence or two, and the cards stay level.',
        shown: 'Two to four lines tease the review and keep the cards level.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is it right to cut text short with “…”?',
      options: [
        { label: 'Cards and lists that should line up', reply: 'Yes. Reviews, product names, email previews: a taste, with the rest one click away.' },
        { label: 'The article people came to read', reply: 'That’s the main thing on the page. Show all of it.' },
        { label: 'An error message', reply: 'Never cut what someone needs to read to fix a problem.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called truncation.',
    plain: 'Cutting long text to a set number of lines, ending in “…” and a Read more link, so cards stay even and the rest is one click away.',
    alsoCalled: ['Line clamp', 'Text ellipsis', 'Read more link'],
    seenIn: 'Email previews in Gmail, product names in shop grids, and reviews on Amazon and Google Maps.',
  },
  prompt:
    'Truncate long review text in the cards to 3 lines with CSS line-clamp (display: -webkit-box; -webkit-line-clamp: 3; overflow: hidden) so it ends in an ellipsis. Add a “Read more” button only when the text actually overflows, which expands it in place with aria-expanded. Never truncate headings people need, or error messages, and keep the full text available to screen readers.',
};
