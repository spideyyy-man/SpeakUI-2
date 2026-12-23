import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { MousePointer2, VolumeX } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Play = 'still' | 'preview';
type Wait = 'instant' | 'rest';

const VIDEOS = [
  { title: 'Crispy gnocchi traybake', time: '12:40' },
  { title: 'Ten-minute dal', time: '9:05' },
  { title: 'Proper Yorkshire puds', time: '15:22' },
  { title: 'Miso butter corn', time: '6:48' },
] as const;

function Thumb({ i, playing, still }: { i: number; playing: boolean; still: boolean }) {
  return (
    <svg viewBox="0 0 120 68" className="block w-full" aria-hidden="true">
      <rect width="120" height="68" fill={playing ? '#333333' : '#C8C8C0'} />
      <ellipse cx="60" cy="48" rx={34} ry="10" fill="#F7F7F2" stroke="#101010" strokeWidth="2" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={46 + k * 14} cy={44 - (k % 2) * 3} r={5 + (i % 2)} fill={k === 1 ? '#F5E642' : '#A5A59D'} stroke="#101010" strokeWidth="1.5" />
      ))}
      {playing &&
        [0, 1, 2].map((k) => (
          <motion.path
            key={k}
            d={`M${50 + k * 10} 34 q-5 -8 0 -14 q5 -6 0 -12`}
            fill="none"
            stroke="#F7F7F2"
            strokeWidth="2"
            initial={false}
            animate={still ? { opacity: 0.8 } : { opacity: [0, 0.9, 0], y: [4, -4, -10] }}
            transition={still ? { duration: 0 } : { duration: 1.6, repeat: Infinity, delay: k * 0.4 }}
          />
        ))}
    </svg>
  );
}

/** A sofa with a cushion, a laptop on a footstool, a standing lamp. */
function Sofa({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M10 370 v-20 h160 v20" fill="none" strokeWidth="4" />
          <path d="M10 350 v-70 q0 -14 14 -14 h132 q14 0 14 14 v70Z" fill="#333333" strokeWidth="3" />
          <path d="M24 320 h132 v30 h-132Z" fill="#1C1C1A" strokeWidth="2" />
          <path d="M34 320 l10 -38 l36 8 l-6 30Z" fill="#F5E642" strokeWidth="2" />
          <path d="M580 370 h60 M610 370 V220" fill="none" strokeWidth="4" />
          <path d="M584 220 q26 -40 52 0Z" fill="#F7F7F2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function HoverPreviewStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [play, setPlay] = useState<Play>('still');
  const [wait, setWait] = useState<Wait>('instant');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { play: () => setPlay('preview'), wait: () => setWait('rest') });
  const playing = beat === 'play';
  const waiting = beat === 'wait';
  const still = playing && play === 'still';
  const flicker = waiting && wait === 'instant';
  const isPlaying = (i: number) => !still && (flicker ? i !== 3 : i === 1);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Sofa>
        <div className="relative mx-auto max-w-[320px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-[11px] font-semibold">Pan Club · Quick dinners</p>
          <div className="relative grid grid-cols-2 gap-2 p-2.5">
            {VIDEOS.map((v, i) => (
              <div key={v.title} className="text-[9px]">
                <div className="relative border-2 border-[#101010]">
                  <Thumb i={i} playing={isPlaying(i)} still={reducedMotion} />
                  <span className="absolute bottom-1 right-1 bg-[#101010] px-1 font-mono text-[8px] text-[#F7F7F2]">{v.time}</span>
                  {isPlaying(i) && (
                    <>
                      <VolumeX aria-hidden="true" className="absolute left-1 top-1 h-3 w-3 text-[#F7F7F2]" />
                      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#333333]">
                        <motion.span
                          className="block h-full bg-[#F5E642]"
                          initial={false}
                          animate={reducedMotion ? { width: '40%' } : { width: ['0%', '100%'] }}
                          transition={reducedMotion ? { duration: 0 } : { duration: 4, repeat: Infinity, ease: 'linear' }}
                        />
                      </span>
                    </>
                  )}
                </div>
                <p className="m-0 mt-1 font-semibold leading-tight">{v.title}</p>
              </div>
            ))}
            {flicker ? (
              <svg viewBox="0 0 300 160" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                <path d="M40 30 C120 40 200 60 270 150" fill="none" stroke="#101010" strokeWidth="2" strokeDasharray="5 5" />
              </svg>
            ) : null}
            {!still && <MousePointer2 aria-hidden="true" className={`absolute h-5 w-5 fill-[#F7F7F2] ${flicker ? 'bottom-3 right-3' : 'right-[22%] top-[24%]'}`} />}
          </div>
          <p className="m-0 border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {still ? 'Four still pictures. Which is worth 15 minutes?' : flicker ? 'Pointer crossing to the menu: three start at once' : 'Pointer resting ½ s: just this one plays, muted'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Rest the pointer, it plays</Tag>}
        </div>
      </Sofa>
      {playing && (
        <Toggles<Play>
          label="Mateo points at a video"
          options={[
            { id: 'still', label: 'Nothing moves until he clicks' },
            { id: 'preview', label: 'A few silent seconds play in place' },
          ]}
          value={play}
          onPick={(next) => {
            setPlay(next);
            if (next === 'preview') pass('preview');
            else setHint('Four still pictures of food. He opens each one to see if it’s the cooking style he likes, then backs out.');
          }}
        />
      )}
      {waiting && (
        <Toggles<Wait>
          label="It starts playing"
          options={[
            { id: 'instant', label: 'The moment the pointer touches it' },
            { id: 'rest', label: 'Once the pointer rests for half a second' },
          ]}
          value={wait}
          onPick={(next) => {
            setWait(next);
            if (next === 'rest') pass('rest');
            else setHint('He only moved the pointer across the page. Three clips flash into motion on the way, and the page feels jumpy.');
          }}
        />
      )}
      {(playing || waiting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const hoverPreviewLesson: Lesson = {
  slug: 'hover-preview',
  Stage: HoverPreviewStage,
  beats: [
    {
      id: 'play',
      step: 'Play',
      kind: 'task',
      say: 'Mateo is choosing tonight’s dinner on a cooking video site. Every thumbnail is a nice photo of food, and every video is ten minutes or more.',
      detail: 'Decide what happens when he points at one.',
      replies: {
        preview: 'The picture under his pointer comes alive: a few silent seconds of the actual cooking. He sees the style without opening anything.',
        shown: 'Playing a short, silent clip right in the thumbnail lets people judge a video before committing to it.',
      },
    },
    {
      id: 'wait',
      step: 'Wait',
      kind: 'task',
      say: 'His pointer crosses the grid all the time on its way somewhere else.',
      detail: 'Decide when a clip starts.',
      replies: {
        rest: 'A clip starts only when the pointer settles for about half a second. Passing over does nothing, so the page stays calm.',
        shown: 'Waiting for the pointer to rest briefly stops clips starting when people only pass over them.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a silent clip in the thumbnail help?',
      options: [
        { label: 'Grids of videos, GIFs or animations to choose from', reply: 'Yes. YouTube, Netflix, stock footage sites.' },
        { label: 'On phones', reply: 'There’s no pointer. Play the one in the middle of the screen, or nothing.' },
        { label: 'A page of photos', reply: 'Nothing to play. Still is right.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a hover preview.',
    plain: 'A video thumbnail that plays a few silent seconds when the pointer rests on it, so people can judge it without opening it.',
    alsoCalled: ['Preview on hover', 'Hover to play', 'Animated thumbnail'],
    seenIn: 'YouTube and Netflix browse pages, Vimeo, and stock video sites like Pexels.',
  },
  prompt:
    'Add hover previews to the video grid: when the pointer rests on a thumbnail for 500ms, swap in a muted, looping 4–6 second preview clip (preload="none", playsinline) with a thin progress line, and stop it on pointerleave. Only one plays at a time, nothing plays on touch devices, and nothing autoplays when prefers-reduced-motion is set.',
};
