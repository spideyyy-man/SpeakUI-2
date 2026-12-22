import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Head = 'wrap' | 'balance';
type Body = 'greedy' | 'pretty';

const HEAD = {
  wrap: ['Our harbour market is', 'back every Sunday from', 'May'],
  balance: ['Our harbour market', 'is back every', 'Sunday from May'],
} as const;
const BODY = {
  greedy: ['Forty stalls of fish, bread and', 'flowers line the quay from 9 to 2.', 'Bring a bag, and bring the', 'neighbours.'],
  pretty: ['Forty stalls of fish, bread and', 'flowers line the quay from 9 to 2.', 'Bring a bag, and bring', 'the neighbours.'],
} as const;

function Lines({ lines, className }: { lines: readonly string[]; className: string }) {
  return (
    <p className={`m-0 ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className={`block whitespace-nowrap ${i === lines.length - 1 && l.split(' ').length === 1 ? 'bg-[#F5E642] self-start w-fit' : ''}`}>
          {l}
        </span>
      ))}
    </p>
  );
}

/** A quay: mooring bollards, a fishing boat with its wheelhouse, gulls on a post. */
function Quay({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 384 q30 -8 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#C8C8C0" strokeWidth="4" />
        <g {...ink}>
          {[40, 120].map((x) => (
            <path key={x} d={`M${x} 360 v-26 q0 -8 8 -8 h12 q8 0 8 8 v26Z`} fill="#333333" strokeWidth="3" />
          ))}
          <path d="M60 330 q40 20 80 -4" fill="none" strokeWidth="3" />
          <path d="M520 360 l20 -40 h150 l-10 40Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M590 320 v-40 h50 v40" fill="#F5E642" strokeWidth="3" />
          <rect x="600" y="290" width="14" height="12" fill="#141413" strokeWidth="1.5" />
          <path d="M560 320 V220 M560 230 l40 50" fill="none" strokeWidth="3" />
          <path d="M210 360 V250" fill="none" strokeWidth="6" />
          <path d="M200 246 q10 -12 20 0 M190 214 q8 -8 16 0 q8 -8 16 0 M236 204 q6 -6 12 0 q6 -6 12 0" fill="none" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function BalancedTextWrapStage({ beat, done, showMe }: StageProps) {
  const [head, setHead] = useState<Head>('wrap');
  const [body, setBody] = useState<Body>('greedy');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { head: () => setHead('balance'), body: () => setBody('pretty') });
  const heading = beat === 'head';
  const bodying = beat === 'body';
  const headLines = HEAD[heading ? head : 'balance'];
  const bodyLines = BODY[bodying ? body : 'pretty'];

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Quay>
        <div className="relative mx-auto max-w-[280px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.08em]">Porthkell Town Council · News</p>
          <div className="flex flex-col gap-2 px-3 py-3">
            <svg viewBox="0 0 200 64" className="block w-full border-2 border-[#101010]" aria-hidden="true">
              <rect width="200" height="64" fill="#C8C8C0" />
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                  <path d={`M${12 + i * 38} 58 v-26 l14 -12 l14 12 v26`} fill={i === 2 ? '#F5E642' : '#F7F7F2'} stroke="#101010" strokeWidth="2" />
                </g>
              ))}
            </svg>
            <Lines lines={headLines} className="flex flex-col font-display text-[17px] font-bold leading-tight tracking-[-0.02em]" />
            <Lines lines={bodyLines} className="flex flex-col text-[11px] leading-snug" />
          </div>
          {named && <Tag className="absolute right-2 -top-3">Even lines, no lonely words</Tag>}
        </div>
      </Quay>
      {heading && (
        <Toggles<Head>
          label="The headline breaks into lines"
          options={[
            { id: 'wrap', label: 'Filled up, the last takes what’s left' },
            { id: 'balance', label: 'Evened out to similar lengths' },
          ]}
          value={head}
          onPick={(next) => {
            setHead(next);
            if (next === 'balance') pass('balance');
            else setHint('“May” sits alone on the last line. The headline looks lopsided, and the date is the bit that gets lost.');
          }}
        />
      )}
      {bodying && (
        <Toggles<Body>
          label="The paragraph below it"
          options={[
            { id: 'greedy', label: 'Each line filled as far as it goes' },
            { id: 'pretty', label: 'The last line never left with one word' },
          ]}
          value={body}
          onPick={(next) => {
            setBody(next);
            if (next === 'pretty') pass('pretty');
            else setHint('“neighbours.” alone on the last line leaves a hole, like a sentence went missing.');
          }}
        />
      )}
      {(heading || bodying) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const balancedTextWrapLesson: Lesson = {
  slug: 'balanced-text-wrap',
  Stage: BalancedTextWrapStage,
  beats: [
    {
      id: 'head',
      step: 'Headline',
      kind: 'task',
      say: 'Signe is putting the harbour market’s return on the council’s news page. The headline runs to three lines on a phone.',
      detail: 'Decide how the lines break.',
      replies: {
        balance: 'Three lines of nearly equal length: “Our harbour market / is back every / Sunday from May”. It reads as one shape, and the date stays together.',
        shown: 'Evening out the line lengths of a short heading makes it look deliberate and keeps phrases together.',
      },
    },
    {
      id: 'body',
      step: 'Paragraph',
      kind: 'task',
      say: 'Paragraphs are longer, so evening every line out would leave them ragged.',
      detail: 'Decide how the last line ends.',
      replies: {
        pretty: 'The lines fill as normal, except one word moves down so the last line is never a single word on its own.',
        shown: 'For paragraphs, fill lines normally but avoid a single word on the last line.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is evening out line lengths worth it?',
      options: [
        { label: 'Headlines, card titles, captions and quotes', reply: 'Yes. Short text of two to six lines.' },
        { label: 'Every paragraph of a long article', reply: 'Too costly and too ragged. Just stop single-word last lines there.' },
        { label: 'Text inside a table cell of numbers', reply: 'One line each; nothing to balance.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called balanced text wrap.',
    plain: 'Breaking short text like headlines into lines of even length, and making sure a paragraph never ends on one lonely word. Browsers can do both for you in CSS.',
    alsoCalled: ['Balanced headlines', 'Orphan control', 'Pretty wrapping'],
    seenIn: 'Headlines on GitHub, Vercel and the New York Times, and any site using text-wrap: balance.',
  },
  prompt:
    'Set text-wrap: balance on h1–h3, card titles, captions and pull quotes so their lines come out even, and text-wrap: pretty on body paragraphs so the last line is never a single word. Keep a sensible max-width on the containers, and don’t insert manual <br> line breaks, which break at other screen sizes.',
};
