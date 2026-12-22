import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Context = 'bare' | 'change';
type Trend = 'chart' | 'spark';

const TILES = [
  { label: 'Honey in the top box', value: '18.4', unit: 'kg', change: '+2.1 kg this week', line: [9, 10, 10, 11, 12, 12, 13, 14, 14, 15, 16, 16, 17, 18] },
  { label: 'Inside the hive', value: '34.8', unit: '°C', change: 'Steady all week', line: [34, 35, 35, 34, 35, 35, 34, 35, 35, 35, 34, 35, 35, 35] },
  { label: 'Bees out today', value: '12,400', unit: '', change: '+1,900 on yesterday', line: [6, 7, 7, 8, 9, 8, 9, 10, 10, 9, 11, 11, 12, 12] },
  { label: 'Since the last check', value: '3', unit: 'days', change: 'Next check Friday', line: [4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3] },
];

/** Heights for a line, centred; small wobbles (34.8° vs 35°) stay flat instead of filling the box. */
function ys(line: number[], h: number) {
  const lo = Math.min(...line);
  const hi = Math.max(...line);
  const span = Math.max(hi - lo, hi * 0.25, 1);
  const mid = (hi + lo) / 2;
  return line.map((v) => h / 2 - ((v - mid) / span) * h);
}

function points(line: number[], w: number, h: number) {
  return ys(line, h)
    .map((y, i) => `${(i / (line.length - 1)) * w},${y}`)
    .join(' ');
}

function Chart({ line }: { line: number[] }) {
  return (
    <svg viewBox="0 0 100 60" className="mt-1 block w-full" aria-hidden="true">
      {[0, 15, 30, 45].map((gy) => (
        <path key={gy} d={`M14 ${gy + 4} H100`} stroke="#C8C8C0" strokeWidth="0.8" />
      ))}
      {['20', '15', '10', '5'].map((t, i) => (
        <text key={t} x="0" y={i * 15 + 7} fontSize="6" fill="#333333">
          {t}
        </text>
      ))}
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
        <text key={i} x={16 + i * 12.5} y="58" fontSize="6" fill="#333333">
          {d}
        </text>
      ))}
      <polyline points={points(line, 86, 44)} transform="translate(14 4)" fill="none" stroke="#101010" strokeWidth="1.5" />
    </svg>
  );
}

/** A meadow apiary: white hives on stands, clover, bees about, the beekeeper’s veil on a post. */
function Meadow({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 q180 -30 350 0 t350 0 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[30, 120, 590].map((hx) => (
            <g key={hx}>
              <path d={`M${hx} 380 v-20 h80 v20 M${hx + 8} 380 v14 M${hx + 72} 380 v14`} fill="none" strokeWidth="3" />
              <path d={`M${hx} 360 v-40 h80 v40Z M${hx} 320 v-36 h80 v36Z`} fill="#F7F7F2" />
              <path d={`M${hx - 6} 284 h92 v-10 h-92Z`} fill="#333333" />
              <path d={`M${hx + 30} 356 h20`} fill="none" strokeWidth="4" />
            </g>
          ))}
          {([
            [250, 120],
            [290, 90],
            [470, 140],
            [520, 100],
            [440, 70],
          ] as const).map(([bx, by]) => (
            <g key={`${bx}-${by}`}>
              <ellipse cx={bx} cy={by} rx="7" ry="5" fill="#F5E642" strokeWidth="1.5" />
              <path d={`M${bx - 1} ${by - 5} v10 M${bx + 3} ${by - 4} v8`} fill="none" strokeWidth="1.5" />
              <ellipse cx={bx - 2} cy={by - 7} rx="4" ry="3" fill="#F7F7F2" strokeWidth="1" />
            </g>
          ))}
          <path d="M680 380 V250 M660 250 q20 -30 40 0 q-20 40 -40 0Z" fill="#E8E8E2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[100px] sm:pt-8 sm:pb-[90px]">{children}</div>
    </div>
  );
}

function StatCardsStage({ beat, done, showMe }: StageProps) {
  const [context, setContext] = useState<Context>('bare');
  const [trend, setTrend] = useState<Trend>('chart');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { context: () => setContext('change'), trend: () => setTrend('spark') });
  const framing = beat === 'context';
  const trending = beat === 'trend';
  const changes = !framing || context === 'change';
  const extra: Trend | null = framing ? null : trending ? trend : 'spark';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Meadow>
        <div className="relative border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between gap-2 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Hive 3 · Clover Field</span>
            <span className="font-mono font-normal">Today 07:40</span>
          </p>
          <ul className="m-0 p-2 sm:p-3 list-none grid grid-cols-2 gap-2">
            {TILES.map((t) => (
              <li key={t.label} className="border-2 border-[#101010] bg-[#E8E8E2] px-2 py-1.5">
                <span className="block text-[11px] font-semibold leading-tight">{t.label}</span>
                <span className="block font-display font-bold text-2xl sm:text-3xl leading-tight">
                  {t.value}
                  {t.unit && <span className="ml-1 text-xs font-semibold">{t.unit}</span>}
                </span>
                {changes && <span className={`block text-[11px] ${t.change.startsWith('+') ? 'font-semibold' : ''}`}>{t.change}</span>}
                {extra === 'chart' && <Chart line={t.line} />}
                {extra === 'spark' && (
                  <svg viewBox="0 0 100 18" className="mt-1 block h-4 w-full" aria-hidden="true">
                    <polyline points={points(t.line, 100, 16)} transform="translate(0 1)" fill="none" stroke="#101010" strokeWidth="1.5" />
                    <circle cx="100" cy={1 + ys(t.line, 16).at(-1)!} r="2.5" fill="#F5E642" stroke="#101010" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
          {named && <Tag className="absolute right-3 -top-3">Big number, change, a hint of trend</Tag>}
        </div>
      </Meadow>
      {framing && (
        <Toggles<Context>
          label="Under each big number"
          options={[
            { id: 'bare', label: 'Nothing' },
            { id: 'change', label: 'How it changed' },
          ]}
          value={context}
          onPick={(next) => {
            setContext(next);
            if (next === 'change') pass('change');
            else setHint('18.4 kg. Is that good? Last week it might have been 30.');
          }}
        />
      )}
      {trending && (
        <Toggles<Trend>
          label="The last two weeks, as"
          options={[
            { id: 'chart', label: 'A full chart in each' },
            { id: 'spark', label: 'A tiny line in each' },
          ]}
          value={trend}
          onPick={(next) => {
            setTrend(next);
            if (next === 'spark') pass('spark');
            else setHint('Four charts with axes squeezed into small boxes. The numbers are lost, and the axes are unreadable.');
          }}
        />
      )}
      {(framing || trending) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const statCardsLesson: Lesson = {
  slug: 'stat-cards',
  Stage: StatCardsStage,
  beats: [
    {
      id: 'context',
      step: 'Context',
      kind: 'task',
      say: 'Each morning the beekeeper checks four numbers from hive 3 before coffee.',
      detail: 'Decide what sits under each big number so it means something at a glance.',
      replies: {
        change: '18.4 kg, up 2.1 this week. The change tells the story: the bees are bringing honey in.',
        shown: 'A change under each number, like “+2.1 kg this week”, turns a figure into news.',
      },
    },
    {
      id: 'trend',
      step: 'Trend',
      kind: 'task',
      say: 'The beekeeper wants to see the direction of the last two weeks too.',
      detail: 'Choose how much of that history fits in each box.',
      replies: {
        spark: 'A tiny line shows the direction in a glance. The full chart can wait for a tap.',
        shown: 'A tiny line per box shows which way things are going; the full chart can open on a tap.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do a few big numbers in boxes belong?',
      options: [
        { label: 'The top of a dashboard, for figures checked daily', reply: 'Yes. Three to five numbers that matter, each with its change.' },
        { label: 'A report people read line by line', reply: 'Long reports need sentences and tables. Big numbers can’t carry the reasons.' },
        { label: 'Every number in the app', reply: 'When everything is a big number, nothing stands out.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are stat cards.',
    plain: 'Small boxes that each show one key number, large, with a label, how it changed, and sometimes a tiny line of its recent trend.',
    alsoCalled: ['KPI cards', 'Metric tiles', 'Scorecards'],
    seenIn: 'The top of Stripe, Shopify and Google Analytics dashboards, and fitness apps’ daily summary.',
  },
  prompt:
    'Add a row of four stat cards at the top of the dashboard. Each shows a short label, the value in a large font with its unit, the change since the previous period (“+2.1 kg this week”) with an arrow and colour that don’t rely on colour alone, and a small sparkline of the last 14 days with no axes. Use tabular numbers, two columns on phones, and make each card open its full chart.',
};
