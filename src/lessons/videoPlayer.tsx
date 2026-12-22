import { useState, type ReactNode } from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Words = 'loud' | 'mute' | 'text';

const SCENES = ['Title', 'The road', 'The storm', 'The whale', 'Home'];
/** The film is ten minutes long; the whale turns up between 6:00 and 8:00. */
const sceneAt = (t: number) => Math.min(4, Math.floor(t / 2));
const clock = (t: number) => `${Math.floor(t)}:${String(Math.round((t % 1) * 60)).padStart(2, '0')}`;

function Frame({ scene }: { scene: number }) {
  return (
    <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" className="block w-full h-full" aria-hidden="true">
      <rect width="320" height="150" fill={scene === 2 ? '#333333' : '#C8C8C0'} />
      {scene === 0 && (
        <>
          <rect width="320" height="150" fill="#101010" />
          <text x="160" y="84" textAnchor="middle" fontSize="26" fontWeight="700" fill="#F5E642" className="font-display">
            Far Water
          </text>
        </>
      )}
      {scene === 1 && (
        <g {...ink}>
          <path d="M0 80 H320 V150 H0Z" fill="#A5A59D" />
          <path d="M120 150 L154 80 h12 L200 150Z" fill="#333333" />
          <path d="M160 88 v10 M160 108 v12 M160 130 v14" stroke="#F5E642" strokeWidth="4" />
          <circle cx="250" cy="40" r="16" fill="#F5E642" />
        </g>
      )}
      {scene === 2 && (
        <g {...ink}>
          <path d="M40 46 q10 -26 40 -18 q22 -20 46 2 q34 -4 30 24 H46 q-16 0 -6 -8Z" fill="#A5A59D" />
          <path d="M112 60 l-16 28 h14 l-10 30 l32 -40 h-16 l12 -18Z" fill="#F5E642" />
          <path d="M0 126 q26 -18 54 0 t54 0 t54 0 t54 0 t54 0 t54 0 V150 H0Z" fill="#101010" />
        </g>
      )}
      {scene === 3 && (
        <g {...ink}>
          <path d="M0 110 H320 V150 H0Z" fill="#333333" />
          <path d="M70 112 q4 -62 86 -62 q66 0 82 48 q14 -2 18 -26 q18 8 24 -4 q-2 30 -24 40 q-10 8 -24 4Z" fill="#F7F7F2" />
          <circle cx="106" cy="92" r="4" fill="#101010" />
          <path d="M132 46 q-2 -20 -18 -24 M136 46 q2 -20 18 -24" fill="none" strokeWidth="3" />
        </g>
      )}
      {scene === 4 && (
        <g {...ink}>
          <path d="M0 112 H320 V150 H0Z" fill="#A5A59D" />
          <path d="M112 112 V70 L160 34 L208 70 V112Z" fill="#F7F7F2" />
          <path d="M148 112 V84 h24 V112Z" fill="#F5E642" />
        </g>
      )}
    </svg>
  );
}

/** A drive-in cinema at night: the big screen, and the cars watching it. */
function DriveIn({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#1C1C1A] overflow-hidden">
      <div className="relative mx-auto w-full sm:w-[520px] sm:mt-5 border-[6px] sm:border-[10px] border-[#A5A59D] bg-[#101010]">{children}</div>
      <svg viewBox="0 0 700 92" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M180 0 V60 M520 0 V60" stroke="#A5A59D" strokeWidth="8" />
        <path d="M0 58 H700 V92 H0Z" fill="#333333" />
        {[40, 260, 470].map((cx, i) => (
          <g key={cx} {...ink} transform={`translate(${cx} 22)`}>
            <path d="M6 46 V34 q0 -8 10 -8 h16 l14 -18 h52 l18 18 h18 q10 0 10 10 v10Z" fill={i === 1 ? '#F5E642' : '#C8C8C0'} />
            <path d="M44 26 l10 -12 h18 v12Z M78 26 v-12 h16 l12 12Z" fill="#101010" />
            <circle cx="36" cy="48" r="11" fill="#101010" stroke="#A5A59D" />
            <circle cx="114" cy="48" r="11" fill="#101010" stroke="#A5A59D" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function VideoPlayerStage({ beat, done, showMe }: StageProps) {
  const [time, setTime] = useState(0.5);
  const [words, setWords] = useState<Words>('loud');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { jump: () => setTime(7), quiet: () => setWords('text') });
  const jumping = beat === 'jump';
  const t = jumping ? time : 7;
  const way: Words = beat === 'quiet' ? words : jumping ? 'loud' : 'text';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <DriveIn>
        <div className="relative h-[190px] sm:h-[250px]">
          <Frame scene={sceneAt(t)} />
          {way === 'text' && (
            <span className="absolute left-1/2 -translate-x-1/2 bottom-3 bg-[#101010] text-[#F7F7F2] px-3 py-1 text-[15px] sm:text-lg font-semibold whitespace-nowrap">There! Off the bow!</span>
          )}
          {jumping && (
            <span className="absolute bottom-2 -translate-x-1/2 w-[104px] border-2 border-[#F7F7F2] bg-[#101010] text-[#F7F7F2] text-center text-xs font-semibold" style={{ left: `clamp(58px, ${t * 10}%, calc(100% - 58px))` }}>
              <span className="block h-[46px]">
                <Frame scene={sceneAt(t)} />
              </span>
              {SCENES[sceneAt(t)]}
            </span>
          )}
          {named && <Tag className="absolute right-2 top-2">Words on, sound optional</Tag>}
        </div>
        <div aria-hidden="true" className="flex items-center gap-3 px-3 h-11 bg-[#101010] text-[#F7F7F2] font-mono text-[13px]">
          <Pause className="w-5 h-5 shrink-0" />
          <span className="relative flex-1 h-1.5 bg-[#333333]">
            <span className="absolute inset-y-0 left-0 bg-[#F5E642]" style={{ width: `${t * 10}%` }} />
            {[20, 40, 60, 80].map((at) => (
              <span key={at} className="absolute inset-y-0 w-0.5 bg-[#101010]" style={{ left: `${at}%` }} />
            ))}
          </span>
          <span>{clock(t)} / 10:00</span>
          {way === 'loud' ? <Volume2 className="w-5 h-5 shrink-0" /> : <VolumeX className="w-5 h-5 shrink-0" />}
        </div>
      </DriveIn>
      {jumping && (
        <Slider
          label="Where in the film"
          value={time}
          min={0}
          max={10}
          step={0.25}
          readout={clock(time)}
          onChange={(next) => {
            setTime(next);
            if (sceneAt(next) === 3) pass('whale');
            else setHint(`The little picture says “${SCENES[sceneAt(next)]}”. Keep looking for the whale.`);
          }}
        />
      )}
      {beat === 'quiet' && (
        <Toggles<Words>
          label="How the film is heard"
          options={[
            { id: 'loud', label: 'Sound on' },
            { id: 'mute', label: 'Sound off' },
            { id: 'text', label: 'Words on the screen' },
          ]}
          value={words}
          onPick={(next) => {
            setWords(next);
            if (next === 'text') pass('text');
            else if (next === 'mute') setHint('The baby sleeps on, but what did the captain shout?');
            else setHint('And now the baby is awake.');
          }}
        />
      )}
      {(jumping || beat === 'quiet') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const videoPlayerLesson: Lesson = {
  slug: 'video-player',
  Stage: VideoPlayerStage,
  beats: [
    {
      id: 'jump',
      step: 'Jump',
      kind: 'task',
      say: 'You arrived late. Find the part with the whale.',
      detail: 'Move through the film and watch the little picture.',
      replies: {
        whale: 'The little picture found it before the film did. No guessing, no jumping back and forth.',
        shown: 'A small preview follows your position, so you can stop right at the whale.',
      },
    },
    {
      id: 'quiet',
      step: 'Quiet',
      kind: 'task',
      say: 'The baby in the back seat has just fallen asleep.',
      detail: 'Follow the story without waking anyone.',
      replies: {
        text: 'Nobody misses a word. It helps on a train, in an office, and for anyone who can’t hear it.',
        shown: 'Words on the screen carry the story in silence, and for anyone who can’t hear it.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'A film at the top of a page: how should it start?',
      options: [
        { label: 'With a still picture and a play button', reply: 'Yes. People choose when to watch, and nothing is downloaded until they do.' },
        { label: 'Right away, with sound', reply: 'Most browsers block that, and people close the tab to make it stop.' },
        { label: 'Right away, with no way to pause', reply: 'Moving pictures pull the eye off everything else. There always has to be a pause button.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a video player.',
    plain: 'A film with its controls: play, sound, and a bar that shows where you are. Previews help you find a moment, and captions let you follow without sound.',
    alsoCalled: ['Media player', 'Video controls', 'Scrubber'],
    seenIn: 'YouTube, Netflix, and the product film on almost any shop page.',
  },
  prompt:
    'Build a video player on the native video element: a poster image with a large play button, then controls for play, a seek bar with preview thumbnails on hover and drag, current and total time, volume, captions, speed and full screen. Load nothing but the poster until play. Offer captions from a WebVTT file and remember the choice. Space plays and pauses, arrow keys skip 5 seconds, C toggles captions, F goes full screen. Hide the controls after 3 seconds of playing, never while paused or focused. Buttons are at least 44px with clear labels, no autoplay with sound, and the player keeps a 16:9 box so the page doesn’t jump.',
};
