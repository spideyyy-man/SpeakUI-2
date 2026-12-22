import { useEffect, useState, type ReactNode } from 'react';
import { Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Where = 'everything' | 'title';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*';

/** Plays the text in from random characters, left to right, over `ms`; loops while the stage is open. */
function useDecode(text: string, ms: number, on: boolean, still: boolean) {
  const [out, setOut] = useState(text);
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!on || still) return;
    const id = window.setInterval(() => setRound((r) => r + 1), ms + 1600);
    return () => window.clearInterval(id);
  }, [ms, on, still]);
  useEffect(() => {
    if (!on || still) {
      setOut(text);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const fixed = Math.floor(t * text.length);
      setOut(
        text
          .split('')
          .map((c, i) => (i < fixed || c === ' ' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!))
          .join(''),
      );
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, ms, on, still, round]);
  return out;
}

/** A bank vault: the round door ajar, its wheel, deposit boxes in rows. */
function Vault({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <circle cx="90" cy="230" r="120" fill="#333333" strokeWidth="4" />
          <circle cx="90" cy="230" r="96" fill="#A5A59D" strokeWidth="3" />
          <circle cx="90" cy="230" r="20" fill="#F5E642" strokeWidth="3" />
          {[0, 60, 120].map((a) => (
            <path key={a} d="M90 170 V290" fill="none" strokeWidth="8" transform={`rotate(${a} 90 230)`} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={560 + (i % 3) * 44} y={60 + Math.floor(i / 3) * 70} width="40" height="64" fill="#E8E8E2" strokeWidth="2" />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={`k${i}`} cx={580 + (i % 3) * 44} cy={92 + Math.floor(i / 3) * 70} r="3" fill="#101010" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function TextScrambleStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [where, setWhere] = useState<Where>('everything');
  const [ms, setMs] = useState(4000);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { which: () => setWhere('title'), speed: () => setMs(800) });
  const placing = beat === 'which';
  const timing = beat === 'speed';
  const all = placing && where === 'everything';
  const length = timing ? ms : 800;
  const title = useDecode('THE VAULT', length, true, reducedMotion);
  const line = useDecode('Season 3. Eight episodes. One safe nobody has opened since 1971.', length, all, reducedMotion);
  const date = useDecode('Episode 1 out Friday 6 March', length, all, reducedMotion);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Vault>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#101010] px-4 py-5 text-[#F7F7F2]">
          <p className="m-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">A true-crime podcast</p>
          <p className="m-0 mt-2 font-mono text-[30px] font-bold leading-none tracking-[0.08em] text-[#F5E642]">
            {title}
          </p>
          <p className="m-0 mt-3 text-[12px] leading-snug">{line}</p>
          <p className="m-0 mt-2 font-mono text-[11px] text-[#C8C8C0]">{date}</p>
          <p className="m-0 mt-4 inline-flex items-center gap-1.5 bg-[#F7F7F2] px-3 py-1.5 text-xs font-semibold text-[#101010]">
            <Play aria-hidden="true" className="h-3.5 w-3.5" /> Listen to the trailer
          </p>
          {named && <Tag className="absolute right-2 -top-3">Letters tumble, then settle</Tag>}
        </div>
      </Vault>
      {placing && (
        <Toggles<Where>
          label="Which text tumbles into place"
          options={[
            { id: 'everything', label: 'Every line on the page' },
            { id: 'title', label: 'Just the title' },
          ]}
          value={where}
          onPick={(next) => {
            setWhere(next);
            if (next === 'title') pass('title');
            else setHint('The date, the blurb, all churning. For seconds there’s nothing Joe can actually read.');
          }}
        />
      )}
      {timing && (
        <Slider
          label="How long the title takes to settle"
          value={ms}
          min={200}
          max={4000}
          step={200}
          readout={`${ms} ms`}
          onChange={(next) => {
            setMs(next);
            if (next >= 600 && next <= 1200) pass('settle');
            else if (next > 1200) setHint('Still churning while Joe waits to read the name of the show.');
            else setHint('A flicker. Gone before anyone sees the letters tumble.');
          }}
        />
      )}
      {(placing || timing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const textScrambleLesson: Lesson = {
  slug: 'text-scramble',
  Stage: TextScrambleStage,
  beats: [
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'A true-crime podcast about a safe that hasn’t been opened since 1971 is launching its third season. Its page opens with random letters that tumble into the words, like a combination lock clicking.',
      detail: 'Decide which text does it.',
      replies: {
        title: 'Only “THE VAULT” tumbles and settles. The date and the blurb are readable from the first moment.',
        shown: 'Keeping the effect to the title gives it impact while everything people need to read is readable at once.',
      },
    },
    {
      id: 'speed',
      step: 'Speed',
      kind: 'task',
      say: 'Now set how long the title takes to settle.',
      detail: 'Long enough to notice, short enough not to wait for.',
      replies: {
        settle: 'Under a second. The letters click into place, and the name is readable before Joe’s eyes move on.',
        shown: 'Somewhere between 0.6 and 1.2 seconds is noticeable without making anyone wait to read.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do tumbling letters suit the brand?',
      options: [
        { label: 'Short titles on mystery, tech or spy themes', reply: 'Yes. Codes, heists, hackers: the effect tells the story.' },
        { label: 'Prices and error messages', reply: 'People need those readable the instant they appear.' },
        { label: 'A bank’s login page', reply: 'Random characters near a password field look like something has gone wrong.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a text scramble.',
    plain: 'Text that appears as random characters which settle into the real letters one by one, like a code being cracked. Best kept short, quick, and to one headline.',
    alsoCalled: ['Decode effect', 'Scramble text', 'Glitch reveal'],
    seenIn: 'Film and game sites, tech product launches, and portfolios built with GSAP’s ScrambleText.',
  },
  prompt:
    'Add a text scramble to the hero title only: on load, show random uppercase letters and digits that settle into the real title from left to right over about 800ms, keeping spaces fixed. Set aria-label to the real text so screen readers read it once, keep the width steady with a monospace font, run it once rather than looping, and show the final text straight away for reduced motion.',
};
