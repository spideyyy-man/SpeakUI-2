import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Start = 'plain' | 'cap';
type Fit = 'raised' | 'sunk';

const OPENING =
  'very morning at six the ferry left the north shore with whatever the night had washed up: milk churns, a vicar, once a piano. Her father steered without looking at the water, the way other men tie their shoes.';

/** A reading nook: a bookcase of spines, an armchair, a standing lamp. */
function Nook({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M30 370 V200 h140 V370 M30 260 h140 M30 316 h140" fill="#F7F7F2" strokeWidth="4" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${40 + i * 18} 258 v-${40 + (i % 3) * 8} h12 v${40 + (i % 3) * 8}`} fill={i === 2 ? '#F5E642' : i % 2 ? '#C8C8C0' : '#333333'} strokeWidth="2" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${44 + i * 24} 314 v-46 h16 v46`} fill={i === 3 ? '#F5E642' : i % 2 ? '#333333' : '#C8C8C0'} strokeWidth="2" />
          ))}
          <path d="M540 370 v-40 q0 -30 30 -30 h50 q30 0 30 30 v40" fill="#333333" strokeWidth="3" />
          <path d="M530 370 v-50 h20 v50 M650 370 v-50 h20 v50" fill="#333333" strokeWidth="3" />
          <path d="M560 330 h80" fill="none" stroke="#C8C8C0" strokeWidth="3" />
          <path d="M500 370 V220 M486 220 l14 -26 l14 26Z" fill="#F5E642" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

const CAP = 'flex h-[40px] w-[40px] items-center justify-center bg-[#F5E642] font-display text-[34px] font-bold leading-none';

function DropCapStage({ beat, done, showMe }: StageProps) {
  const [start, setStart] = useState<Start>('plain');
  const [fit, setFit] = useState<Fit>('raised');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { start: () => setStart('cap'), fit: () => setFit('sunk') });
  const starting = beat === 'start';
  const fitting = beat === 'fit';
  const plain = starting && start === 'plain';
  const raised = fitting && fit === 'raised';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Nook>
        <div className="relative mx-auto max-w-[310px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px]">
            <span>Tidewrack · stories</span>
            <span>Issue 14</span>
          </p>
          <div className="px-4 pb-3 pt-3">
            <p className="m-0 border-l-2 border-[#A5A59D] pl-2 text-[9px] italic leading-snug text-[#333333]">
              Editor’s note: this month’s story arrived on the back of three postcards, posted a day apart.
            </p>
            <p className="m-0 mt-3 font-display text-[17px] font-bold leading-tight">The Ferryman’s Daughter</p>
            <p className="m-0 mb-2.5 mt-0.5 font-mono text-[9px] text-[#333333]">A story in six crossings</p>
            {plain ? (
              <p className="m-0 text-[10px] leading-[14px]">E{OPENING}</p>
            ) : raised ? (
              <div className="text-[10px] leading-[14px]">
                <span className={`${CAP} mb-1`}>E</span>
                <p className="m-0">{OPENING}</p>
              </div>
            ) : (
              <p className="m-0 text-[10px] leading-[14px]">
                <span className={`${CAP} float-left mr-2 mt-[1px]`}>E</span>
                {OPENING}
              </p>
            )}
            <p className="m-0 mt-2 text-[10px] leading-[14px]">Nobody on the island remembered him ever missing a crossing.</p>
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {plain ? 'Note and story look alike. Where does it begin?' : raised ? '“E”, a gap, then “very morning”. Looks like a typo.' : 'Three lines deep; the words wrap round it'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">A big first letter, set in</Tag>}
        </div>
      </Nook>
      {starting && (
        <Toggles<Start>
          label="The story’s first paragraph"
          options={[
            { id: 'plain', label: 'Starts like every other paragraph' },
            { id: 'cap', label: 'Opens with one big letter, set into the text' },
          ]}
          value={start}
          onPick={(next) => {
            setStart(next);
            if (next === 'cap') pass('cap');
            else setHint('Note and story look the same. Half the readers begin with the editor’s note, thinking it’s the opening line.');
          }}
        />
      )}
      {fitting && (
        <Toggles<Fit>
          label="The big letter"
          options={[
            { id: 'raised', label: 'Sits on a line of its own' },
            { id: 'sunk', label: 'Sinks three lines deep, words wrapping round it' },
          ]}
          value={fit}
          onPick={(next) => {
            setFit(next);
            if (next === 'sunk') pass('sunk');
            else setHint('“E” on its own, then “very morning” underneath. Readers think a word has broken.');
          }}
        />
      )}
      {(starting || fitting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const dropCapLesson: Lesson = {
  slug: 'drop-cap',
  Stage: DropCapStage,
  beats: [
    {
      id: 'start',
      step: 'Start',
      kind: 'task',
      say: 'Bodhi runs Tidewrack, an online magazine of short stories. Each story opens under an editor’s note, and readers can’t tell where the story itself begins.',
      detail: 'Decide how the first paragraph starts.',
      replies: {
        cap: 'One big first letter, set into the opening lines, says “the story starts here” and makes the page feel like a printed book.',
        shown: 'An oversized first letter marks where a piece of writing begins and gives long reading a crafted, bookish feel.',
      },
    },
    {
      id: 'fit',
      step: 'Fit',
      kind: 'task',
      say: 'Now set the big letter into the text.',
      detail: 'It is about three lines tall.',
      replies: {
        sunk: 'Its top lines up with the first line and its foot with the third, and the words wrap tight around it. It reads as part of the paragraph.',
        shown: 'Size the letter to exactly a whole number of lines and let the text wrap round it.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a big first letter belong?',
      options: [
        { label: 'The opening of stories, essays and long features', reply: 'Yes. Once, at the start of something worth settling into.' },
        { label: 'At the start of every paragraph', reply: 'Then nothing marks the beginning, and the page looks like an old manuscript.' },
        { label: 'Short interface text like a toast or a button', reply: 'Far too short to need one; it just looks odd.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a drop cap.',
    plain: 'An oversized first letter sunk a few lines deep into the opening paragraph, with the text wrapping round it, marking where a piece of writing begins.',
    alsoCalled: ['Initial capital', 'Dropped initial', 'Versal'],
    seenIn: 'The New Yorker, long reads on The Guardian and Medium, and printed novels and magazines.',
  },
  prompt:
    'Add a drop cap to the first paragraph of each story: .story > p:first-of-type::first-letter { float: left; font-size: 3.4em; line-height: 0.8; margin: 0.08em 0.12em 0 0; font-weight: 700; } and tune it so the letter spans exactly 3 lines (or use initial-letter: 3 where supported). Apply it only to the opening paragraph.',
};
