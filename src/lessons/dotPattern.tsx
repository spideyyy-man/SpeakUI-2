import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, ink, useBeats } from './kit';

/** A tailor’s cutting table from above: the gridded mat, scissors, a tape measure, pins, and the shop’s new poster lying on it. */
function CuttingTable({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] overflow-hidden"
      style={{ backgroundImage: 'linear-gradient(#262623 1px, transparent 1px), linear-gradient(90deg, #262623 1px, transparent 1px)', backgroundSize: '24px 24px' }}
    >
      <svg viewBox="0 0 700 380" preserveAspectRatio="xMidYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <g {...ink} stroke="#101010">
          <path d="M18 300 q40 -10 80 4 q40 14 70 -4" fill="none" stroke="#F5E642" strokeWidth="14" strokeLinecap="butt" />
          <path d="M28 300 v-6 M44 298 v-6 M60 298 v-6 M76 300 v-6 M92 302 v-6 M108 305 v-6 M124 306 v-6 M140 304 v-6 M156 300 v-6" stroke="#101010" strokeWidth="1.5" />
          <circle cx="612" cy="60" r="16" fill="#C8C8C0" />
          <circle cx="652" cy="78" r="16" fill="#C8C8C0" />
          <path d="M622 72 L560 150 M642 88 L566 152" fill="none" stroke="#C8C8C0" strokeWidth="6" />
          {[
            [600, 300],
            [626, 318],
            [648, 296],
            [40, 70],
            [70, 56],
          ].map(([px, py]) => (
            <g key={`${px}-${py}`}>
              <path d={`M${px} ${py} l18 -18`} stroke="#C8C8C0" strokeWidth="2" />
              <circle cx={px! + 18} cy={py! - 18} r="5" fill="#F5E642" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[120px] sm:py-8">{children}</div>
    </div>
  );
}

function DotPatternStage({ beat, done, showMe }: StageProps) {
  const [strength, setStrength] = useState(50);
  const [gap, setGap] = useState(6);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { strength: () => setStrength(14), spacing: () => setGap(20) });
  const strong = beat === 'strength' ? strength : 14;
  const space = beat === 'spacing' ? gap : 20;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <CuttingTable>
        <div
          className="relative border-2 border-[#101010] bg-[#F7F7F2] text-[#101010] px-5 py-8 sm:px-10 sm:py-12 shadow-[8px_8px_0_rgba(16,16,16,0.45)]"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(16,16,16,${strong / 100}) ${Math.min(1.4, space / 8)}px, transparent ${Math.min(1.4, space / 8) + 0.4}px)`,
            backgroundSize: `${space}px ${space}px`,
          }}
        >
          <p className="m-0 font-mono text-xs font-semibold tracking-wider">HOLM &amp; DAUGHTERS · TAILORS</p>
          <p className="m-0 mt-3 font-display font-bold text-3xl sm:text-5xl leading-[1.05]">
            Made to measure.
            <br />
            Ready in three days.
          </p>
          <p className="m-0 mt-4 max-w-[340px] text-sm sm:text-base">Bring the suit you love. We’ll take it apart, copy every seam, and sew you another.</p>
          <span className="inline-block mt-5 bg-[#101010] text-[#F7F7F2] px-4 py-2.5 text-sm font-semibold">Book a fitting</span>
          {named && <Tag className="absolute right-3 -top-3">Felt more than seen</Tag>}
        </div>
      </CuttingTable>
      {beat === 'strength' && (
        <Slider
          label="How dark the dots are"
          value={strength}
          min={0}
          max={60}
          step={2}
          readout={`${strength}%`}
          onChange={(next) => {
            setStrength(next);
            if (next >= 6 && next <= 22) pass('faint');
            else if (next < 6) setHint(next === 0 ? 'Plain paper again. It looks unfinished, like a draft.' : 'You can barely tell they’re there. A touch more.');
            else setHint('The dots fight the words. Your eye keeps snagging on them.');
          }}
        />
      )}
      {beat === 'spacing' && (
        <Slider
          label="Space between the dots"
          value={gap}
          min={4}
          max={52}
          step={4}
          readout={`${gap} px`}
          onChange={(next) => {
            setGap(next);
            if (next >= 16 && next <= 28) pass('even');
            else if (next < 16) setHint('So tight they blur into a grey film. It just looks dirty.');
            else setHint('So far apart they look like crumbs someone forgot to wipe off.');
          }}
        />
      )}
      {(beat === 'strength' || beat === 'spacing') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const dotPatternLesson: Lesson = {
  slug: 'dot-pattern',
  Stage: DotPatternStage,
  beats: [
    {
      id: 'strength',
      step: 'Strength',
      kind: 'task',
      say: 'The tailor’s new poster is covered in dots. The words drown.',
      detail: 'Fade the dots until the words lead and the dots just add texture.',
      replies: {
        faint: 'Now the dots sit behind the words. You feel the texture more than you see it.',
        shown: 'Faded to about 14%, the dots stay behind the words: you feel the texture more than you see it.',
      },
    },
    {
      id: 'spacing',
      step: 'Spacing',
      kind: 'task',
      say: 'Faint is better, but the dots are crammed together.',
      detail: 'Space them until they read as a calm, even grid.',
      replies: {
        even: 'Far enough apart to read as dots, close enough to read as one surface. Like the grid on a cutting mat.',
        shown: 'About 20 pixels apart, the dots read as one calm surface, like the grid on a cutting mat.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a quiet grid of dots belong?',
      options: [
        { label: 'Behind a large, plain area', reply: 'Yes. A hero or an empty canvas gets depth without anything competing with the words.' },
        { label: 'Behind long paragraphs', reply: 'Small text needs a calm surface. Even faint dots tire the eyes over a long read.' },
        { label: 'On every card and button', reply: 'Used everywhere, it stops being a surface and becomes noise.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are background patterns.',
    plain: 'Fine repeating dots or lines laid behind content to give a plain area some texture. They work when they are faint, even and stay behind the words.',
    alsoCalled: ['Dot grid', 'Grid pattern', 'Graph paper background'],
    seenIn: 'The canvas in Figma and Miro, hero sections on developer tool sites, and engineering notebooks.',
  },
  prompt:
    'Add a dot pattern behind the hero: a CSS radial-gradient of 1.5px dots every 20px in the text colour at about 12% opacity, on a layer behind the content. Fade it out towards the edges and behind the headline with a radial mask-image so the words sit on a calm area. Keep body text contrast at 4.5:1 or more over the pattern. Make it purely decorative (no image, no aria), adjust opacity for dark mode, and don’t put it behind long text or on every component.',
};
