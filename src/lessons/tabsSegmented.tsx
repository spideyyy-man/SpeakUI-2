import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag } from './kit';

type Section = 'Ingredients' | 'Method' | 'Notes';
const SECTIONS: Section[] = ['Ingredients', 'Method', 'Notes'];
// Values in [brackets] are tappable, so the learner can say "found it".
const CONTENT: Record<Section, string[]> = {
  Ingredients: ['[200 g] plain flour', '[150 g] caster sugar', '[3] eggs', '[2] lemons, zest and juice', '[120 ml] olive oil', 'A pinch of salt'],
  Method: [
    'Line a [20 cm] tin with baking paper.',
    'Whisk the eggs and sugar for [3 min] until pale.',
    'Fold in the flour, salt, zest and juice, then the oil.',
    'Pour into the tin and bake at [180 °C] for [40 min], until a skewer comes out clean.',
  ],
  Notes: ['Cuts into [8 slices].', 'Keeps for [4 days] in a tin.', 'In winter, swap the lemons for oranges.'],
};
const VIEWS = ['Day', 'Week', 'Month'] as const;

function Line({ text, onValue }: { text: string; onValue: (v: string) => void }) {
  const parts = text.split(/\[([^\]]+)\]/);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <button
            key={i}
            type="button"
            onClick={() => onValue(p)}
            className="mx-px px-1 bg-[#E8E8E2] font-semibold hover:bg-[#F5E642] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]"
          >
            {p}
          </button>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

function SectionBody({ s, onValue }: { s: Section; onValue: (v: string) => void }) {
  return (
    <ul className="m-0 p-0 list-none space-y-2.5 text-[14px] leading-snug">
      {CONTENT[s].map((t, i) => (
        <li key={t} className="flex gap-3">
          {s === 'Method' && <span className="font-mono text-[12px] text-[#333333] pt-0.5">{i + 1}</span>}
          <span>
            <Line text={t} onValue={onValue} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function RecipeTabs({
  tab,
  onTab,
  onValue,
  named,
}: {
  tab: Section;
  onTab: (s: Section, viaKeys: boolean) => void;
  onValue: (v: string) => void;
  named: boolean;
}) {
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = SECTIONS.length;
    const j = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    refs.current[j]?.focus();
    onTab(SECTIONS[j]!, true);
  };
  return (
    <div>
      <div role="tablist" aria-label="Recipe" className="relative flex border-b border-[#101010]/15">
        {SECTIONS.map((s, i) => (
          <button
            key={s}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={tab === s}
            aria-controls={`${base}-p`}
            tabIndex={tab === s ? 0 : -1}
            onClick={() => onTab(s, false)}
            onKeyDown={(e) => onKey(e, i)}
            className={`relative px-3 min-h-[44px] text-sm outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642] ${
              tab === s ? 'font-semibold text-[#101010]' : 'text-[#333333] hover:bg-[#E8E8E2]'
            }`}
          >
            {s}
            {tab === s && <span aria-hidden="true" className="absolute inset-x-2 -bottom-px h-[3px] bg-[#101010]" />}
          </button>
        ))}
        {named && <Tag className="absolute right-0 top-1/2 -translate-y-1/2">Tabs</Tag>}
      </div>
      <div role="tabpanel" id={`${base}-p`} aria-labelledby={`${base}-t${SECTIONS.indexOf(tab)}`} className="relative pt-4 min-h-[220px]">
        <SectionBody s={tab} onValue={onValue} />
        {named && <Tag className="absolute right-0 bottom-0">Panel</Tag>}
      </div>
    </div>
  );
}

function TabsStage({ beat, done, showMe }: StageProps) {
  const [tab, setTab] = useState<Section>('Ingredients');
  const [view, setView] = useState<(typeof VIEWS)[number]>('Week');
  const [hint, setHint] = useState('');
  const started = useRef(Date.now());
  const firstSecs = useRef(0);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    setTab('Ingredients');
    started.current = Date.now();
  }, [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'switch' || beat === 'keys') setTab('Notes');
    if (beat === 'find' || beat === 'switch' || beat === 'keys') done('shown');
  }, [showMe, beat, done]);

  const secs = () => Math.max(1, Math.round((Date.now() - started.current) / 1000));
  const onValue = (v: string) => {
    if (beat === 'find') {
      if (v !== '180 °C') return setHint('Not that one. Keep looking for the oven.');
      setHint('');
      firstSecs.current = secs();
      done('found', `That took you ${firstSecs.current} seconds.`);
    } else if (beat === 'switch') {
      if (v !== '8 slices') return setHint('Not that one. How many slices does it make?');
      setHint('');
      const s = secs();
      done('found', firstSecs.current ? `${s} seconds this time; the long version took ${firstSecs.current}.` : `That took you ${s} seconds.`);
    }
  };
  const onTab = (s: Section, viaKeys: boolean) => {
    setTab(s);
    if (beat === 'keys' && viaKeys && s === 'Notes') done('keys');
  };

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-6">
      {/* A kitchen: tiled wall, the recipe on a tablet propped on its stand, lemons and the finished cake on the counter */}
      <div
        className="relative w-full overflow-hidden border-2 border-[#333333] bg-[#1C1C1A]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cpath d='M0 0H64M0 32H64M0 0V32M32 32V64' stroke='%23333333' stroke-width='3' fill='none'/%3E%3C/svg%3E\")",
        }}
      >
        <div className="relative flex flex-col items-center px-3 sm:px-6 pt-6 sm:pt-8">
          <div className="w-full max-w-[440px] p-2 sm:p-2.5 rounded-[22px] bg-[#101010] ring-1 ring-[#F7F7F2]/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.95)]">
      <div className="w-full rounded-[14px] bg-[#F7F7F2] text-[#101010] p-5">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Recipe</p>
        <p className="m-0 mt-1 font-display text-2xl font-bold tracking-[-0.02em]">Lemon olive oil cake</p>
        {beat === 'find' ? (
          <div tabIndex={0} aria-label="Whole recipe" className="mt-4 h-[260px] overflow-y-auto overscroll-contain pr-2 space-y-5 outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]">
            {SECTIONS.map((s) => (
              <section key={s}>
                <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">{s}</p>
                <SectionBody s={s} onValue={onValue} />
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-3">
            <RecipeTabs tab={tab} onTab={onTab} onValue={onValue} named={named} />
          </div>
        )}
      </div>
          </div>
          <span aria-hidden="true" className="block w-36 h-5 bg-[#333333] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
        </div>
        <svg aria-hidden="true" viewBox="0 0 720 70" preserveAspectRatio="xMidYMax meet" className="relative block w-full -mt-px">
          <ellipse cx="96" cy="44" rx="26" ry="18" fill="#F5E642" />
          <ellipse cx="136" cy="48" rx="22" ry="15" fill="#F5E642" />
          <path d="M100 26 q10 -12 22 -6 q-10 8 -22 6Z" fill="#A5A59D" />
          <rect x="560" y="18" width="92" height="34" rx="6" fill="#E8E8E2" />
          <rect x="560" y="18" width="92" height="9" rx="4" fill="#F5E642" />
          <rect x="598" y="52" width="16" height="6" fill="#A5A59D" />
          <rect x="580" y="56" width="56" height="4" fill="#A5A59D" />
          <rect x="0" y="60" width="720" height="10" fill="#A5A59D" />
        </svg>
      </div>

      {named && (
        <div className="flex flex-col items-center gap-2">
          <div role="group" aria-label="Calendar view" className="inline-flex p-1 bg-[#333333]">
            {VIEWS.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`px-4 min-h-[40px] text-sm font-semibold transition-colors ${view === v ? 'bg-[#F5E642] text-[#101010]' : 'text-[#F7F7F2] hover:bg-[#F7F7F2]/10'}`}
              >
                {v}
              </button>
            ))}
          </div>
          <Tag>Segmented control</Tag>
        </div>
      )}
      {(beat === 'find' || beat === 'switch') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const tabsSegmentedLesson: Lesson = {
  slug: 'tabs-segmented-control',
  Stage: TabsStage,
  beats: [
    {
      id: 'find',
      step: 'Find',
      kind: 'task',
      say: 'How hot should the oven be?',
      detail: 'Find the oven temperature in this recipe and tap it.',
      replies: {
        found: 'It was near the end, so you scrolled past the ingredients and most of the method to reach it.',
        shown: 'It sits near the end of the method, so you have to scroll past nearly the whole recipe to reach it.',
      },
    },
    {
      id: 'switch',
      step: 'Switch',
      kind: 'task',
      say: 'Same recipe, split into three. How many slices does it make?',
      detail: 'Find the number of slices and tap it.',
      replies: {
        found:
          'One tap swapped what the card shows, and nothing else on it moved. The three labels told you what else was there without showing it all at once.',
        shown:
          'Notes holds it. One tap swaps what the card shows while everything else stays put, and the labels tell you what else is there.',
      },
    },
    {
      id: 'keys',
      step: 'Keys',
      kind: 'task',
      say: 'Now without a mouse.',
      detail: 'Click Ingredients, then use the arrow keys to reach Notes.',
      replies: {
        keys: 'The arrow keys move along the row and swap the content as you go, and one press of Tab takes you past the row into the content.',
        shown: 'The arrow keys move along the row and swap the content as you go; one press of Tab takes you past the row into the content.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are called tabs.',
    plain:
      'A row of labels that swap what one panel shows, without leaving the page, so related content shares one place. When the choices change how the same thing is shown, like Day, Week and Month, the compact version is called a segmented control.',
    alsoCalled: ['Tab bar', 'Segmented control', 'Toggle group', 'View switcher'],
    seenIn: 'Product pages (Details, Sizes, Reviews), settings screens, and calendar and map views.',
  },
  prompt:
    'Use tabs to switch between 2 to 6 related panels in the same place: a role="tablist" with an aria-label, role="tab" buttons with aria-selected and aria-controls, and one role="tabpanel" labelled by its tab. Use a roving tabindex so Tab enters the row once and Arrow Left/Right, Home and End move between tabs; mark the selected tab with a 2 to 3px bar or a filled pill, and keep the panel height stable when switching. To change how the same content is shown (Day/Week/Month, Map/List), use a segmented control instead: a compact group of 2 to 5 equal buttons with aria-pressed.',
};
