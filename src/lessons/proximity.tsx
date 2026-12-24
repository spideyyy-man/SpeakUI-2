import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Save, Share2, Trash2 } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Slider, Tag, Toggles } from './kit';

const FIELDS = [
  { label: 'Street', value: '14 Rua das Flores' },
  { label: 'Postcode', value: '1200-195' },
  { label: 'City', value: 'Lisbon' },
];
const ROWS = [
  ['Name', 'Inês Moura'],
  ['Email', 'ines@harbour.pt'],
  ['Phone', '+351 912 000 114'],
  ['Card number', '•••• 4471'],
  ['Expiry', '09 / 28'],
  ['Security code', '•••'],
];
type Place = 'with' | 'bold' | 'apart';
const BOARD = 'relative w-full bg-[#F7F7F2] text-[#101010] border-2 border-[#101010]';

/** A designer's measurement in the sheet's margin: a bracket and its distance in pixels. */
function Measure({ px, className = '' }: { px: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`absolute left-full ml-7 flex items-center gap-1.5 ${className}`} style={{ height: px }}>
      <span className="relative h-full w-2.5 border-y border-[#101010]">
        <span className="absolute left-1/2 inset-y-0 w-px bg-[#101010]" />
      </span>
      <span className="px-1 bg-[#F5E642] font-mono text-[10px] leading-4 tabular-nums">{px}</span>
    </span>
  );
}

function Address({ near, far, named }: { near: number; far: number; named: boolean }) {
  return (
    <div className={`${BOARD} px-5 py-5`}>
      <p className="m-0 mb-1 font-display text-lg font-bold">Delivery address</p>
      {FIELDS.map((f, i) => (
        <div key={f.label} style={{ marginTop: i === 0 ? 8 : far }}>
          <p className="relative m-0 text-[13px] font-semibold">
            {f.label}
            {i === 1 && <Measure px={far} className="bottom-full" />}
          </p>
          <p className="relative m-0 border-2 border-[#101010] px-3 h-10 flex items-center text-[14px]" style={{ marginTop: near }}>
            {f.value}
            {i === 1 && <Measure px={near} className="bottom-full -mb-0.5" />}
          </p>
        </div>
      ))}
      {named && <Tag className="absolute right-5 top-[46px]">Label hugs its box</Tag>}
    </div>
  );
}

function Summary({ split, named }: { split: number; named: boolean }) {
  return (
    <div className={`${BOARD} px-5 py-4`}>
      <dl className="m-0">
      {ROWS.map(([k, v], i) => (
        <motion.div key={k} initial={false} animate={{ marginTop: i === 0 ? 0 : i === 3 ? split : 8 }} className="relative flex justify-between gap-4 text-[14px]">
          <dt className="text-[#333333]">{k}</dt>
          <dd className="m-0 font-semibold">{v}</dd>
          {i === 3 && <Measure px={split} className="bottom-full" />}
        </motion.div>
      ))}
      </dl>
      {named && <Tag className="absolute left-1/2 -translate-x-1/2 top-[97px]">A gap, not a line</Tag>}
    </div>
  );
}

function Toolbar({ place, named }: { place: Place; named: boolean }) {
  // On a narrow sheet the icons go, so all four buttons still fit on one row.
  const tool = 'inline-flex items-center gap-1.5 min-h-[40px] px-3 @max-[300px]:px-2 @max-[300px]:[&>svg]:hidden text-[13px] font-semibold border border-[#101010]/25';
  return (
    <div className={`@container ${BOARD} p-3 flex items-center gap-2`}>
      {[
        { label: 'Save', Icon: Save },
        { label: 'Duplicate', Icon: Copy },
        { label: 'Share', Icon: Share2 },
      ].map(({ label, Icon }) => (
        <motion.span layout key={label} className={tool}>
          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
          {label}
        </motion.span>
      ))}
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        className={`${tool} ${place === 'apart' ? 'ml-auto' : ''} ${place === 'bold' ? 'bg-[#101010] text-[#F7F7F2] border-transparent' : ''}`}
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        Delete
      </motion.span>
      {named && <Tag className="absolute right-3 -top-3">Set apart</Tag>}
    </div>
  );
}

function ProximityStage({ beat, done, showMe }: StageProps) {
  const [split, setSplit] = useState(8);
  const [place, setPlace] = useState<Place>('with');
  const [hint, setHint] = useState('');
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => setHint(''), [beat]);

  const pass = (id: string, outcome: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'groups') setSplit(28);
    else if (beat === 'delete') setPlace('apart');
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const sheet = named ? 'Marked up' : `${['which', 'groups', 'delete'].indexOf(beat) + 1} / 3`;
  return (
    <div className="w-full max-w-[560px]">
      {/* A printed checkout on grid paper, marked up by hand: the specimens, their measurements and the controls */}
      <div className="relative w-full pl-4 pr-12 sm:pl-8 sm:pr-20 pt-4 pb-6 bg-[#F7F7F2] text-[#101010] bg-[linear-gradient(#E8E8E2_1px,transparent_1px),linear-gradient(90deg,#E8E8E2_1px,transparent_1px)] bg-[size:16px_16px] shadow-[0_40px_80px_-32px_rgba(0,0,0,0.95)]">
        <div aria-hidden="true" className="mb-5 flex justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#333333]">
          <span>Checkout · spacing check</span>
          <span className="tabular-nums">{sheet}</span>
        </div>
        <div className="flex flex-col items-center gap-6">
          {(beat === 'which' || named) && <Address near={named ? 6 : 14} far={named ? 22 : 14} named={named} />}
          {(beat === 'groups' || named) && <Summary split={named ? 28 : split} named={named} />}
          {beat === 'groups' && (
            <Slider
              tone="paper"
              label="Space before the payment rows"
              value={split}
              min={8}
              max={48}
              step={4}
              readout={`${split} px`}
              onChange={(v) => {
                setSplit(v);
                if (v < 16) setHint('Six rows, one long list. Where does the payment part start?');
                else if (v < 24) setHint('A little clearer. More.');
                else pass('groups', 'grouped');
              }}
            />
          )}
          {(beat === 'delete' || named) && <Toolbar place={named ? 'apart' : place} named={named} />}
          {beat === 'delete' && (
            <Toggles
              tone="paper"
              label="Put Delete"
              options={[
                { id: 'with', label: 'With the others' },
                { id: 'bold', label: 'Bolder, with the others' },
                { id: 'apart', label: 'Apart, at the far end' },
              ]}
              value={place}
              onPick={(v) => {
                setPlace(v);
                if (v === 'apart') pass('delete', 'apart');
                else if (v === 'bold') setHint('Now it’s the loudest button, so eyes and thumbs go straight to it, right beside Share.');
                else setHint('Four buttons, one group: Delete looks as harmless as Duplicate.');
              }}
            />
          )}
          {!named && beat !== 'which' && (
            <p aria-live="polite" className="m-0 min-h-[1.5rem] max-w-[46ch] text-center text-sm font-semibold">
              {hint && <span className="bg-[#F5E642] px-1 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">{hint}</span>}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export const proximityLesson: Lesson = {
  slug: 'proximity-grouping',
  Stage: ProximityStage,
  beats: [
    {
      id: 'which',
      step: 'Which',
      kind: 'choice',
      say: 'Which box is the postcode?',
      options: [
        { label: 'The box above the word', reply: 'Could be. The word sits exactly as close to the box above as to the box below, so nothing says which one it names.' },
        { label: 'The box below the word', reply: 'Right, but you had to work it out: the word sits exactly as close to the box above as to the one below.' },
        { label: 'Could be either', reply: 'Exactly. The word sits as close to the box above as to the one below, so nothing says which it names.' },
      ],
    },
    {
      id: 'groups',
      step: 'Groups',
      kind: 'task',
      say: 'This is two lists pretending to be one.',
      detail: 'Separate the contact rows from the payment rows using space alone.',
      replies: {
        grouped: 'No line, no box, no heading: just a bigger gap, and your eye sees two groups. Things close together read as belonging together.',
        shown: 'A bigger gap alone splits the list in two. Things close together read as belonging together.',
      },
    },
    {
      id: 'delete',
      step: 'Delete',
      kind: 'task',
      say: 'One of these buttons can’t be undone.',
      detail: 'Place Delete so nobody hits it by accident.',
      replies: {
        apart: 'Set apart, Delete no longer belongs to the everyday group, so it’s harder to hit by mistake and clearly a different kind of action.',
        shown: 'Set apart, Delete stops belonging to the everyday group and is much harder to hit by mistake.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called proximity.',
    plain:
      'Things placed close together look like they belong together, and things further apart look separate. Space alone can group a form, split a list or set a dangerous button apart, with no lines or boxes.',
    alsoCalled: ['Law of proximity', 'Gestalt grouping', 'Grouping', 'Related spacing', 'Visual grouping'],
    seenIn: 'Every well-spaced form, checkout summaries, iOS settings groups and the separated Delete in Gmail’s toolbar.',
  },
  prompt:
    'Group with space before reaching for borders or boxes: keep a label 4–8px from its own input and 20–24px from the previous field, keep related rows 8px apart and separate groups by at least three times that, and remove dividers that duplicate what the spacing already says. Separate destructive actions from routine ones in toolbars and dialogs (push them to the far end with margin-left: auto or a divider) rather than relying on colour alone.',
};
