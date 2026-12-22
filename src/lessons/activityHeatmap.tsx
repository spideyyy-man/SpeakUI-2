import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'list' | 'grid';
type Scale = 'many' | 'few';

const WEEKS = 12;
const PLAN = [40, 0, 55, 30, 0, 90, 20];
/** Minutes rowed on day d of week w: a steady plan with an ill week and a race build-up. */
function minutes(w: number, d: number) {
  if (w === 5) return d === 6 ? 15 : 0;
  const base = PLAN[d]!;
  return base === 0 ? 0 : Math.round(base * (w > 8 ? 1.3 : 1) - ((w * 7 + d) % 3) * 6);
}
const MANY = ['#F7F7F2', '#E8E8E2', '#C8C8C0', '#A5A59D', '#333333', '#262623', '#1C1C1A', '#141413', '#101010'];
const FEW = ['#E8E8E2', '#C8C8C0', '#A5A59D', '#101010'];
function shade(m: number, scale: Scale) {
  if (scale === 'many') return MANY[Math.min(8, Math.floor(m / 13))]!;
  return FEW[m === 0 ? 0 : m < 35 ? 1 : m < 65 ? 2 : 3]!;
}

/** A boathouse: rowing shells on racks, oars against the wall, the river through the doors. */
function Boathouse({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[190, 265, 340].map((y) => (
            <g key={y}>
              <path d={`M10 ${y} h170`} fill="none" strokeWidth="4" />
              <path d={`M14 ${y - 4} q80 -18 162 0 q-80 10 -162 0Z`} fill={y === 265 ? '#F5E642' : '#F7F7F2'} strokeWidth="2" />
            </g>
          ))}
          {[600, 616, 632].map((x) => (
            <g key={x}>
              <path d={`M${x} 380 L${x + 20} 170`} fill="none" strokeWidth="3" />
              <path d={`M${x + 16} 210 l8 -44 l12 2 l-8 44Z`} fill="#F5E642" strokeWidth="2" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function ActivityHeatmapStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('list');
  const [scale, setScale] = useState<Scale>('many');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('grid'), scale: () => setScale('few') });
  const showing = beat === 'show';
  const scaling = beat === 'scale';
  const grid = !showing || show === 'grid';
  const s: Scale = showing ? 'few' : scaling ? scale : 'few';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Boathouse>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] px-3 py-2.5 text-[#101010]">
          <p className="m-0 flex justify-between text-xs font-semibold">
            <span>Hana · training log</span>
            <span className="font-mono font-normal text-[10px]">last 12 weeks</span>
          </p>
          {grid ? (
            <div className="mt-2 flex gap-1.5">
              <div className="grid grid-rows-7 gap-[3px] font-mono text-[8px] leading-[14px] text-[#333333]">
                {['M', '', 'W', '', 'F', '', 'S'].map((l, i) => (
                  <span key={i} className="h-[14px]">{l}</span>
                ))}
              </div>
              <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
                {Array.from({ length: WEEKS * 7 }, (_, i) => {
                  const w = Math.floor(i / 7);
                  const d = i % 7;
                  return <span key={i} className="h-[14px] w-[14px] border border-[rgba(16,16,16,0.15)]" style={{ background: shade(minutes(w, d), s) }} />;
                })}
              </div>
            </div>
          ) : (
            <ul className="m-0 mt-2 list-none p-0 font-mono text-[10px]">
              {[
                ['Mon 9 Mar', '40 min'],
                ['Tue 10 Mar', 'rest'],
                ['Wed 11 Mar', '49 min'],
                ['Thu 12 Mar', '24 min'],
                ['Fri 13 Mar', 'rest'],
                ['Sat 14 Mar', '90 min'],
              ].map(([day, m]) => (
                <li key={day} className="flex justify-between border-b border-[#C8C8C0] py-0.5">
                  <span>{day}</span>
                  <span>{m}</span>
                </li>
              ))}
              <li className="pt-1 text-[#333333]">+ 78 more days</li>
            </ul>
          )}
          {grid && (
            <p className="m-0 mt-2 flex items-center justify-end gap-[3px] font-mono text-[9px] text-[#333333]">
              Less
              {(s === 'few' ? FEW : MANY).map((c) => (
                <span key={c} className="h-[9px] w-[9px] border border-[rgba(16,16,16,0.15)]" style={{ background: c }} />
              ))}
              More
            </p>
          )}
          {named && <Tag className="absolute right-2 -top-3">Every day a square, four shades</Tag>}
        </div>
      </Boathouse>
      {showing && (
        <Toggles<Show>
          label="Hana’s last 84 days of rowing"
          options={[
            { id: 'list', label: 'A list of days' },
            { id: 'grid', label: 'A square per day, darker for more' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'grid') pass('grid');
            else setHint('Six days fit. Was she out for a week in April? Hana has to scroll and add it up.');
          }}
        />
      )}
      {scaling && (
        <Toggles<Scale>
          label="The shades of the squares"
          options={[
            { id: 'many', label: 'Nine shades, light to black' },
            { id: 'few', label: 'Four steps, with a key' },
          ]}
          value={scale}
          onPick={(next) => {
            setScale(next);
            if (next === 'few') pass('few');
            else setHint('Is that square 50 minutes or 60? The four darkest greys are the same to Hana’s eye.');
          }}
        />
      )}
      {(showing || scaling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const activityHeatmapLesson: Lesson = {
  slug: 'activity-heatmap',
  Stage: ActivityHeatmapStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Hana rows five days a week for a race in June. Her coach wants to see her last 12 weeks at a glance: the steady days, the rests, and the week she was ill.',
      detail: 'Decide how the 84 days are shown.',
      replies: {
        grid: 'A square for every day, a column for every week, darker for longer. The pale week she was ill jumps out straight away.',
        shown: 'A grid of small squares, one per day and shaded by amount, shows months of habits in one glance.',
      },
    },
    {
      id: 'scale',
      step: 'Scale',
      kind: 'task',
      say: 'Now choose how many shades the squares use.',
      detail: 'Easy to tell apart, with a key.',
      replies: {
        few: 'None, a little, a fair bit, a lot. Four steps anyone can tell apart, with a “Less … More” key under the grid.',
        shown: 'Four or five clearly different steps, with a small key, are easier to read than a smooth run of similar shades.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a grid of shaded days help?',
      options: [
        { label: 'Habits over months: training, commits, practice', reply: 'Yes. Streaks, gaps and busy seasons show up as shapes.' },
        { label: 'Exact numbers people need to compare', reply: 'Shades are rough. Use a chart or a table for exact values.' },
        { label: 'One week of data', reply: 'Seven squares say less than a short list.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an activity heatmap.',
    plain: 'A grid with a small square for every day, laid out by week and shaded by how much happened, with a key. It shows habits, streaks and gaps over months at a glance.',
    alsoCalled: ['Contribution graph', 'Calendar heatmap', 'Streak calendar'],
    seenIn: 'GitHub profiles, Duolingo and Strava training logs, and habit trackers.',
  },
  prompt:
    'Add an activity heatmap to the profile: a grid of 12 weeks × 7 days of 14px squares, weeks as columns and Monday at the top, shaded in four steps (none, light, medium, heavy) with a “Less … More” key. Show the exact date and value in a tooltip on hover and focus, label the grid for screen readers with a summary (“58 active days in 12 weeks”), and never rely on shade alone.',
};
