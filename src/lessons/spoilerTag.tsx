import { useState, type ReactNode } from 'react';
import { EyeOff, MousePointer2 } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Hide = 'plain' | 'blur';
type Reveal = 'hover' | 'tap';

/** A reading corner: an armchair, a standard lamp, a leaning stack of books. */
function Nook({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M30 370 v-20 h130 v20 M30 350 v-90 q0 -20 20 -20 h90 q20 0 20 20 v90" fill="#333333" strokeWidth="3" />
          <path d="M48 350 v-40 h94 v40" fill="#1C1C1A" strokeWidth="2" />
          <path d="M600 370 h50 M625 370 V230" fill="none" strokeWidth="4" />
          <path d="M596 230 l10 -40 h38 l10 40Z" fill="#F5E642" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={520 + (i % 2) * 4} y={352 - i * 18} width="60" height="16" fill={i === 2 ? '#F5E642' : i % 2 ? '#C8C8C0' : '#F7F7F2'} strokeWidth="2" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function SpoilerTagStage({ beat, done, showMe }: StageProps) {
  const [hide, setHide] = useState<Hide>('plain');
  const [reveal, setReveal] = useState<Reveal>('hover');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { hide: () => setHide('blur'), reveal: () => setReveal('tap') });
  const hiding = beat === 'hide';
  const revealing = beat === 'reveal';
  const plain = hiding && hide === 'plain';
  const hovered = revealing && reveal === 'hover';
  const showing = plain || hovered;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Nook>
        <div className="relative mx-auto max-w-[320px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-[11px] font-semibold">Mill Street Book Club · The Glass Orchard</p>
          <div className="flex flex-col gap-2 px-3 py-2.5 text-[10px] leading-snug">
            <p className="m-0">
              <span className="font-semibold">Odile</span> · Only on chapter 9, loving it so far. Don’t tell me anything!
            </p>
            <div className="relative border-l-4 border-[#101010] pl-2">
              <p className="m-0 font-semibold">Kemi</p>
              <p className={`m-0 ${showing ? '' : 'select-none blur-[5px]'}`}>Chapter 22 floored me. It was the gardener all along, and the letters in the shed were hers.</p>
              {!showing && (
                <span className="absolute left-1/2 top-[60%] flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap bg-[#101010] px-2 py-1 font-semibold text-[#F7F7F2]">
                  <EyeOff aria-hidden="true" className="h-3 w-3 text-[#F5E642]" />
                  Ending · tap to show
                </span>
              )}
              {(hovered || revealing) && (
                <MousePointer2 aria-hidden="true" className={`absolute h-4 w-4 fill-[#F7F7F2] ${hovered ? 'left-[46%] top-[55%]' : 'right-0 -bottom-4'}`} />
              )}
            </div>
            <p className="m-0">
              <span className="font-semibold">Teo</span> · {hovered ? 'Oh no. I only scrolled past it.' : 'On chapter 15, reading on tonight.'}
            </p>
          </div>
          {named && <Tag className="absolute right-2 -top-3">Blurred until you choose</Tag>}
        </div>
      </Nook>
      {hiding && (
        <Toggles<Hide>
          label="Kemi’s reply about the ending is"
          options={[
            { id: 'plain', label: 'Shown like any other reply' },
            { id: 'blur', label: 'Blurred, with a label to tap' },
          ]}
          value={hide}
          onPick={(next) => {
            setHide(next);
            if (next === 'blur') pass('blur');
            else setHint('“It was the gardener all along.” Teo reads it before he can look away. Six chapters, ruined.');
          }}
        />
      )}
      {revealing && (
        <Toggles<Reveal>
          label="The blurred reply shows"
          options={[
            { id: 'hover', label: 'When the pointer passes over' },
            { id: 'tap', label: 'Only when tapped or clicked' },
          ]}
          value={reveal}
          onPick={(next) => {
            setReveal(next);
            if (next === 'tap') pass('tap');
            else setHint('Teo scrolls with his hand on the mouse. The pointer drifts across, and the ending shows anyway.');
          }}
        />
      )}
      {(hiding || revealing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const spoilerTagLesson: Lesson = {
  slug: 'spoiler-tag',
  Stage: SpoilerTagStage,
  beats: [
    {
      id: 'hide',
      step: 'Hide',
      kind: 'task',
      say: 'Teo’s book club has a forum. Half the members haven’t finished the mystery yet, and Kemi has just posted about the ending.',
      detail: 'Decide how her reply appears.',
      replies: {
        blur: 'Kemi’s words are blurred past reading, with a small “Ending · tap to show” label. Everyone else in the thread still reads normally.',
        shown: 'Blurring a reply that gives something away, with a label saying what’s hidden, lets each reader choose.',
      },
    },
    {
      id: 'reveal',
      step: 'Reveal',
      kind: 'task',
      say: 'Teo is reading on a laptop.',
      detail: 'Decide what makes the blur clear.',
      replies: {
        tap: 'Only a deliberate tap or click unblurs it. His pointer can rest anywhere on the page and the ending stays hidden.',
        shown: 'Reveal hidden text only on a deliberate tap, click or Enter, never on hover, so it can’t show by accident.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is blurring text until someone taps it right?',
      options: [
        { label: 'Plot twists, puzzle answers, match scores people haven’t watched', reply: 'Yes. Things someone might want to find out for themselves.' },
        { label: 'Important warnings', reply: 'Never hide what people need to see.' },
        { label: 'A password field', reply: 'That’s masking, with a show button, a different job.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a spoiler tag.',
    plain: 'Text or images that are blurred or covered, with a label saying what’s hidden, until the reader deliberately taps or clicks to see them.',
    alsoCalled: ['Spoiler blur', 'Spoiler warning', 'Hidden spoiler'],
    seenIn: 'Discord, Reddit, Telegram, Goodreads reviews and sports score apps.',
  },
  prompt:
    'Add spoiler tags to forum replies: wrap marked text in a button that renders it with filter: blur(5px), user-select: none and a centred “Ending · tap to show” label. Reveal only on click, tap or Enter/Space (never hover), then keep it revealed for that reader. Give it aria-expanded and hide the text from screen readers until revealed.',
};
