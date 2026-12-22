import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag } from './kit';

const SCALE = [4, 8, 12, 16, 24, 32, 48];
const snap = (v: number) => SCALE.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const MESSY = [21, 5, 15, 26, 23];
const CLEAN = MESSY.map(snap); // 24, 4, 16, 24, 24
const GAP_NAMES = ['above the title', 'under the title', 'above the text', 'above the button', 'under the button'];

function Gap({ px, show, onSnap, label }: { px: number; show: boolean; onSnap?: () => void; label: string }) {
  const fixed = SCALE.includes(px);
  return (
    <motion.div layout initial={false} animate={{ height: px }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} className="relative" aria-hidden={!show}>
      {show && (
        <>
          <span className={`absolute inset-0 ${fixed ? 'bg-[#F5E642]/45' : 'bg-[#F5E642]/20 [background-image:repeating-linear-gradient(45deg,rgba(16,16,16,0.12)_0_2px,transparent_2px_6px)]'}`} />
          <button
            type="button"
            onClick={onSnap}
            disabled={fixed || !onSnap}
            aria-label={fixed ? `Gap ${label}: ${px} pixels, on the scale` : `Gap ${label}: ${px} pixels. Snap it to the scale`}
            className={`absolute -right-12 top-1/2 -translate-y-1/2 min-w-[40px] h-6 px-1.5 font-mono text-[11px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#F5E642] ${
              fixed ? 'bg-[#F5E642] text-[#101010]' : 'bg-[#101010] text-[#F5E642] ring-1 ring-[#F5E642] hover:bg-[#333333]'
            }`}
          >
            {px}
          </button>
        </>
      )}
    </motion.div>
  );
}

function EventCard({ gaps, show, onSnap }: { gaps: number[]; show: boolean; onSnap?: (i: number) => void }) {
  const parts: ReactNode[] = [
    <p key="t" className="m-0 font-display text-xl font-bold leading-tight">Harbour Lights</p>,
    <p key="d" className="m-0 font-mono text-[12px] uppercase tracking-[0.12em] text-[#333333]">Sat 14 June · 21:00</p>,
    <p key="x" className="m-0 text-[14px] leading-relaxed text-[#333333]">Two hundred lanterns on the water, a brass band on the pier and late trams home.</p>,
    <span key="b" className="self-start inline-flex items-center min-h-[40px] px-4 bg-[#101010] text-[#F7F7F2] text-sm font-semibold">Get tickets</span>,
  ];
  return (
    <div className="w-[260px] px-6 flex flex-col bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      {parts.map((p, i) => (
        <Fragment key={i}>
          <Gap px={gaps[i]!} show={show} label={GAP_NAMES[i]!} onSnap={onSnap && (() => onSnap(i))} />
          {p}
        </Fragment>
      ))}
      <Gap px={gaps[4]!} show={show} label={GAP_NAMES[4]!} onSnap={onSnap && (() => onSnap(4))} />
    </div>
  );
}

const SECTIONS = [
  { h: 'Getting there', p: 'Trains run hourly from the city. The last one back leaves at 23:40.' },
  { h: 'Where to stay', p: 'Book early: the four guesthouses on the quay fill up by spring.' },
  { h: 'What to eat', p: 'Grilled sardines at noon, custard tarts at any hour.' },
];

function Article({ above, below, bands, named }: { above: number; below: number; bands: boolean; named: boolean }) {
  return (
    <article aria-label="Travel guide" className="relative w-full bg-[#F7F7F2] text-[#101010] px-6 pt-2 pb-6 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      {SECTIONS.map((s, i) => (
        <section key={s.h}>
          <div className="relative" style={{ height: i === 0 ? 16 : above }}>
            {bands && i > 0 && <span aria-hidden="true" className="absolute inset-0 bg-[#F5E642]/30" />}
            {named && i === 1 && <Tag className="absolute -right-3 top-1/2 -translate-y-1/2">{above}</Tag>}
          </div>
          <h3 className="m-0 font-display text-[17px] font-bold leading-tight">{s.h}</h3>
          <div className="relative" style={{ height: below }}>
            {bands && <span aria-hidden="true" className="absolute inset-0 bg-[#F5E642]/60" />}
            {named && i === 1 && <Tag className="absolute -right-3 top-1/2 -translate-y-1/2">{below}</Tag>}
          </div>
          <p className="m-0 text-[14px] leading-relaxed text-[#333333]">{s.p}</p>
        </section>
      ))}
    </article>
  );
}

/** The composing stone of a print shop: each page locked up in an iron chase, the shop's spacers racked beside it. */
function Stone({ rack, children }: { rack: boolean; children: ReactNode }) {
  return (
    <div
      className="relative w-full max-w-[740px] px-2 sm:px-8 pt-12 pb-10 bg-[#1C1C1A] border-2 border-[#333333] flex justify-center items-start gap-10"
      style={{ backgroundImage: 'radial-gradient(rgba(247,247,242,0.06) 1px, transparent 1px)', backgroundSize: '5px 5px' }}
    >
      <p aria-hidden="true" className="absolute left-4 top-3.5 m-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">
        Composing stone · Harbour Press
      </p>
      <div className="flex flex-wrap justify-center gap-6 sm:gap-10 min-w-0 flex-1">{children}</div>
      {rack && (
        <div aria-hidden="true" className="hidden md:flex flex-col items-start gap-2 pt-1 shrink-0">
          <p className="m-0 mb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">Spacers</p>
          {SCALE.map((s) => (
            <div key={s} className="flex items-center gap-2">
              <span className="w-14 bg-[#F5E642]" style={{ height: s }} />
              <span className="font-mono text-[11px] text-[#E8E8E2] tabular-nums">{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** An iron chase with two yellow quoins locking the page in; on phones only the page itself is shown. */
function Chase({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative sm:border-[10px] border-[#333333] bg-[#141413] sm:p-3 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.9)] ${className}`}>
      <span aria-hidden="true" className="hidden sm:block absolute -right-[10px] top-6 w-[10px] h-8 bg-[#F5E642]" />
      <span aria-hidden="true" className="hidden sm:block absolute -bottom-[10px] left-6 h-[10px] w-8 bg-[#F5E642]" />
      {children}
    </div>
  );
}

function SpacingStage({ beat, done, showMe }: StageProps) {
  const [gaps, setGaps] = useState(MESSY);
  const [above, setAbove] = useState(16);
  const [below, setBelow] = useState(16);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'snap') setGaps(CLEAN);
    else if (beat === 'rhythm') {
      setAbove(32);
      setBelow(8);
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const snapOne = (i: number) => {
    const next = gaps.map((g, j) => (j === i ? snap(g) : g));
    setGaps(next);
    const left = next.filter((g) => !SCALE.includes(g)).length;
    if (left === 0) pass('snap', 'snapped');
    else setHint(`${gaps[i]} became ${next[i]}. ${left} to go.`);
  };

  const judge = (a: number, b: number) => {
    if (b === 0) setHint('Now each heading touches its text. Give it a little room.');
    else if (a <= b) setHint('Each heading floats halfway between two paragraphs. Which one does it belong to?');
    else if (a < 2 * b) setHint('Closer. Put about twice as much space above as below.');
    else if (a < 24) setHint('The sections crowd each other. More space above.');
    else if (b > 16) setHint('There’s still a gulf between each heading and its own text.');
    else pass('rhythm', 'grouped');
  };

  return (
    <div className="w-full max-w-[740px] flex flex-col items-center gap-6">
      <Stone rack={beat !== 'spot'}>
        {beat === 'spot' && (
          <>
            <Chase>
              <EventCard gaps={MESSY} show={false} />
            </Chase>
            <Chase>
              <EventCard gaps={CLEAN} show={false} />
            </Chase>
          </>
        )}
        {(beat === 'snap' || named) && (
          <Chase>
            <div className="pr-12">
              <EventCard gaps={named ? CLEAN : gaps} show onSnap={beat === 'snap' ? snapOne : undefined} />
            </div>
          </Chase>
        )}
        {beat === 'rhythm' && (
          <Chase className="w-full max-w-[480px]">
            <Article above={above} below={below} bands named={false} />
          </Chase>
        )}
        {named && (
          <Chase className="w-full max-w-[480px]">
            <Article above={Math.max(above, 24)} below={Math.min(Math.max(below, 4), 16)} bands named />
          </Chase>
        )}
      </Stone>
      {beat === 'rhythm' && (
        <>
          <Slider
            label="Space above each heading"
            value={above}
            min={0}
            max={48}
            step={4}
            readout={`${above} px`}
            onChange={(v) => {
              setAbove(v);
              judge(v, below);
            }}
          />
          <Slider
            label="Space below each heading"
            value={below}
            min={0}
            max={48}
            step={4}
            readout={`${below} px`}
            onChange={(v) => {
              setBelow(v);
              judge(above, v);
            }}
          />
        </>
      )}
      {(beat === 'snap' || beat === 'rhythm') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const spacingScaleLesson: Lesson = {
  slug: 'spacing-scale-rhythm',
  Stage: SpacingStage,
  beats: [
    {
      id: 'spot',
      step: 'Look',
      kind: 'choice',
      say: 'Same card, twice. Which one feels calmer?',
      options: [
        { label: 'The left', reply: 'Look again at the gaps: on the left every one is a slightly different, random size. On the right they repeat.' },
        { label: 'The right', reply: 'Yes. Its gaps come from a short list of sizes and repeat, so your eye stops measuring and starts reading.' },
        { label: 'They look the same', reply: 'The words are identical, but the gaps aren’t: on the left each one is a slightly different, random size.' },
      ],
    },
    {
      id: 'snap',
      step: 'Snap',
      kind: 'task',
      say: 'These are the left card’s gaps, measured.',
      detail: 'Tap each striped gap to snap it to the nearest size on the list: 4, 8, 12, 16, 24, 32, 48.',
      replies: {
        snapped: 'Every gap now comes from the same short list. Nobody notices a 21 next to a 23, but they feel the unevenness, and the list removes it.',
        shown: 'Every gap now comes from one short list of sizes, so nothing sits a pixel or two off.',
      },
    },
    {
      id: 'rhythm',
      step: 'Rhythm',
      kind: 'task',
      say: 'Which paragraph does each heading belong to?',
      detail: 'Adjust the space around the headings until each one clearly belongs to the text below it.',
      replies: {
        grouped:
          'More space above than below ties each heading to its own text and separates it from the section before. Repeated down the page, that becomes a steady beat.',
        shown: 'Twice as much space above as below ties each heading to its own text. Repeated down the page, that becomes a steady beat.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a spacing scale.',
    plain:
      'A short, fixed list of gap sizes, usually steps of 4 or 8 pixels, used everywhere instead of whatever looks about right. Reusing the same steps gives a page a steady rhythm, and more space above a heading than below ties it to the text it introduces.',
    alsoCalled: ['8-point grid', '4px grid', 'Spacing tokens', 'Vertical rhythm', 'Space scale'],
    seenIn: 'Tailwind’s spacing classes, Material Design’s 8dp grid, Figma auto layout and every design system’s spacing tokens.',
  },
  prompt:
    'Define a spacing scale as tokens (4, 8, 12, 16, 24, 32, 48, 64px) and use only those values for padding, margin and gap; never write one-off values like 13px or 22px. Space related items with the small steps and separate groups with the large ones. For headings, use roughly twice as much space above as below (e.g. margin-top 32px, margin-bottom 8px) so each heading binds to the content it introduces, and keep line-heights on a 4px multiple so text sits on the same rhythm.',
};
