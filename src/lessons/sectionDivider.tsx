import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Edge = 'straight' | 'zigzag' | 'drip';

/** The edge between the cream section above and the dark one below, drawn in a 100-wide box. */
function edgePath(edge: Edge) {
  if (edge === 'zigzag') return `M0 0 ${Array.from({ length: 10 }, (_, i) => `L${i * 10 + 5} 100 L${i * 10 + 10} 0`).join(' ')} V0Z`;
  if (edge === 'drip') return 'M0 0 V30 Q6 30 8 48 Q10 62 13 48 Q15 30 24 32 Q30 34 32 70 Q34 86 37 70 Q39 34 50 30 Q60 28 62 54 Q64 68 67 54 Q69 30 80 32 Q86 34 88 80 Q90 96 93 80 Q95 30 100 30 V0Z';
  return 'M0 0 H100 V0Z';
}

/** A cake shop counter: a tiered cake under a glass dome, a cake stand, sprinkles. */
function CakeShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 H700 V440 H0Z" fill="#C8C8C0" />
        <path d="M0 330 H700" stroke="#101010" strokeWidth="4" />
        <g {...ink}>
          <path d="M30 330 v-50 h100 v50Z" fill="#333333" />
          <path d="M45 280 v-40 h70 v40Z" fill="#F7F7F2" />
          <path d="M60 240 v-30 h40 v30Z" fill="#F5E642" />
          <path d="M45 248 q8 10 14 0 q8 10 14 0 q8 10 14 0 q8 10 14 0 q8 10 14 0" fill="none" strokeWidth="2.5" />
          <path d="M18 330 q0 -170 62 -170 q62 0 62 170" fill="none" stroke="#A5A59D" strokeWidth="3" />
          <path d="M600 330 v-14 h-20 v-6 h80 v6 h-20 v14Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M590 304 q0 -40 40 -40 q40 0 40 40Z" fill="#F5E642" strokeWidth="2.5" />
        </g>
        {[
          [200, 360],
          [260, 390],
          [430, 370],
          [500, 400],
          [330, 410],
        ].map(([sx, sy]) => (
          <path key={sx} d={`M${sx} ${sy} l10 -4`} stroke="#101010" strokeWidth="4" strokeLinecap="round" />
        ))}
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-8 sm:pb-[120px]">{children}</div>
    </div>
  );
}

function SectionDividerStage({ beat, done, showMe }: StageProps) {
  const [edge, setEdge] = useState<Edge>('straight');
  const [depth, setDepth] = useState(100);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { shape: () => setEdge('drip'), depth: () => setDepth(30) });
  const shaping = beat === 'shape';
  const sizing = beat === 'depth';
  const shown: Edge = shaping ? edge : 'drip';
  const px = shaping ? 36 : sizing ? depth : 30;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <CakeShop>
        <div className="relative mx-auto max-w-[400px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[11px]">layers.example</p>
          <div className="px-4 pt-4 pb-3">
            <p className="m-0 font-display font-bold text-xl leading-tight">Cakes for every Saturday</p>
            <p className="m-0 mt-1 text-xs">Baked to order in Leith. Collect or we deliver.</p>
          </div>
          <div className="relative bg-[#262623] text-[#F7F7F2]">
            {px > 0 && (
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block w-full" style={{ height: px }} aria-hidden="true">
                <path d={edgePath(shown)} fill="#F7F7F2" />
              </svg>
            )}
            <div className="px-4 pb-4 pt-2">
              <p className="m-0 font-display font-bold text-lg leading-tight">This week’s cakes</p>
              <ul className="m-0 mt-2 p-0 list-none text-xs">
                {[
                  ['Lemon drizzle', '€24'],
                  ['Chocolate stout', '€30'],
                  ['Carrot and walnut', '€27'],
                ].map(([cake, price]) => (
                  <li key={cake} className="flex justify-between border-b border-[#333333] py-1">
                    <span>{cake}</span>
                    <span className="font-mono">{price}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {named && <Tag className="absolute right-2 top-1">An edge that says what we make</Tag>}
        </div>
      </CakeShop>
      {shaping && (
        <Toggles<Edge>
          label="Where cream meets chocolate"
          options={[
            { id: 'straight', label: 'A straight line' },
            { id: 'zigzag', label: 'A zigzag' },
            { id: 'drip', label: 'A drip, like icing' },
          ]}
          value={edge}
          onPick={(next) => {
            setEdge(next);
            if (next === 'drip') pass('drip');
            else if (next === 'zigzag') setHint('Sharp teeth between a cake and its price list. It reads as torn paper, or a warning.');
            else setHint('Tidy, but it could be a bank. Nothing about the page says cake yet.');
          }}
        />
      )}
      {sizing && (
        <Slider
          label="How far the icing drips"
          value={depth}
          min={0}
          max={120}
          step={10}
          readout={`${depth} px`}
          onChange={(next) => {
            setDepth(next);
            if (next >= 20 && next <= 50) pass('soft');
            else if (next > 50) setHint('The drips hang halfway down the menu. The edge has become the main event.');
            else setHint('Too small to read as a drip. It looks like a rendering glitch.');
          }}
        />
      )}
      {(shaping || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const sectionDividerLesson: Lesson = {
  slug: 'section-divider',
  Stage: SectionDividerStage,
  beats: [
    {
      id: 'shape',
      step: 'Shape',
      kind: 'task',
      say: 'Layers, a cake shop, has a cream welcome and a chocolate-dark menu stacked on its home page.',
      detail: 'Pick the edge where the two meet.',
      replies: {
        drip: 'Cream icing drips into the chocolate. One edge, and the whole page tastes of cake.',
        shown: 'An edge shaped like dripping icing echoes what the shop makes, and leads the eye down to the menu.',
      },
    },
    {
      id: 'depth',
      step: 'Depth',
      kind: 'task',
      say: 'Now set how far the drips reach.',
      detail: 'Enough to see, not so much that it covers the menu.',
      replies: {
        soft: 'Short drips, clearly icing, and the menu heading sits clear below them.',
        shown: 'About 20 to 50 pixels reads as icing without crowding the menu.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a shaped edge between sections belong?',
      options: [
        { label: 'Between big sections of a playful home page', reply: 'Yes. One or two shaped edges give a long page rhythm and personality.' },
        { label: 'Between the rows of a table', reply: 'Rows need quiet hairlines. Shapes there would be noise.' },
        { label: 'Between every paragraph', reply: 'Then it’s wallpaper. Keep it for the big moments.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a section divider.',
    plain: 'A shaped edge, like a wave, slant or drip, where one big section of a page meets the next. It adds rhythm and character when it’s small and fits the brand.',
    alsoCalled: ['Shape divider', 'Wave divider', 'SVG separator'],
    seenIn: 'Stripe’s slanted sections, Squarespace and Elementor templates, and home pages for food and children’s brands.',
  },
  prompt:
    'Add a section divider between the hero and the menu: an inline SVG at the top of the dark section, full width with preserveAspectRatio="none", filled with the colour of the section above, drawn as a soft icing drip about 32px tall (24px on phones). Mark it aria-hidden, keep it out of the tab order, make sure it never overlaps the heading below, and use it at most twice on the page.',
};
