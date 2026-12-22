import { useState, type ReactNode } from 'react';
import { ArrowDown, RefreshCw } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Cue = 'nothing' | 'arrow';

const SPOTS = [
  ['Fistral', '1.2 m', '9 s', 'Clean'],
  ['Watergate', '0.9 m', '8 s', 'Fair'],
  ['Polzeath', '1.5 m', '11 s', 'Choppy'],
  ['Sennen', '1.1 m', '10 s', 'Clean'],
] as const;

/** A surf beach: waves rolling in, a board stuck in the sand, a lifeguard flag. */
function SurfBeach({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 180 H700 V300 H0Z" fill="#A5A59D" />
        {[0, 1, 2].map((r) => (
          <path key={r} d={`M0 ${200 + r * 30} q35 -14 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0`} fill="none" stroke="#F7F7F2" strokeWidth="3" />
        ))}
        <path d="M0 300 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          <path d="M600 400 q-10 -90 10 -160 q20 70 10 160Z" fill="#F5E642" strokeWidth="3" />
          <path d="M610 250 v150" fill="none" strokeWidth="1.5" />
          <path d="M70 400 V250" fill="none" strokeWidth="4" />
          <path d="M70 250 h50 v34 h-50Z" fill="#F5E642" strokeWidth="3" />
          <path d="M70 267 h50" fill="none" stroke="#101010" strokeWidth="10" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[220px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function PullToRefreshStage({ beat, done, showMe }: StageProps) {
  const [cue, setCue] = useState<Cue>('nothing');
  const [dist, setDist] = useState(20);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { cue: () => setCue('arrow'), distance: () => setDist(80) });
  const cueing = beat === 'cue';
  const sizing = beat === 'distance';
  const arrow = !cueing || cue === 'arrow';
  const need = sizing ? dist : 80;
  // The list is pulled down 58 px of screen; with resistance that's about 1.5× more finger travel.
  const pulled = 58;
  const ready = pulled * 1.5 >= need;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <SurfBeach>
        <div className="relative mx-auto w-[240px] h-[360px] rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010] overflow-hidden">
          <p className="relative z-10 m-0 flex justify-between border-b-2 border-[#101010] bg-[#F7F7F2] px-3 py-1.5 text-xs font-semibold">
            <span>Swell · today</span>
            <span className="font-mono font-normal text-[10px]">updated 06:10</span>
          </p>
          <div className="absolute inset-x-0 top-[30px] flex h-[58px] flex-col items-center justify-center gap-0.5 text-[10px]">
            {arrow && (
              <>
                {ready ? <RefreshCw aria-hidden="true" className="h-4 w-4" /> : <ArrowDown aria-hidden="true" className="h-4 w-4" />}
                <span>{ready ? 'Let go to refresh' : 'Pull a bit further'}</span>
              </>
            )}
          </div>
          <ul className="absolute inset-x-0 bottom-0 top-[88px] m-0 list-none border-t-2 border-[#101010] bg-[#F7F7F2] p-0 shadow-[0_-4px_10px_rgba(16,16,16,0.15)]">
            {SPOTS.map(([spot, height, period, feel]) => (
              <li key={spot} className="flex items-center justify-between border-b border-[#C8C8C0] px-3 py-2 text-[11px]">
                <span className="font-semibold">{spot}</span>
                <span className="font-mono">
                  {height} · {period}
                </span>
                <span>{feel}</span>
              </li>
            ))}
          </ul>
          {named && <Tag className="absolute right-2 bottom-2">Pull, see why, let go</Tag>}
        </div>
      </SurfBeach>
      {cueing && (
        <Toggles<Cue>
          label="Above the list as Kofi pulls it down"
          options={[
            { id: 'nothing', label: 'Empty space' },
            { id: 'arrow', label: 'An arrow that turns into “Let go to refresh”' },
          ]}
          value={cue}
          onPick={(next) => {
            setCue(next);
            if (next === 'arrow') pass('arrow');
            else setHint('The list slides down into a gap. Did that do anything? Kofi pulls again, harder.');
          }}
        />
      )}
      {sizing && (
        <Slider
          label="How far to pull before it refreshes"
          value={dist}
          min={20}
          max={200}
          step={10}
          readout={`${dist} px`}
          onChange={(next) => {
            setDist(next);
            if (next >= 60 && next <= 110) pass('reach');
            else if (next > 110) setHint('Half the screen with one thumb, holding a wet board. Most pulls fall short.');
            else setHint('A tiny nudge at the top of the list reloads everything, even when Kofi only meant to scroll.');
          }}
        />
      )}
      {(cueing || sizing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const pullToRefreshLesson: Lesson = {
  slug: 'pull-to-refresh',
  Stage: PullToRefreshStage,
  beats: [
    {
      id: 'cue',
      step: 'Cue',
      kind: 'task',
      say: 'Kofi checks the surf app on the beach. The report is from 06:10, and he pulls the list down for a fresh one.',
      detail: 'Decide what appears in the gap above the list.',
      replies: {
        arrow: 'An arrow says “pull a bit further”, then turns into a spinner and “Let go to refresh”. Kofi knows exactly when to let go.',
        shown: 'An arrow that changes to “Let go to refresh” tells people the pull is working and when it’s far enough.',
      },
    },
    {
      id: 'distance',
      step: 'Distance',
      kind: 'task',
      say: 'Now set how far the list has to be pulled.',
      detail: 'Easy on purpose, hard to do by accident.',
      replies: {
        reach: 'About a thumb’s stretch. A deliberate pull works, an ordinary scroll doesn’t.',
        shown: 'A pull of roughly 60 to 110 pixels is easy on purpose and hard to trigger by accident.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does pulling a list down to reload it make sense?',
      options: [
        { label: 'Lists that change: mail, news, reports', reply: 'Yes. People expect new things at the top, so they pull for them.' },
        { label: 'A settings page', reply: 'Settings don’t change on their own. There’s nothing to fetch.' },
        { label: 'A map', reply: 'Dragging a map moves it. Pulling down would fight with panning.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called pull to refresh.',
    plain: 'Dragging a list down from the top to reload it. An arrow shows the pull is working, turns into a spinner when it’s far enough, and the list snaps back with new data.',
    alsoCalled: ['Swipe to refresh', 'Pull-down refresh', 'Refresh gesture'],
    seenIn: 'Gmail, Instagram, X and almost every news and weather app on phones.',
  },
  prompt:
    'Add pull to refresh to the list on touch devices: when scrolled to the top, dragging down moves the list with resistance (about half the finger distance), shows an arrow and “Pull a bit further”, and past 80px switches to a spinner and “Let go to refresh”. On release, fetch, then snap back and update the “updated at” time. Also provide a refresh button for mouse and keyboard users.',
};
