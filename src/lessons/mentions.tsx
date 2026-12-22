import { useState, type ReactNode } from 'react';
import { Bell, Send } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Reach = 'name' | 'at';
type List = 'names' | 'roles';

const CREW = [
  ['Bram Vos', 'Carpenter', 'BV'],
  ['Bram Kowal', 'Lighting', 'BK'],
  ['Bea Lund', 'Costumes', 'BL'],
] as const;

/** Backstage: a costume rail, a ladder against the flats, a mirror ringed with bulbs. */
function Backstage({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 120 h130 M30 120 v250 M140 120 v250" fill="none" strokeWidth="4" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${44 + i * 26} 122 l-14 20 v110 h28 v-110Z`} fill={['#F5E642', '#101010', '#E8E8E2', '#333333'][i]} strokeWidth="2" />
          ))}
          <path d="M560 370 L610 90 M620 370 L660 90" fill="none" strokeWidth="4" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${605 - i * 1} ${120 + i * 44} h${48 - i * 2}`} fill="none" strokeWidth="3" />
          ))}
          <path d="M600 30 h80 v50 h-80Z" fill="#E8E8E2" strokeWidth="3" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={604 + i * 18} cy="26" r="5" fill="#F5E642" strokeWidth="1.5" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-[3px] bg-[#F5E642] px-0.5 font-semibold">{children}</span>;
}

function MentionsStage({ beat, done, showMe }: StageProps) {
  const [reach, setReach] = useState<Reach>('name');
  const [list, setList] = useState<List>('names');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { reach: () => setReach('at'), pick: () => setList('roles') });
  const reaching = beat === 'reach';
  const picking = beat === 'pick';
  const at = !reaching || reach === 'at';
  const roles = !picking || list === 'roles';
  const suggest = !reaching;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Backstage>
        <div className="relative mx-auto max-w-[330px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold"># crew · Twelfth Night · 31 people</p>
          <div className="flex min-h-[150px] flex-col gap-2 px-3 py-2.5 text-[11px] leading-snug">
            <p className="m-0">
              <span className="block font-semibold">Ines · Stage manager</span>
              {at ? <Chip>@Bram Vos</Chip> : 'Bram,'} the trapdoor sticks again. Can you look at it before the 7:30 show?
            </p>
            {reaching && (
              <p className="m-0 inline-flex items-center gap-1 font-mono text-[10px] text-[#333333]">
                {at ? (
                  <>
                    <Bell aria-hidden="true" className="h-3 w-3" /> Bram Vos was notified
                  </>
                ) : (
                  'Sent to 31 people · nobody told directly'
                )}
              </p>
            )}
          </div>
          <div className="relative border-t-2 border-[#101010] px-3 py-2">
            {suggest && (
              <ul className="absolute bottom-full left-2 right-2 m-0 mb-1 list-none border-2 border-[#101010] bg-[#F7F7F2] p-0 text-[11px]">
                {CREW.map(([who, job, initials], i) => (
                  <li key={who} className={`flex items-center gap-2 px-2 py-1 ${i === 0 ? 'bg-[#E8E8E2]' : ''}`}>
                    {roles && <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#101010] text-[8px] font-semibold text-[#F7F7F2]">{initials}</span>}
                    <span className="font-semibold">{roles ? who : who.split(' ')[0]}</span>
                    {roles && <span className="ml-auto text-[10px] text-[#333333]">{job}</span>}
                  </li>
                ))}
              </ul>
            )}
            <p className="m-0 flex items-center justify-between text-[11px]">
              <span>{suggest ? '@Br' : 'Message # crew'}</span>
              <Send aria-hidden="true" className="h-3.5 w-3.5" />
            </p>
          </div>
          {named && <Tag className="absolute right-2 top-1">Type @, pick the person, they’re told</Tag>}
        </div>
      </Backstage>
      {reaching && (
        <Toggles<Reach>
          label="To make sure Bram sees it"
          options={[
            { id: 'name', label: 'Ines types his name' },
            { id: 'at', label: 'Ines types @ and picks him' },
          ]}
          value={reach}
          onPick={(next) => {
            setReach(next);
            if (next === 'at') pass('at');
            else setHint('One message among 200 in the crew channel today. Bram finds it at 7:25.');
          }}
        />
      )}
      {picking && (
        <Toggles<List>
          label="The list that pops up after “@Br”"
          options={[
            { id: 'names', label: 'First names only' },
            { id: 'roles', label: 'Photo, full name and job' },
          ]}
          value={list}
          onPick={(next) => {
            setList(next);
            if (next === 'roles') pass('roles');
            else setHint('Bram, Bram, Bea. Which Bram fixes trapdoors? Ines guesses, and the lighting designer gets the job.');
          }}
        />
      )}
      {(reaching || picking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const mentionsLesson: Lesson = {
  slug: 'mentions',
  Stage: MentionsStage,
  beats: [
    {
      id: 'reach',
      step: 'Reach',
      kind: 'task',
      say: 'Ines runs the stage for Twelfth Night. The trapdoor sticks, and only Bram the carpenter can fix it. The crew channel has 31 people in it.',
      detail: 'Decide how Ines makes sure Bram sees her message.',
      replies: {
        at: 'Ines types @, picks Bram, and his name turns into a highlighted link. He gets a notification straight away.',
        shown: 'Typing @ and picking a person links their name and notifies them directly, even in a busy channel.',
      },
    },
    {
      id: 'pick',
      step: 'Pick',
      kind: 'task',
      say: 'Ines types “@Br”. Two people in the crew are called Bram.',
      detail: 'Decide what the list of matches shows.',
      replies: {
        roles: 'A photo, full name and job on each row. “Bram Vos · Carpenter” is the obvious pick.',
        shown: 'Showing a photo, full name and role on each match tells people with the same name apart.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does typing @ to name someone belong?',
      options: [
        { label: 'Chats, comments and shared documents', reply: 'Yes. Anywhere people write to a group but need one person to act.' },
        { label: 'A private message to one person', reply: 'They already get every message. Their name adds nothing.' },
        { label: 'A form field for an email address', reply: 'The @ there is part of the address. Popping up a list of people would get in the way.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an @mention.',
    plain: 'Typing @ and picking a person from a list, which turns their name into a link in the message and sends them a notification.',
    alsoCalled: ['User mention', 'At-mention', 'Tagging'],
    seenIn: 'Slack, Microsoft Teams, Google Docs comments, GitHub issues, and replies on Instagram and X.',
  },
  prompt:
    'Add @mentions to the message box: typing @ opens a list of matching people (avatar, full name, role), filtered as you type, with arrow keys and Enter to pick and Esc to close. Insert the person as a highlighted, non-editable token, notify them when the message is sent, and store the user id, not just the name. Use role="listbox" with aria-activedescendant on the input.',
};
