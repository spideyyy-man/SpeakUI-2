import { useState } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Shape = 'pie' | 'list' | 'line';

const WEEK = [
  { day: 'Mon', sold: 31 },
  { day: 'Tue', sold: 29 },
  { day: 'Wed', sold: 33 },
  { day: 'Thu', sold: 30 },
  { day: 'Fri', sold: 46 },
  { day: 'Sat', sold: 52 },
  { day: 'Sun', sold: 61 },
];
const TOTAL = WEEK.reduce((sum, d) => sum + d.sold, 0);
const GREYS = ['#E8E8E2', '#A5A59D', '#C8C8C0', '#333333', '#F5E642', '#F7F7F2', '#101010'];
const x = (i: number) => 24 + i * 48;
const y = (sold: number) => 138 - sold * 1.9;

/** An ice-cream van: the sales board hangs in its serving hatch. */
function Van({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] text-[#101010]">
      <svg viewBox="0 0 700 66" className="hidden sm:block w-full" aria-hidden="true">
        <g {...ink}>
          <path d="M330 64 L350 10 L370 64Z" transform="rotate(180 350 37)" fill="#A5A59D" stroke="#A5A59D" />
          <circle cx="350" cy="20" r="18" fill="#F5E642" />
          <path d="M40 64 V50 q0 -8 10 -8 H640 q10 0 18 22Z" fill="#E8E8E2" />
        </g>
      </svg>
      <div className="relative border-2 border-[#101010] bg-[#F7F7F2] sm:px-10 sm:pt-0 sm:pb-6 p-3">
        <div aria-hidden="true" className="hidden sm:flex h-9 border-x-2 border-b-2 border-[#101010]">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={`flex-1 rounded-b-full border-b-2 border-[#101010] ${i % 2 ? 'bg-[#F5E642]' : 'bg-[#F7F7F2]'}`} />
          ))}
        </div>
        <div className="relative border-2 sm:border-t-0 border-[#101010] bg-[#E8E8E2] px-2 py-3 sm:px-8 sm:py-5">{children}</div>
      </div>
      <svg viewBox="0 0 700 62" className="hidden sm:block w-full -mt-0.5" aria-hidden="true">
        <path d="M0 0 H700 V18 H0Z" fill="#333333" />
        {[140, 560].map((cx) => (
          <g key={cx} {...ink}>
            <circle cx={cx} cy="26" r="32" fill="#262623" stroke="#A5A59D" />
            <circle cx={cx} cy="26" r="13" fill="#C8C8C0" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function Pie() {
  let from = -Math.PI / 2;
  return (
    <svg viewBox="0 0 336 170" className="block w-full max-w-[480px] mx-auto" role="img" aria-label="Seven slices, one for each day, all about the same size">
      {WEEK.map((d, i) => {
        const to = from + (d.sold / TOTAL) * Math.PI * 2;
        const at = (a: number, r: number) => `${168 + Math.cos(a) * r} ${84 + Math.sin(a) * r}`;
        const mid = (from + to) / 2;
        const slice = (
          <g key={d.day}>
            <path d={`M168 84 L${at(from, 66)} A66 66 0 0 1 ${at(to, 66)}Z`} fill={GREYS[i]} {...ink} />
            <text x={168 + Math.cos(mid) * 82} y={88 + Math.sin(mid) * 76} textAnchor="middle" fontSize="11" fontWeight="600">
              {d.day}
            </text>
          </g>
        );
        from = to;
        return slice;
      })}
    </svg>
  );
}

function Week() {
  return (
    <svg viewBox="0 0 336 170" className="block w-full max-w-[480px] mx-auto" role="img" aria-label="A line that stays flat until Thursday, then climbs to Sunday">
      <path d="M12 138 H324" {...ink} />
      <path d={`M${x(4)} 138 V20`} stroke="#333333" strokeWidth="1.5" strokeDasharray="4 4" />
      <text x={x(4) - 6} y="26" textAnchor="end" fontSize="11" fontWeight="600">
        New flavour
      </text>
      <path d={WEEK.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d.sold)}`).join(' ')} fill="none" {...ink} strokeWidth="4" />
      {WEEK.map((d, i) => (
        <g key={d.day}>
          <circle cx={x(i)} cy={y(d.sold)} r="5" fill="#F5E642" {...ink} />
          <text x={x(i)} y="156" textAnchor="middle" fontSize="11" fontWeight="600">
            {d.day}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Flavours({ base }: { base: number }) {
  const tall = (sold: number) => ((sold - base) / (56 - base)) * 118;
  return (
    <svg viewBox="0 0 336 170" className="block w-full max-w-[480px] mx-auto" role="img" aria-label={`Lemon sold 52, mint sold 48. The bars start at ${base}.`}>
      {[
        { name: 'Lemon', sold: 52, left: 92, fill: '#F5E642' },
        { name: 'Mint', sold: 48, left: 186, fill: '#A5A59D' },
      ].map((f) => (
        <g key={f.name}>
          <rect x={f.left} y={140 - tall(f.sold)} width="58" height={tall(f.sold)} fill={f.fill} {...ink} />
          <text x={f.left + 29} y={134 - tall(f.sold)} textAnchor="middle" fontSize="13" fontWeight="700">
            {f.sold}
          </text>
          <text x={f.left + 29} y="158" textAnchor="middle" fontSize="12" fontWeight="600">
            {f.name}
          </text>
        </g>
      ))}
      <path d="M60 140 H276" {...ink} />
      <text x="52" y="144" textAnchor="end" fontSize="12" fontWeight="600">
        {base}
      </text>
    </svg>
  );
}

function DataChartStage({ beat, done, showMe }: StageProps) {
  const [shape, setShape] = useState<Shape>('pie');
  const [base, setBase] = useState(44);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { shape: () => setShape('line'), zero: () => setBase(0) });
  const look: Shape = beat === 'shape' ? shape : 'line';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Van>
        <p className="m-0 mb-1 text-center font-display font-bold">{beat === 'zero' ? 'Cones sold on Saturday morning' : 'Cones sold this week'}</p>
        <div className="min-h-[170px] sm:min-h-[236px] flex items-center justify-center">
          {beat === 'zero' ? (
            <Flavours base={base} />
          ) : look === 'pie' ? (
            <Pie />
          ) : look === 'line' ? (
            <Week />
          ) : (
            <ul className="m-0 p-0 list-none grid grid-cols-[auto_auto] gap-x-8 gap-y-0.5 font-mono text-sm sm:text-base">
              {WEEK.map((d) => (
                <li key={d.day} className="contents">
                  <span>{d.day}</span>
                  <span>{d.sold}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {named && <Tag className="absolute left-3 -bottom-3">Change over time: a line</Tag>}
      </Van>
      {beat === 'shape' && (
        <Toggles<Shape>
          label="How to draw the week"
          options={[
            { id: 'pie', label: 'Slices' },
            { id: 'list', label: 'Just the numbers' },
            { id: 'line', label: 'A line' },
          ]}
          value={shape}
          onPick={(next) => {
            setShape(next);
            if (next === 'line') pass('line');
            else if (next === 'list') setHint('It’s all in there, but you have to compare seven numbers in your head.');
            else setHint('Slices show shares of a whole. They can’t show before and after.');
          }}
        />
      )}
      {beat === 'zero' && (
        <Slider
          label="Where the bars start"
          value={base}
          min={0}
          max={44}
          step={1}
          readout={String(base)}
          onChange={(next) => {
            setBase(next);
            if (next === 0) pass('zero');
            else if (next < 20) setHint('Closer to the truth. Keep going.');
            else setHint('Lemon sold four more cones, but its bar still looks far taller.');
          }}
        />
      )}
      {(beat === 'shape' || beat === 'zero') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const dataChartLesson: Lesson = {
  slug: 'data-chart',
  Stage: DataChartStage,
  beats: [
    {
      id: 'shape',
      step: 'Shape',
      kind: 'task',
      say: 'A new flavour arrived on Friday. Did it help?',
      detail: 'Choose a drawing that answers the question at a glance.',
      replies: {
        line: 'Flat, then up from Friday. A line makes before and after impossible to miss.',
        shown: 'A line shows it at once: flat until Thursday, then climbing from Friday.',
      },
    },
    {
      id: 'zero',
      step: 'Fair',
      kind: 'task',
      say: 'Lemon sold 52 and mint 48. Why does lemon look twice as big?',
      detail: 'Move where the bars start until they tell the truth.',
      replies: {
        zero: 'From zero, the bars match the numbers: nearly the same. People read a bar’s whole length.',
        shown: 'Starting at zero, the bars match the numbers: nearly the same. People read a bar’s whole length.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which of these needs a picture, not a sentence?',
      options: [
        { label: 'How visits changed over twelve months', reply: 'Yes. Twelve numbers hide the story, and one line tells it.' },
        { label: 'Today’s total', reply: 'One number is one number. Write it large and say how it compares with yesterday.' },
        { label: 'Two shares: 70% yes, 30% no', reply: 'A short sentence says that faster than any drawing.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a chart.',
    plain: 'A drawing that lets you see numbers instead of reading them. Lines show change over time, and bars compare amounts, as long as they start at zero.',
    alsoCalled: ['Graph', 'Plot', 'Data visualisation'],
    seenIn: 'Your steps in a health app, share prices in the news, and the weekly summary in any dashboard.',
  },
  prompt:
    'Add a chart of weekly sales: a line chart with one point per day, because the question is how sales changed. Label the axis in plain numbers, mark the day something happened with a dashed line and a short note, and write the finding as the title (“Sales climbed after Friday”). Use bar charts only to compare amounts, and always start their axis at zero. No pie with more than three slices, no 3D, no second axis. Show exact values on hover, focus and tap, keep text at 12px or larger, don’t rely on colour alone to tell lines apart, and provide the same data as a table for screen readers.',
};
