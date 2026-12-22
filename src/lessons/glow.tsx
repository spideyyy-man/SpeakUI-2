import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

type Edge = 'none' | 'neon' | 'outline' | 'top';
type Mark = 'bold' | 'all' | 'speaker';
const PEOPLE = ['Ana', 'Ravi', 'Mei', 'Tom'];
const SPEAKER = 'Mei';
const HALO = '0 0 0 2px #F5E642, 0 0 22px 6px rgba(245,230,66,0.45)';

function Plan({ edge, named }: { edge: Edge; named: boolean }) {
  return (
    <div className="relative w-full px-6 py-8 bg-[#141413] outline outline-1 outline-[#333333]">
      <div
        className="relative p-5 text-[#F7F7F2] transition-[box-shadow,border-color] duration-300 border"
        style={{
          background: edge === 'top' ? 'linear-gradient(180deg, rgba(247,247,242,0.05), rgba(247,247,242,0) 45%), #1C1C1A' : '#1C1C1A',
          borderColor: edge === 'outline' ? 'rgba(247,247,242,0.45)' : 'transparent',
          boxShadow: edge === 'neon' ? '0 0 2px rgba(245,230,66,0.9), 0 0 26px 4px rgba(245,230,66,0.5)' : 'none',
        }}
      >
        {edge === 'top' && (
          <span aria-hidden="true" className="absolute inset-x-0 -top-px h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(247,247,242,0.6), transparent)' }} />
        )}
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A5A59D]">Studio plan</p>
        <p className="m-0 mt-1 font-display text-[28px] font-bold leading-none">
          €12 <span className="text-[14px] font-semibold text-[#A5A59D]">a month</span>
        </p>
        <p className="m-0 mt-3 text-[13px] text-[#A5A59D]">Unlimited projects, shared libraries and a year of history.</p>
        {named && <Tag className="absolute right-3 -top-3">Lit from above</Tag>}
      </div>
    </div>
  );
}

function Call({ mark, named, still }: { mark: Mark; named: boolean; still: boolean }) {
  return (
    <div className="relative w-full grid grid-cols-2 gap-2 p-2 bg-[#141413] outline outline-1 outline-[#333333]">
      {PEOPLE.map((p) => {
        const lit = mark === 'all' || (mark === 'speaker' && p === SPEAKER);
        return (
          <div key={p} className="flex flex-col items-center justify-center gap-2 h-[104px] bg-[#1C1C1A] text-[#F7F7F2]">
            <span className="relative w-12 h-12">
              {lit && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full"
                  style={{ boxShadow: HALO }}
                  animate={still ? { opacity: 1 } : { opacity: [0.55, 1, 0.55] }}
                  transition={still ? { duration: 0 } : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              <span className="relative w-12 h-12 rounded-full bg-[#333333] inline-flex items-center justify-center font-display text-lg font-bold">{p[0]}</span>
            </span>
            <span className={`text-[13px] ${mark === 'bold' && p === SPEAKER ? 'font-bold' : 'font-normal text-[#A5A59D]'}`}>{p}</span>
          </div>
        );
      })}
      {named && <Tag className="absolute right-3 -bottom-3">Only the live one</Tag>}
    </div>
  );
}

/** A dark room with one pendant lamp: its cone of light falls from above onto whatever sits under it. */
function DarkRoom({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[680px] overflow-hidden border-2 border-[#333333] bg-[#101010] px-3 sm:px-10 pt-28 pb-12 flex justify-center">
      <div aria-hidden="true">
        <span className="absolute left-1/2 top-0 w-px h-9 bg-[#A5A59D]" />
        <span className="absolute left-1/2 top-[72px] -translate-x-1/2 w-[130%] h-full [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)] bg-[linear-gradient(180deg,rgba(245,230,66,0.2),rgba(245,230,66,0.04)_55%,rgba(245,230,66,0)_80%)]" />
        <span className="absolute left-1/2 top-9 -translate-x-1/2 w-24 h-10 bg-[#333333] [clip-path:polygon(30%_0,70%_0,100%_100%,0_100%)]" />
        <span className="absolute left-1/2 top-[74px] -translate-x-1/2 w-7 h-3.5 rounded-b-full bg-[#F5E642] shadow-[0_6px_24px_6px_rgba(245,230,66,0.45)]" />
        <span className="absolute inset-x-0 bottom-0 h-10 bg-[#141413]" />
      </div>
      <div className="relative w-full max-w-[420px] flex flex-col gap-6">{children}</div>
    </div>
  );
}

function GlowStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [edge, setEdge] = useState<Edge>('none');
  const [mark, setMark] = useState<Mark>('bold');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';
  const settled = named || beat === 'where';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'edge') setEdge('top');
    else if (beat === 'live') setMark('speaker');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  return (
    <div className="w-full max-w-[680px] flex flex-col items-center gap-5">
      <DarkRoom>
        {(beat === 'edge' || settled) && <Plan edge={settled ? 'top' : edge} named={named} />}
        {(beat === 'live' || settled) && <Call mark={settled ? 'speaker' : mark} named={named} still={reducedMotion} />}
      </DarkRoom>
      {beat === 'edge' && (
        <Toggles
          label="Light the card with"
          options={[
            { id: 'none', label: 'Nothing' },
            { id: 'neon', label: 'Neon all round' },
            { id: 'outline', label: 'An outline' },
            { id: 'top', label: 'A fine line on top' },
          ]}
          value={edge}
          onPick={(v) => {
            setEdge(v);
            if (v === 'top') pass('edge', 'top');
            else if (v === 'neon') setHint('Now it’s a neon sign. Real light rarely comes from every side at once.');
            else if (v === 'outline') setHint('You can see it, but it looks drawn, not lit: a box outline.');
            else setHint('Card and page melt together.');
          }}
        />
      )}
      {beat === 'live' && (
        <Toggles
          label="Mark the speaker with"
          options={[
            { id: 'bold', label: 'Bold name' },
            { id: 'all', label: 'Light around everyone' },
            { id: 'speaker', label: 'Soft light around the speaker' },
          ]}
          value={mark}
          onPick={(v) => {
            setMark(v);
            if (v === 'speaker') pass('live', 'halo');
            else if (v === 'all') setHint('When everyone is lit, nobody stands out.');
            else setHint('You have to read every name to find it.');
          }}
        />
      )}
      {(beat === 'edge' || beat === 'live') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const glowLesson: Lesson = {
  slug: 'glow-ambient-lighting',
  Stage: GlowStage,
  beats: [
    {
      id: 'edge',
      step: 'Edge',
      kind: 'task',
      say: 'This card sits on a dark page. Can you see where it ends?',
      detail: 'Choose how to light the card.',
      replies: {
        top: 'A fine highlight along the top edge, as if light from above caught it. The card stands off the page without shouting.',
        shown: 'A fine highlight along the top edge, as if lit from above: the card stands off the page without shouting.',
      },
    },
    {
      id: 'live',
      step: 'Live',
      kind: 'task',
      say: 'Four people are on this call. Mei is talking.',
      detail: 'Make it obvious who’s speaking.',
      replies: {
        halo: 'A soft light round the one who’s talking pulls your eye straight there, because nothing else is lit.',
        shown: 'A soft light round the speaker pulls your eye straight there, because nothing else is lit.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a soft light belong?',
      options: [
        { label: 'On what’s live or active right now', reply: 'Yes. A speaker, a recording dot, the field you’re typing in: light says “this, now”.' },
        { label: 'On every button, so they pop', reply: 'Then nothing pops. Light only works when most things aren’t lit.' },
        { label: 'Behind long paragraphs', reply: 'Light behind text softens the letters’ edges. Keep it for small things that are live.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called rim light and glow.',
    plain:
      'A rim light is a fine highlight along the top edge of a dark surface, as if lit from above, so it separates from the page. A glow is a soft halo kept for what’s live or active right now, like whoever is speaking.',
    alsoCalled: ['Specular highlight', 'Top-edge highlight', 'Inner border', 'Status halo', 'Ambient light', 'Bloom'],
    seenIn: 'Apple’s and Linear’s dark-mode cards, Raycast’s window edges, and the ring around whoever is speaking in Google Meet and Zoom.',
  },
  prompt:
    'Light dark surfaces from above instead of outlining them: give featured dark panels a 1px top highlight with a pseudo-element (position:absolute; inset-inline:0; top:0; height:1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)) and at most a faint top-down inner gradient, with no all-round outer glow. Reserve a soft glow (box-shadow: 0 0 0 2px accent, 0 0 20px 4px accent at ~40% alpha) for live or active state only, such as the current speaker, a recording dot or a focused field; keep it away from text, and stop any pulse under prefers-reduced-motion.',
};
