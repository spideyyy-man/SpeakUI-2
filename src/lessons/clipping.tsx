import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, stageBtn } from './kit';

type Edge = 'cut' | 'wrap' | 'fade';
type Arrive = 'fade' | 'slide' | 'uncover';
const TOPICS = ['Design', 'Motion', 'Typography', 'Colour', 'Layout', 'Accessibility', 'Research', 'Writing', 'Sound', 'Code'];
const ART = 'radial-gradient(circle at 72% 32%, #F5E642 0 13%, transparent 14%), linear-gradient(180deg, #E8E8E2 0 56%, #A5A59D 56% 72%, #333333 72%)';

function Topics({ edge, named }: { edge: Edge; named: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ left: false, right: true });
  const measure = () => {
    const el = row.current;
    if (!el) return;
    setEnds({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  useEffect(measure, [edge]);
  const fade =
    edge === 'fade'
      ? `linear-gradient(to right, transparent 0, #000 ${ends.left ? 40 : 0}px, #000 calc(100% - ${ends.right ? 56 : 0}px), transparent 100%)`
      : undefined;
  return (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] p-4 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <p className="m-0 mb-3 font-display text-lg font-bold">Browse by topic</p>
      <div
        ref={row}
        role="region"
        aria-label="Topics"
        tabIndex={edge === 'wrap' ? undefined : 0}
        onScroll={measure}
        className={`flex gap-2 outline-none focus-visible:ring-2 focus-visible:ring-[#101010] ${edge === 'wrap' ? 'flex-wrap' : 'overflow-x-auto [scrollbar-width:none]'}`}
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        {TOPICS.map((t, i) => (
          <span key={t} className={`shrink-0 inline-flex items-center h-10 px-4 border text-[14px] font-semibold ${i === 0 ? 'bg-[#101010] text-[#F7F7F2] border-[#101010]' : 'border-[#101010]/30'}`}>
            {t}
          </span>
        ))}
      </div>
      <p className="m-0 mt-3 text-[13px] text-[#333333]">128 lessons, newest first.</p>
      {named && <Tag className="absolute right-3 -top-3">Fades: more this way</Tag>}
    </div>
  );
}

function Photo({ arrive, play, still, named }: { arrive: Arrive; play: number; still: boolean; named: boolean }) {
  const t = still ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] as const };
  const from = arrive === 'fade' ? { opacity: 0 } : arrive === 'slide' ? { x: '-100%' } : { clipPath: 'inset(0 100% 0 0)' };
  const to = arrive === 'fade' ? { opacity: 1 } : arrive === 'slide' ? { x: '0%' } : { clipPath: 'inset(0 0% 0 0)' };
  return (
    <div className="relative w-full bg-[#F7F7F2] text-[#101010] p-4 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <div className="relative h-[190px] overflow-hidden bg-[#E8E8E2]">
        <motion.div key={`${arrive}-${play}`} role="img" aria-label="Autumn collection photo" className="absolute inset-0" style={{ background: ART }} initial={named ? false : from} animate={to} transition={t} />
      </div>
      <p className="m-0 mt-3 font-display text-lg font-bold">New season</p>
      <p className="m-0 text-[13px] text-[#333333]">24 pieces, made in Porto.</p>
      {named && <Tag className="absolute right-3 top-[200px]">Uncovered by a moving edge</Tag>}
    </div>
  );
}

const FOLDS = 'repeating-linear-gradient(90deg, #333333 0 14px, #1C1C1A 14px 28px)';

/** A small theatre: curtains tied back either side, a valance with a yellow trim, footlights along the stage. */
function Theatre({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[720px] overflow-hidden border-2 border-[#333333] bg-[#141413] pt-16 flex flex-col items-center">
      <div aria-hidden="true">
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,rgba(245,230,66,0.12),transparent_70%)]" />
        <span className="hidden sm:block absolute left-0 top-0 bottom-0 w-[17%] [clip-path:polygon(0_0,100%_0,55%_58%,85%_100%,0_100%)]" style={{ background: FOLDS }} />
        <span className="hidden sm:block absolute right-0 top-0 bottom-0 w-[17%] [clip-path:polygon(0_0,100%_0,100%_100%,15%_100%,45%_58%)]" style={{ background: FOLDS }} />
        <span className="absolute inset-x-0 top-0 h-10 border-b-4 border-[#F5E642]/70" style={{ background: FOLDS }} />
      </div>
      <div className="relative w-full max-w-[420px] px-3 flex flex-col gap-6">{children}</div>
      <div aria-hidden="true" className="relative mt-10 self-stretch h-12 bg-[#262623] border-t-4 border-[#333333] flex justify-around px-[10%]">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="-mt-2 w-3 h-1.5 rounded-full bg-[#F5E642] shadow-[0_-4px_14px_3px_rgba(245,230,66,0.35)]" />
        ))}
      </div>
    </div>
  );
}

function ClipStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [edge, setEdge] = useState<Edge>('cut');
  const [arrive, setArrive] = useState<Arrive>('fade');
  const [play, setPlay] = useState(0);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const settled = named || beat === 'which';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'edge') setEdge('fade');
    else if (beat === 'reveal') {
      setArrive('uncover');
      setPlay((p) => p + 1);
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <Theatre>
        {(beat === 'edge' || settled) && <Topics edge={settled ? 'fade' : edge} named={named} />}
        {(beat === 'reveal' || settled) && <Photo arrive={settled ? 'uncover' : arrive} play={play} still={reducedMotion} named={named} />}
      </Theatre>
      {beat === 'edge' && (
        <Toggles
          label="At the right edge, the row"
          options={[
            { id: 'cut', label: 'Cuts off' },
            { id: 'wrap', label: 'Wraps onto more lines' },
            { id: 'fade', label: 'Fades out' },
          ]}
          value={edge}
          onPick={(v) => {
            setEdge(v);
            if (v === 'fade') pass('edge', 'faded');
            else if (v === 'wrap') setHint('Now it’s rows of buttons pushing the page down. On a phone that’s half the screen.');
            else setHint('Half a button, sliced off: is that a bug, or is there more?');
          }}
        />
      )}
      {beat === 'reveal' && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Toggles
            label="The new photo arrives by"
            options={[
              { id: 'fade', label: 'Fading in' },
              { id: 'slide', label: 'Sliding in' },
              { id: 'uncover', label: 'Being uncovered' },
            ]}
            value={arrive}
            onPick={(v) => {
              setArrive(v);
              setPlay((p) => p + 1);
              if (v === 'uncover') pass('reveal', 'wiped');
              else if (v === 'fade') setHint('Soft all over: for a moment the whole photo is a ghost.');
              else setHint('The whole photo travelled in from outside, dragging its edge across the page.');
            }}
          />
          <button type="button" onClick={() => setPlay((p) => p + 1)} className={stageBtn}>
            <RotateCcw className="w-4 h-4" aria-hidden="true" /> Again
          </button>
        </div>
      )}
      {(beat === 'edge' || beat === 'reveal') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const clippingLesson: Lesson = {
  slug: 'clipping-image-masking',
  Stage: ClipStage,
  beats: [
    {
      id: 'edge',
      step: 'Edge',
      kind: 'task',
      say: 'There are more topics than fit across this card.',
      detail: 'Decide what happens where the row meets the edge.',
      replies: {
        faded: 'The row dissolves into the card, which says “there’s more this way” without slicing a button in half. Scroll it: the fade follows whichever side has more.',
        shown: 'The row dissolves into the card: “there’s more this way”, without a sliced button. The fade follows whichever side has more.',
      },
    },
    {
      id: 'reveal',
      step: 'Reveal',
      kind: 'task',
      say: 'A new photo arrives on the page.',
      detail: 'Choose how it appears, and keep its edge crisp.',
      replies: {
        wiped: 'The photo stays still while a crisp edge uncovers it, like a curtain opening. Only the edge moves.',
        shown: 'The photo stays still while a crisp edge uncovers it, like a curtain opening.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'A wide chart is cut off at the edge of its box. What helps the reader?',
      options: [
        { label: 'Fade the edge and let it scroll', reply: 'Yes. The fade says there’s more, and scrolling gets them there.' },
        { label: 'Shrink it until it fits', reply: 'Then its labels get too small to read. Fade the edge and let it scroll.' },
        { label: 'Let it spill past the box', reply: 'It runs into whatever sits next to it. Fade the edge and let it scroll.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are fade masks and clipping paths.',
    plain:
      'A fade mask lets content dissolve into the background at an edge, so a row that doesn’t fit says “there’s more” instead of looking broken. A clipping path cuts content to a crisp shape, a circle, a slant, or a rectangle that grows to uncover a picture.',
    alsoCalled: ['Edge fade', 'Overflow fade', 'mask-image', 'clip-path', 'Wipe reveal', 'Scroll shadow'],
    seenIn: 'The scrolling topic and tab rows in the App Store, YouTube and Spotify, and the photo wipes on Apple and editorial sites.',
  },
  prompt:
    'For horizontally scrolling rows (chips, tabs, wide tables or diagrams), keep overflow-x:auto and add an edge fade with mask-image: linear-gradient(to right, transparent, #000 40px, #000 calc(100% - 56px), transparent), toggling each side’s fade on scroll so it only shows where more content exists; keep the region keyboard-focusable. For image reveals, animate clip-path from inset(0 100% 0 0) to inset(0 0 0 0) over ~0.8s with an ease-in-out curve instead of sliding the image, use clip-path: circle()/polygon() for crisp shapes, and show the final state immediately under prefers-reduced-motion.',
};
