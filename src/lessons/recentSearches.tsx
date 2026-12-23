import { useState, type ReactNode } from 'react';
import { Clock, Search, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Focus = 'empty' | 'recent';
type Remove = 'none' | 'remove';

const RECENT = ['Leeds → York', 'Leeds → Paris Nord', 'Leeds → Harrogate', 'Leeds → Manchester Airport'] as const;

/** A station platform: the yellow edge line, a bench, a clock on a post. */
function Platform({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 384 H700" fill="none" stroke="#F5E642" strokeWidth="6" />
        <g {...ink}>
          <path d="M90 370 V220" fill="none" strokeWidth="5" />
          <circle cx="90" cy="206" r="22" fill="#F7F7F2" strokeWidth="3" />
          <path d="M90 206 V194 M90 206 h9" fill="none" strokeWidth="2.5" />
          <path d="M30 330 h120 M30 344 h120" fill="none" stroke="#333333" strokeWidth="7" />
          <path d="M40 370 v-26 M140 370 v-26" fill="none" strokeWidth="4" />
          <path d="M540 370 V230 M660 370 V230" fill="none" strokeWidth="4" />
          <path d="M530 210 h140 v34 h-140Z" fill="#101010" strokeWidth="3" />
          <path d="M544 222 h60 M544 232 h40" fill="none" stroke="#F5E642" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function RecentSearchesStage({ beat, done, showMe }: StageProps) {
  const [focus, setFocus] = useState<Focus>('empty');
  const [remove, setRemove] = useState<Remove>('none');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { focus: () => setFocus('recent'), remove: () => setRemove('remove') });
  const focusing = beat === 'focus';
  const removing = beat === 'remove';
  const empty = focusing && focus === 'empty';
  const xs = !focusing && !(removing && remove === 'none');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Platform>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">Railhop</p>
          <p className="m-0 mx-3 mt-3 flex h-8 items-center gap-1.5 border-2 border-[#101010] px-2 text-[11px] shadow-[0_0_0_3px_#F5E642]">
            <Search aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="h-3.5 w-px bg-[#101010]" />
            <span className="text-[#333333]">Where to?</span>
          </p>
          {empty ? (
            <>
              <p className="m-0 mx-3 mt-3 font-mono text-[9px] text-[#333333]">Type a station to begin</p>
              <div className="mt-auto grid grid-cols-10 gap-[3px] bg-[#C8C8C0] p-1.5">
                {Array.from({ length: 30 }, (_, i) => (
                  <span key={i} className="h-6 rounded-[3px] border border-[#A5A59D] bg-[#F7F7F2]" />
                ))}
              </div>
            </>
          ) : (
            <div className="mx-3 mt-3 text-[11px]">
              <p className="m-0 flex justify-between font-mono text-[9px] uppercase tracking-[0.08em] text-[#333333]">
                <span>Recent</span>
                {xs && <span className="normal-case tracking-normal text-[#101010] underline">Clear all</span>}
              </p>
              <ul className="m-0 mt-1 list-none p-0">
                {RECENT.map((r) => {
                  const secret = r.includes('Paris') && !focusing;
                  return (
                    <li key={r} className={`flex items-center gap-2 border-b border-[#C8C8C0] py-2 ${secret ? 'bg-[#E8E8E2]' : ''}`}>
                      <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#333333]" />
                      <span className="flex-1">{r}</span>
                      {xs && (
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full ${secret ? 'bg-[#F5E642]' : ''}`}>
                          <X aria-hidden="true" className="h-3 w-3" />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <p className="m-0 mt-auto border-t border-[#C8C8C0] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {empty ? 'L-e-e-d-s… one thumb, coffee in the other hand' : removing && !xs ? 'No way to hide the Paris trip' : xs ? 'One tap on × and Paris is gone' : 'York is one tap away'}
          </p>
          {named && <Tag className="absolute right-2 bottom-11">Last few, one tap away</Tag>}
        </div>
      </Platform>
      {focusing && (
        <Toggles<Focus>
          label="When Marta taps the search box"
          options={[
            { id: 'empty', label: 'An empty box and the keyboard' },
            { id: 'recent', label: 'Her last few journeys listed under it' },
          ]}
          value={focus}
          onPick={(next) => {
            setFocus(next);
            if (next === 'recent') pass('recent');
            else setHint('An empty box. She types L-e-e-d-s with one thumb, for the fortieth time this month, as the train pulls in.');
          }}
        />
      )}
      {removing && (
        <Toggles<Remove>
          label="The list lets her"
          options={[
            { id: 'none', label: 'Only look at it' },
            { id: 'remove', label: 'Remove any line, or clear the lot' },
          ]}
          value={remove}
          onPick={(next) => {
            setRemove(next);
            if (next === 'remove') pass('remove');
            else setHint('Gethin taps the search box tomorrow and sees Leeds → Paris Nord. Surprise over.');
          }}
        />
      )}
      {(focusing || removing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const recentSearchesLesson: Lesson = {
  slug: 'recent-searches',
  Stage: RecentSearchesStage,
  beats: [
    {
      id: 'focus',
      step: 'Focus',
      kind: 'task',
      say: 'Marta takes the train from Leeds most days, usually to the same few places. She opens the rail app on the platform, coffee in one hand.',
      detail: 'Decide what she sees when she taps the search box.',
      replies: {
        recent: 'Her last few journeys drop down the moment she taps: Leeds → York is one thumb tap away. No typing at all.',
        shown: 'Listing someone’s last few searches as soon as the box is tapped saves retyping what they look up again and again.',
      },
    },
    {
      id: 'remove',
      step: 'Remove',
      kind: 'task',
      say: 'The family shares a tablet, and one search is a surprise anniversary trip to Paris for Gethin.',
      detail: 'Decide what she can do with the list.',
      replies: {
        remove: 'Each line has its own ×, and there’s Clear all. One tap and Paris is gone before Gethin picks up the tablet.',
        shown: 'Let people remove a single entry or clear them all. What they searched for is theirs to edit.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does listing someone’s last few searches help?',
      options: [
        { label: 'Searches people repeat: journeys, shops, recipes, music', reply: 'Yes. It saves the same typing every day.' },
        { label: 'A search people only ever do once', reply: 'There’s nothing worth remembering; the list just gets in the way.' },
        { label: 'On a shared computer, with no way to clear it', reply: 'Searches can be private. Always let people remove them or turn them off.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are recent searches.',
    plain: 'A short list of someone’s last few searches that drops down when they tap the search box, each one removable, so repeat searches take one tap.',
    alsoCalled: ['Search history', 'Recent queries', 'Zero-query suggestions'],
    seenIn: 'Google, Trainline, Amazon, Spotify, YouTube and most app search bars.',
  },
  prompt:
    'When the empty search box is focused, show the last 5 searches (stored in localStorage, newest first, no duplicates) under a “Recent” label. Each is a button with a clock icon that runs the search, plus an × button (aria-label “Remove Leeds → York”) and a “Clear all” link. Hide the list once typing starts and show live suggestions instead, and support arrow keys and Escape.',
};
