import { useEffect, useRef, useState } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag } from './kit';

const TEXT =
  'The reading room opens at eight. By nine every desk by the tall windows is taken, and by ten the only sound is paper. People come here to finish things: a thesis, a letter they have put off for a year, the last chapter of a novel borrowed three times. Nobody hurries them. The light moves slowly across the floor, and the librarian rings a small bell when it is time to go home.';

// Each value lives in whole units so the range inputs stay exact: characters, line height × 100, tracking in thousandths of an em.
const MEASURE = { min: 30, max: 100, ok: [55, 75] as const };
const LEADING = { min: 100, max: 220, ok: [140, 170] as const };
const TRACK = { min: -80, max: 100, ok: [-35, -10] as const };
const inside = (v: number, [a, b]: readonly [number, number]) => v >= a && v <= b;
const clamp = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, v));

function measureHint(n: number) {
  if (n > MEASURE.ok[1]) return 'Your eye has a long trip back to find the next line, and sometimes lands on the wrong one.';
  if (n < MEASURE.ok[0]) return 'Choppy: your eye jumps back so often the sentences fall apart.';
  return '';
}
function leadingHint(n: number) {
  if (n < LEADING.ok[0]) return 'The lines crowd each other; the tails of one nearly touch the tops of the next.';
  if (n > LEADING.ok[1]) return 'The lines drift apart until the paragraph stops reading as one block.';
  return '';
}
function trackHint(n: number) {
  if (n > 0) return 'At this size, extra spacing breaks the words into separate letters.';
  if (n < TRACK.ok[0]) return 'Now the letters start to collide.';
  if (n > TRACK.ok[1]) return 'Closer. Big letters still need a little less spacing than small ones.';
  return '';
}

function TypeStage({ beat, done, showMe }: StageProps) {
  const [measure, setMeasure] = useState(100);
  const [leading, setLeading] = useState(105);
  const [track, setTrack] = useState(60);
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'measure') setMeasure(65);
    else if (beat === 'leading') setLeading(155);
    else if (beat === 'track') setTrack(-20);
    else return;
    setHint('');
    passed.current.add(beat);
    done('shown');
  }, [showMe, beat, done]);

  // Each step fixes one thing; a fixed value is held inside its good range afterwards.
  const m = beat === 'measure' ? measure : clamp(measure, MEASURE.ok);
  const l = beat === 'measure' ? 150 : beat === 'leading' ? leading : clamp(leading, LEADING.ok);
  const t = beat === 'track' ? track : named ? clamp(track, TRACK.ok) : 0;

  return (
    <div className="w-full max-w-[760px] flex flex-col items-center gap-6">
      <article className="relative w-full bg-[#F7F7F2] text-[#101010] px-5 py-6 sm:px-8 sm:py-8 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* A printer's proof: running head, a line gauge counted in characters, and a ribbon marking the page */}
        <span aria-hidden="true" className="absolute top-0 right-8 sm:right-12 w-4 h-14 bg-[#F5E642] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
        <div aria-hidden="true" className="mb-4 pr-10 flex items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#333333]">
          <span>Proof 2 · The reading room</span>
          <span>p. 14</span>
        </div>
        {beat !== 'track' && (
          <div
            aria-hidden="true"
            className="relative mb-3 h-7 text-[14px] sm:text-[15px] border-b border-[#101010]"
            style={{
              width: '100ch',
              backgroundImage:
                'repeating-linear-gradient(90deg, #101010 0 1px, transparent 1px 10ch), repeating-linear-gradient(90deg, #A5A59D 0 1px, transparent 1px 1ch)',
              backgroundSize: '100% 11px, 100% 5px',
              backgroundPosition: 'bottom, bottom',
              backgroundRepeat: 'no-repeat',
            }}
          >
            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((n) => (
              <span key={n} className="absolute top-0 -translate-x-1/2 font-mono text-[9px] text-[#333333]" style={{ left: `${n}%` }}>
                {n}
              </span>
            ))}
            <span className="absolute -bottom-px h-3 w-[3px] -translate-x-1/2 bg-[#101010] transition-[left] duration-150" style={{ left: `${m}%` }} />
            <span className="absolute -bottom-px h-3 w-[3px] translate-x-1/2 bg-[#F5E642] transition-[left] duration-150" style={{ left: `${m}%` }} />
          </div>
        )}
        {(beat === 'track' || named) && (
          <h3
            className="relative m-0 mb-4 font-display text-[40px] sm:text-[56px] font-bold leading-[1.02]"
            style={{ letterSpacing: `${t / 1000}em` }}
          >
            Quiet rooms, loud ideas
            {named && <Tag className="absolute right-0 -top-3 text-xs">{(t / 1000).toFixed(3)} em</Tag>}
          </h3>
        )}
        <div className="relative" style={{ maxWidth: `${m}ch` }}>
          <p className="m-0 text-[14px] sm:text-[15px] text-[#333333]" style={{ lineHeight: l / 100 }}>
            {TEXT}
          </p>
          {beat !== 'track' && (
            <span aria-hidden="true" className="absolute -top-3 bottom-0 -right-2 border-r-2 border-dashed border-[#F5E642] max-sm:hidden" />
          )}
          {named && (
            <>
              <Tag className="absolute right-0 -bottom-3 translate-y-full">{m} characters a line</Tag>
              <Tag className="absolute left-0 -bottom-3 translate-y-full">Line height {(l / 100).toFixed(2)}</Tag>
            </>
          )}
        </div>
        {named && <div className="h-8" />}
        <p aria-hidden="true" className="m-0 mt-6 text-center font-mono text-[10px] text-[#333333]">— 14 —</p>
      </article>

      {beat === 'measure' && (
        <Slider
          label="Line length"
          value={measure}
          min={MEASURE.min}
          max={MEASURE.max}
          readout={`${measure} characters`}
          onChange={(v) => {
            setMeasure(v);
            const h = measureHint(v);
            setHint(h);
            if (!h) pass('measure', 'measured');
          }}
        />
      )}
      {beat === 'leading' && (
        <Slider
          label="Space between lines"
          value={leading}
          min={LEADING.min}
          max={LEADING.max}
          step={5}
          readout={`× ${(leading / 100).toFixed(2)}`}
          onChange={(v) => {
            setLeading(v);
            const h = leadingHint(v);
            setHint(h);
            if (inside(v, LEADING.ok)) pass('leading', 'spaced');
          }}
        />
      )}
      {beat === 'track' && (
        <Slider
          label="Letter spacing"
          value={track}
          min={TRACK.min}
          max={TRACK.max}
          step={5}
          readout={`${(track / 1000).toFixed(3)} em`}
          onChange={(v) => {
            setTrack(v);
            const h = trackHint(v);
            setHint(h);
            if (inside(v, TRACK.ok)) pass('track', 'tracked');
          }}
        />
      )}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const typographyLesson: Lesson = {
  slug: 'typography-scale-hierarchy',
  Stage: TypeStage,
  beats: [
    {
      id: 'measure',
      step: 'Length',
      kind: 'task',
      say: 'This paragraph is tiring to read. Why?',
      detail: 'Change how long each line runs until it reads comfortably.',
      replies: {
        measured: 'Between 55 and 75 characters a line, your eye sweeps back and lands on the next line without searching for it.',
        shown: 'About 65 characters a line: your eye sweeps back and lands on the next line without searching.',
      },
    },
    {
      id: 'leading',
      step: 'Spacing',
      kind: 'task',
      say: 'Now the lines are cramped.',
      detail: 'Open up the space between lines until it reads as one calm block.',
      replies: {
        spaced: 'Around one and a half times the text size gives each line room to breathe while the paragraph still holds together.',
        shown: 'About 1.55 times the text size: each line has room, and the paragraph still reads as one block.',
      },
    },
    {
      id: 'track',
      step: 'Letters',
      kind: 'task',
      say: 'The big headline looks loose.',
      detail: 'Adjust the spacing between its letters until the words hold together.',
      replies: {
        tracked:
          'Big letters need slightly less spacing than small ones, so the words read as shapes. Small labels go the other way and get a little more.',
        shown: 'A touch tighter, about −0.02 em: big words read as shapes. Small labels go the other way and get a little more.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called typography.',
    plain:
      'The craft of setting text so it’s effortless to read: how long each line runs (measure), how much space sits between lines (leading), how tightly letters sit (tracking), and which sizes and typefaces work together.',
    alsoCalled: ['Measure (line length)', 'Leading (line height)', 'Tracking (letter spacing)', 'Type scale', 'Font pairing'],
    seenIn: 'Any site that feels easy to read: long-form magazines, good documentation, and product pages like Stripe’s or Linear’s.',
  },
  prompt:
    'Set the body text at 16–18px with a measure of 60–70 characters (max-width: 65ch) and line-height 1.5–1.6. Use a modular type scale (for example 1.25 ratio: 16, 20, 25, 31, 39, 49) and give large headings tighter tracking (letter-spacing: -0.02em) and a line-height near 1.05–1.15, while small uppercase labels get +0.08em. Pair one display face for headings with one highly legible text face for body, and keep paragraph spacing larger than line spacing.',
};
