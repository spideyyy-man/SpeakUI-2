import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type End = 'nothing' | 'arrow' | 'basics';
type Links = 'pile' | 'groups';

const PILE = 'Tickets · Opening times · Getting here · Café · Gift shop · Parking · School trips · Feeding times · Talks · Volunteering · Membership · Birthday parties · Jobs · Press · Lost property · Our research · Accessibility · Shop · Questions · Contact';
const GROUPS: Array<[string, string[]]> = [
  ['Visit', ['Tickets', 'Opening times', 'Getting here', 'Café']],
  ['Learn', ['School trips', 'Feeding times', 'Talks']],
  ['About', ['Jobs', 'Press', 'Contact']],
];

/** Down in the deep: the water darkening with depth, bubbles, a few fish, kelp and the seabed. */
function Deep({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#262623] overflow-hidden">
      <svg viewBox="0 0 700 460" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <rect width="700" height="150" fill="#333333" />
        <rect y="150" width="700" height="150" fill="#262623" />
        <rect y="300" width="700" height="160" fill="#1C1C1A" />
        {[
          [60, 60, 5],
          [72, 34, 3],
          [640, 120, 4],
          [628, 90, 2],
          [610, 250, 3],
        ].map(([bx, by, r]) => (
          <circle key={`${bx}-${by}`} cx={bx} cy={by} r={r} fill="none" stroke="#A5A59D" strokeWidth="1.5" />
        ))}
        <g {...ink} strokeWidth="2">
          <path d="M40 200 q20 -14 40 0 q-20 14 -40 0Z M80 200 l12 -8 v16Z" fill="#F5E642" />
          <path d="M600 180 q16 -10 32 0 q-16 10 -32 0Z M632 180 l10 -6 v12Z" fill="#C8C8C0" />
          <path d="M610 330 q12 -8 24 0 q-12 8 -24 0Z M634 330 l8 -5 v10Z" fill="#A5A59D" />
          <path d="M30 460 q-14 -60 6 -120 q14 -40 -2 -80 M60 460 q12 -50 -4 -100 M650 460 q-10 -70 10 -140" fill="none" stroke="#333333" strokeWidth="6" />
        </g>
        <path d="M0 430 q120 -20 240 0 t240 0 t220 -4 V460 H0Z" fill="#A5A59D" />
      </svg>
      <div className="relative p-3 sm:px-[100px] sm:pt-8 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function SiteFooterStage({ beat, done, showMe }: StageProps) {
  const [end, setEnd] = useState<End>('nothing');
  const [links, setLinks] = useState<Links>('pile');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { end: () => setEnd('basics'), links: () => setLinks('groups') });
  const ending = beat === 'end';
  const grouping = beat === 'links';
  const shownEnd: End = ending ? end : 'basics';
  const shownLinks: Links | null = ending ? null : grouping ? links : 'groups';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Deep>
        <div className="relative mx-auto max-w-[480px] border-[5px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-2 py-1 font-mono text-[11px]">deepwater.example · scrolled to the very end</p>
          <div className="flex items-center gap-3 px-3 py-3">
            <svg viewBox="0 0 60 60" className="h-12 w-12 shrink-0" aria-hidden="true">
              <rect width="60" height="60" fill="#E8E8E2" />
              <g fill="#F5E642" stroke="#101010" strokeWidth="2" strokeLinejoin="round">
                <path d="M18 30 q0 -18 12 -18 q12 0 12 18Z" />
                <path d="M20 30 q-4 12 -10 16 M26 30 q0 14 -4 20 M34 30 q0 14 4 20 M40 30 q4 12 10 16" fill="none" />
              </g>
              <circle cx="26" cy="22" r="2" fill="#101010" />
              <circle cx="34" cy="22" r="2" fill="#101010" />
            </svg>
            <div>
              <p className="m-0 font-display font-bold text-sm sm:text-base">Meet Olga, our octopus</p>
              <p className="m-0 text-xs">She opens jars. Feeding talk daily at 14:00.</p>
            </div>
          </div>
          {shownEnd === 'nothing' && <div className="h-16" />}
          {shownEnd === 'arrow' && <p className="m-0 py-4 text-center text-xs font-semibold">↑ Back to top</p>}
          {shownEnd === 'basics' && (
            <div className="bg-[#1C1C1A] text-[#E8E8E2] px-3 py-3 text-[11px] sm:text-xs">
              {shownLinks === 'pile' && <p className="m-0 mb-2.5 leading-relaxed">{PILE}</p>}
              {shownLinks === 'groups' && (
                <div className="mb-2.5 grid grid-cols-3 gap-2">
                  {GROUPS.map(([head, items]) => (
                    <div key={head}>
                      <p className="m-0 font-semibold text-[#F5E642]">{head}</p>
                      <ul className="m-0 mt-1 p-0 list-none flex flex-col gap-0.5">
                        {items.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              <p className="m-0">Open daily 9:00–18:00 · Harbour Road 4 · Call 555 0142</p>
              <p className="m-0 mt-2 border-t border-[#333333] pt-2 text-[#A5A59D]">© Deepwater Aquarium · Privacy · Accessibility</p>
            </div>
          )}
          {named && <Tag className="absolute right-3 -bottom-3">The basics, on every page</Tag>}
        </div>
      </Deep>
      {ending && (
        <Toggles<End>
          label="What sits at the very bottom"
          options={[
            { id: 'nothing', label: 'The page just ends' },
            { id: 'arrow', label: 'Only a Back to top arrow' },
            { id: 'basics', label: 'A block with the basics' },
          ]}
          value={end}
          onPick={(next) => {
            setEnd(next);
            if (next === 'basics') pass('basics');
            else if (next === 'arrow') setHint('Back to the top, where the phone number wasn’t either.');
            else setHint('The page just stops. The visitor wanted the phone number and has nowhere left to look.');
          }}
        />
      )}
      {grouping && (
        <Toggles<Links>
          label="How the twenty links are laid out"
          options={[
            { id: 'pile', label: 'All in one paragraph' },
            { id: 'groups', label: 'Under a few short headings' },
          ]}
          value={links}
          onPick={(next) => {
            setLinks(next);
            if (next === 'groups') pass('groups');
            else setHint('Twenty links in a heap. Finding School trips means reading every one.');
          }}
        />
      )}
      {(ending || grouping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const siteFooterLesson: Lesson = {
  slug: 'site-footer',
  Stage: SiteFooterStage,
  beats: [
    {
      id: 'end',
      step: 'End',
      kind: 'task',
      say: 'A visitor scrolled all the way down the aquarium’s page, looking for its phone number.',
      detail: 'Decide what waits at the very bottom of the page.',
      replies: {
        basics: 'Hours, address and phone at the very bottom, where people scroll when they can’t find them anywhere else.',
        shown: 'A block with hours, address and phone sits where people scroll when they can’t find something.',
      },
    },
    {
      id: 'links',
      step: 'Group',
      kind: 'task',
      say: 'The aquarium wants twenty more links down there: jobs, school trips, the café…',
      detail: 'Lay the links out so people find the one they came for.',
      replies: {
        groups: 'Three short headings with a few links under each. People skim the headings and find School trips in a second.',
        shown: 'A few short headings, each with a handful of links, let people skim and find the one they came for.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What belongs in the block at the very bottom of every page?',
      options: [
        { label: 'Contact, hours, key links and the legal bits', reply: 'Yes. The things people scroll down looking for, on every page.' },
        { label: 'The main thing you want people to do', reply: 'Few people reach the bottom. Put that near the top.' },
        { label: 'Every link on the site', reply: 'That’s a site map. Choose what people actually come looking for.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a footer.',
    plain: 'The block at the bottom of every page with contact details, opening hours, grouped links and the legal small print: where people look when they can’t find something.',
    alsoCalled: ['Site footer', 'Page footer', 'Fat footer'],
    seenIn: 'The bottom of almost every website: your bank’s, the BBC’s, and any online shop’s.',
  },
  prompt:
    'Build a site footer inside a <footer> landmark: contact details and opening hours, three or four link groups with short headings (Visit, Learn, About), social links with accessible names, and a bottom row with copyright, Privacy and Accessibility links. Use a contrasting background, at least 4.5:1 text contrast, 44px tap targets on phones, and stack the groups in one column under 640px.',
};
