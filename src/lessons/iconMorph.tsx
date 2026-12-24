import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Change = 'swap' | 'morph';

/** One frame of the menu icon, t = 0 (three lines) to 1 (a cross). */
function MenuIcon({ t, size = 28 }: { t: number; size?: number }) {
  const mid = 1 - t;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <g stroke="#101010" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 6 H20" transform={`translate(0 ${6 * t}) rotate(${45 * t} 12 6)`} />
        <path d="M4 12 H20" opacity={mid} transform={`translate(12 0) scale(${0.4 + 0.6 * mid} 1) translate(-12 0)`} />
        <path d="M4 18 H20" transform={`translate(0 ${-6 * t}) rotate(${-45 * t} 12 18)`} />
      </g>
    </svg>
  );
}

/** A ramen bar: a counter with stools, steaming bowls, paper lanterns. */
function RamenBar({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[80, 620].map((x) => (
            <g key={x}>
              <path d={`M${x} 130 v30`} fill="none" strokeWidth="2" />
              <ellipse cx={x} cy="190" rx="26" ry="30" fill="#F5E642" strokeWidth="3" />
              <path d={`M${x - 24} 180 h48 M${x - 24} 200 h48`} fill="none" strokeWidth="1.5" />
            </g>
          ))}
          <path d="M0 300 H700 V320 H0Z" fill="#333333" strokeWidth="3" />
          {[60, 140, 560, 640].map((x) => (
            <path key={x} d={`M${x - 20} 370 h40 M${x} 370 V330 M${x - 22} 330 h44`} fill="none" strokeWidth="4" />
          ))}
          {[100, 600].map((x) => (
            <g key={x}>
              <path d={`M${x - 26} 280 q26 30 52 0Z`} fill="#F7F7F2" strokeWidth="3" />
              <path d={`M${x - 8} 270 q-6 -10 0 -20 M${x + 6} 270 q-6 -10 0 -20`} fill="none" strokeWidth="2" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-8 sm:pb-[80px]">{children}</div>
    </div>
  );
}

function IconMorphStage({ beat, done, showMe }: StageProps) {
  const [change, setChange] = useState<Change>('swap');
  const [ms, setMs] = useState(900);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { change: () => setChange('morph'), speed: () => setMs(220) });
  const changing = beat === 'change';
  const timing = beat === 'speed';
  const morph = !changing || change === 'morph';
  const frames = morph ? [0, 0.25, 0.5, 0.75, 1] : [0, 0, 1, 1, 1];
  const length = timing ? ms : 220;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <RamenBar>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 py-2">
            <span className="font-display text-[17px] font-bold">Tonkotsu Lane</span>
            <span className="flex h-8 w-8 items-center justify-center border-2 border-[#101010] bg-[#F5E642]">
              <MenuIcon t={1} size={20} />
            </span>
          </p>
          <div className="px-3 py-2.5">
            <p className="m-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[#333333]">The menu button, frame by frame</p>
            <div className="mt-2 flex justify-between">
              {frames.map((t, i) => (
                <span key={i} className={`flex h-11 w-11 items-center justify-center border-2 ${i === 2 ? 'border-[#101010] bg-[#E8E8E2]' : 'border-[#C8C8C0]'}`}>
                  <MenuIcon t={t} />
                </span>
              ))}
            </div>
            <p className="m-0 mt-1 flex justify-between font-mono text-[9px] text-[#333333]">
              <span>0 ms</span>
              <span>{Math.round(length / 2)} ms</span>
              <span>{length} ms</span>
            </p>
            <p className="m-0 mt-2 text-[11px] leading-snug">{morph ? 'The top and bottom lines turn about the middle; the centre line shrinks away.' : 'Three lines, then a cross. Nothing in between.'}</p>
          </div>
          {named && <Tag className="absolute right-2 -top-3">One shape turning into the other</Tag>}
        </div>
      </RamenBar>
      {changing && (
        <Toggles<Change>
          label="Tapping ☰ opens the menu, and the button becomes ✕"
          options={[
            { id: 'swap', label: 'One icon swaps for the other' },
            { id: 'morph', label: 'The three lines turn into the ✕' },
          ]}
          value={change}
          onPick={(next) => {
            setChange(next);
            if (next === 'morph') pass('morph');
            else setHint('A blink, and a different icon. Did Haru’s tap open something, or is that a new button?');
          }}
        />
      )}
      {timing && (
        <Slider
          label="How long the change takes"
          value={ms}
          min={50}
          max={1000}
          step={10}
          readout={`${ms} ms`}
          onChange={(next) => {
            setMs(next);
            if (next >= 150 && next <= 300) pass('quick');
            else if (next > 300) setHint('Haru taps, then waits while the lines slowly fold. The menu feels sluggish.');
            else setHint('Too quick to see. It might as well be a swap.');
          }}
        />
      )}
      {(changing || timing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const iconMorphLesson: Lesson = {
  slug: 'icon-morph',
  Stage: IconMorphStage,
  beats: [
    {
      id: 'change',
      step: 'Change',
      kind: 'task',
      say: 'Haru opens a ramen bar’s site on his phone and taps the ☰ button to see the menu. The same button will close it, as a ✕.',
      detail: 'Decide how ☰ becomes ✕.',
      replies: {
        morph: 'The top and bottom lines swing into a cross and the middle one shrinks away. Haru sees it’s the same button, now saying “close”.',
        shown: 'Turning one icon into the other shows it’s the same button in a new state, not a different control.',
      },
    },
    {
      id: 'speed',
      step: 'Speed',
      kind: 'task',
      say: 'Now set how long the change takes.',
      detail: 'Visible, but never in the way.',
      replies: {
        quick: 'About a fifth of a second. Just long enough to see the lines move.',
        shown: 'Between 150 and 300 milliseconds is long enough to notice and short enough not to wait for.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does one icon turning into another make sense?',
      options: [
        { label: 'Buttons that flip between two states: menu/close, play/pause', reply: 'Yes. The movement says “same button, other job”.' },
        { label: 'Every icon on the page, just for fun', reply: 'Movement with no meaning is noise.' },
        { label: 'Two unrelated buttons', reply: 'Morphing them suggests a link that isn’t there.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an icon morph.',
    plain: 'An icon that changes shape smoothly into another, like ☰ into ✕ or play into pause, to show the same button has switched state.',
    alsoCalled: ['Animated icon', 'Icon transition', 'Morphing icon'],
    seenIn: 'Menu buttons on most mobile sites, play/pause in Spotify and YouTube, and Material Design’s animated icons.',
  },
  prompt:
    'Make the menu button an icon morph: draw ☰ as three SVG lines, and when the menu opens move the top and bottom lines to the centre and rotate them 45° and −45° while the middle line scales to zero, over 220ms with ease-out. Reverse it on close, update aria-expanded and the accessible label (“Open menu” / “Close menu”), and swap instantly for reduced motion.',
};
