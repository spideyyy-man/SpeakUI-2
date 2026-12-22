import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Pill = 'jump' | 'fade' | 'glide';
type Open = 'swap' | 'grow';
const FILTERS = ['All', 'Unread', 'Starred', 'Sent'];
const ALBUMS = [
  { id: 'tide', title: 'Low Tide', artist: 'Maré', art: 'radial-gradient(circle at 30% 70%, #F5E642 0 24%, #333333 25%)' },
  { id: 'lamp', title: 'Lanterns', artist: 'Ana Sousa', art: 'repeating-linear-gradient(90deg, #333333 0 12px, #101010 12px 24px)' },
  { id: 'bells', title: 'Noon Bells', artist: 'The Quay', art: 'linear-gradient(#E8E8E2 0 50%, #A5A59D 50%)' },
];

function Filters({ mode, at, onPick, named }: { mode: Pill; at: string; onPick: (f: string) => void; named: boolean }) {
  return (
    <div className="relative w-full bg-[#F7F7F2] p-3 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <LayoutGroup id="mail-filters">
        <div role="tablist" aria-label="Mail" className="relative grid grid-cols-4">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={at === f}
              onClick={() => onPick(f)}
              className={`relative h-11 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5E642] ${at === f ? 'text-[#F7F7F2]' : 'text-[#101010]'}`}
            >
              <AnimatePresence initial={false}>
                {at === f && (
                  <motion.span
                    key={mode === 'fade' ? `fade-${f}` : 'pill'}
                    layoutId={mode === 'glide' ? 'pill' : undefined}
                    initial={mode === 'fade' ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    exit={mode === 'fade' ? { opacity: 0 } : { opacity: 0, transition: { duration: 0 } }}
                    transition={{ type: 'spring', stiffness: 420, damping: 36, opacity: { duration: mode === 'fade' ? 0.35 : 0 } }}
                    className="absolute inset-0 bg-[#101010]"
                  />
                )}
              </AnimatePresence>
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>
      {named && <Tag className="absolute right-3 -top-3">One highlight, moving</Tag>}
    </div>
  );
}

function Albums({ mode, open, onOpen, onClose, named }: { mode: Open; open: string | null; onOpen: (id: string) => void; onClose: () => void; named: boolean }) {
  const a = ALBUMS.find((x) => x.id === open);
  const grow = mode === 'grow';
  return (
    <div className="relative w-full h-[290px] bg-[#F7F7F2] text-[#101010] p-4 overflow-hidden shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <LayoutGroup id="albums">
        <p className="m-0 mb-3 font-display text-lg font-bold">Recently played</p>
        <div className="grid grid-cols-3 gap-3">
          {ALBUMS.map((al) => (
            <button key={al.id} type="button" aria-label={`Open ${al.title}`} onClick={() => onOpen(al.id)} className="text-left outline-none focus-visible:ring-2 focus-visible:ring-[#101010]">
              {open === al.id && grow ? (
                <span className="block aspect-square" />
              ) : (
                <motion.span layoutId={grow ? `art-${al.id}` : undefined} className="block aspect-square" style={{ background: al.art }} />
              )}
              <motion.span layoutId={grow && open !== al.id ? `title-${al.id}` : undefined} className="block mt-1.5 text-[13px] font-semibold">
                {open === al.id && grow ? ' ' : al.title}
              </motion.span>
            </button>
          ))}
        </div>
        <AnimatePresence>
          {a && (
            <motion.div
              key={a.id}
              role="dialog"
              aria-label={a.title}
              initial={grow ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={grow ? { opacity: 0, transition: { duration: 0.15 } } : { opacity: 0, transition: { duration: 0 } }}
              className="absolute inset-0 z-10 bg-[#F7F7F2] p-4 flex gap-4"
            >
              <motion.span layoutId={grow ? `art-${a.id}` : undefined} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="block w-[150px] h-[150px] shrink-0" style={{ background: a.art }} />
              <div className="flex-1 min-w-0 pt-2">
                <motion.p layoutId={grow ? `title-${a.id}` : undefined} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="m-0 font-display text-2xl font-bold">
                  {a.title}
                </motion.p>
                <p className="m-0 text-[13px] text-[#333333]">{a.artist} · 9 songs · 34 min</p>
                <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 w-10 h-10 inline-flex items-center justify-center hover:bg-[#E8E8E2] outline-none focus-visible:ring-2 focus-visible:ring-[#101010]">
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {named && <Tag className="absolute left-4 bottom-4">Same cover, grown into place</Tag>}
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}

const SLEEVES = [...ALBUMS.map((a) => a.art), '#333333', '#F5E642', '#A5A59D', 'linear-gradient(135deg, #E8E8E2 0 50%, #101010 50%)', '#1C1C1A'];

/** A record shop after hours: sleeves on the back wall, a turntable on the counter playing whatever album is open. */
function RecordShop({ playing, still, children }: { playing: string | null; still: boolean; children: ReactNode }) {
  const art = ALBUMS.find((a) => a.id === playing)?.art;
  return (
    <div className="relative w-full max-w-[720px] overflow-hidden border-2 border-[#333333] bg-[#141413] px-3 sm:px-10 pt-10">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 grid grid-cols-8 sm:grid-cols-12 gap-1.5 p-2 opacity-30">
        {Array.from({ length: 36 }, (_, i) => (
          <span key={i} className="aspect-square" style={{ background: SLEEVES[(i * 5) % SLEEVES.length] }} />
        ))}
      </div>
      <div className="relative w-full max-w-[440px] mx-auto flex flex-col gap-5">{children}</div>
      <div aria-hidden="true" className="relative mt-8 -mx-3 sm:-mx-10 h-14 sm:h-28 bg-[#262623] border-t-2 border-[#333333]">
        <div className="hidden sm:block absolute right-[7%] top-2 w-40 h-24 rounded-[6px] bg-[#101010] ring-1 ring-[#F7F7F2]/10">
          <span
            className={`absolute left-3 top-2 w-20 h-20 rounded-full bg-[repeating-radial-gradient(circle,#1C1C1A_0_2px,#262623_2px_3px)] flex items-center justify-center ${
              art && !still ? 'animate-[spin_1.8s_linear_infinite]' : ''
            }`}
          >
            <span className="w-7 h-7 rounded-full ring-2 ring-[#101010]" style={{ background: art ?? '#333333' }} />
          </span>
          <span className={`absolute right-5 top-3 w-1.5 h-16 origin-top rounded-full bg-[#A5A59D] transition-transform duration-500 ${art ? 'rotate-[28deg]' : 'rotate-0'}`} />
          <span className="absolute right-4 top-2 w-3.5 h-3.5 rounded-full bg-[#333333]" />
        </div>
      </div>
    </div>
  );
}

function SharedStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [pill, setPill] = useState<Pill>('jump');
  const [at, setAt] = useState('All');
  const [openMode, setOpenMode] = useState<Open>('swap');
  const [open, setOpen] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  // From the question on, both demos stay on screen, set the way they should be.
  const settled = named || beat === 'when';

  useEffect(() => {
    setHint('');
    setOpen(named ? 'tide' : null);
  }, [beat, named]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'pill') {
      setPill('glide');
      setAt('Starred');
    } else if (beat === 'card') {
      setOpenMode('grow');
      setOpen('lamp');
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const pickFilter = (f: string) => {
    setAt(f);
    if (beat !== 'pill') return;
    if (pill === 'glide') pass('pill', 'glided');
    else if (pill === 'fade') setHint('For a moment there are two highlights, then one. Which one is it?');
    else setHint('It teleports, so your eye has to hunt for where it went.');
  };

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <RecordShop playing={open} still={reducedMotion}>
      {(beat === 'pill' || settled) && <Filters mode={settled ? 'glide' : pill} at={named ? 'Starred' : at} onPick={pickFilter} named={named} />}
      {(beat === 'card' || settled) && (
        <Albums
          mode={settled ? 'grow' : openMode}
          open={open}
          onOpen={(id) => {
            setOpen(id);
            if (beat !== 'card') return;
            if (openMode === 'grow') pass('card', 'grew');
            else setHint('The album vanished and a new screen appeared. Did it come from the one you tapped?');
          }}
          onClose={() => setOpen(null)}
          named={named}
        />
      )}
      </RecordShop>
      {beat === 'pill' && (
        <Toggles
          label="When you pick another filter, the highlight"
          options={[
            { id: 'jump', label: 'Jumps' },
            { id: 'fade', label: 'Fades across' },
            { id: 'glide', label: 'Slides over' },
          ]}
          value={pill}
          onPick={(v) => {
            setPill(v);
            setHint('Now pick another filter.');
          }}
        />
      )}
      {beat === 'card' && (
        <Toggles
          label="Opening an album"
          options={[
            { id: 'swap', label: 'Swaps to a new screen' },
            { id: 'grow', label: 'Grows from the cover' },
          ]}
          value={openMode}
          onPick={(v) => {
            setOpenMode(v);
            setOpen(null);
            setHint('Now open an album.');
          }}
        />
      )}
      {(beat === 'pill' || beat === 'card') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const sharedLayoutLesson: Lesson = {
  slug: 'shared-layout-morph',
  Stage: SharedStage,
  beats: [
    {
      id: 'pill',
      step: 'Glide',
      kind: 'task',
      say: 'Pick a few filters. Where does the black highlight go?',
      detail: 'Choose how the highlight moves, then pick another filter.',
      replies: {
        glided: 'One highlight slid from the old filter to the new. Your eye followed it, because it never stopped being the same thing.',
        shown: 'One highlight slides from the old filter to the new, so your eye just follows it.',
      },
    },
    {
      id: 'card',
      step: 'Grow',
      kind: 'task',
      say: 'Open an album.',
      detail: 'Choose how an album opens, then open one.',
      replies: {
        grew: 'The cover you tapped grew into the big one and the title travelled with it, so you never wondered where the page came from.',
        shown: 'The cover you tap grows into the big one and its title travels with it, so the new page clearly came from it.',
      },
    },
    {
      id: 'when',
      step: 'When',
      kind: 'choice',
      say: 'When does this kind of movement help most?',
      options: [
        { label: 'When one thing moves to a new place or size', reply: 'Yes. If it’s the same thing before and after, moving it keeps your eye on it.' },
        { label: 'Between two unrelated pages', reply: 'If nothing is shared, there’s nothing to follow. A short fade or slide is enough.' },
        { label: 'On every hover', reply: 'Constant movement just distracts. Save it for when something really changes place or size.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a shared element transition.',
    plain:
      'When the same thing appears in two places, like a highlight under two tabs or a cover in a grid and on its own page, it moves and resizes from one to the other instead of vanishing and reappearing. Your eye follows it, so you never lose track.',
    alsoCalled: ['Shared layout animation', 'Layout morph', 'Magic Move', 'Hero transition', 'FLIP animation', 'layoutId'],
    seenIn: 'iOS App Store cards, Apple Music albums, Keynote’s Magic Move and the sliding tab highlights in Vercel and Linear.',
  },
  prompt:
    'Animate elements that persist across states with a shared-element transition: in Framer Motion give the moving element the same layoutId in both places (e.g. the active-tab pill and a card image/title in the grid and in the detail view) inside a LayoutGroup, or use the View Transitions API with matching view-transition-name values. Use a spring around stiffness 300–420, damping 30–36, keep text from stretching by animating the container and fading content, and under prefers-reduced-motion fall back to a quick cross-fade.',
};
