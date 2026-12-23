import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Subject = 'centre' | 'third';
type Horizon = 'middle' | 'third';

/** A surf school: boards leaning on a rack, a striped beach hut. */
function Beach({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          {[
            [44, '#F5E642', -8],
            [78, '#F7F7F2', -4],
            [112, '#333333', 3],
          ].map(([x, f, r]) => (
            <rect key={String(x)} x={Number(x)} y="218" width="24" height="152" rx="12" fill={String(f)} strokeWidth="3" transform={`rotate(${r} ${Number(x) + 12} 370)`} />
          ))}
          <path d="M30 300 h130" fill="none" strokeWidth="4" />
          <path d="M540 370 v-100 l55 -36 l55 36 v100Z" fill="#F7F7F2" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${552 + i * 34} 272 v98`} fill="none" stroke="#F5E642" strokeWidth="10" />
          ))}
          <path d="M540 370 v-100 l55 -36 l55 36 v100Z" fill="none" strokeWidth="3" />
          <path d="M580 370 v-50 h30 v50" fill="#333333" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[160px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function Photo({ sx, hy }: { sx: number; hy: number }) {
  const by = 80;
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width="160" height="90" fill="#E8E8E2" />
      <circle cx="146" cy="13" r="6" fill="#F5E642" />
      <rect y={hy} width="160" height={90 - hy} fill="#A5A59D" />
      <path d={`M0 ${hy + 6} q20 -2 40 0 t40 0 t40 0 t40 0`} fill="none" stroke="#C8C8C0" strokeWidth="1" />
      <path d={`M${sx - 38} ${by + 4} q14 -12 32 -6 q10 3 24 2`} fill="none" stroke="#F7F7F2" strokeWidth="2.5" />
      <g transform={`translate(${sx} ${by}) scale(2.4)`} fill="none" stroke="#101010" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="0" cy="0" rx="8" ry="1.5" fill="#F5E642" strokeWidth="0.6" />
        <path d="M-3 -1 L-1 -8 L2 -8 L4 -1 M0.5 -8 L-0.5 -14 M-6 -12 L-0.5 -13.5 L6 -11" />
        <circle cx="-0.8" cy="-16.5" r="2.1" fill="#101010" stroke="none" />
      </g>
    </svg>
  );
}

function RuleOfThirdsStage({ beat, done, showMe }: StageProps) {
  const [subject, setSubject] = useState<Subject>('centre');
  const [horizon, setHorizon] = useState<Horizon>('middle');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { subject: () => setSubject('third'), horizon: () => setHorizon('third') });
  const subjecting = beat === 'subject';
  const horizoning = beat === 'horizon';
  const centre = subjecting && subject === 'centre';
  const middle = subjecting || (horizoning && horizon === 'middle');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Beach>
        <div className="relative mx-auto max-w-[380px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px]">
            <span>Hero image · crop</span>
            <span>16:9</span>
          </p>
          <div className="p-3">
            <div className="relative aspect-[16/9] overflow-hidden border-2 border-[#101010]">
              <Photo sx={centre ? 80 : 107} hy={middle ? 45 : 60} />
              <div className="absolute left-[5%] top-[46%] w-[56%] -translate-y-1/2">
                <p className="m-0 font-display text-[16px] font-bold leading-tight sm:text-[24px]">Learn to surf at Croyde Bay</p>
                <p className="m-0 mt-1 hidden font-mono text-[8px] sm:block">Lessons from £35 · boards included</p>
              </div>
              {[33.333, 66.667].map((p) => (
                <span key={`v${p}`} className="absolute inset-y-0 border-l border-dashed border-[rgba(16,16,16,0.35)]" style={{ left: `${p}%` }} />
              ))}
              {[33.333, 66.667].map((p) => (
                <span key={`h${p}`} className="absolute inset-x-0 border-t border-dashed border-[rgba(16,16,16,0.35)]" style={{ top: `${p}%` }} />
              ))}
              {(['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'] as const).map((c) => (
                <span key={c} className={`absolute ${c} h-2 w-2 border border-[#101010] bg-[#F5E642]`} />
              ))}
            </div>
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {centre
              ? 'Dead centre: the surfer is tangled with the headline'
              : middle
                ? 'The horizon cuts the photo in half, through the words'
                : 'Sky for the words, sea below, surfer where the eye lands'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Subject and horizon on the lines</Tag>}
        </div>
      </Beach>
      {subjecting && (
        <Toggles<Subject>
          label="Lorenzo puts the surfer"
          options={[
            { id: 'centre', label: 'Dead centre' },
            { id: 'third', label: 'One third in from the right' },
          ]}
          value={subject}
          onPick={(next) => {
            setSubject(next);
            if (next === 'third') pass('third');
            else setHint('Dead centre, right behind the headline. The surfer’s head and “Croyde Bay” are tangled together.');
          }}
        />
      )}
      {horizoning && (
        <Toggles<Horizon>
          label="The horizon runs"
          options={[
            { id: 'middle', label: 'Across the middle' },
            { id: 'third', label: 'Two thirds of the way down' },
          ]}
          value={horizon}
          onPick={(next) => {
            setHorizon(next);
            if (next === 'third') pass('third');
            else setHint('The photo splits into two equal halves, and the line runs straight through the headline.');
          }}
        />
      )}
      {(subjecting || horizoning) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const ruleOfThirdsLesson: Lesson = {
  slug: 'rule-of-thirds',
  Stage: RuleOfThirdsStage,
  beats: [
    {
      id: 'subject',
      step: 'Subject',
      kind: 'task',
      say: 'Lorenzo runs a surf school in Devon. He is cropping a photo of one of his instructors for the top of his website, with the headline on the left.',
      detail: 'Decide where the surfer sits in the frame.',
      replies: {
        third: 'He slides the crop so the surfer sits one third in from the right. The headline gets clear sky, and the picture feels like it’s going somewhere.',
        shown: 'Place the main subject a third of the way across, not dead centre. It leaves room and gives the picture energy.',
      },
    },
    {
      id: 'horizon',
      step: 'Horizon',
      kind: 'task',
      say: 'Now the sea.',
      detail: 'Decide where the horizon runs.',
      replies: {
        third: 'The horizon drops two thirds of the way down. Big calm sky for the words, sea and surfer below.',
        shown: 'Put a horizon a third from the top or bottom, never across the middle.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does placing things a third of the way in help?',
      options: [
        { label: 'Hero photos, crops and video frames with one main subject', reply: 'Yes. It leaves room for text and feels natural.' },
        { label: 'A building front or a logo that’s meant to be symmetrical', reply: 'Some subjects look best dead centre. It’s a guide, not a law.' },
        { label: 'Paragraphs of text', reply: 'It’s about placing a picture’s subject, not setting text.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called the rule of thirds.',
    plain: 'Dividing a picture into a three-by-three grid and placing the subject and horizon on those lines, rather than in the middle, for a calmer, more natural frame.',
    alsoCalled: ['Thirds grid', 'Power points (where the lines cross)', 'Composition grid'],
    seenIn: 'The grid in every phone camera and crop tool, Instagram and Lightroom, and the hero photos on travel and hotel sites.',
  },
  prompt:
    'Crop the hero photo using the rule of thirds: put the subject on the right vertical third (about 66% from the left) and the horizon on the lower horizontal third, leaving the left side clear for the headline. Use object-fit: cover with object-position: 66% 50% so the subject stays on that line at every width, and check the crop at phone and desktop sizes.',
};
