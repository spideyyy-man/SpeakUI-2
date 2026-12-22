import { useState, type ReactNode } from 'react';
import { CircleAlert, X } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Place = 'flash' | 'stop' | 'strip';
type Words = 'sorry' | 'shout' | 'facts';

const SAYS: Record<Words, string> = {
  sorry: 'We apologise for any inconvenience caused.',
  shout: 'WARNING!!! PENGUINS CLOSED!!!',
  facts: 'The penguin house is closed until 2 pm. The seals eat at 11.',
};

const Penguin = ({ x, flip = false }: { x: number; flip?: boolean }) => (
  <g transform={`translate(${x} 0)${flip ? ' scale(-1 1)' : ''}`} {...ink}>
    <path d="M0 96 q-26 -6 -24 -44 q2 -36 24 -36 q22 0 24 36 q2 38 -24 44Z" fill="#101010" />
    <path d="M2 94 q-14 -8 -13 -34 q1 -22 11 -22 q16 0 17 22 q0 26 -15 34Z" fill="#F7F7F2" />
    <circle cx="7" cy="28" r="2.6" fill="#F7F7F2" stroke="none" />
    <path d="M18 30 l14 4 l-14 4Z" fill="#F5E642" />
    <path d="M-12 96 h12 M4 96 h12" stroke="#F5E642" strokeWidth="5" />
  </g>
);

/** The gate of a zoo: an arch, two ticket booths, and penguins who know nothing about it. */
function ZooGate({ strip, over, children }: { strip?: ReactNode; over?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] text-[#101010] overflow-hidden">
      {strip}
      <div aria-hidden="true" className="bg-[#333333] text-[#F5E642] text-center font-display font-bold text-xl sm:text-3xl py-2.5 sm:py-3 tracking-wide">City Zoo</div>
      <div className="relative">
        <div className="grid grid-cols-3 border-b-2 border-[#101010] text-center text-sm sm:text-base font-semibold">{children}</div>
        <svg viewBox="0 0 700 190" className="block w-full" aria-hidden="true">
          <g {...ink}>
            <path d="M0 150 q60 -40 130 -14 q50 -42 120 -10 q80 -50 160 -6 q60 -36 130 0 q80 -30 160 22 V190 H0Z" fill="#C8C8C0" />
            <path d="M0 162 H700 V190 H0Z" fill="#A5A59D" />
          </g>
          <g transform="translate(0 68)">
            <Penguin x={130} />
            <Penguin x={210} flip />
            <Penguin x={570} flip />
          </g>
          <g {...ink}>
            <path d="M330 164 V86 h100 V164" fill="#F7F7F2" />
            <path d="M320 86 h120 l-12 -20 h-96Z" fill="#F5E642" />
            <rect x="348" y="102" width="64" height="30" fill="#333333" />
            <path d="M342 138 h76" strokeWidth="4" />
          </g>
        </svg>
        {over}
      </div>
    </div>
  );
}

function AlertBannerStage({ beat, done, showMe }: StageProps) {
  const [place, setPlace] = useState<Place>('flash');
  const [words, setWords] = useState<Words>('sorry');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { place: () => setPlace('strip'), words: () => setWords('facts') });
  const first = beat === 'place';
  const spot: Place = first ? place : 'strip';
  const said: Words = beat === 'words' ? words : 'facts';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <ZooGate
        strip={
          spot === 'strip' && (
            <div className={`relative flex items-center gap-3 px-3 sm:px-5 py-3 border-b-2 border-[#101010] text-[15px] font-semibold ${said === 'shout' ? 'bg-[#101010] text-[#F5E642]' : 'bg-[#F5E642]'}`}>
              <CircleAlert aria-hidden="true" className="w-5 h-5 shrink-0" />
              <span className="flex-1">{SAYS[said]}</span>
              <X aria-hidden="true" className="w-5 h-5 shrink-0" />
              {named && <Tag className="absolute right-3 -bottom-3 z-10">Stays until you close it</Tag>}
            </div>
          )
        }
        over={
          <>
            {spot === 'flash' && (
              <span className="absolute right-2 bottom-2 w-[190px] border-2 border-dashed border-[#101010] bg-[#F7F7F2] opacity-70 px-3 py-2 text-[13px] font-semibold">Penguin house closed… gone in 3 seconds</span>
            )}
            {spot === 'stop' && (
              <span className="absolute inset-0 flex items-center justify-center bg-[rgba(16,16,16,0.78)]">
                <span className="w-[250px] border-2 border-[#101010] bg-[#F7F7F2] p-4 text-center">
                  <span className="block font-semibold">The penguin house is closed until 2 pm.</span>
                  <span className="inline-block mt-3 bg-[#101010] text-[#F7F7F2] px-5 py-2 text-sm font-semibold">OK</span>
                </span>
              </span>
            )}
          </>
        }
      >
        {['Tickets', 'Map', 'Animals'].map((t) => (
          <span key={t} className="py-3 bg-[#F7F7F2] border-r-2 last:border-r-0 border-[#101010]">
            {t}
          </span>
        ))}
      </ZooGate>
      {first && (
        <Toggles<Place>
          label="Where the news goes"
          options={[
            { id: 'flash', label: 'A note that fades' },
            { id: 'stop', label: 'A window you must close' },
            { id: 'strip', label: 'A strip along the top' },
          ]}
          value={place}
          onPick={(next) => {
            setPlace(next);
            if (next === 'strip') pass('strip');
            else if (next === 'stop') setHint('Half the visitors came for the lions. Why make them stop and press OK?');
            else setHint('Blink and you miss it. Then you queue for the penguins.');
          }}
        />
      )}
      {beat === 'words' && (
        <Toggles<Words>
          label="What the strip says"
          options={[
            { id: 'sorry', label: 'An apology' },
            { id: 'shout', label: 'A warning' },
            { id: 'facts', label: 'What, until when, what instead' },
          ]}
          value={words}
          onPick={(next) => {
            setWords(next);
            if (next === 'facts') pass('facts');
            else if (next === 'shout') setHint('Did a penguin escape? It frightens people and still leaves out the time.');
            else setHint('Sorry for what? It says nothing anyone can use.');
          }}
        />
      )}
      {(first || beat === 'words') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const alertBannerLesson: Lesson = {
  slug: 'alert-banner',
  Stage: AlertBannerStage,
  beats: [
    {
      id: 'place',
      step: 'Place',
      kind: 'task',
      say: 'The penguin house is shut until two. Visitors should know.',
      detail: 'Find a place everyone sees and nobody trips over.',
      replies: {
        strip: 'Impossible to miss, and nobody has to stop. Lion people walk straight on.',
        shown: 'A strip along the top is seen by everyone and stops no one. It stays until it’s closed.',
      },
    },
    {
      id: 'words',
      step: 'Words',
      kind: 'task',
      say: 'The strip is up. Now fill it.',
      detail: 'Choose words a family in a hurry can use.',
      replies: {
        facts: 'What’s closed, until when, and where to go instead. The seals get an audience.',
        shown: 'Three facts do the job: what’s closed, until when, and what to do instead.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Which news belongs in a strip like this?',
      options: [
        { label: 'Something that affects everyone for a while', reply: 'Yes. A closure, planned repairs, a late delivery: true for everyone, and true for hours.' },
        { label: 'Your photo was saved', reply: 'That’s a quick receipt for one person. A small note that fades is enough.' },
        { label: 'Delete this account for good?', reply: 'That needs an answer before anything else happens. Ask it in a window of its own.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a banner.',
    plain: 'A strip across the top of a page with news for everyone. It stays until it’s no longer true or you close it, and it never blocks the page.',
    alsoCalled: ['Alert banner', 'Announcement bar', 'Notification bar'],
    seenIn: 'Strike warnings on railway sites, “We’re having problems” on status pages, and free-delivery strips in shops.',
  },
  prompt:
    'Add an announcement banner above the site header: full width, one or two lines, with an icon, a message that says what is affected, until when and what to do instead, and at most one link. Push the page down rather than covering it. Offer three levels (info, warning, critical) that differ in icon and wording as well as colour, with at least 4.5:1 contrast. Use role="status", or role="alert" only for critical news. Let people close it with a 44px button, remember that for this message only, remove it by itself at its end time, and never stack more than one.',
};
