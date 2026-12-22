import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Night = 'dim' | 'black' | 'dark';
type When = 'switch' | 'follow';
type Look = 'light' | Night;

const SCREEN: Record<Look, { page: string; text: string; head: string; glow: number }> = {
  light: { page: 'bg-[#F7F7F2]', text: 'text-[#101010]', head: 'text-[#101010]', glow: 0.4 },
  dim: { page: 'bg-[#F7F7F2]', text: 'text-[#101010]', head: 'text-[#101010]', glow: 0.18 },
  black: { page: 'bg-[#101010]', text: 'text-[#F7F7F2]', head: 'text-[#F7F7F2]', glow: 0.2 },
  dark: { page: 'bg-[#1C1C1A]', text: 'text-[#C8C8C0]', head: 'text-[#E8E8E2]', glow: 0.06 },
};

/** The book’s cover picture: a bright harbour at noon. */
const Cover = ({ dimmed }: { dimmed: boolean }) => (
  <svg viewBox="0 0 200 80" className={`block w-full ${dimmed ? 'opacity-70' : ''}`} aria-hidden="true">
    <rect width="200" height="80" fill="#E8E8E2" />
    <circle cx="150" cy="24" r="12" fill="#F5E642" />
    <path d="M0 52 H200 V80 H0Z" fill="#A5A59D" />
    <path d="M60 52 h40 l-6 10 h-28Z M80 52 V26 l16 22Z" fill="#F7F7F2" stroke="#101010" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/** A bedroom: the window (moon at night, sun at noon), the headboard and the blanket the phone peeks over. */
function Bedroom({ day, glow, children }: { day: boolean; glow: number; children: ReactNode }) {
  return (
    <div className={`relative w-full max-w-[700px] border-2 border-[#333333] overflow-hidden ${day ? 'bg-[#E8E8E2]' : 'bg-[#141413]'}`}>
      <svg viewBox="0 0 700 460" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <g {...ink} stroke={day ? '#101010' : '#333333'}>
          <rect x="40" y="40" width="150" height="190" fill={day ? '#F7F7F2' : '#1C1C1A'} strokeWidth="6" />
          <path d="M115 40 V230 M40 135 H190" fill="none" strokeWidth="4" />
          {day ? (
            <circle cx="150" cy="86" r="18" fill="#F5E642" stroke="#101010" />
          ) : (
            <>
              <path d="M150 70 a18 18 0 1 0 14 30 a14 14 0 1 1 -14 -30Z" fill="#F5E642" stroke="none" />
              <circle cx="70" cy="70" r="2" fill="#F7F7F2" stroke="none" />
              <circle cx="88" cy="180" r="2" fill="#F7F7F2" stroke="none" />
              <circle cx="164" cy="190" r="2" fill="#F7F7F2" stroke="none" />
            </>
          )}
          <path d="M520 460 V240 q0 -20 20 -20 h120 q20 0 20 20 V460" fill={day ? '#C8C8C0' : '#262623'} />
          <path d="M0 400 q180 -50 360 -10 t340 -10 V460 H0Z" fill={day ? '#A5A59D' : '#262623'} />
        </g>
      </svg>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle at 50% 42%, rgba(247,247,242,${day ? 0 : glow}) 0, transparent 55%)` }}
      />
      <div className="relative p-3 sm:py-8">{children}</div>
    </div>
  );
}

function DarkModeStage({ beat, done, showMe }: StageProps) {
  const [night, setNight] = useState<Night>('dim');
  const [when, setWhen] = useState<When>('switch');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { night: () => setNight('dark'), when: () => setWhen('follow') });
  const darkening = beat === 'night';
  const timing = beat === 'when';
  const day = timing;
  const look: Look = darkening ? night : timing ? (when === 'follow' ? 'light' : 'dark') : 'dark';
  const s = SCREEN[look];

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bedroom day={day} glow={s.glow}>
        <div className="relative mx-auto w-[230px] sm:w-[250px] rounded-[26px] border-[6px] border-[#101010] overflow-hidden">
          <div className={`relative ${s.page} ${s.text} px-3 pt-2 pb-4`}>
            <p className={`m-0 flex justify-between font-mono text-[11px] ${s.head}`}>
              <span>{day ? '12:30' : '23:10'}</span>
              <span>{timing ? (when === 'follow' ? 'Phone: light' : 'App: dark') : 'Phone: dark'}</span>
            </p>
            <p className="m-0 mt-2 font-mono text-[11px]">Chapter 4</p>
            <p className={`m-0 font-display font-bold text-lg leading-tight ${s.head}`}>The night ferry</p>
            <div className="mt-2 border border-[#333333]">
              <Cover dimmed={look === 'dark'} />
            </div>
            <p className="m-0 mt-2 text-[13px] leading-relaxed">
              The ferry left at midnight. Ida stood at the rail and watched the harbour lights shrink to a row of yellow dots, then to one, then to none.
            </p>
            <span className="mt-2 inline-block border-b-2 border-[#F5E642] text-[12px] font-semibold">Next page</span>
            {look === 'dim' && <span aria-hidden="true" className="absolute inset-0 bg-[rgba(16,16,16,0.55)]" />}
            {day && look === 'dark' && <span aria-hidden="true" className="absolute inset-0 bg-[rgba(247,247,242,0.45)]" />}
          </div>
          {named && <Tag className="absolute right-2 top-7">Dark grey, set by the phone</Tag>}
        </div>
      </Bedroom>
      {darkening && (
        <Toggles<Night>
          label="At night, the reading app should"
          options={[
            { id: 'dim', label: 'Turn the brightness down' },
            { id: 'black', label: 'Go black with white letters' },
            { id: 'dark', label: 'Go dark grey, with softer letters' },
          ]}
          value={night}
          onPick={(next) => {
            setNight(next);
            if (next === 'dark') pass('dark');
            else if (next === 'black') setHint('White letters glare against pure black, and the cover picture still blazes like a torch.');
            else setHint('Murky grey on grey. Darker, but now the words are hard to read.');
          }}
        />
      )}
      {timing && (
        <Toggles<When>
          label="How the app knows it’s night"
          options={[
            { id: 'switch', label: 'A switch in its settings' },
            { id: 'follow', label: 'It follows the phone' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'follow') pass('follow');
            else setHint('Ida flipped it at night and forgot. Now it’s dark at noon, in full sun, and she can’t find the switch.');
          }}
        />
      )}
      {(darkening || timing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const darkModeLesson: Lesson = {
  slug: 'dark-mode',
  Stage: DarkModeStage,
  beats: [
    {
      id: 'night',
      step: 'Night',
      kind: 'task',
      say: 'It’s 11 pm. Ida opens her reading app in bed, and it lights up the whole room.',
      detail: 'Choose what the app should look like at night.',
      replies: {
        dark: 'Dark grey surfaces, softened letters, a dimmed picture. Easy on the eyes, and the room stays dark.',
        shown: 'Dark grey surfaces with softened letters and a dimmed picture are easy on the eyes and keep the room dark.',
      },
    },
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'Next day at noon, in the sun, Ida opens it again.',
      detail: 'Decide how the app knows whether it’s day or night.',
      replies: {
        follow: 'The phone already knows when Ida wants it dark. The app follows, and keeps a switch for anyone who prefers otherwise.',
        shown: 'Following the phone’s own setting gets day and night right without Ida doing anything.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a dark version matter most?',
      options: [
        { label: 'Apps people use at night or for hours', reply: 'Yes. Reading, chat, maps and code: places people stay for a long time, often in the dark.' },
        { label: 'A printed poster', reply: 'Paper doesn’t glow. It needs no dark version.' },
        { label: 'Only the logo', reply: 'One dark logo on a white page is still a white page.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called dark mode.',
    plain: 'A dark version of every screen: dark grey surfaces, softened text and dimmed pictures. It follows the phone’s own setting, with a switch for anyone who wants otherwise.',
    alsoCalled: ['Dark theme', 'Night mode', 'Colour scheme'],
    seenIn: 'Your phone’s settings, YouTube, WhatsApp, and most code editors.',
  },
  prompt:
    'Add dark mode: define every colour as a CSS variable with light and dark values, follow prefers-color-scheme by default, and add a Light / Dark / System switch saved in localStorage and applied before first paint (no flash). In dark, use dark grey surfaces rather than pure black, slightly softened text, lighter surfaces instead of shadows for raised layers, and dimmed images, then re-check every text pair for 4.5:1 contrast.',
};
