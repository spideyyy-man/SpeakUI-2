import { useState, type ReactNode } from 'react';
import { ArrowUp } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type When = 'always' | 'after';
type Label = 'icon' | 'word';

const QUESTIONS = ['Can I bring a tent?', 'Are dogs allowed?', 'Is there a cash machine?', 'What time do gates close?', 'Can I leave and come back?'];

/** A festival field: a stage with bunting, a tent, a flag on a pole. */
function Festival({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 350 Q350 330 700 350 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 350 V150 h170 V350" fill="#333333" strokeWidth="4" />
          <path d="M10 150 L105 100 L200 150Z" fill="#101010" strokeWidth="3" />
          <path d="M20 170 q42 20 85 0 q42 20 85 0" fill="none" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${30 + i * 28} ${172 + (i % 2) * 6} l7 14 l7 -14`} fill={i % 2 ? '#F5E642' : '#F7F7F2'} strokeWidth="1.5" />
          ))}
          <path d="M540 380 L600 290 L660 380Z" fill="#F5E642" strokeWidth="3" />
          <path d="M600 290 V380" fill="none" strokeWidth="2" />
          <path d="M680 380 V200" fill="none" strokeWidth="3" />
          <path d="M680 200 l-40 12 l40 12Z" fill="#F7F7F2" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function BackToTopStage({ beat, done, showMe }: StageProps) {
  const [when, setWhen] = useState<When>('always');
  const [label, setLabel] = useState<Label>('icon');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { when: () => setWhen('after'), label: () => setLabel('word') });
  const timing = beat === 'when';
  const labelling = beat === 'label';
  const atTop = timing;
  const visible = !timing || when === 'always';
  const word = !timing && (!labelling || label === 'word');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Festival>
        <div className="relative mx-auto h-[360px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Meadowlark Festival · FAQ</p>
          <div className="px-3 py-2 text-[11px] leading-snug">
            {atTop ? (
              <>
                <p className="m-0 font-display text-[18px] font-bold leading-tight">Questions, answered</p>
                <p className="m-0 mt-1">Everything about tickets, camping and getting here. 64 questions.</p>
                <ul className="m-0 mt-2 list-none p-0">
                  {QUESTIONS.map((q) => (
                    <li key={q} className="border-b border-[#C8C8C0] py-1 font-semibold">{q}</li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <p className="m-0 font-mono text-[10px] text-[#333333]">Question 52 of 64 · 9 screens down</p>
                <p className="m-0 mt-1 font-semibold">Can I leave and come back?</p>
                <p className="m-0 mt-0.5">Yes. Get your wristband scanned at the exit and again on the way back in, any time before 10pm.</p>
                <p className="m-0 mt-2 font-semibold">Is there a lost property tent?</p>
                <p className="m-0 mt-0.5">Next to the main gate, open until an hour after the last act.</p>
              </>
            )}
          </div>
          {visible && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border-2 border-[#101010] bg-[#F5E642] px-2.5 py-1.5 text-[11px] font-semibold shadow-[0_4px_10px_rgba(16,16,16,0.2)]">
              <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
              {word && 'Top'}
            </span>
          )}
          {named && <Tag className="absolute right-2 bottom-12">Shows when far down, says “Top”</Tag>}
        </div>
      </Festival>
      {timing && (
        <Toggles<When>
          label="The button that jumps up the page"
          options={[
            { id: 'always', label: 'Always there' },
            { id: 'after', label: 'Appears after a few screens of scrolling' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'after') pass('after');
            else setHint('Clara is already at the top. A yellow button sits on the list of questions and does nothing.');
          }}
        />
      )}
      {labelling && (
        <Toggles<Label>
          label="What the button says"
          options={[
            { id: 'icon', label: 'Just an arrow' },
            { id: 'word', label: 'An arrow and “Top”' },
          ]}
          value={label}
          onPick={(next) => {
            setLabel(next);
            if (next === 'word') pass('word');
            else setHint('An arrow pointing up. Upload? Scroll a bit? Clara isn’t sure, so she swipes up nine screens instead.');
          }}
        />
      )}
      {(timing || labelling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const backToTopLesson: Lesson = {
  slug: 'back-to-top',
  Stage: BackToTopStage,
  beats: [
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'Clara is reading a music festival’s FAQ on her phone: 64 questions, one long page. A button can jump her back up to the list.',
      detail: 'Decide when the button shows.',
      replies: {
        after: 'Hidden at the top, where it would do nothing. It slides in once she’s a few screens down.',
        shown: 'Showing the button only after people have scrolled a long way keeps it out of the way when it can’t help.',
      },
    },
    {
      id: 'label',
      step: 'Label',
      kind: 'task',
      say: 'Clara is 52 questions down and wants the list again.',
      detail: 'Decide what the button says.',
      replies: {
        word: 'An arrow and “Top”. No guessing what it does.',
        shown: 'Adding a short word to the arrow says exactly where the button goes.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which pages need a button to jump back up?',
      options: [
        { label: 'Very long pages people scan on phones', reply: 'Yes. FAQs, long lists, documentation.' },
        { label: 'A short page that fits on two screens', reply: 'A quick swipe is enough.' },
        { label: 'An endless feed', reply: 'Jumping up loses the place for good. Keep the header reachable instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a back to top button.',
    plain: 'A small button that appears once people have scrolled a long way down, usually in the bottom corner, and takes them back to the top of the page in one tap.',
    alsoCalled: ['Scroll to top', 'Return to top', 'Go to top'],
    seenIn: 'Long FAQ and help pages, shop listing pages, and documentation sites.',
  },
  prompt:
    'Add a back to top button to long pages: hidden until the reader has scrolled two screen heights, then fading into the bottom-right corner with an up arrow and the word “Top”. On click, scroll smoothly to the top (instantly for reduced motion) and move focus to the page’s main heading. Keep it clear of other floating buttons and the cookie banner.',
};
