import { useState, type ReactNode } from 'react';
import { Bold, Heading, Italic, Link, List } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Which = 'all' | 'few';
type Place = 'top' | 'over';

const FEW = [Bold, Italic, Link, List, Heading];

/** A choir rehearsal room: risers, a piano, music stands, a "Tuesday 19:30" sign. */
function RehearsalRoom({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 330 H700 V380 H0Z M0 280 H700 V330 H0Z" fill="#C8C8C0" stroke="#A5A59D" strokeWidth="3" />
        <g {...ink}>
          <path d="M20 380 v-90 h110 v90 M20 290 l14 -30 h82 l14 30" fill="#101010" />
          <path d="M28 300 h94" stroke="#F7F7F2" strokeWidth="6" strokeDasharray="5 3" fill="none" />
          {[580, 640].map((sx) => (
            <path key={sx} d={`M${sx} 380 v-80 M${sx - 18} 300 h36 l-4 -22 h-28Z`} fill="#F7F7F2" strokeWidth="3" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-10 sm:pb-[90px]">{children}</div>
    </div>
  );
}

function FormattingToolbarStage({ beat, done, showMe }: StageProps) {
  const [which, setWhich] = useState<Which>('all');
  const [place, setPlace] = useState<Place>('top');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { which: () => setWhich('few'), place: () => setPlace('over') });
  const picking = beat === 'which';
  const placing = beat === 'place';
  const set: Which = picking ? which : 'few';
  const over = !picking && (!placing || place === 'over');

  const bar = (
    <span className={`flex gap-0.5 ${set === 'few' ? '' : 'flex-wrap'}`}>
      {set === 'few'
        ? FEW.map((Icon, i) => (
            <span key={i} className="flex h-6 w-6 items-center justify-center">
              <Icon aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
          ))
        : Array.from({ length: 36 }, (_, i) => <span key={i} className={`h-3.5 w-3.5 border border-[#A5A59D] ${i % 9 === 0 ? 'bg-[#C8C8C0]' : ''}`} />)}
    </span>
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <RehearsalRoom>
        <div className="relative mx-auto max-w-[380px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Newsletter · March</p>
          {!over && <div className="border-b-2 border-[#101010] bg-[#E8E8E2] px-2 py-1.5">{bar}</div>}
          <div className="px-3 py-3 text-xs leading-relaxed">
            <p className="m-0 font-display font-bold text-base">Spring concert</p>
            <p className="m-0 mt-1">We sing the Fauré on Saturday 22nd at St Anne’s. Doors open at 18:30, and black clothes please.</p>
            <p className="m-0 mt-2">Tea after rehearsal moves to the hall kitchen. Thanks to Bev for the new urn.</p>
            <p className="relative m-0 mt-5">
              <span className="relative">
                <span className="bg-[#C8C8C0]">Children go free</span>
                {over && <span className="absolute bottom-full left-0 mb-1 border-2 border-[#101010] bg-[#101010] text-[#F7F7F2] px-1">{bar}</span>}
              </span>
              , and tickets are £12. Bring a friend!
            </p>
          </div>
          {named && <Tag className="absolute right-3 -top-3">Five buttons, right where you select</Tag>}
        </div>
      </RehearsalRoom>
      {picking && (
        <Toggles<Which>
          label="The buttons on offer"
          options={[
            { id: 'all', label: 'Every format there is' },
            { id: 'few', label: 'Bold, italic, link, list, heading' },
          ]}
          value={which}
          onPick={(next) => {
            setWhich(next);
            if (next === 'few') pass('few');
            else setHint('Thirty-six tiny squares: fonts, colours, tables, superscript. Pat needs bold, and has to hunt for it.');
          }}
        />
      )}
      {placing && (
        <Toggles<Place>
          label="The buttons appear"
          options={[
            { id: 'top', label: 'Fixed at the top' },
            { id: 'over', label: 'Just above the words picked' },
          ]}
          value={place}
          onPick={(next) => {
            setPlace(next);
            if (next === 'over') pass('over');
            else setHint('Pat picks words at the bottom of a long letter, then scrolls all the way up to find Bold.');
          }}
        />
      )}
      {(picking || placing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const formattingToolbarLesson: Lesson = {
  slug: 'formatting-toolbar',
  Stage: FormattingToolbarStage,
  beats: [
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'Pat, the choir’s secretary, writes the monthly newsletter in the website’s editor.',
      detail: 'Choose which formatting buttons the editor offers.',
      replies: {
        few: 'Five buttons cover a newsletter: bold, italic, link, list, heading. Pat finds each one without looking.',
        shown: 'Offering only the few formats people need makes each one easy to find, and keeps the letters consistent.',
      },
    },
    {
      id: 'place',
      step: 'Place',
      kind: 'task',
      say: 'Pat picks “Children go free” near the end, to make it bold.',
      detail: 'Decide where the buttons appear.',
      replies: {
        over: 'The five buttons pop up right above the picked words. One tap, and back to writing.',
        shown: 'Showing the buttons just above the picked words keeps them under the pointer, however long the letter.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do buttons like bold and link belong?',
      options: [
        { label: 'Places people write formatted text', reply: 'Yes. Posts, documents, emails, comments that allow links and lists.' },
        { label: 'A name or email box', reply: 'Those are plain text. Bold has no meaning in an email address.' },
        { label: 'A search box', reply: 'Searches are plain words. Formatting would be ignored.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a formatting toolbar.',
    plain: 'The row of buttons, like bold, italic and link, for styling text as you write. Good ones offer only the few that matter and appear right where you select.',
    alsoCalled: ['Rich text toolbar', 'Editor toolbar', 'Floating toolbar'],
    seenIn: 'Medium’s and Notion’s pop-up buttons over selected text, Google Docs, and the comment box on GitHub.',
  },
  prompt:
    'Add a formatting toolbar to the editor with only Bold, Italic, Link, Bulleted list and Heading. Show it floating just above the current text selection (flipping below near the top edge), hide it when the selection collapses, mark active formats with aria-pressed, support Ctrl/Cmd+B, I and K, and use role="toolbar" with arrow-key navigation between buttons.',
};
