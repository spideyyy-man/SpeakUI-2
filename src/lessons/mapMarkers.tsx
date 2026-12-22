import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Dots = 'all' | 'few' | 'count';

/** Every bakery in town, on a 340 × 220 map. */
const SHOPS: Array<[number, number]> = [
  [96, 78], [104, 92], [112, 74], [88, 96], [118, 88], [100, 108], [124, 100], [110, 116], [82, 84],
  [236, 142], [246, 152], [228, 156], [252, 138],
  [270, 60], [60, 176],
];
const GROUPS: Array<{ x: number; y: number; n: number }> = [
  { x: 104, y: 94, n: 9 },
  { x: 240, y: 147, n: 4 },
  { x: 270, y: 60, n: 1 },
  { x: 60, y: 176, n: 1 },
];

const Pin = ({ x, y, big = false, on = false }: { x: number; y: number; big?: boolean; on?: boolean }) => (
  <path
    d={big ? `M${x} ${y} q-15 -20 -15 -30 a15 15 0 0 1 30 0 q0 10 -15 30Z` : `M${x} ${y} q-9 -12 -9 -19 a9 9 0 0 1 18 0 q0 7 -9 19Z`}
    fill={on ? '#F5E642' : '#101010'}
    stroke={on ? '#101010' : '#F7F7F2'}
    strokeWidth="2"
  />
);

/** A car dashboard: wheel, dials, and the map on the screen between them. */
function Dashboard({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#262623] overflow-hidden">
      <svg viewBox="0 0 700 58" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M0 0 H700 V40 Q350 8 0 40Z" fill="#C8C8C0" />
        <path d="M0 40 Q350 8 700 40" fill="none" stroke="#101010" strokeWidth="4" />
        <path d="M120 0 L160 22 M470 0 L520 20" stroke="#101010" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <div className="grid sm:grid-cols-[150px_1fr_74px] items-center gap-3 p-2 sm:px-5 sm:pb-6 sm:pt-0">
        <svg viewBox="0 0 150 240" className="hidden sm:block w-full" aria-hidden="true">
          <circle cx="60" cy="130" r="84" fill="none" stroke="#101010" strokeWidth="20" />
          <circle cx="60" cy="130" r="84" fill="none" stroke="#333333" strokeWidth="14" />
          <path d="M-20 130 H140 M60 130 V212" stroke="#333333" strokeWidth="16" />
          <circle cx="60" cy="130" r="25" fill="#333333" stroke="#101010" strokeWidth="3" />
        </svg>
        <div className="border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010]">{children}</div>
        <div aria-hidden="true" className="hidden sm:grid gap-5 justify-items-center">
          {[0, 1, 2].map((i) => (
            <span key={i} className="relative w-12 h-12 rounded-full border-4 border-[#101010] bg-[#333333]">
              <span className="absolute left-1/2 top-1 w-1 h-4 -ml-0.5 bg-[#F5E642] origin-[50%_16px]" style={{ rotate: `${i * 70 - 60}deg` }} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const Town = () => (
  <g aria-hidden="true">
    <rect width="340" height="220" fill="#E8E8E2" />
    <path d="M0 40 H340 M0 128 H340 M0 196 H340 M44 0 V220 M150 0 V220 M208 0 V220 M304 0 V220" stroke="#F7F7F2" strokeWidth="7" />
    <path d="M0 220 Q120 150 200 178 T340 110" fill="none" stroke="#F7F7F2" strokeWidth="11" />
    <path d="M214 0 h84 v34 h-84Z" fill="#C8C8C0" />
    <path d="M156 48 h46 v34 h-46Z" fill="#C8C8C0" />
    <path d="M340 160 q-60 10 -80 60 h80Z" fill="#A5A59D" />
  </g>
);

const CLOSE = [
  { name: 'Sun Street', mins: '4 min', x: 70, y: 96 },
  { name: 'The Old Oven', mins: '2 min', x: 168, y: 150 },
  { name: 'Crumb', mins: '6 min', x: 278, y: 84 },
];

function MapMarkersStage({ beat, done, showMe }: StageProps) {
  const [dots, setDots] = useState<Dots>('all');
  const [chosen, setChosen] = useState<string | null>(null);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { many: () => setDots('count'), which: () => setChosen('The Old Oven') });
  const far = beat === 'many';
  const look: Dots = far ? dots : 'count';
  const choosing = beat === 'which';
  const on = choosing ? chosen : named || beat === 'where' ? 'The Old Oven' : null;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Dashboard>
        <div className="relative">
          <svg viewBox="0 0 340 220" className="block w-full" role="img" aria-label={far ? 'The whole town' : 'Three bakeries near you'}>
            <Town />
            {far && look === 'all' && SHOPS.map(([px, py]) => <Pin key={`${px}-${py}`} x={px} y={py} big />)}
            {far && look === 'few' && [SHOPS[0]!, SHOPS[13]!].map(([px, py]) => <Pin key={px} x={px} y={py} big />)}
            {far &&
              look === 'count' &&
              GROUPS.map((g) =>
                g.n === 1 ? (
                  <Pin key={g.x} x={g.x} y={g.y} big />
                ) : (
                  <g key={g.x} {...ink}>
                    <circle cx={g.x} cy={g.y} r={14 + g.n} fill="#F5E642" />
                    <text x={g.x} y={g.y + 6} textAnchor="middle" fontSize="17" fontWeight="700" stroke="none">
                      {g.n}
                    </text>
                  </g>
                )
              )}
            {!far && (
              <>
                <circle cx="206" cy="184" r="7" fill="#F7F7F2" stroke="#101010" strokeWidth="4" />
                {CLOSE.map((s) => (
                  <Pin key={s.name} x={s.x} y={s.y} big on={on === s.name} />
                ))}
              </>
            )}
          </svg>
          {named && <Tag className="absolute right-2 top-2">Map and list agree</Tag>}
        </div>
        {!far && (
          <ul className="m-0 p-0 list-none border-t-2 border-[#101010] bg-[#F7F7F2]">
            {CLOSE.map((s) => {
              const inside = (
                <>
                  <span className="font-semibold">{s.name}</span>
                  <span className="font-mono">{s.mins}</span>
                </>
              );
              const look = `flex items-center justify-between w-full min-h-[44px] px-3 text-[15px] ${on === s.name ? 'bg-[#F5E642]' : ''}`;
              return (
                <li key={s.name} className="border-b border-[#C8C8C0] last:border-b-0">
                  {choosing ? (
                    <button
                      type="button"
                      aria-label={`${s.name}, ${s.mins}`}
                      aria-pressed={on === s.name}
                      onClick={() => {
                        setChosen(s.name);
                        if (s.name === 'The Old Oven') pass('near');
                        else setHint(`${s.name} lights up on the map. ${s.mins} away. Is one of them closer?`);
                      }}
                      className={`${look} hover:bg-[#E8E8E2]`}
                    >
                      {inside}
                    </button>
                  ) : (
                    <span className={look}>{inside}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Dashboard>
      {far && (
        <Toggles<Dots>
          label="How fifteen bakeries show up"
          options={[
            { id: 'all', label: 'All of them' },
            { id: 'few', label: 'Only the best two' },
            { id: 'count', label: 'Gathered, with a number' },
          ]}
          value={dots}
          onPick={(next) => {
            setDots(next);
            if (next === 'count') pass('count');
            else if (next === 'few') setHint('Tidy, but thirteen bakeries just vanished.');
            else setHint('They pile up. Is that six, or ten? And which one would you hit with a finger?');
          }}
        />
      )}
      {(far || choosing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const mapMarkersLesson: Lesson = {
  slug: 'map-markers',
  Stage: MapMarkersStage,
  beats: [
    {
      id: 'many',
      step: 'Many',
      kind: 'task',
      say: 'Fifteen bakeries in this town. Where are most of them?',
      detail: 'Find a way to show them all without the pile-up.',
      replies: {
        count: 'Nine in the old town, four by the river. Get closer and each number splits into its shops.',
        shown: 'Gathered under a number, you see nine in the old town and four by the river at a glance.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'You’re closer now, and hungry. Three are nearby.',
      detail: 'Pick the nearest one from the list and watch the map.',
      replies: {
        near: 'The list says two minutes, and the map shows where. Choose in one, see it in the other.',
        shown: 'Choosing The Old Oven in the list lights it up on the map, two minutes away.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When is a map the best way to show places?',
      options: [
        { label: 'When near or far is the question', reply: 'Yes. Where things are, and how close, is exactly what a map answers.' },
        { label: 'When people compare prices', reply: 'A map scatters the prices about. A list puts them side by side.' },
        { label: 'When there’s only one address', reply: 'One address is quicker to read and to copy. Add a link that opens the route.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are called map markers.',
    plain: 'Pins that show where things are. When many sit close together they gather into one circle with a number, and split again as you zoom in.',
    alsoCalled: ['Map pins', 'Marker clusters', 'Clustering'],
    seenIn: 'Homes on Airbnb, restaurants on Google Maps, and the shop finder of any big chain.',
  },
  prompt:
    'Show our shops on a map with marker clustering: nearby markers merge into a circle with a count that grows slightly with the number, and pressing it zooms until they separate. Markers have a 44px touch area and a clear selected state. Put a list beside the map (a draggable sheet below it on phones) and keep both in sync: hovering or focusing a row highlights its marker, and choosing a marker scrolls to its row. Update the list when the map moves, with a “Search this area” button rather than by itself. The list must work fully by keyboard and screen reader, because the map can’t.',
};
