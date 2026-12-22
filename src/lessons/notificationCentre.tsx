import { useState, type ReactNode } from 'react';
import { Bell } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Group = 'one' | 'grouped';
type Read = 'each' | 'all';

const NEW = [
  ['Saturday’s match is cancelled: waterlogged pitch', '8 min'],
  ['Kit order: 3 shirts ready to collect', '1 h'],
] as const;
const EARLIER = [
  ['Ruby’s mum paid £15 subs', 'Tue'],
  ['New photo in the team album', 'Mon'],
  ['Training moved to 6pm', 'Sun'],
] as const;

/** A grass pitch: a goal with a net, corner flags, cones and a ball. */
function Pitch({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 260 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 330 H700" stroke="#F7F7F2" strokeWidth="4" />
        <g {...ink}>
          <path d="M20 330 V200 h150 V330" fill="none" stroke="#F7F7F2" strokeWidth="6" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${34 + i * 24} 204 V330`} fill="none" stroke="#E8E8E2" strokeWidth="1" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M22 ${226 + i * 26} H168`} fill="none" stroke="#E8E8E2" strokeWidth="1" />
          ))}
          <path d="M660 330 V250" fill="none" strokeWidth="3" />
          <path d="M660 250 l24 8 l-24 8Z" fill="#F5E642" strokeWidth="2" />
          {[540, 580].map((x) => (
            <path key={x} d={`M${x} 380 l8 -22 l8 22Z`} fill="#F5E642" strokeWidth="2" />
          ))}
          <circle cx="620" cy="390" r="14" fill="#F7F7F2" strokeWidth="3" />
          <path d="M614 384 l6 -4 l6 4 l-2 7 h-8Z" fill="#101010" strokeWidth="1" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function NotificationCentreStage({ beat, done, showMe }: StageProps) {
  const [group, setGroup] = useState<Group>('one');
  const [read, setRead] = useState<Read>('each');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { group: () => setGroup('grouped'), read: () => setRead('all') });
  const grouping = beat === 'group';
  const reading = beat === 'read';
  const grouped = !grouping || group === 'grouped';
  const cleared = reading && read === 'all';
  const count = cleared ? 0 : 23;

  const row = ([text, when]: readonly [string, string], unread: boolean) => (
    <li key={text} className={`flex items-start gap-2 border-b border-[#C8C8C0] px-3 py-1.5 text-[11px] leading-snug ${unread ? 'bg-[#F7F7F2]' : 'bg-[#E8E8E2] text-[#333333]'}`}>
      <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${unread ? 'bg-[#101010]' : ''}`} />
      <span className={`min-w-0 flex-1 ${unread ? 'font-semibold' : ''}`}>{text}</span>
      <span className="shrink-0 font-mono text-[10px]">{when}</span>
    </li>
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Pitch>
        <div className="relative mx-auto max-w-[320px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Riverside Under-10s</span>
            <span className="relative">
              <Bell aria-hidden="true" className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 rounded-full bg-[#F5E642] px-1 font-mono text-[9px] leading-[14px] shadow-[0_0_0_1.5px_#101010]">{count}</span>
              )}
            </span>
          </p>
          {grouped ? (
            <>
              <p className="m-0 flex justify-between px-3 pb-0.5 pt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#333333]">
                <span>New</span>
                {!grouping && <span className={`normal-case tracking-normal ${cleared ? '' : 'font-semibold text-[#101010] underline'}`}>{cleared ? 'All read' : 'Mark all as read'}</span>}
              </p>
              <ul className="m-0 list-none p-0">{NEW.map((n) => row(n, !cleared))}</ul>
              <p className="m-0 px-3 pb-0.5 pt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#333333]">Earlier</p>
              <ul className="m-0 list-none p-0">{EARLIER.map((n) => row(n, false))}</ul>
            </>
          ) : (
            <ul className="m-0 list-none p-0">
              {[EARLIER[2], NEW[1], ['Reminder: bring shin pads', 'Sat'] as const, EARLIER[0], ['Coach Tariq liked a photo', 'Fri'] as const, NEW[0]].map((n, i) => (
                <li key={i} className="border-b border-[#C8C8C0] px-3 py-1.5 text-[11px] leading-snug">
                  {n[0]}
                </li>
              ))}
              <li className="px-3 py-1 font-mono text-[10px] text-[#333333]">+ 17 more</li>
            </ul>
          )}
          {named && <Tag className="absolute right-9 -top-3">New first, read marked, cleared in one tap</Tag>}
        </div>
      </Pitch>
      {grouping && (
        <Toggles<Group>
          label="When Tariq opens the bell"
          options={[
            { id: 'one', label: 'Everything in one list' },
            { id: 'grouped', label: 'New on top, unread marked' },
          ]}
          value={group}
          onPick={(next) => {
            setGroup(next);
            if (next === 'grouped') pass('grouped');
            else setHint('Shin pads, likes, subs, and somewhere down there: “match cancelled”. Tariq drives to an empty pitch.');
          }}
        />
      )}
      {reading && (
        <Toggles<Read>
          label="23 old ones are still marked unread"
          options={[
            { id: 'each', label: 'Open each one to clear it' },
            { id: 'all', label: 'One link marks them all read' },
          ]}
          value={read}
          onPick={(next) => {
            setRead(next);
            if (next === 'all') pass('all');
            else setHint('Twenty-three taps to clear the badge, so Tariq stops looking at it, and misses the next real one.');
          }}
        />
      )}
      {(grouping || reading) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const notificationCentreLesson: Lesson = {
  slug: 'notification-centre',
  Stage: NotificationCentreStage,
  beats: [
    {
      id: 'group',
      step: 'Group',
      kind: 'task',
      say: 'Tariq coaches an under-10s football team. The club app sends him everything: payments, photos, kit, and match changes.',
      detail: 'Decide how the list looks when he taps the bell.',
      replies: {
        grouped: 'New at the top, each unread one with a dot and in bold. “Saturday’s match is cancelled” is the first thing he reads.',
        shown: 'Putting new items first, under their own heading, and marking unread ones makes the important thing easy to find.',
      },
    },
    {
      id: 'read',
      step: 'Read',
      kind: 'task',
      say: 'Tariq has read what matters, but the bell still says 23.',
      detail: 'Decide how he clears it.',
      replies: {
        all: '“Mark all as read” at the top. One tap, the badge clears, and the next real one will stand out.',
        shown: 'A “Mark all as read” link lets people reset the count in one tap, so new items stand out again.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does an app need a list of everything that happened?',
      options: [
        { label: 'When many kinds of updates arrive while people are away', reply: 'Yes. One place to catch up, newest first.' },
        { label: 'For a single important alert', reply: 'Show it where it matters, like a banner, not buried in a list.' },
        { label: 'For every click the person made', reply: 'That’s history, not news. Keep the list to things others did or the system did.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a notification centre.',
    plain: 'A panel behind a bell icon that lists recent updates, newest first, grouped into new and earlier, with unread ones marked and a way to mark them all as read.',
    alsoCalled: ['Notification inbox', 'Notification panel', 'Activity feed'],
    seenIn: 'GitHub, LinkedIn, Facebook and YouTube behind the bell, and team apps like Linear and Asana.',
  },
  prompt:
    'Add a notification centre behind the bell in the header: a panel listing notifications newest first, grouped under “New” and “Earlier”, with unread items in bold with a dot, each linking to its item and marking itself read on open. Show the unread count on the bell (capped at 99+), add a “Mark all as read” link, close on Esc or outside click, and announce new arrivals politely for screen readers.',
};
