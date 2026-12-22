import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag, stageBtn, stageToggle } from './kit';

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** Six posters that look alike at rest; only three can be opened, and only those react to the pointer. */
const TILES = [
  { id: 'market', title: 'Night market', opens: true },
  { id: 'harbour', title: 'Old harbour', opens: false },
  { id: 'tides', title: 'Tide tables', opens: true },
  { id: 'marsh', title: 'Salt marsh', opens: false },
  { id: 'light', title: 'Lighthouse', opens: false },
  { id: 'boats', title: 'Paper boats', opens: true },
];
const OPENABLE = TILES.filter((t) => t.opens).map((t) => t.id);

type Speed = 0 | 180 | 700;
const SPEEDS: Array<{ ms: Speed; label: string }> = [
  { ms: 0, label: 'Instant' },
  { ms: 180, label: 'Quick' },
  { ms: 700, label: 'Slow' },
];
const SPEED_HINT: Partial<Record<Speed, string>> = {
  0: 'It keeps up, but each row snaps on and off like a light switch.',
  700: 'See the smear? Each row only half lights up before the pointer moves on, then fades long after it left.',
};
const TRACKS = ['Low tide', 'Harbour lights', 'Salt and paper', 'Night ferry', 'Lantern', 'Undertow', 'Last boat home'];

type Change = 'lift' | 'widen' | 'bold';
const CHANGES: Array<{ id: Change; label: string }> = [
  { id: 'lift', label: 'Lift it' },
  { id: 'widen', label: 'Widen it' },
  { id: 'bold', label: 'Bolder text' },
];
const CHANGE_HINT: Partial<Record<Change, string>> = {
  widen: 'Its neighbours got shoved aside. A reaction should never move the things next to it.',
  bold: 'The bolder word got wider and nudged everything after it. Small, but you feel the jolt.',
};
const CHIPS = ['Mugs', 'Bowls', 'Plates'];

const panel = 'bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]';
const tile = 'bg-[#F7F7F2] text-[#101010]';

/** A poster drawn in shapes; `seed` varies the composition so the six look related but distinct. */
function Poster({ seed }: { seed: number }) {
  return (
    <span aria-hidden="true" className="relative block aspect-[4/5] bg-[#E8E8E2] overflow-hidden">
      <span
        className="absolute rounded-full bg-[#F5E642]"
        style={{ width: '42%', aspectRatio: '1', left: `${12 + ((seed * 23) % 44)}%`, top: `${10 + ((seed * 17) % 30)}%` }}
      />
      <span
        className="absolute inset-x-0 bottom-0 bg-[#101010]"
        style={{ height: `${28 + ((seed * 11) % 24)}%`, clipPath: seed % 2 ? 'polygon(0 30%, 100% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 35%, 100% 100%, 0 100%)' }}
      />
    </span>
  );
}

function HoverStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [found, setFound] = useState<string[]>([]);
  const [shownAll, setShownAll] = useState(false);
  const [speed, setSpeed] = useState<Speed>(700);
  const [over, setOver] = useState<number | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [active, setActive] = useState(false);
  const [hint, setHint] = useState('');
  const timers = useRef<number[]>([]);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => clearTimers, []);
  useEffect(() => {
    clearTimers();
    setHint('');
    setOver(null);
    setActive(false);
  }, [beat]);

  /** Runs a pointer down the list for anyone without a mouse, at an unhurried hand's pace: one row every 120 ms. */
  const sweep = () => {
    clearTimers();
    TRACKS.forEach((_, i) => later(i * 120, () => setOver(i)));
    later(TRACKS.length * 120, () => setOver(null));
  };

  /** Plays the chosen reaction twice on the middle chip, so it can be seen without a pointer. */
  const demo = () => {
    clearTimers();
    setActive(true);
    later(900, () => setActive(false));
    later(1400, () => setActive(true));
    later(2300, () => setActive(false));
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'notice') {
      setFound(OPENABLE);
      setShownAll(true);
    } else if (beat === 'sweep') setSpeed(180);
    else if (beat === 'what') {
      setChange('lift');
      demo();
    } else return;
    done('shown');
  }, [showMe, beat, done]);

  const hintLine = (
    <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center font-semibold text-[#F5E642]">
      {hint}
    </p>
  );

  if (beat === 'notice') {
    const see = (id: string) => {
      if (found.includes(id)) return;
      const next = [...found, id];
      setFound(next);
      if (next.length === OPENABLE.length) done('found');
    };
    return (
      <div className="w-full max-w-[460px] flex flex-col items-center gap-5 xl:[zoom:1.15]">
        <ul aria-label="Gallery" className="m-0 p-0 list-none grid grid-cols-3 gap-3 sm:gap-4 w-full">
          {TILES.map((t, i) => {
            const body = (
              <>
                <Poster seed={i + 1} />
                <span className="flex items-center justify-between gap-1 px-2 py-2 text-left text-[13px] sm:text-sm font-semibold leading-tight">
                  {t.title}
                  {t.opens && (
                    <ArrowRight
                      aria-hidden="true"
                      className={`w-4 h-4 shrink-0 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
                        shownAll ? '!opacity-100 !translate-x-0' : ''
                      }`}
                      style={{ transition: reducedMotion ? 'opacity 180ms' : `opacity 180ms ${EASE}, translate 180ms ${EASE}` }}
                    />
                  )}
                </span>
              </>
            );
            return (
              <li key={t.id}>
                {t.opens ? (
                  <button
                    type="button"
                    onPointerEnter={() => see(t.id)}
                    onFocus={() => see(t.id)}
                    onClick={() => see(t.id)}
                    className={`group block w-full ${tile} border-2 border-transparent hover:border-[#F5E642] focus-visible:border-[#F5E642] hover:shadow-[0_18px_30px_-12px_rgba(0,0,0,0.85)] ${
                      reducedMotion ? '' : 'hover:-translate-y-1.5 focus-visible:-translate-y-1.5'
                    } ${shownAll ? `border-[#F5E642] ${reducedMotion ? '' : '-translate-y-1.5'}` : ''}`}
                    // Tailwind's translate utilities set the `translate` property, so that is what transitions
                    style={{ transition: `translate 180ms ${EASE}, box-shadow 180ms ${EASE}, border-color 180ms ${EASE}` }}
                  >
                    {body}
                  </button>
                ) : (
                  <div className={`${tile} border-2 border-transparent`}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
        <p aria-live="polite" className="m-0 text-sm font-semibold text-[#F5E642]">
          {found.length === 0 ? '' : `Found ${found.length} of ${OPENABLE.length}`}
        </p>
      </div>
    );
  }

  if (beat === 'sweep') {
    return (
      <div className="w-full max-w-[420px] flex flex-col items-center gap-5">
        <div className={`${panel} w-full p-2`}>
          <p className="m-0 px-3 pt-2 pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Playlist</p>
          <ul className="m-0 p-0 list-none" onPointerLeave={() => setOver(null)}>
            {TRACKS.map((t, i) => (
              <li
                key={t}
                onPointerEnter={() => setOver(i)}
                className="flex items-center justify-between px-3 min-h-[40px] text-[15px] font-medium"
                style={{
                  backgroundColor: over === i ? '#F5E642' : 'rgba(245,230,66,0)',
                  transition: speed === 0 ? 'none' : `background-color ${speed}ms ${EASE}`,
                }}
              >
                {t}
                <span className="font-mono text-xs tabular-nums text-[#333333]">{`${3 + ((i * 7) % 3)}:${String((i * 13) % 60).padStart(2, '0')}`}</span>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" onClick={sweep} className={stageBtn}>
          <Play className="w-4 h-4" />
          Sweep for me
        </button>
        <div role="group" aria-label="Reaction speed" className="grid grid-cols-3 w-full max-w-[360px] border-2 border-[#F7F7F2]">
          {SPEEDS.map((s) => (
            <button
              key={s.ms}
              type="button"
              aria-pressed={speed === s.ms}
              onClick={() => {
                setSpeed(s.ms);
                if (s.ms === 180) {
                  setHint('');
                  done('quick');
                } else setHint(SPEED_HINT[s.ms] ?? '');
              }}
              className={`${stageToggle(speed === s.ms)} !px-2 flex flex-col items-center justify-center py-1.5`}
            >
              {s.label}
              <span className="font-mono text-xs font-normal tabular-nums">{s.ms} ms</span>
            </button>
          ))}
        </div>
        {hintLine}
      </div>
    );
  }

  // what, and the steps after it: three chips; the middle one reacts in the chosen way
  const shown: Change = named ? 'lift' : (change ?? 'lift');
  const isActive = named || active;
  const chipStyle = (i: number): CSSProperties => {
    const on = i === 1 && isActive && (named || change !== null);
    const motion = reducedMotion ? 'none' : `transform 180ms ${EASE}, box-shadow 180ms ${EASE}, padding 180ms ${EASE}`;
    return {
      transition: motion,
      transform: on && shown === 'lift' && !reducedMotion ? 'translateY(-6px)' : 'none',
      boxShadow: on && shown === 'lift' ? '0 2px 4px rgba(16,16,16,0.2), 0 14px 24px -6px rgba(0,0,0,0.75)' : 'none',
      paddingInline: on && shown === 'widen' ? '2.25rem' : '1.25rem',
      fontWeight: on && shown === 'bold' ? 800 : 500,
    };
  };

  return (
    <div className="w-full max-w-[460px] flex flex-col items-center gap-6">
      <div className="relative flex items-center justify-center gap-3 min-h-[120px] w-full xl:[zoom:1.3]">
        {CHIPS.map((c, i) => (
          <span key={c} className="relative">
            <span
              onPointerEnter={() => i === 1 && change && setActive(true)}
              onPointerLeave={() => i === 1 && change && setActive(false)}
              className="inline-flex items-center min-h-[48px] bg-[#F7F7F2] text-[#101010] text-base border-2 border-[#101010]"
              style={chipStyle(i)}
            >
              {c}
            </span>
            {named && i === 1 && (
              <>
                <Tag className="absolute -top-11 left-1/2 -translate-x-1/2 font-mono">translateY(-6px)</Tag>
                <Tag className="absolute -bottom-9 left-1/2 -translate-x-1/2 font-mono">180 ms ease-out</Tag>
              </>
            )}
          </span>
        ))}
      </div>
      {beat === 'what' && (
        <>
          <div role="group" aria-label="What changes" className="flex flex-wrap justify-center border-2 border-[#F7F7F2]">
            {CHANGES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={change === c.id}
                onClick={() => {
                  setChange(c.id);
                  demo();
                  if (c.id === 'lift') {
                    setHint('');
                    done('lift');
                  } else setHint(CHANGE_HINT[c.id] ?? '');
                }}
                className={stageToggle(change === c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          {hintLine}
        </>
      )}
      {reducedMotion && (
        <p className="m-0 text-sm text-[#E8E8E2] text-center max-w-[44ch]">
          Movement is reduced on your device, so the lift is shown by its outline and darkness instead of movement.
        </p>
      )}
    </div>
  );
}

export const hoverTransitionsLesson: Lesson = {
  slug: 'hover-transitions',
  Stage: HoverStage,
  beats: [
    {
      id: 'notice',
      step: 'Find',
      kind: 'task',
      say: 'Three of these posters open. Which ones?',
      detail: 'They all look the same. Move your pointer over them (or tap, or Tab) to find the three that respond.',
      replies: {
        found:
          'Only three answered: they lifted, lit their edge and showed an arrow. That small reaction tells you “this one opens” before you click anything.',
        shown:
          'Night market, Tide tables and Paper boats lift and show an arrow. That small reaction tells you “this one opens” before you click anything.',
      },
    },
    {
      id: 'sweep',
      step: 'Speed',
      kind: 'task',
      say: 'How fast should it react?',
      detail: 'Sweep your pointer down the playlist (or press Sweep for me), then pick the speed where the highlight keeps up without snapping.',
      replies: {
        quick:
          'Quick: the highlight follows your pointer without a trail, and still fades instead of snapping. Most interfaces react in about 150 to 200 milliseconds.',
        shown: 'Quick, about 180 milliseconds: it keeps up with the pointer, and still fades instead of snapping.',
      },
    },
    {
      id: 'what',
      step: 'Move',
      kind: 'task',
      say: 'Now choose what changes.',
      detail: 'Try each reaction on the middle chip, and keep the one that leaves its neighbours alone.',
      replies: {
        lift: 'Lifting moves only the chip itself, so nothing around it shifts, and the browser can animate it smoothly. Change position, colour or transparency, never size.',
        shown: 'Lift: only the chip moves, nothing around it shifts. Change position, colour or transparency, never size.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a hover transition.',
    plain:
      'A quick change, about 150 to 200 milliseconds, when your pointer moves over something you can click: it lifts, lights up or reveals a hint, so you know it responds before you commit. Phones have no pointer, so it is a bonus, never the only way to find something.',
    alsoCalled: ['Hover state', 'Hover effect', 'Mouse-over', 'Pointer feedback'],
    seenIn: 'Cards, buttons, links and menu rows on almost every website you use with a mouse.',
  },
  prompt:
    'Add hover feedback to every clickable card, button and menu row: a 180ms ease-out transition, cubic-bezier(0.23, 1, 0.32, 1), on transform, opacity, color or background only. Never use transition: all, and never animate width, height, padding or font-weight, which push neighbouring elements. Lift cards with transform: translateY(-4px) and a slightly larger shadow. Give :focus-visible the same feedback for keyboard users, and never hide an essential action behind hover, because touch screens have none.',
};
