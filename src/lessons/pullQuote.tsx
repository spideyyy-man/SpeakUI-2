import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Break = 'wall' | 'lift';
type Which = 'first' | 'later';

const OPENING = 'Edwin Pascoe kept the Skerry light for forty years, and never once missed a night.';
const LATER = '“The sea never frightened me. The quiet after the keepers left did.”';

/** An editor’s wall: a corkboard of pinned page layouts, a mug of pens, a desk edge. */
function Corkboard({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 190 h140 v120 h-140Z" fill="#C8C8C0" strokeWidth="4" />
          {([
            [32, 202],
            [96, 210],
            [40, 258],
            [100, 262],
          ] as const).map(([x, y], i) => (
            <g key={i}>
              <rect x={x} y={y} width="48" height="40" fill="#F7F7F2" strokeWidth="1.5" />
              <path d={`M${x + 6} ${y + 10} h36 M${x + 6} ${y + 18} h28 M${x + 6} ${y + 26} h32`} fill="none" stroke="#A5A59D" strokeWidth="2" />
              <circle cx={x + 24} cy={y} r="3" fill={i === 1 ? '#F5E642' : '#101010'} />
            </g>
          ))}
          <path d="M560 360 v-50 h44 v50Z" fill="#F5E642" strokeWidth="3" />
          {[568, 580, 592].map((x, i) => (
            <path key={x} d={`M${x} 310 l${i - 1} -34`} fill="none" strokeWidth="3" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-5 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function Para({ n }: { n: number }) {
  return (
    <span className="flex flex-col gap-[5px] py-1" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`block h-[4px] bg-[#C8C8C0] ${i === n - 1 ? 'w-[55%]' : 'w-full'}`} />
      ))}
    </span>
  );
}

function PullQuoteStage({ beat, done, showMe }: StageProps) {
  const [brk, setBrk] = useState<Break>('wall');
  const [which, setWhich] = useState<Which>('first');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { break: () => setBrk('lift'), which: () => setWhich('later') });
  const breaking = beat === 'break';
  const choosing = beat === 'which';
  const wall = breaking && brk === 'wall';
  const quote = choosing && which === 'first' ? OPENING : LATER;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Corkboard>
        <div className="relative mx-auto flex h-[370px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 font-mono text-[9px] uppercase tracking-[0.08em]">Tidelines Magazine · Feature</p>
          <div className="px-3 py-2">
            <p className="m-0 font-display text-[17px] font-bold leading-tight">Forty years on Skerry Light</p>
            <p className="m-0 mt-1.5 text-[10px] leading-snug">{OPENING}</p>
            <Para n={wall ? 5 : 3} />
            {!wall && (
              <blockquote className="m-0 my-2 border-l-4 border-[#F5E642] py-1 pl-2.5 font-display text-[15px] font-bold leading-snug">{quote}</blockquote>
            )}
            <Para n={wall ? 6 : 3} />
            {wall && <Para n={5} />}
          </div>
          <p className="m-0 mt-auto border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">2,400 words · screen 1 of 9</p>
          {named && <Tag className="absolute right-2 top-[150px]">A line lifted out, big</Tag>}
        </div>
      </Corkboard>
      {breaking && (
        <Toggles<Break>
          label="Nine screens of text"
          options={[
            { id: 'wall', label: 'Paragraph after paragraph' },
            { id: 'lift', label: 'One striking line repeated large between paragraphs' },
          ]}
          value={brk}
          onPick={(next) => {
            setBrk(next);
            if (next === 'lift') pass('lift');
            else setHint('Grey line after grey line. Readers flicking through see nothing to stop for, and leave on screen two.');
          }}
        />
      )}
      {choosing && (
        <Toggles<Which>
          label="The line lifted out is"
          options={[
            { id: 'first', label: 'The article’s first sentence' },
            { id: 'later', label: 'A surprising line from further on' },
          ]}
          value={which}
          onPick={(next) => {
            setWhich(next);
            if (next === 'later') pass('later');
            else setHint('Readers only just read that line. Seeing it again, huge, feels like a stutter.');
          }}
        />
      )}
      {(breaking || choosing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const pullQuoteLesson: Lesson = {
  slug: 'pull-quote',
  Stage: PullQuoteStage,
  beats: [
    {
      id: 'break',
      step: 'Break',
      kind: 'task',
      say: 'Anouk edits a small coastal magazine. This month’s feature, about the last keeper of a lighthouse, is 2,400 words long, and most people read it on a phone.',
      detail: 'Decide how the long text is broken up.',
      replies: {
        lift: 'Between paragraphs, one line from the interview appears again in large type with a yellow rule. Skimmers stop, read it, and want the rest.',
        shown: 'Repeating a strong line in large type between paragraphs breaks a long read and pulls skimmers in.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'Any sentence could be the one.',
      detail: 'Decide which line gets lifted out.',
      replies: {
        later: '“The sea never frightened me. The quiet after the keepers left did.” A line they haven’t reached yet, so it teases what’s coming.',
        shown: 'Lift a surprising line from further on, not one readers have just read.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does lifting a line out in large type work?',
      options: [
        { label: 'Long articles, interviews, case studies and essays', reply: 'Yes. Anything long enough to need a reason to keep going.' },
        { label: 'A three-line news item', reply: 'Nothing to break up. It would just repeat itself.' },
        { label: 'Instructions people follow step by step', reply: 'Repeated text there is confusing. Use headings.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a pull quote.',
    plain: 'A striking line from an article, repeated in large type between its paragraphs to break up long text and draw skimmers in.',
    alsoCalled: ['Lift-out quote', 'Callout quote', 'Breakout quote'],
    seenIn: 'Magazines like Wired and The Atlantic, Medium articles, and long case studies.',
  },
  prompt:
    'Add a pull quote to long articles: an <aside> with aria-hidden="true" (the sentence is already in the article, so screen readers shouldn’t hear it twice) between paragraphs about a third of the way down, in the display font at roughly 1.5× body size, with a 4px accent rule on the left. Pick a surprising line from later in the piece, and at most one per 800 words.',
};
