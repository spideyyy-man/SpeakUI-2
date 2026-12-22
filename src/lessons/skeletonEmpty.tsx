import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FolderPlus, RotateCw } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, stageBtn } from './kit';

type Wait = 'spin' | 'shape';
type Empty = 'bare' | 'picture' | 'guide';
const LOAD_MS = 1400;
const POSTS = [
  { who: 'Inês Moura', what: 'Pinned three lantern sketches to Harbour Lights.' },
  { who: 'Rui Alves', what: 'Commented: “Can the ferry poster go bigger?”' },
  { who: 'Ana Sousa', what: 'Uploaded 14 photos from the pier.' },
];

const shimmer = 'linear-gradient(90deg, #E8E8E2 0%, #F7F7F2 50%, #E8E8E2 100%)';

function Bone({ className }: { className: string }) {
  return (
    <motion.span
      aria-hidden="true"
      className={`block ${className}`}
      style={{ background: shimmer, backgroundSize: '200% 100%' }}
      animate={{ backgroundPosition: ['100% 0', '-100% 0'] }}
      transition={{ duration: 1.4, ease: 'linear', repeat: Infinity }}
    />
  );
}

function Row({ children }: { children: ReactNode }) {
  return <li className="flex items-center gap-3 h-[66px] px-4 border-t border-[#101010]/10 first:border-t-0">{children}</li>;
}

function Feed({ wait, loading, named }: { wait: Wait; loading: boolean; named: boolean }) {
  return (
    <div className="relative w-full h-[330px] overflow-hidden bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <p className="m-0 px-4 pt-4 pb-2 font-display text-lg font-bold">Activity</p>
      <div aria-busy={loading} aria-label="Activity" role="region">
        {loading && wait === 'spin' ? (
          <div className="h-14 flex items-center justify-center">
            <span aria-hidden="true" className="w-6 h-6 rounded-full border-[3px] border-[#101010]/15 border-t-[#101010] animate-spin" />
          </div>
        ) : (
          <ul className="m-0 p-0 list-none">
            {POSTS.map((p) => (
              <Row key={p.who}>
                {loading ? (
                  <>
                    <Bone className="w-9 h-9 rounded-full shrink-0" />
                    <span className="flex-1 flex flex-col gap-2">
                      <Bone className="h-3 w-24" />
                      <Bone className="h-3 w-[85%]" />
                    </span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true" className="w-9 h-9 rounded-full shrink-0 bg-[#101010] text-[#F5E642] text-[12px] font-bold flex items-center justify-center">
                      {p.who.split(' ').map((w) => w[0]).join('')}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[14px] font-semibold">{p.who}</span>
                      <span className="block text-[12px] text-[#333333] truncate">{p.what}</span>
                    </span>
                  </>
                )}
              </Row>
            ))}
          </ul>
        )}
      </div>
      <p className="m-0 mx-4 mt-2 pt-3 border-t border-[#101010]/10 text-[12px] text-[#333333] flex items-center justify-between">
        You’re all caught up
        <span className="font-semibold text-[#101010]">Mark all read</span>
      </p>
      {named && <Tag className="absolute right-3 top-3">Shapes of what’s coming</Tag>}
    </div>
  );
}

function Projects({ empty, made, onCreate, named }: { empty: Empty; made: boolean; onCreate: () => void; named: boolean }) {
  return (
    <div className="relative w-full h-[300px] bg-[#F7F7F2] text-[#101010] flex flex-col shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <p className="m-0 px-4 pt-4 pb-2 font-display text-lg font-bold">Projects</p>
      {made ? (
        <motion.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="m-0 p-0 list-none">
          <Row>
            <span aria-hidden="true" className="w-9 h-9 shrink-0 bg-[#F5E642]" />
            <span>
              <span className="block text-[14px] font-semibold">Untitled project</span>
              <span className="block text-[12px] text-[#333333]">Created just now</span>
            </span>
          </Row>
        </motion.ul>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 px-8 text-center">
          {empty === 'bare' && <p className="m-0 font-mono text-[12px] text-[#A5A59D]">No data</p>}
          {empty !== 'bare' && (
            <span aria-hidden="true" className="relative w-16 h-12 mb-1">
              <span className="absolute inset-x-2 top-0 h-3 bg-[#E8E8E2]" />
              <span className="absolute inset-0 top-2 border-2 border-[#101010] bg-[#F5E642]" />
            </span>
          )}
          {empty === 'guide' && (
            <>
              <p className="m-0 font-display text-[17px] font-bold">No projects yet</p>
              <p className="m-0 text-[13px] text-[#333333] max-w-[30ch]">A project keeps the brief, files and feedback for one piece of work together.</p>
              <button type="button" onClick={onCreate} className="mt-2 inline-flex items-center gap-2 min-h-[44px] px-4 bg-[#101010] text-[#F7F7F2] text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-[#F5E642]">
                <FolderPlus className="w-4 h-4" aria-hidden="true" />
                New project
              </button>
            </>
          )}
        </div>
      )}
      {named && <Tag className="absolute right-3 top-3">Says what, then how</Tag>}
    </div>
  );
}

function Box({ className, label }: { className: string; label?: string }) {
  return (
    <div className={`absolute bg-[#A5A59D] ${className}`}>
      <span className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#E8E8E2]/45" />
      {label && (
        <span className="absolute left-2 bottom-2 px-1.5 py-0.5 bg-[#F7F7F2] font-mono text-[9px] uppercase tracking-[0.12em] text-[#101010]">{label}</span>
      )}
    </div>
  );
}

/** Moving day at the new studio: the screen propped up among packing boxes, nothing unpacked yet. */
function MovingDay({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[720px] overflow-hidden border-2 border-[#333333] bg-[#1C1C1A] px-3 sm:px-10 pt-10 flex justify-center">
      <div aria-hidden="true">
        <span className="absolute inset-x-0 bottom-0 h-16 bg-[#141413] bg-[repeating-linear-gradient(90deg,transparent_0_90px,#101010_90px_92px)]" />
        <div className="hidden sm:block">
          <Box className="left-[3%] bottom-10 w-36 h-28" label="Studio · fragile" />
          <Box className="left-[6%] bottom-[152px] w-28 h-20 !bg-[#C8C8C0]" />
          <Box className="right-[3%] bottom-10 w-32 h-32" label="Books" />
          <span className="absolute right-[3%] bottom-[168px] w-16 h-6 origin-bottom-left -skew-x-[30deg] bg-[#C8C8C0]" />
          <span className="absolute right-[calc(3%+64px)] bottom-[168px] w-16 h-6 origin-bottom-right skew-x-[30deg] bg-[#C8C8C0]" />
        </div>
      </div>
      <div className="relative z-10 w-full max-w-[400px] mb-10 p-2.5 rounded-[26px] bg-[#101010] ring-1 ring-[#F7F7F2]/15 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)]">
        <div className="rounded-[18px] overflow-hidden bg-[#E8E8E2] flex flex-col gap-2">{children}</div>
      </div>
    </div>
  );
}

function SkeletonStage({ beat, done, showMe }: StageProps) {
  const [wait, setWait] = useState<Wait>('spin');
  const [loading, setLoading] = useState(false);
  const [empty, setEmpty] = useState<Empty>('bare');
  const [made, setMade] = useState(false);
  const [hint, setHint] = useState('');
  const timer = useRef(0);
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  const load = (w: Wait) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      if (w === 'shape') pass('jump', 'shapes');
      else setHint('Watch “Mark all read”: it jumped down the moment the posts arrived.');
    }, LOAD_MS);
  };

  useEffect(() => {
    setHint('');
    if (beat === 'jump') load('spin');
    if (beat === 'empty') setMade(false);
    return () => clearTimeout(timer.current);
    // Only a new beat starts a load; `load` itself is recreated every render.
  }, [beat]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'jump') {
      setWait('shape');
      load('shape');
      passed.current.add('jump');
    } else if (beat === 'empty') {
      setEmpty('guide');
      setMade(true);
    } else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[720px] flex flex-col items-center gap-5">
      <MovingDay>
        {(beat === 'jump' || beat === 'when' || named) && <Feed wait={named ? 'shape' : wait} loading={named || loading} named={named} />}
        {(beat === 'empty' || named) && (
          <Projects
            empty={named ? 'guide' : empty}
            made={!named && made}
            onCreate={() => {
              setMade(true);
              pass('empty', 'created');
            }}
            named={named}
          />
        )}
      </MovingDay>
      {beat === 'jump' && (
        <div className="flex flex-col items-center gap-3">
          <Toggles
            label="While posts load, show"
            options={[
              { id: 'spin', label: 'A spinner' },
              { id: 'shape', label: 'Grey shapes of the posts' },
            ]}
            value={wait}
            onPick={(w) => {
              setWait(w);
              setHint('');
              load(w);
            }}
          />
          <button type="button" onClick={() => load(wait)} className={stageBtn}>
            <RotateCw className="w-4 h-4" aria-hidden="true" /> Load again
          </button>
        </div>
      )}
      {beat === 'empty' && !made && (
        <Toggles
          label="With no projects yet, show"
          options={[
            { id: 'bare', label: '“No data”' },
            { id: 'picture', label: 'A picture' },
            { id: 'guide', label: 'What goes here, and a way to start' },
          ]}
          value={empty}
          onPick={(v) => {
            setEmpty(v);
            setHint(v === 'bare' ? 'Is it broken, or just empty? And what now?' : v === 'picture' ? 'Friendlier, but what goes here, and how do you start?' : 'Now start your first project.');
          }}
        />
      )}
      {(beat === 'jump' || beat === 'empty') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const skeletonEmptyLesson: Lesson = {
  slug: 'skeleton-empty-state',
  Stage: SkeletonStage,
  beats: [
    {
      id: 'jump',
      step: 'Load',
      kind: 'task',
      say: 'Watch the bottom line while this feed loads.',
      detail: 'Change what shows while the posts load, so nothing jumps when they arrive.',
      replies: {
        shapes: 'Grey shapes the size of the posts held their places, so when the real ones arrived nothing moved, and it felt quicker too.',
        shown: 'Grey shapes the size of the posts hold their places, so nothing moves when the real ones arrive.',
      },
    },
    {
      id: 'empty',
      step: 'Empty',
      kind: 'task',
      say: 'A new teammate opens Projects for the first time.',
      detail: 'Choose what an empty page shows, then start their first project.',
      replies: {
        created: 'An empty page is often the first thing someone sees. Saying what belongs there and offering the first step turns “nothing here” into “start here”.',
        shown: 'Say what belongs there and offer the first step: “nothing here” becomes “start here”.',
      },
    },
    {
      id: 'when',
      step: 'When',
      kind: 'choice',
      say: 'When do grey shapes beat a spinner?',
      options: [
        { label: 'Loading a page whose layout you already know', reply: 'Yes. When you know what’s coming, draw its outline so the page doesn’t jump when it fills in.' },
        { label: 'Saving a form', reply: 'Nothing new appears when you save, so a small spinner in the button says enough.' },
        { label: 'Any wait at all', reply: 'For a split-second wait, shapes just flash. Use them when a known layout takes a moment to fill.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are skeleton screens and empty states.',
    plain:
      'A skeleton screen shows grey shapes of the content that’s on its way, so the page keeps its layout while it loads. An empty state is what a page shows when there’s nothing in it yet: what belongs there and how to add the first one.',
    alsoCalled: ['Skeleton loader', 'Content placeholder', 'Shimmer', 'Ghost content', 'Zero state', 'First-run experience'],
    seenIn: 'LinkedIn, YouTube and Facebook feeds while loading, and the “Create your first…” screens in Notion, Figma and Trello.',
  },
  prompt:
    'While list or page data loads, render a skeleton that matches the final layout exactly (same row heights, avatar circles, line widths) in a neutral tone with a subtle 1.4s shimmer, mark the region aria-busy="true", and swap in the real content without any layout shift; disable the shimmer under prefers-reduced-motion. For empty collections, render an empty state with a short title, one sentence explaining what will appear there and why it is useful, and a primary button that creates the first item; distinguish it from error and no-results states.',
};
