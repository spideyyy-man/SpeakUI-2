import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ScanEye } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag, stageBtn } from './kit';

type Item = 'route' | 'boards' | 'gate' | 'seat' | 'flight' | 'date' | 'group' | 'terms';
/** The figures that can lead the pass; the rest is small print on purpose. */
type Figure = 'route' | 'boards' | 'gate' | 'seat';

const LABEL: Record<Item, string> = {
  route: '',
  boards: 'Boards',
  gate: 'Gate',
  seat: 'Seat',
  flight: 'Flight',
  date: '',
  group: 'Group',
  terms: '',
};
const VALUE: Record<Item, string> = {
  route: 'London → Lisbon',
  boards: '14:35',
  gate: 'B12',
  seat: '23A',
  flight: '204',
  date: 'Sat 14 Dec',
  group: '3',
  terms: 'Gate closes 20 minutes before departure',
};
const text = (i: Item) => [LABEL[i], VALUE[i]].filter(Boolean).join(' ');
/** The flat pass: same words, every line the same size and weight, in no particular order. */
const FLAT_ORDER: Item[] = ['flight', 'seat', 'date', 'boards', 'group', 'route', 'gate', 'terms'];
const FIGURES: Figure[] = ['route', 'boards', 'gate', 'seat'];
const isFigure = (i: Item): i is Figure => (FIGURES as Item[]).includes(i);
const LEAD_HINT: Partial<Record<Item, string>> = {
  route: 'You already know where you’re going.',
  seat: 'Your seat matters once you’re on board, not at the gate.',
};

const paper = 'w-full bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]';
const seconds = (ms: number) => (ms / 1000).toFixed(1);

/** The airline strip across the top of a pass. */
function PassHead({ compact }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`${compact ? '-mx-4 -mt-4 px-4' : '-mx-5 sm:-mx-6 -mt-5 sm:-mt-6 px-5 sm:px-6'} mb-4 py-2 flex items-center justify-between bg-[#101010] text-[#F7F7F2]`}
    >
      <span className="font-display text-sm font-bold">Tagus Air</span>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5E642]">Boarding pass</span>
    </div>
  );
}

const BARS = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 3];
const BAR_X = BARS.reduce<number[]>((xs, w, i) => [...xs, i === 0 ? 0 : xs[i - 1]! + BARS[i - 1]! + 1], []);

function Barcode() {
  return (
    <svg aria-hidden="true" viewBox="0 0 87 20" preserveAspectRatio="none" className="mt-4 block w-2/3 h-6">
      {BARS.map((w, i) => (i % 2 === 0 ? <rect key={i} x={BAR_X[i]} width={w} height="20" fill="#101010" /> : null))}
    </svg>
  );
}

/** A gate window at dusk with a plane parked outside: where a boarding pass gets read in a hurry. */
function Gate({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className={`relative w-full ${wide ? 'max-w-[780px]' : 'max-w-[600px]'} pt-24 sm:pt-36`}>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[62%] overflow-hidden border-2 border-[#333333]"
        style={{ background: 'linear-gradient(180deg, #333333 0%, #1C1C1A 72%, #141413 100%)' }}
      >
        <span className="absolute left-[12%] top-[18%] w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#F5E642]/85" />
        <span className="absolute inset-x-0 bottom-[30%] h-px bg-[#A5A59D]/40" />
        <svg viewBox="0 0 240 80" className="absolute right-[5%] top-[20%] w-[38%] max-w-[250px] text-[#101010]">
          <rect x="6" y="40" width="214" height="18" rx="9" fill="currentColor" />
          <path d="M186 40 L212 4 L232 4 L222 40Z" fill="currentColor" />
          <path d="M199 27 L219 8 L226 8 L211 27Z" fill="#F5E642" />
          <path d="M84 52 L138 52 L118 76 L102 76Z" fill="currentColor" />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={30 + i * 11} y="45" width="5" height="4" rx="1.5" fill="#A5A59D" />
          ))}
        </svg>
        <div className="absolute inset-0 grid grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="border-r-4 border-[#101010] last:border-r-0" />
          ))}
        </div>
      </div>
      <p aria-hidden="true" className="absolute right-3 top-2.5 m-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">
        Terminal 2 · Departures
      </p>
      <div className="relative">{children}</div>
    </div>
  );
}

/** Every line the same: the learner has to read them one by one. */
function FlatPass({
  onTap,
  blur,
  compact,
  instant,
}: {
  onTap?: (i: Item) => void;
  blur?: boolean;
  compact?: boolean;
  instant?: boolean;
}) {
  return (
    <div
      className={`${paper} ${compact ? 'p-4' : 'p-5 sm:p-6'} ${instant ? '' : 'transition-[filter] duration-300'}`}
      style={{ filter: blur ? 'blur(5px)' : 'none' }}
    >
      <PassHead compact={compact} />
      <ul className="m-0 p-0 list-none grid grid-cols-2 gap-x-4 gap-y-2.5">
        {FLAT_ORDER.map((i) => (
          <li key={i} className={i === 'terms' ? 'col-span-2' : ''}>
            {onTap ? (
              <button
                type="button"
                onClick={() => onTap(i)}
                className="w-full text-left text-[15px] font-medium leading-snug min-h-[44px] px-1 -mx-1 hover:bg-[#E8E8E2]"
              >
                {text(i)}
              </button>
            ) : (
              <span className="block text-[15px] font-medium leading-snug">{text(i)}</span>
            )}
          </li>
        ))}
      </ul>
      <Barcode />
    </div>
  );
}

/** One line of the ordered pass. Size follows its level; `layout` lets it grow or shrink in place when the lead changes. */
function Line({
  item,
  level,
  onTap,
  tag,
}: {
  item: Item;
  /** 1 leads, 2 supports, 3 is small print. */
  level: 1 | 2 | 3;
  onTap?: (i: Item) => void;
  tag?: string;
}) {
  const label = LABEL[item];
  const big = level === 1;
  const body = (
    <motion.span layout="position" className="flex flex-col items-start">
      {label && isFigure(item) && (
        <span className={`font-mono uppercase tracking-[0.14em] ${big ? 'text-[11px]' : 'text-[10px]'} text-[#333333]`}>
          {label}
        </span>
      )}
      <motion.span
        layout
        className={`block font-display leading-[0.95] tracking-[-0.03em] ${
          big
            ? 'text-[2.5rem] sm:text-[2.9rem] font-bold'
            : level === 2
              ? item === 'route'
                ? 'text-xl font-bold'
                : 'text-lg font-semibold'
              : 'text-[13px] font-sans tracking-normal font-normal text-[#333333]'
        }`}
      >
        {label && !isFigure(item) ? `${label} ${VALUE[item]}` : VALUE[item]}
      </motion.span>
    </motion.span>
  );
  return (
    <span className="relative inline-flex items-start gap-2">
      {onTap ? (
        <button
          type="button"
          onClick={() => onTap(item)}
          aria-label={text(item)}
          className={`text-left ${level === 3 ? 'min-h-[28px]' : 'min-h-[44px]'} px-1 -mx-1 hover:bg-[#E8E8E2]`}
        >
          {body}
        </button>
      ) : (
        body
      )}
      {tag && <Tag className="self-center">{tag}</Tag>}
    </span>
  );
}

/** The same words as a real boarding pass: what you need at the gate is big, the rest steps down. */
function OrderedPass({
  lead,
  onTap,
  blur,
  compact,
  named,
  instant,
}: {
  lead: Figure[];
  onTap?: (i: Item) => void;
  blur?: boolean;
  compact?: boolean;
  named?: boolean;
  instant?: boolean;
}) {
  const level = (i: Figure) => (lead.includes(i) ? 1 : 2);
  const figures = FIGURES.filter((f) => f !== 'route');
  return (
    <div
      className={`${paper} relative ${compact ? 'p-4' : 'p-5 sm:p-6'} ${instant ? '' : 'transition-[filter] duration-300'}`}
      style={{ filter: blur ? 'blur(5px)' : 'none' }}
    >
      <PassHead compact={compact} />
      <div className="flex flex-col items-start gap-1">
        <Line item="route" level={level('route')} onTap={onTap} tag={named && lead.includes('route') ? 'Read first' : undefined} />
        <span className="flex flex-wrap gap-x-3 items-center">
          <Line item="flight" level={3} onTap={onTap} />
          <Line item="date" level={3} onTap={onTap} />
        </span>
      </div>
      {/* Perforation, with the notches cut out of the pass */}
      <div aria-hidden="true" className="relative my-4 border-t-2 border-dashed border-[#A5A59D]">
        <span className="absolute -left-7 sm:-left-8 -top-[9px] w-4 h-4 rounded-full bg-[#101010]" />
        <span className="absolute -right-7 sm:-right-8 -top-[9px] w-4 h-4 rounded-full bg-[#101010]" />
      </div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {figures.map((f) => (
          <Line key={f} item={f} level={level(f)} onTap={onTap} tag={named && f === lead[0] ? 'Read first' : undefined} />
        ))}
      </div>
      <div className="mt-4 flex flex-col items-start gap-0.5">
        <span className="inline-flex items-center gap-2">
          <Line item="group" level={3} onTap={onTap} />
          {named && <Tag>Small print</Tag>}
        </span>
        <Line item="terms" level={3} onTap={onTap} />
      </div>
      <Barcode />
    </div>
  );
}

function HierarchyStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const started = useRef(performance.now());
  const firstTime = useRef<number | null>(null);
  const [hint, setHint] = useState('');
  const [blur, setBlur] = useState(false);
  const [lead, setLead] = useState<Figure>('route');
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  // Time each search from the moment its card appears.
  useEffect(() => {
    started.current = performance.now();
    setHint('');
  }, [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'find' || beat === 'again') setHint('');
    else if (beat === 'squint') setBlur(true);
    else if (beat === 'lead') setLead('boards');
    else return;
    done('shown');
  }, [showMe, beat, done]);

  const find = (target: Item) => (i: Item) => {
    if (i !== target) {
      setHint(`That’s “${text(i)}”. Keep looking.`);
      return;
    }
    const took = performance.now() - started.current;
    setHint('');
    if (beat === 'find') {
      firstTime.current = took;
      done('found', `That took you ${seconds(took)} seconds.`);
    } else {
      const before = firstTime.current;
      done(
        'found',
        before && took < before
          ? `Found in ${seconds(took)} seconds, against ${seconds(before)} the first time.`
          : `Found in ${seconds(took)} seconds.`
      );
    }
  };

  const hintLine = (
    <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center font-semibold text-[#F5E642]">
      {hint}
    </p>
  );

  if (beat === 'find' || beat === 'again') {
    return (
      <div className="w-full flex flex-col items-center gap-4">
        <Gate>
          <div className="mx-auto max-w-[400px]">
            {beat === 'find' ? <FlatPass onTap={find('boards')} /> : <OrderedPass lead={['boards', 'gate']} onTap={find('gate')} />}
          </div>
        </Gate>
        {hintLine}
      </div>
    );
  }

  if (beat === 'squint') {
    return (
      <div className="w-full flex flex-col items-center gap-6">
        <Gate wide>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8 items-start px-2 sm:px-6">
            <figure className="m-0 space-y-3">
              <FlatPass blur={blur} compact instant={reducedMotion} />
              <figcaption className="text-sm text-[#E8E8E2] text-center">First card</figcaption>
            </figure>
            <figure className="m-0 space-y-3">
              <OrderedPass lead={['boards', 'gate']} blur={blur} compact instant={reducedMotion} />
              <figcaption className="text-sm text-[#E8E8E2] text-center">Second card</figcaption>
            </figure>
          </div>
        </Gate>
        <button
          type="button"
          aria-pressed={blur}
          onClick={() => {
            setBlur(!blur);
            if (!blur) done('squinted');
          }}
          className={`${stageBtn} ${blur ? '!bg-[#F5E642] !text-[#101010] !border-[#F5E642]' : ''}`}
        >
          <ScanEye className="w-4 h-4" />
          Squint
        </button>
      </div>
    );
  }

  // lead, and the steps after it: the learner decides what leads, and the pass recomposes around it
  const shown: Figure[] = beat === 'lead' ? [lead] : named ? [lead === 'gate' ? 'gate' : 'boards'] : [lead];
  const choose = (i: Item) => {
    if (beat !== 'lead') return;
    if (!isFigure(i)) {
      setHint('That’s small print on purpose: you look it up, you don’t scan for it.');
      return;
    }
    setLead(i);
    if (i === 'boards' || i === 'gate') {
      setHint('');
      done(i);
    } else setHint(LEAD_HINT[i] ?? '');
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <Gate>
        <div className="mx-auto max-w-[400px]">
          <OrderedPass lead={shown} onTap={beat === 'lead' ? choose : undefined} named={named} />
        </div>
      </Gate>
      {beat === 'lead' && hintLine}
    </div>
  );
}

export const visualHierarchyLesson: Lesson = {
  slug: 'visual-hierarchy',
  Stage: HierarchyStage,
  beats: [
    {
      id: 'find',
      step: 'Find',
      kind: 'task',
      say: 'You’re at the airport. When do you board?',
      detail: 'Find the boarding time on this pass and tap it.',
      replies: {
        found:
          'Every line is the same size and weight, so nothing told your eye where to go. You had to read them one by one until you hit it.',
        shown:
          'There it was, between the date and the group, looking exactly like everything else. With every line the same, the eye has to read them one by one.',
      },
    },
    {
      id: 'again',
      step: 'Again',
      kind: 'task',
      say: 'Same words, set differently. Which gate?',
      detail: 'Find the gate and tap it.',
      replies: {
        found:
          'Nothing was added or taken away. The two things you need at the airport are big and bold, the rest steps down, so your eye went straight there.',
        shown:
          'The gate is one of the two big figures. Same words as before, but the size and weight now do the reading for you.',
      },
    },
    {
      id: 'squint',
      step: 'Squint',
      kind: 'task',
      say: 'Designers check this by squinting.',
      detail: 'Press Squint to blur both cards, the way your eye does at a glance.',
      replies: {
        squinted:
          'Blurred, the first card is grey stripes with no way in. The second still shows two strong shapes, the time and the gate. Whatever survives the squint is what people see first.',
        shown:
          'Blurred, the first card is grey stripes. The second still shows the time and the gate. Whatever survives the squint is what people see first.',
      },
    },
    {
      id: 'lead',
      step: 'Lead',
      kind: 'task',
      say: 'This pass leads with the city. Should it?',
      detail: 'You’re through security and boarding is soon. Tap what this pass should lead with.',
      replies: {
        boards:
          'Now the time leads and the city steps back. Nothing else changed: you chose what matters most right now, and the size followed.',
        gate: 'Now the gate leads and the city steps back. You chose what matters most right now, and the size followed.',
        shown: 'The time leads now and the city steps back. Choose what matters most right now, and let the size follow.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called visual hierarchy.',
    plain:
      'Setting things at different sizes, weights and strengths so the eye reads them in the order you intend: the one thing people need first, then what supports it, then the small print.',
    alsoCalled: ['Information hierarchy', 'Reading order', 'Emphasis', 'Focal point'],
    seenIn: 'Boarding passes, price tags, news front pages, and any screen where one thing matters more than the rest.',
  },
  prompt:
    'Give this screen a clear visual hierarchy: decide the one thing people need first and make it the largest, boldest element; set supporting details a step smaller; and set metadata and fine print smaller again in a muted colour that still has at least 4.5:1 contrast. Blur the screen to check it: only the most important element should still stand out.',
};
