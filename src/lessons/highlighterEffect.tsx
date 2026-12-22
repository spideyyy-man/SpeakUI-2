import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Amount = 'many' | 'one';
type Shape = 'box' | 'stroke';

/** Each paragraph, split into [before, key phrase, after]; "many" also marks the extra phrases. */
const PARAS: Array<{ parts: [string, string, string]; extra: string[] }> = [
  {
    parts: ['Sunlight looks white, but it is ', 'every colour at once', '. When it reaches the air, it meets molecules far smaller than its waves.'],
    extra: ['Sunlight', 'molecules'],
  },
  {
    parts: ['Those molecules ', 'scatter short blue waves', ' much more than long red ones, so blue light bounces around the whole sky and reaches your eyes from every direction.'],
    extra: ['bounces around', 'every direction'],
  },
  {
    parts: ['At sunset the light crosses ', 'far more air', ' before it reaches you. Most of the blue is scattered away on the journey, and the reds and oranges are what is left.'],
    extra: ['At sunset', 'reds and oranges'],
  },
];

function Mark({ text, shape }: { text: string; shape: Shape }) {
  if (shape === 'box') return <span className="bg-[#F5E642] px-0.5">{text}</span>;
  return (
    <span className="relative z-0 whitespace-nowrap">
      <span aria-hidden="true" className="absolute -inset-x-1 bottom-0 top-[45%] -z-10 -rotate-1 rounded-[3px] bg-[#F5E642]" />
      {text}
    </span>
  );
}

/** Splits a string around the extra phrases and marks them. */
function WithExtras({ text, extras, shape }: { text: string; extras: string[]; shape: Shape }) {
  if (extras.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${extras.join('|')})`));
  return <>{parts.map((p, i) => (extras.includes(p) ? <Mark key={i} text={p} shape={shape} /> : <span key={i}>{p}</span>))}</>;
}

/** A study desk: an open notebook, a mug, highlighter pens in a jar, a desk lamp. */
function Desk({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M60 330 l30 -200 l14 4 l-20 196 M90 130 l-50 -20 l12 -30 l60 30Z" fill="#333333" strokeWidth="4" />
          <path d="M590 330 v-60 h60 v60Z" fill="#F7F7F2" strokeWidth="3" />
          {[600, 614, 628].map((px, i) => (
            <path key={px} d={`M${px} 270 l${4 - i * 4} -50 h10 l${-4 + i * 4} 50Z`} fill={i === 1 ? '#101010' : '#F5E642'} strokeWidth="2.5" />
          ))}
          <path d="M30 400 l130 -50 l110 30 l-130 50Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M60 396 l90 -34 M76 404 l90 -34" fill="none" stroke="#F5E642" strokeWidth="6" />
          <path d="M520 420 v-40 h50 v40Z M570 390 q18 0 18 12 q0 12 -18 12" fill="#E8E8E2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[130px] sm:pt-8 sm:pb-[100px]">{children}</div>
    </div>
  );
}

function HighlighterEffectStage({ beat, done, showMe }: StageProps) {
  const [amount, setAmount] = useState<Amount>('many');
  const [shape, setShape] = useState<Shape>('box');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { amount: () => setAmount('one'), shape: () => setShape('stroke') });
  const counting = beat === 'amount';
  const shaping = beat === 'shape';
  const howMany: Amount = counting ? amount : 'one';
  const look: Shape = counting ? 'stroke' : shaping ? shape : 'stroke';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Desk>
        <div className="relative mx-auto max-w-[420px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Physics, in plain words · Lesson 4</p>
          <div className="px-4 py-3 text-xs leading-relaxed">
            <p className="m-0 font-display font-bold text-lg leading-tight">Why is the sky blue?</p>
            {PARAS.map(({ parts: [before, key, after], extra }) => {
              const extras = howMany === 'many' ? extra : [];
              return (
                <p key={key} className="m-0 mt-2">
                  <WithExtras text={before} extras={extras} shape={look} />
                  <Mark text={key} shape={look} />
                  <WithExtras text={after} extras={extras} shape={look} />
                </p>
              );
            })}
          </div>
          {named && <Tag className="absolute right-3 -top-3">One stroke per paragraph</Tag>}
        </div>
      </Desk>
      {counting && (
        <Toggles<Amount>
          label="Marked in each paragraph"
          options={[
            { id: 'many', label: 'Everything that seems important' },
            { id: 'one', label: 'The one phrase to remember' },
          ]}
          value={amount}
          onPick={(next) => {
            setAmount(next);
            if (next === 'one') pass('one');
            else setHint('Nine yellow patches on one page. The eye bounces between them and remembers none.');
          }}
        />
      )}
      {shaping && (
        <Toggles<Shape>
          label="The mark looks like"
          options={[
            { id: 'box', label: 'A solid yellow box' },
            { id: 'stroke', label: 'A pen stroke under the lower half' },
          ]}
          value={shape}
          onPick={(next) => {
            setShape(next);
            if (next === 'stroke') pass('stroke');
            else setHint('Flat boxes look like text selected by accident, or a search result.');
          }}
        />
      )}
      {(counting || shaping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const highlighterEffectLesson: Lesson = {
  slug: 'highlighter-effect',
  Stage: HighlighterEffectStage,
  beats: [
    {
      id: 'amount',
      step: 'Amount',
      kind: 'task',
      say: 'A science site explains why the sky is blue. Students skim it the night before a test.',
      detail: 'Decide how much of each paragraph gets marked in yellow.',
      replies: {
        one: 'One phrase per paragraph: every colour, blue scatters, more air. Skim the yellow and you have the whole idea.',
        shown: 'Marking only the one phrase that carries each paragraph lets a skim of the yellow tell the whole story.',
      },
    },
    {
      id: 'shape',
      step: 'Shape',
      kind: 'task',
      say: 'Now give the yellow its look.',
      detail: 'Make it read as a deliberate mark, not a selection.',
      replies: {
        stroke: 'A slightly tilted band over the lower half of the words, like a real pen. The tops of the letters stay crisp.',
        shown: 'A band over the lower half of the words, slightly tilted, reads as a hand-drawn mark.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a yellow pen stroke belong?',
      options: [
        { label: 'The key phrase of a paragraph people skim', reply: 'Yes. Explainers, landing pages, study notes: one phrase that carries the idea.' },
        { label: 'Links', reply: 'Links need their own look, so people know they can click them.' },
        { label: 'Whole paragraphs', reply: 'A yellow block is harder to read than plain text, and marks nothing.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a highlighter effect.',
    plain: 'A pen-like stroke of colour behind one key phrase, covering the lower half of the words, so people skimming catch the main idea.',
    alsoCalled: ['Marker highlight', 'Text highlight', 'Highlight sweep'],
    seenIn: 'Landing pages that mark one phrase in their headline, online courses, and Medium’s reader highlights.',
  },
  prompt:
    'Add a highlighter effect to one key phrase per paragraph: a span with a background band covering the lower 55% of the text (a linear-gradient from transparent 45% to the accent colour), padded slightly past the words, rotated about -1deg, with rounded ends. Optionally sweep it in left to right (background-size 0% to 100% over 600ms) when the paragraph scrolls into view, and show it fully drawn with prefers-reduced-motion.',
};
