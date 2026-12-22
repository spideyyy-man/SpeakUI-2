import { useState, type ReactNode } from 'react';
import { Check, SlidersHorizontal, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Count = 'plain' | 'counts';
type Shown = 'hidden' | 'chips';

const GROUPS: Array<[string, Array<[string, number, boolean]>]> = [
  [
    'Light',
    [
      ['Full sun', 96, false],
      ['Half shade', 71, false],
      ['Deep shade', 47, true],
    ],
  ],
  [
    'Size',
    [
      ['Small', 18, false],
      ['Medium', 23, false],
      ['Large', 6, true],
    ],
  ],
  ['Safe for pets', [['Yes', 0, false]]],
];

const PLANTS = ['Tree fern', 'Hosta', 'Giant rhubarb', 'Shuttlecock fern', 'Bear’s breeches', 'Plantain lily'];

function Leaf({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 40 40" className="block w-full" aria-hidden="true">
      <rect width="40" height="40" fill="#E8E8E2" />
      <path d="M12 40 h16 l-2 -10 h-12Z" fill="#333333" />
      <path d={i % 2 ? 'M20 30 q-14 -6 -10 -22 q14 4 10 22Z M20 30 q14 -8 8 -22 q-12 6 -8 22Z' : 'M20 30 V8 M20 18 l-8 -6 M20 22 l9 -7 M20 14 l6 -6'} fill={i % 2 ? '#A5A59D' : 'none'} stroke="#101010" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** A plant nursery greenhouse: the glass roof, pots on staging, a watering can. */
function Greenhouse({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 120 L350 0 L700 120" fill="none" stroke="#A5A59D" strokeWidth="6" />
        {[70, 140, 210, 280, 420, 490, 560, 630].map((gx) => (
          <path key={gx} d={`M${gx} ${gx < 350 ? 120 - gx * 0.34 : 120 - (700 - gx) * 0.34} V440`} stroke="#C8C8C0" strokeWidth="3" />
        ))}
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[30, 70, 600, 640].map((px, i) => (
            <g key={px}>
              <path d={`M${px} 380 l4 -30 h26 l4 30Z`} fill="#333333" />
              <path d={`M${px + 17} 350 q-${10 + i * 2} -20 -4 -50 M${px + 17} 350 q${12 + i} -24 2 -46`} fill="none" strokeWidth="3" />
            </g>
          ))}
          <path d="M520 380 v-30 h40 v30Z M560 360 l24 -16" fill="#F5E642" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[100px] sm:pt-[70px] sm:pb-[70px]">{children}</div>
    </div>
  );
}

function FilterPanelStage({ beat, done, showMe }: StageProps) {
  const [count, setCount] = useState<Count>('plain');
  const [shown, setShown] = useState<Shown>('hidden');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { counts: () => setCount('counts'), applied: () => setShown('chips') });
  const counting = beat === 'counts';
  const applying = beat === 'applied';
  const numbers = !counting || count === 'counts';
  const deadEnd = counting && count === 'plain';
  const panelOpen = counting;
  const showChips = !counting && (!applying || shown === 'chips');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Greenhouse>
        <div className="relative border-[5px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-2.5 py-1 font-mono text-[11px]">fernhill-nursery.example/plants</p>
          <div className={`grid ${panelOpen ? 'grid-cols-[42%_1fr] sm:grid-cols-[170px_1fr]' : 'grid-cols-1'}`}>
            {panelOpen && (
              <div className="border-r-2 border-[#101010] px-2 py-2">
                {GROUPS.map(([head, opts]) => (
                  <div key={head} className="mb-2">
                    <p className="m-0 text-[11px] font-semibold">{head}</p>
                    {opts.map(([label, n, on]) => {
                      const ticked = on || (deadEnd && head === 'Safe for pets');
                      const empty = numbers && n === 0;
                      return (
                        <p key={label} className={`m-0 mt-1 flex items-center gap-1.5 text-[11px] ${empty ? 'opacity-40' : ''}`}>
                          <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center border-[1.5px] border-[#101010] ${ticked ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                            {ticked && <Check aria-hidden="true" className="h-2.5 w-2.5" />}
                          </span>
                          {label}
                          {numbers && <span className="font-mono">({n})</span>}
                        </p>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
            <div className="min-w-0 px-2 py-2">
              {!panelOpen && (
                <p className="m-0 mb-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 border-2 border-[#101010] px-2 py-0.5 font-semibold">
                    <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" /> Narrow down
                  </span>
                  {showChips &&
                    ['Deep shade', 'Large'].map((c) => (
                      <span key={c} className="inline-flex items-center gap-0.5 rounded-full bg-[#101010] text-[#F7F7F2] pl-2 pr-1 py-0.5">
                        {c} <X aria-hidden="true" className="h-3 w-3" />
                      </span>
                    ))}
                  {showChips && <span className="underline font-semibold">Clear all</span>}
                </p>
              )}
              <p className="m-0 text-xs font-semibold">{deadEnd ? '0 plants' : `6 plants of 214`}</p>
              {deadEnd ? (
                <p className="m-0 mt-2 border-2 border-dashed border-[#A5A59D] p-3 text-xs">Nothing matches. Try removing something.</p>
              ) : (
                <ul className="m-0 mt-1.5 p-0 list-none grid grid-cols-3 gap-1.5">
                  {PLANTS.map((p, i) => (
                    <li key={p} className="border border-[#101010]">
                      <Leaf i={i} />
                      <span className="block truncate px-1 text-[10px] sm:text-[11px]">{p}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          {named && <Tag className="absolute right-3 -top-3">Counts first, choices in view</Tag>}
        </div>
      </Greenhouse>
      {counting && (
        <Toggles<Count>
          label="Each choice shows"
          options={[
            { id: 'plain', label: 'Just its name' },
            { id: 'counts', label: 'How many plants match' },
          ]}
          value={count}
          onPick={(next) => {
            setCount(next);
            if (next === 'counts') pass('counts');
            else setHint('Deep shade, large, safe for pets… and nothing. You only find out after clicking.');
          }}
        />
      )}
      {applying && (
        <Toggles<Shown>
          label="Where the chosen ones show"
          options={[
            { id: 'hidden', label: 'Only inside the closed panel' },
            { id: 'chips', label: 'Above the results, each with ×' },
          ]}
          value={shown}
          onPick={(next) => {
            setShown(next);
            if (next === 'chips') pass('chips');
            else setHint('Six plants, but why only six? The reasons are shut away in the panel.');
          }}
        />
      )}
      {(counting || applying) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const filterPanelLesson: Lesson = {
  slug: 'filter-panel',
  Stage: FilterPanelStage,
  beats: [
    {
      id: 'counts',
      step: 'Counts',
      kind: 'task',
      say: 'The nursery has 214 plants. Ines wants something big for a shady corner, safe for her cat.',
      detail: 'Decide what each choice in the side panel tells her before she clicks it.',
      replies: {
        counts: 'Each choice says how many plants it leaves. “Safe for pets (0)” is greyed out, so Ines never hits an empty page.',
        shown: 'Showing how many plants each choice leaves lets people avoid dead ends before they click.',
      },
    },
    {
      id: 'applied',
      step: 'Applied',
      kind: 'task',
      say: 'On her phone, the panel folds away. Ines sees six plants and wonders why so few.',
      detail: 'Decide where her chosen options stay visible.',
      replies: {
        chips: 'Deep shade × and Large × sit above the results. One tap removes one, and Clear all starts over.',
        shown: 'Showing each chosen option above the results, with an ×, explains the list and makes it easy to undo.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When do choices like these, with counts, help most?',
      options: [
        { label: 'Big collections people narrow down', reply: 'Yes. Shops, job boards, recipes, plants: hundreds of items and a few clear qualities.' },
        { label: 'A list of five items', reply: 'Just show all five. Narrowing down would take longer than reading.' },
        { label: 'A single product page', reply: 'There’s nothing to narrow down there.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are filters.',
    plain: 'Choices that narrow a big collection down by its qualities. Good ones show how many items each choice leaves and keep the chosen ones in view, each easy to remove.',
    alsoCalled: ['Faceted search', 'Filter panel', 'Refinements'],
    seenIn: 'The left side of any online shop, job boards like LinkedIn, and Airbnb’s “Filters” button.',
  },
  prompt:
    'Add filters to the product list: a side panel (a full-screen sheet on phones) with groups of checkboxes, each option showing its result count and disabled when it would return 0. Update results as options change, show applied filters as removable chips above the results with a “Clear all” link, keep the selection in the URL, and announce the new result count to screen readers.',
};
