import { useState, type ReactNode } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Offer = 'grid' | 'switch';
type Keep = 'reset' | 'keep';

const SOFAS = [
  ['Velvet 3-seater', '£180', '214 cm', '2 mi'],
  ['Linen 2-seater', '£95', '168 cm', '5 mi'],
  ['Leather chesterfield', '£320', '230 cm', '1 mi'],
  ['Corduroy snug', '£60', '150 cm', '8 mi'],
] as const;

function Sofa({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 60 36" className="block w-full" aria-hidden="true">
      <rect width="60" height="36" fill={['#C8C8C0', '#E8E8E2', '#A5A59D', '#C8C8C0'][i]} />
      <path d="M10 26 v-10 q0 -4 4 -4 h32 q4 0 4 4 v10Z" fill={['#F5E642', '#F7F7F2', '#333333', '#E8E8E2'][i]} stroke="#101010" strokeWidth="1.5" />
      <path d="M8 18 h6 v10 h-6Z M46 18 h6 v10 h-6Z" fill="#F7F7F2" stroke="#101010" strokeWidth="1.5" />
    </svg>
  );
}

/** A second-hand furniture warehouse: a stacked armchair, a standard lamp, a rug rolled against the wall. */
function Warehouse({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M30 370 v-60 h90 v60 M24 330 h12 M114 330 h12 M40 310 v-40 h70 v40" fill="#C8C8C0" strokeWidth="3" />
          <path d="M40 270 v-50 h70 v50" fill="#F5E642" strokeWidth="3" />
          <path d="M150 370 V220 M130 220 h40 l-8 -40 h-24Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M600 370 V230 q0 -14 14 -14 h20 q14 0 14 14 V370" fill="#333333" strokeWidth="3" />
          <path d="M600 260 h48 M600 300 h48 M600 340 h48" fill="none" stroke="#C8C8C0" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function ViewSwitcherStage({ beat, done, showMe }: StageProps) {
  const [offer, setOffer] = useState<Offer>('grid');
  const [keep, setKeep] = useState<Keep>('reset');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { offer: () => setOffer('switch'), keep: () => setKeep('keep') });
  const offering = beat === 'offer';
  const keeping = beat === 'keep';
  const hasSwitch = !offering || offer === 'switch';
  const list = offering ? offer === 'switch' : !keeping || keep === 'keep';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Warehouse>
        <div className="relative mx-auto max-w-[320px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Rehome · sofas near you · 40</span>
            {hasSwitch && (
              <span className="flex border-2 border-[#101010]">
                <span className={`flex h-5 w-6 items-center justify-center ${list ? '' : 'bg-[#101010] text-[#F7F7F2]'}`}>
                  <LayoutGrid aria-hidden="true" className="h-3 w-3" />
                </span>
                <span className={`flex h-5 w-6 items-center justify-center ${list ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                  <List aria-hidden="true" className="h-3 w-3" />
                </span>
              </span>
            )}
          </p>
          {list ? (
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr className="border-b-2 border-[#101010] text-left font-mono text-[9px] uppercase text-[#333333]">
                  <th className="py-1 pl-3 font-normal">Sofa</th>
                  <th className="font-normal">Price</th>
                  <th className="font-normal">Width</th>
                  <th className="pr-3 font-normal">Away</th>
                </tr>
              </thead>
              <tbody>
                {SOFAS.map(([name, price, width, away], i) => (
                  <tr key={name} className="border-b border-[#C8C8C0]">
                    <td className="py-1 pl-3">
                      <span className="flex items-center gap-1.5">
                        <span className="w-7 shrink-0">
                          <Sofa i={i} />
                        </span>
                        {name}
                      </span>
                    </td>
                    <td className="font-mono">{price}</td>
                    <td className={`font-mono ${width === '168 cm' || width === '150 cm' ? 'bg-[#F5E642]' : ''}`}>{width}</td>
                    <td className="pr-3 font-mono">{away}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-2.5">
              {SOFAS.map(([name, price], i) => (
                <div key={name} className="border-2 border-[#101010] text-[10px]">
                  <Sofa i={i} />
                  <p className="m-0 truncate px-1 pt-0.5 font-semibold">{name}</p>
                  <p className="m-0 px-1 pb-0.5 font-mono">{price}</p>
                </div>
              ))}
            </div>
          )}
          {keeping && <p className="m-0 px-3 py-1.5 font-mono text-[10px] text-[#333333]">Ama comes back the next evening</p>}
          {named && <Tag className="absolute right-2 -top-3">Tiles or list, remembered</Tag>}
        </div>
      </Warehouse>
      {offering && (
        <Toggles<Offer>
          label="Ama needs a sofa under 170 cm wide, close by"
          options={[
            { id: 'grid', label: 'Photo tiles only' },
            { id: 'switch', label: 'Tiles, or a list with the details' },
          ]}
          value={offer}
          onPick={(next) => {
            setOffer(next);
            if (next === 'switch') pass('switch');
            else setHint('Lovely photos. To find the width, Ama opens all 40 sofas one by one.');
          }}
        />
      )}
      {keeping && (
        <Toggles<Keep>
          label="Ama picked the list yesterday. Today the page"
          options={[
            { id: 'reset', label: 'Starts on tiles again' },
            { id: 'keep', label: 'Opens on the list' },
          ]}
          value={keep}
          onPick={(next) => {
            setKeep(next);
            if (next === 'keep') pass('keep');
            else setHint('Back to tiles, again. Every visit begins with the same click.');
          }}
        />
      )}
      {(offering || keeping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const viewSwitcherLesson: Lesson = {
  slug: 'view-switcher',
  Stage: ViewSwitcherStage,
  beats: [
    {
      id: 'offer',
      step: 'Offer',
      kind: 'task',
      say: 'Ama is looking for a second-hand sofa that fits a small alcove: under 170 cm wide and close enough to collect. There are 40 near her.',
      detail: 'Decide how the results can be shown.',
      replies: {
        switch: 'Two small buttons in the corner: tiles for browsing photos, a list for comparing price, width and distance in columns.',
        shown: 'Letting people switch between picture tiles and a detailed list suits both browsing and comparing.',
      },
    },
    {
      id: 'keep',
      step: 'Keep',
      kind: 'task',
      say: 'Ama comes back the next evening to see what’s new.',
      detail: 'Decide which view she gets.',
      replies: {
        keep: 'The list, as she left it. The page remembers how she likes to look.',
        shown: 'Remembering the last chosen view saves people repeating the same click every visit.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where is a choice between tiles and a list worth offering?',
      options: [
        { label: 'Collections people both browse and compare', reply: 'Yes. Shops, files, listings: looks and details both matter.' },
        { label: 'A list of names with nothing to look at', reply: 'There are no pictures to tile. A list is enough.' },
        { label: 'A single article', reply: 'There’s nothing to lay out differently.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a view switcher.',
    plain: 'A small pair of buttons that changes how a collection is shown, usually picture tiles or a detailed list, and remembers the choice.',
    alsoCalled: ['Layout toggle', 'Grid/list toggle', 'Display options'],
    seenIn: 'Google Drive, Finder and Windows Explorer, Etsy and Rightmove search results.',
  },
  prompt:
    'Add a view switcher to the results header: two icon buttons (grid and list) in a segmented control with aria-pressed and visible labels for screen readers. The grid shows photo tiles; the list shows a table with name, price, width and distance, sortable by column. Remember the choice in localStorage and keep the scroll position and filters when switching.',
};
