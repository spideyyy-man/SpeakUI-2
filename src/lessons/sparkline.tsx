import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'today' | 'line';
type Size = 'chart' | 'word';

const CAFES = [
  { name: 'Harbour', pts: [620, 600, 640, 590, 560, 570, 530, 520, 500, 480, 470, 450, 430, 410] },
  { name: 'Station', pts: [300, 320, 310, 340, 360, 350, 380, 400, 390, 420, 440, 450, 470, 490] },
  { name: 'Market', pts: [380, 370, 390, 520, 540, 380, 370, 380, 390, 530, 560, 390, 380, 385] },
  { name: 'Riverside', pts: [450, 440, 420, 300, 280, 290, 310, 350, 380, 410, 430, 440, 450, 460] },
  { name: 'Park', pts: [210, 220, 215, 230, 240, 235, 250, 255, 260, 270, 265, 280, 285, 290] },
] as const;

function Line({ pts, w, h, min, max }: { pts: readonly number[]; w: number; h: number; min: number; max: number }) {
  const x = (i: number) => (i / (pts.length - 1)) * (w - 6) + 2;
  const y = (v: number) => h - 3 - ((v - min) / (max - min)) * (h - 6);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1]!;
  return (
    <>
      <path d={d} fill="none" stroke="#101010" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx={x(pts.length - 1)} cy={y(last)} r="2.2" fill="#F5E642" stroke="#101010" strokeWidth="1" />
    </>
  );
}

function Spark({ pts }: { pts: readonly number[] }) {
  return (
    <svg width="64" height="16" viewBox="0 0 64 16" className="block" aria-hidden="true">
      <Line pts={pts} w={64} h={16} min={Math.min(...pts)} max={Math.max(...pts)} />
    </svg>
  );
}

function Chart({ pts }: { pts: readonly number[] }) {
  return (
    <svg viewBox="0 0 200 84" className="block w-full" aria-hidden="true">
      {[0, 1, 2, 3].map((g) => (
        <path key={g} d={`M24 ${8 + g * 20} H198`} stroke="#C8C8C0" strokeWidth="0.8" />
      ))}
      <g fontSize="6" fill="#333333" fontFamily="monospace">
        <text x="0" y="10">£700</text>
        <text x="0" y="70">£0</text>
        <text x="24" y="80">1 Mar</text>
        <text x="170" y="80">14 Mar</text>
      </g>
      <path d="M24 68 H198 M24 8 V68" stroke="#101010" strokeWidth="1" />
      <g transform="translate(24 8)">
        <Line pts={pts} w={174} h={60} min={0} max={700} />
      </g>
    </svg>
  );
}

/** A café: an espresso machine on the counter, a stack of cups, a chalkboard menu on an easel. */
function Cafe({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 300 H190 V370 H0Z" fill="#333333" strokeWidth="3" />
          <path d="M30 300 v-76 h96 v76Z" fill="#C8C8C0" strokeWidth="3" />
          <path d="M30 244 h96" fill="none" strokeWidth="2" />
          <path d="M52 262 v12 M104 262 v12" fill="none" strokeWidth="4" />
          <path d="M46 300 v-14 h14 v14Z M98 300 v-14 h14 v14Z" fill="#F7F7F2" strokeWidth="2" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M146 ${300 - i * 12} l2 -12 h20 l2 12Z`} fill={i === 1 ? '#F5E642' : '#F7F7F2'} strokeWidth="2" />
          ))}
          <path d="M560 190 h120 v110 h-120Z" fill="#1C1C1A" strokeWidth="3" />
          <path d="M576 214 h60 M576 236 h84 M576 258 h50 M576 280 h70" fill="none" stroke="#F7F7F2" strokeWidth="2" />
          <path d="M576 300 L566 370 M664 300 L674 370" fill="none" strokeWidth="4" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function SparklineStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('today');
  const [size, setSize] = useState<Size>('chart');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('line'), size: () => setSize('word') });
  const showing = beat === 'show';
  const sizing = beat === 'size';
  const lines = !showing || show === 'line';
  const big = sizing && size === 'chart';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Cafe>
        <div className="relative mx-auto h-[340px] w-[240px] overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">Gus’s cafés · takings</p>
          {big ? (
            <div className="px-3 text-[11px]">
              {CAFES.slice(0, 2).map((c) => (
                <div key={c.name} className="border-b border-[#C8C8C0] py-1.5">
                  <p className="m-0 flex justify-between">
                    <span className="font-semibold">{c.name}</span>
                    <span className="font-mono">£{c.pts[c.pts.length - 1]}</span>
                  </p>
                  <Chart pts={c.pts} />
                  <p className="m-0 font-mono text-[8px] text-[#333333]">— Takings per day</p>
                </div>
              ))}
              <p className="m-0 py-1.5 font-mono text-[10px] text-[#333333]">↓ 3 more cafés below</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="border-b-2 border-[#101010] text-left font-mono text-[9px] uppercase text-[#333333]">
                  <th className="py-1 pl-3 font-normal">Café</th>
                  {lines && <th className="font-normal">14 days</th>}
                  <th className="pr-3 text-right font-normal">Today</th>
                </tr>
              </thead>
              <tbody>
                {CAFES.map((c) => (
                  <tr key={c.name} className="border-b border-[#C8C8C0]">
                    <td className="py-2 pl-3 font-semibold">{c.name}</td>
                    {lines && (
                      <td>
                        <Spark pts={c.pts} />
                      </td>
                    )}
                    <td className="pr-3 text-right font-mono">£{c.pts[c.pts.length - 1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!big && <p className="m-0 px-3 pt-2 text-[10px] leading-snug text-[#333333]">Tap a café for its full report.</p>}
          {named && <Tag className="absolute right-2 top-12">A line the size of a word</Tag>}
        </div>
      </Cafe>
      {showing && (
        <Toggles<Show>
          label="Beside each café’s takings"
          options={[
            { id: 'today', label: 'Just today’s number' },
            { id: 'line', label: 'A tiny line of the last 14 days' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'line') pass('line');
            else setHint('Harbour took £410 today. Good or bad? Gus can’t tell without opening each café’s report.');
          }}
        />
      )}
      {sizing && (
        <Toggles<Size>
          label="Each café’s line is drawn as"
          options={[
            { id: 'chart', label: 'A full chart with axes and labels' },
            { id: 'word', label: 'A line the height of the text' },
          ]}
          value={size}
          onPick={(next) => {
            setSize(next);
            if (next === 'word') pass('word');
            else setHint('Axes, gridlines and a legend for every café. Only two fit on his phone; the other three are below.');
          }}
        />
      )}
      {(showing || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const sparklineLesson: Lesson = {
  slug: 'sparkline',
  Stage: SparklineStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Gus runs five cafés and checks the day’s takings on his phone every evening.',
      detail: 'Decide what sits beside each number.',
      replies: {
        line: 'A tiny line of the last two weeks beside each number. Harbour has slid down for days; Station keeps climbing. Gus knows where to go tomorrow.',
        shown: 'A tiny line of recent days beside each number turns a figure into a direction.',
      },
    },
    {
      id: 'size',
      step: 'Size',
      kind: 'task',
      say: 'Now decide how big those lines are.',
      detail: 'All five cafés, on one phone screen.',
      replies: {
        word: 'Lines as tall as the text, no axes or labels, a dot on today. All five fit, and their shapes are easy to compare.',
        shown: 'Keeping each line as small as the words around it, with no axes, lets many rows fit and be compared at a glance.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do tiny lines beside numbers help?',
      options: [
        { label: 'Tables and dashboards with many rows to scan', reply: 'Yes. A direction for every row, at a glance.' },
        { label: 'When people need each day’s exact amount', reply: 'There are no axes or values. Use a proper chart or a table.' },
        { label: 'Comparing exact amounts between rows', reply: 'Each line has its own scale. Use bars on one shared axis for that.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a sparkline.',
    plain: 'A tiny line chart about the size of a word, with no axes or labels, placed beside a number to show where it has been heading.',
    alsoCalled: ['Mini chart', 'Inline chart', 'Micro chart'],
    seenIn: 'Stock lists in Google Finance and trading apps, analytics dashboards like Stripe and Plausible, and Excel and Google Sheets.',
  },
  prompt:
    'Add a sparkline to each row of the cafés table: a 64×16 SVG line of the last 14 days, scaled to that café’s own lowest and highest values, 1.5px stroke, no axes or labels, with a dot on today’s value. Give each one an accessible label such as “Harbour: down 34% over 14 days”, and keep the exact number beside it.',
};
