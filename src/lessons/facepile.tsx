import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Who = 'names' | 'faces';
type Edge = 'none' | 'ring';

const GOING = ['Ben Hart', 'Chloe Ng', 'Dan Price', 'Effie Shaw', 'Femi Ade', 'Gail Ross', 'Hamza Ali', 'Iris Lowe', 'Jack Moss', 'Kira Bell', 'Luke Finn', 'Mo Khan'];
const FACES = [
  { bg: '#333333', skin: '#A5A59D' },
  { bg: '#1C1C1A', skin: '#C8C8C0' },
  { bg: '#333333', skin: '#C8C8C0' },
  { bg: '#1C1C1A', skin: '#A5A59D' },
] as const;

function Face({ bg, skin, ring }: { bg: string; skin: string; ring: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={`-ml-2.5 first:ml-0 h-9 w-9 shrink-0 rounded-full ${ring ? 'shadow-[0_0_0_3px_#F7F7F2]' : ''}`} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill={bg} />
      <circle cx="16" cy="13" r="6" fill={skin} />
      <path d="M5 30 q11 -14 22 0" fill={skin} />
    </svg>
  );
}

/** A canal towpath: a lock gate with its balance beam, a narrowboat, reeds. */
function Canal({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 330 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 370 H700" stroke="#C8C8C0" strokeWidth="6" />
        <g {...ink}>
          <path d="M60 330 V240 h40 V330" fill="#333333" strokeWidth="3" />
          <path d="M80 250 L170 220" fill="none" strokeWidth="8" />
          <path d="M80 250 L170 220" fill="none" stroke="#F7F7F2" strokeWidth="3" strokeDasharray="10 10" />
          <path d="M530 330 l12 -36 h146 v36Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M560 294 v-22 h100 v22" fill="#F5E642" strokeWidth="3" />
          {[578, 606, 634].map((x) => (
            <rect key={x} x={x} y="278" width="14" height="10" fill="#141413" strokeWidth="1.5" />
          ))}
          <path d="M650 272 v-24" fill="none" strokeWidth="4" />
          {[20, 34, 150, 166].map((x) => (
            <path key={x} d={`M${x} 330 q-4 -30 4 -50 M${x + 6} 330 q4 -24 -2 -40`} fill="none" strokeWidth="2" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function FacepileStage({ beat, done, showMe }: StageProps) {
  const [who, setWho] = useState<Who>('names');
  const [edge, setEdge] = useState<Edge>('none');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { who: () => setWho('faces'), edge: () => setEdge('ring') });
  const whoing = beat === 'who';
  const edging = beat === 'edge';
  const names = whoing && who === 'names';
  const ring = whoing || !edging || edge === 'ring';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Canal>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.08em]">Your events</p>
          <div className="px-3 py-2.5">
            <p className="m-0 font-display text-[16px] font-bold leading-tight">Towpath clean-up</p>
            <p className="m-0 mt-0.5 text-[10px] text-[#333333]">Saturday 10am · meet at Lock 7 · gloves provided</p>
            {names ? (
              <p className="m-0 mt-3 text-[10px] leading-snug">
                <span className="font-semibold">Going: </span>
                {GOING.slice(0, -1).join(', ')} and {GOING[GOING.length - 1]}.
              </p>
            ) : (
              <div className="mt-3 flex items-center gap-2">
                <div className="flex items-center">
                  {FACES.map((f, i) => (
                    <Face key={i} bg={f.bg} skin={f.skin} ring={ring} />
                  ))}
                  <span className={`-ml-2.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#101010] font-mono text-[11px] font-semibold text-[#F7F7F2] ${ring ? 'shadow-[0_0_0_3px_#F7F7F2]' : ''}`}>+8</span>
                </div>
                <p className="m-0 text-[10px] leading-tight">
                  <span className="font-semibold">12 going</span>
                  <br />
                  incl. Ben and Chloe
                </p>
              </div>
            )}
            <p className="m-0 mt-3 flex gap-2 text-[11px] font-semibold">
              <span className="bg-[#F5E642] px-3 py-1">I’m going</span>
              <span className="border-2 border-[#101010] px-3 py-0.5">Maybe</span>
            </p>
          </div>
          {named && <Tag className="absolute right-2 -top-3">A few faces, then “+8”</Tag>}
        </div>
      </Canal>
      {whoing && (
        <Toggles<Who>
          label="Who’s going is shown as"
          options={[
            { id: 'names', label: 'Every name, in a sentence' },
            { id: 'faces', label: 'A few overlapping faces, then a count' },
          ]}
          value={who}
          onPick={(next) => {
            setWho(next);
            if (next === 'faces') pass('faces');
            else setHint('Twelve names in a paragraph. Aoife reads them all to find out if it’s busy, and the card is twice as tall.');
          }}
        />
      )}
      {edging && (
        <Toggles<Edge>
          label="Where the faces overlap"
          options={[
            { id: 'none', label: 'They touch, nothing between' },
            { id: 'ring', label: 'A thin ring of the card colour round each' },
          ]}
          value={edge}
          onPick={(next) => {
            setEdge(next);
            if (next === 'ring') pass('ring');
            else setHint('The pictures run together into one grey shape. Nobody can count them, or tell who’s who.');
          }}
        />
      )}
      {(whoing || edging) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const facepileLesson: Lesson = {
  slug: 'facepile',
  Stage: FacepileStage,
  beats: [
    {
      id: 'who',
      step: 'Who',
      kind: 'task',
      say: 'Aoife is deciding whether to join a towpath clean-up on Saturday. She’d rather go if it’s busy, and if people she knows are going.',
      detail: 'Decide how the event shows who’s coming.',
      replies: {
        faces: 'Four small faces overlapping in a row, then “+8”. Aoife sees at a glance it’s busy, and spots Ben and Chloe.',
        shown: 'A short row of overlapping faces with a count shows how many and who, in one line.',
      },
    },
    {
      id: 'edge',
      step: 'Edge',
      kind: 'task',
      say: 'Real photos are often dark, and they overlap.',
      detail: 'Decide what separates them.',
      replies: {
        ring: 'A thin ring in the card’s own colour round each face cuts a clean gap. Every face reads as its own circle, even dark on dark.',
        shown: 'A ring in the background colour round each picture keeps overlapping faces separate and countable.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do overlapping faces with a count help?',
      options: [
        { label: 'Showing who’s in, on or viewing something, in little space', reply: 'Yes. Events, shared files, group chats, project members.' },
        { label: 'A full list people need to read every name of', reply: 'Use a list there. Faces are for a quick sense of who.' },
        { label: 'A single person', reply: 'One face needs no pile.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a facepile.',
    plain: 'A short row of overlapping profile pictures, each ringed in the background colour, ending in a “+8” count, to show who’s involved in one line.',
    alsoCalled: ['Avatar group', 'Avatar stack', 'Stacked avatars'],
    seenIn: 'Facebook and Meetup events, Google Docs and Figma (who’s viewing), Slack channels and GitHub contributors.',
  },
  prompt:
    'Show who’s going as a facepile: up to 4 avatars at 36px overlapping by 10px, each with a 3px ring in the card background colour, then a “+8” circle in the same size. Put “12 going, incl. Ben and Chloe” beside it, naming friends first. Give the group an aria-label listing the count, and make it open the full list.',
};
