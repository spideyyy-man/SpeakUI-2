import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Way = 'text' | 'lines' | 'pieces';

const WANTED = ['Cumin', 'Sweet paprika', 'Saffron', 'Black pepper', 'Star anise'];

/** A spice shop: jars on two shelves, and the order slip on the counter. */
function SpiceShop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] text-[#101010] overflow-hidden">
      <svg viewBox="0 0 700 150" className="block w-full" aria-hidden="true">
        <g {...ink}>
          {Array.from({ length: 11 }, (_, i) => {
            const jx = 16 + i * 61;
            const full = 18 + ((i * 7) % 5) * 7;
            return (
              <g key={jx}>
                <path d={`M${jx} 32 h46 v62 q0 8 -8 8 h-30 q-8 0 -8 -8Z`} fill="#F7F7F2" />
                <path d={`M${jx + 2} ${94 - full} h42 v${full - 2} q0 6 -6 6 h-30 q-6 0 -6 -6Z`} fill={['#F5E642', '#A5A59D', '#101010', '#C8C8C0'][i % 4]} stroke="none" />
                <path d={`M${jx} 32 h46 v62 q0 8 -8 8 h-30 q-8 0 -8 -8Z`} fill="none" />
                <path d={`M${jx - 2} 20 h50 v12 h-50Z`} fill="#A5A59D" />
                <rect x={jx + 9} y="54" width="28" height="16" fill="#E8E8E2" />
              </g>
            );
          })}
          <path d="M0 102 H700 V114 H0Z" fill="#A5A59D" />
        </g>
      </svg>
      <div className="relative bg-[#C8C8C0] border-t-2 border-[#101010] p-3 sm:px-12 sm:pt-6 sm:pb-8 -mt-5 sm:-mt-9">{children}</div>
    </div>
  );
}

function TagChipsStage({ beat, done, showMe }: StageProps) {
  const [way, setWay] = useState<Way>('text');
  const [gone, setGone] = useState(false);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { split: () => setWay('pieces'), drop: () => setGone(true) });
  const look: Way = beat === 'split' ? way : 'pieces';
  const dropping = beat === 'drop';
  const list = WANTED.filter((w) => !(w === 'Saffron' && beat !== 'split' && (gone || !dropping)));

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <SpiceShop>
        <div className="relative border-2 border-[#101010] bg-[#F7F7F2] p-3 sm:p-5">
          <p className="m-0 mb-2 font-display font-bold text-lg">Your order</p>
          <div className={`min-h-[126px] sm:min-h-[112px] border-2 border-[#101010] p-2.5 flex flex-wrap content-start gap-2 ${look === 'pieces' ? 'bg-[#E8E8E2]' : 'bg-[#F7F7F2]'}`}>
            {look === 'text' && <p className="m-0 text-base leading-relaxed">cumin sweet paprika saffron black pepper star anise</p>}
            {look === 'lines' && <p className="m-0 text-base leading-relaxed">cumin, sweet paprika,saffron, black pepper,, star anise</p>}
            {look === 'pieces' &&
              list.map((w) => (
                <span key={w} className={`inline-flex items-center border-2 border-[#101010] rounded-full bg-[#F7F7F2] text-[15px] font-semibold ${dropping ? 'pl-3.5 h-11' : 'pl-3.5 pr-1 h-9'}`}>
                  {w}
                  {dropping ? (
                    <button
                      type="button"
                      aria-label={`Remove ${w}`}
                      onClick={() => {
                        if (w === 'Saffron') {
                          setGone(true);
                          pass('gone');
                        } else setHint(`Keep the ${w.toLowerCase()}. It’s the saffron that costs a fortune.`);
                      }}
                      className="flex items-center justify-center w-11 h-10 rounded-full hover:bg-[#101010] hover:text-[#F5E642]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <X aria-hidden="true" className="w-4 h-4 mx-2" />
                  )}
                </span>
              ))}
          </div>
          <p className="m-0 mt-2 text-sm">
            {look === 'text' ? 'The shop reads: 1 spice?' : look === 'lines' ? 'The shop reads: 6 spices, one without a name' : `The shop reads: ${list.length} spices`}
          </p>
          {named && <Tag className="absolute right-3 -top-3">One word, one piece, one ×</Tag>}
        </div>
      </SpiceShop>
      {beat === 'split' && (
        <Toggles<Way>
          label="How the order is written"
          options={[
            { id: 'text', label: 'One after another' },
            { id: 'lines', label: 'With commas' },
            { id: 'pieces', label: 'Each in its own piece' },
          ]}
          value={way}
          onPick={(next) => {
            setWay(next);
            if (next === 'pieces') pass('pieces');
            else if (next === 'lines') setHint('One comma too many, and the shop packs a spice without a name.');
            else setHint('Is “sweet paprika” one thing or two? The shop can’t tell.');
          }}
        />
      )}
      {(beat === 'split' || dropping) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const tagChipsLesson: Lesson = {
  slug: 'tag-chips',
  Stage: TagChipsStage,
  beats: [
    {
      id: 'split',
      step: 'Split',
      kind: 'task',
      say: 'You want five spices. The shop can’t tell where one ends.',
      detail: 'Find a way to write the order that can’t be misread.',
      replies: {
        pieces: 'Five pieces, five spices. Both you and the shop can count them without reading.',
        shown: 'When each spice is its own piece, nobody has to guess where one ends and the next begins.',
      },
    },
    {
      id: 'drop',
      step: 'Change',
      kind: 'task',
      say: 'Saffron costs more than everything else together.',
      detail: 'Take it off the order, and leave the rest alone.',
      replies: {
        gone: 'One press, and nothing else moved. No selecting, no deleting letter by letter.',
        shown: 'The × on a piece removes just that one. No selecting, no deleting letter by letter.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where else do little pieces like these work?',
      options: [
        { label: 'The people in an email’s “To” line', reply: 'Yes. Each person is one piece you can check, move or remove.' },
        { label: 'A paragraph about yourself', reply: 'Sentences need to flow. Give them a plain box to write in.' },
        { label: 'The one button that sends the order', reply: 'It would look like one more spice. The main action needs a proper button.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are called chips.',
    plain: 'Small rounded pieces that each hold one thing: a person, a topic, a filter. You can see them, count them, and remove them one at a time.',
    alsoCalled: ['Tags', 'Pills', 'Tokens'],
    seenIn: 'The “To” line in Gmail, the filters above search results in a shop, and labels on GitHub.',
  },
  prompt:
    'Build a tag input with chips: typing and pressing Enter or comma turns the text into a chip, pasting a comma-separated list makes several, and duplicates are ignored with a short note. Each chip shows its text and a remove button with a 44px touch area labelled “Remove saffron”. Backspace in the empty field selects the last chip, and pressing it again removes it. Let chips wrap onto new lines and cut very long names at 24 characters with the full text available. Announce additions and removals politely, return focus to the field afterwards, and keep chips visually different from buttons that do something.',
};
