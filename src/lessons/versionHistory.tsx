import { useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Back = 'latest' | 'list';
type Restore = 'replace' | 'keep';

const RECIPE = [
  ['Basmati rice', '500 g'],
  ['Chicken thighs', '1 kg'],
  ['Garam masala', '2 tsp'],
  ['Green chillies', '4'],
] as const;
const CHANGED = { 'Garam masala': '8 tsp', 'Green chillies': '12' } as const;

/** A dining table: a spice tin with its little pots, a pestle and mortar, a recipe card. */
function Table({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 340 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M0 340 H700" fill="none" strokeWidth="5" />
          <ellipse cx="90" cy="320" rx="60" ry="14" fill="#C8C8C0" strokeWidth="3" />
          <path d="M30 320 v-10 h120 v10" fill="#C8C8C0" strokeWidth="3" />
          {[52, 76, 100, 124].map((x, i) => (
            <circle key={x} cx={x} cy="306" r="9" fill={i === 2 ? '#F5E642' : '#F7F7F2'} strokeWidth="2" />
          ))}
          <path d="M560 340 q0 -36 40 -36 q40 0 40 36Z" fill="#333333" strokeWidth="3" />
          <path d="M612 304 l34 -60" fill="none" strokeWidth="9" />
          <path d="M150 338 l10 -24 l46 8 l-6 22Z" fill="#F7F7F2" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-5 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function VersionHistoryStage({ beat, done, showMe }: StageProps) {
  const [back, setBack] = useState<Back>('latest');
  const [restore, setRestore] = useState<Restore>('replace');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { back: () => setBack('list'), restore: () => setRestore('keep') });
  const backing = beat === 'back';
  const restoring = beat === 'restore';
  const latest = backing && back === 'latest';
  const restored = !backing;
  const replaced = restoring && restore === 'replace';

  const versions = [
    ...(restored ? [{ when: 'Now', who: 'Halima · restored “Yesterday 19:40”', on: true, gone: false }] : []),
    { when: 'Today 14:02', who: 'Faisal · “made it spicier”', on: !restored, gone: replaced },
    { when: 'Yesterday 19:40', who: 'Halima · typed up Nani’s card', on: false, gone: false },
    { when: '3 May', who: 'Halima · first draft', on: false, gone: false },
  ];

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Table>
        <div className="relative mx-auto max-w-[340px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 py-1.5 text-[11px]">
            <span className="font-semibold">Family recipes · Nani’s biryani</span>
            <span className="font-mono text-[9px]">3 editors</span>
          </p>
          <ul className="m-0 list-none px-3 py-2 text-[10px]">
            {RECIPE.map(([item, qty]) => {
              const hot = !restored && item in CHANGED;
              return (
                <li key={item} className={`flex justify-between border-b border-[#C8C8C0] py-1 ${hot ? 'bg-[#F5E642] px-1' : ''}`}>
                  <span>{item}</span>
                  <span className="font-mono">{hot ? CHANGED[item as keyof typeof CHANGED] : qty}</span>
                </li>
              );
            })}
          </ul>
          <div className="border-t-2 border-[#101010] px-3 py-2 text-[10px]">
            {latest ? (
              <p className="m-0 font-mono text-[11px] leading-tight text-[#333333]">Only this copy exists. Nani’s amounts were typed over at 14:02.</p>
            ) : (
              <>
                <p className="m-0 font-semibold">Earlier versions</p>
                <ul className="m-0 mt-1 list-none p-0">
                  {versions.map((v) => (
                    <li key={v.when} className={`flex items-center gap-2 py-0.5 ${v.gone ? 'text-[#A5A59D] line-through' : ''}`}>
                      <span className={`h-2 w-2 shrink-0 rounded-full border-2 border-[#101010] ${v.on ? 'bg-[#101010]' : ''}`} />
                      <span className="w-[74px] shrink-0 font-mono text-[9px]">{v.when}</span>
                      <span className="truncate">{v.who}</span>
                      {backing && v.when === 'Yesterday 19:40' && (
                        <span className="ml-auto flex shrink-0 items-center gap-0.5 font-semibold underline">
                          <RotateCcw aria-hidden="true" className="h-3 w-3" />
                          Restore
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                {replaced && <p className="m-0 mt-1 font-mono text-[11px] leading-tight text-[#333333]">Faisal’s changes are gone for good.</p>}
              </>
            )}
          </div>
          {named && <Tag className="absolute right-2 -top-3">Every saved version, by who</Tag>}
        </div>
      </Table>
      {backing && (
        <Toggles<Back>
          label="The recipe document keeps"
          options={[
            { id: 'latest', label: 'Only the latest copy' },
            { id: 'list', label: 'A list of earlier versions, who and when' },
          ]}
          value={back}
          onPick={(next) => {
            setBack(next);
            if (next === 'list') pass('list');
            else setHint('Nani’s original amounts are gone. Halima has to ring her brothers to piece them back together.');
          }}
        />
      )}
      {restoring && (
        <Toggles<Restore>
          label="Restoring yesterday’s version"
          options={[
            { id: 'replace', label: 'Wipes out everything after it' },
            { id: 'keep', label: 'Adds it as the newest version' },
          ]}
          value={restore}
          onPick={(next) => {
            setRestore(next);
            if (next === 'keep') pass('keep');
            else setHint('Faisal’s edit vanishes entirely. If he’d fixed a typo too, that’s lost with it.');
          }}
        />
      )}
      {(backing || restoring) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const versionHistoryLesson: Lesson = {
  slug: 'version-history',
  Stage: VersionHistoryStage,
  beats: [
    {
      id: 'back',
      step: 'Back',
      kind: 'task',
      say: 'Halima typed up her grandmother’s biryani recipe in a document the whole family can edit. Today her brother Faisal tripled the chillies.',
      detail: 'Decide whether she can get Nani’s version back.',
      replies: {
        list: 'A list of every saved version, with who changed it and when. Yesterday’s, her typed-up copy of Nani’s card, is one tap away.',
        shown: 'Keeping earlier versions, labelled with who and when, means no edit is ever a disaster.',
      },
    },
    {
      id: 'restore',
      step: 'Restore',
      kind: 'task',
      say: 'She taps Restore on yesterday’s version.',
      detail: 'Decide what happens to Faisal’s edit.',
      replies: {
        keep: 'Yesterday’s recipe comes back as a new version at the top. Faisal’s spicy one stays in the list, so nothing is lost either way.',
        shown: 'Restoring by adding the old version on top, rather than deleting newer ones, makes restoring itself undoable.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does keeping every earlier version matter most?',
      options: [
        { label: 'Anything several people edit: documents, designs, wikis, code', reply: 'Yes. Edits collide, and someone always needs yesterday’s.' },
        { label: 'A settings toggle', reply: 'Just flip it back.' },
        { label: 'A chat message', reply: 'An “edited” label is usually enough there.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called version history.',
    plain: 'A list of every saved version of a document, with who changed it and when, where any earlier one can be viewed and restored as a new version.',
    alsoCalled: ['Revision history', 'Page history', 'Restore points'],
    seenIn: 'Google Docs, Notion, Figma, Dropbox, Wikipedia and Microsoft 365.',
  },
  prompt:
    'Add version history to shared documents: save a version on every meaningful change (debounced) and list them newest first with time, author avatar and an optional name. Selecting one shows it read-only with changes highlighted; “Restore” copies it in as a new latest version, never deleting newer ones. Group small edits by session so the list stays short.',
};
