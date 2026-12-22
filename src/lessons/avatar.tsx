import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ImageOff, UserRound } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, useBeats } from './kit';

type Mark = 'number' | 'name' | 'face';
type Blank = 'empty' | 'head' | 'letter';
type Kid = 'theo' | 'ada' | 'noor' | 'kai';

const KIDS: Array<{ id: Kid; name: string; looks: string; wall: string }> = [
  { id: 'theo', name: 'Theo', looks: 'light curls and freckles', wall: '#333333' },
  { id: 'ada', name: 'Ada', looks: 'big round hair and a headband', wall: '#F7F7F2' },
  { id: 'noor', name: 'Noor', looks: 'round glasses and two buns', wall: '#E8E8E2' },
  { id: 'kai', name: 'Kai', looks: 'a straight fringe', wall: '#C8C8C0' },
];

const NEWCOMERS = [
  { name: 'Sam', letter: 'S', colour: 'yellow', paint: 'bg-[#F5E642] text-[#101010]' },
  { name: 'Bea', letter: 'B', colour: 'black', paint: 'bg-[#101010] text-[#F7F7F2]' },
];

const ink = { stroke: '#101010', strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** One child's head in a 64-unit square, used on the signs and for Noor on the bench. */
function Head({ who }: { who: Kid }) {
  const face = (skin: string) => (
    <>
      <ellipse cx="32" cy="34" rx="14" ry="15" fill={skin} {...ink} />
      <circle cx="26" cy="35" r="1.8" fill="#101010" />
      <circle cx="38" cy="35" r="1.8" fill="#101010" />
      <path d="M27 42 q5 4.5 10 0" fill="none" {...ink} />
    </>
  );
  if (who === 'noor')
    return (
      <>
        <circle cx="16" cy="17" r="8" fill="#101010" />
        <circle cx="48" cy="17" r="8" fill="#101010" />
        {face('#C8C8C0')}
        <path d="M17 33 q-2 -19 15 -19 q17 0 15 19 q-4 -9 -15 -9 q-11 0 -15 9Z" fill="#101010" />
        <g fill="none" {...ink}>
          <circle cx="26" cy="35" r="5.2" />
          <circle cx="38" cy="35" r="5.2" />
          <path d="M31.2 35 h1.6" />
        </g>
      </>
    );
  if (who === 'theo')
    return (
      <>
        {face('#F7F7F2')}
        {[
          [18, 28],
          [20, 20],
          [27, 15],
          [35, 14],
          [43, 19],
          [46, 27],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6" fill="#A5A59D" {...ink} />
        ))}
        {[22, 25, 39, 42].map((x) => (
          <circle key={x} cx={x} cy="39.5" r="0.9" fill="#333333" />
        ))}
      </>
    );
  if (who === 'ada')
    return (
      <>
        <circle cx="32" cy="27" r="22" fill="#101010" />
        {face('#A5A59D')}
        <path d="M17 27 q15 -10 30 0 l0 -6 q-15 -9 -30 0Z" fill="#F5E642" {...ink} />
      </>
    );
  return (
    <>
      {face('#E8E8E2')}
      <path d="M16 38 V27 q0 -15 16 -15 q16 0 16 15 V38 h-4 V29 h-24 v9Z" fill="#333333" {...ink} />
    </>
  );
}

function Coat() {
  return (
    <svg viewBox="0 0 60 88" className="block h-full mx-auto" aria-hidden="true">
      <g fill="#F5E642" {...ink}>
        <path d="M17 23 L5 57 l9 4 L21 40Z" />
        <path d="M43 23 L55 57 l-9 4 L39 40Z" />
        <path d="M16 22 q14 7 28 0 L50 80 q-20 6 -40 0Z" />
        <path d="M17 23 q-2 -18 13 -18 q15 0 13 18 q-13 8 -26 0Z" />
        <path d="M30 27 V83 M15 60 h9 M36 60 h9" fill="none" />
      </g>
      <ellipse cx="30" cy="19" rx="8" ry="5.5" fill="#333333" />
      <path d="M30 0 v9" fill="none" {...ink} />
      {[38, 50, 62].map((y) => (
        <circle key={y} cx="33.5" cy={y} r="1.7" fill="#101010" />
      ))}
    </svg>
  );
}

/** Noor, sitting on the bench: in a striped jumper, then in the coat. */
function Noor({ dressed }: { dressed: boolean }) {
  return (
    <svg viewBox="0 0 100 130" className="block h-full" role="img" aria-label={`Noor: ${KIDS[2]!.looks}`}>
      <g {...ink}>
        <path d="M36 88 h12 v26 h-12Z M52 88 h12 v26 h-12Z" fill="#333333" />
        <path d="M30 112 h18 v14 h-22 q0 -9 4 -14Z M52 112 h18 q4 5 4 14 h-22Z" fill="#101010" />
        <path d="M33 56 L22 84 l8 4 L38 70Z M67 56 L78 84 l-8 4 L62 70Z" fill={dressed ? '#F5E642' : '#F7F7F2'} />
        <path d={dressed ? 'M33 55 q17 -8 34 0 L72 98 q-22 6 -44 0Z' : 'M34 55 q16 -8 32 0 L67 92 h-34Z'} fill={dressed ? '#F5E642' : '#F7F7F2'} />
        {dressed ? <path d="M50 54 V101" fill="none" /> : <path d="M35 64 h30 M34 73 h32 M34 82 h32" fill="none" strokeWidth="4" />}
      </g>
      {dressed && [66, 77, 88].map((y) => <circle key={y} cx="54" cy={y} r="1.8" fill="#101010" />)}
      <g transform="translate(18 2)">
        <Head who="noor" />
      </g>
    </svg>
  );
}

const plate = 'flex items-center justify-center w-11 h-11 sm:w-16 sm:h-16 rounded-full border-2 border-[#101010] overflow-hidden';

/** What hangs above one of the first four pegs. */
function KidSign({ kid, number, mark }: { kid: (typeof KIDS)[number]; number: number; mark: Mark }) {
  if (mark === 'number') return <span className={`${plate} bg-[#F7F7F2] font-mono text-lg sm:text-2xl font-semibold`}>{number}</span>;
  if (mark === 'name')
    return <span className="px-1.5 sm:px-3 py-1 border-2 border-[#101010] bg-[#F7F7F2] text-[13px] sm:text-base font-semibold">{kid.name}</span>;
  return (
    <span className={plate}>
      <svg viewBox="0 0 64 64" className="block w-full h-full" role="img" aria-label={`A face with ${kid.looks}`}>
        <rect width="64" height="64" fill={kid.wall} />
        <path d="M10 66 q0 -17 22 -17 q22 0 22 17Z" fill="#F5E642" {...ink} />
        <Head who={kid.id} />
      </svg>
    </span>
  );
}

function NewSign({ kid, blank }: { kid: (typeof NEWCOMERS)[number]; blank: Blank }) {
  if (blank === 'empty')
    return (
      <span role="img" aria-label="An empty frame" className={`${plate} border-dashed text-[#333333]`}>
        <ImageOff className="w-5 h-5 sm:w-6 sm:h-6" />
      </span>
    );
  if (blank === 'head')
    return (
      <span role="img" aria-label="A plain grey head" className={`${plate} bg-[#C8C8C0] text-[#333333]`}>
        <UserRound className="w-6 h-6 sm:w-9 sm:h-9" />
      </span>
    );
  return (
    <span role="img" aria-label={`${kid.letter} on ${kid.colour}`} className={`${plate} ${kid.paint} font-display text-xl sm:text-3xl font-bold`}>
      {kid.letter}
    </span>
  );
}

/** One peg: its sign, its stretch of the rail, and whatever hangs from it. */
function Peg({ sign, children }: { sign?: ReactNode; children?: ReactNode }) {
  return (
    <li className="flex flex-col items-center">
      <span className="flex items-center h-12 sm:h-[72px]">{sign}</span>
      <span aria-hidden="true" className="relative w-full h-3 mt-1.5 bg-[#A5A59D] border-y-2 border-[#101010]">
        <span className="absolute left-1/2 top-0 -translate-x-1/2 w-3 h-3 rounded-full bg-[#101010]" />
      </span>
      <span className="block w-full h-[84px] sm:h-[124px]">{children}</span>
    </li>
  );
}

/** A nursery cloakroom: paintings on a string, a rail of pegs, and a bench to wait on. */
function Cloakroom({ pegs, bench }: { pegs: ReactNode; bench: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] overflow-hidden border-2 border-[#333333] bg-[#F7F7F2] text-[#101010]">
      <svg viewBox="0 0 700 92" className="hidden sm:block w-full" aria-hidden="true">
        <path d="M0 8 Q350 34 700 8" fill="none" stroke="#333333" strokeWidth="1.5" />
        <g {...ink}>
          <g transform="translate(70 14) rotate(-3)">
            <rect width="78" height="60" fill="#E8E8E2" />
            <circle cx="39" cy="32" r="12" fill="#F5E642" />
            <path d="M39 10 v5 M39 49 v5 M17 32 h5 M56 32 h5 M24 17 l3 3 M54 17 l-3 3 M24 47 l3 -3 M54 47 l-3 -3" />
          </g>
          <g transform="translate(240 22) rotate(2)">
            <rect width="78" height="60" fill="#E8E8E2" />
            <path d="M20 50 V30 L39 14 L58 30 V50Z" fill="#F7F7F2" />
            <path d="M34 50 V38 h10 v12" fill="#333333" />
          </g>
          <g transform="translate(400 23) rotate(-2)">
            <rect width="78" height="60" fill="#E8E8E2" />
            <path d="M22 48 V18 l9 7 h16 l9 -7 V48Z" fill="#A5A59D" />
            <path d="M32 34 v1 M46 34 v1 M36 41 q3 3 6 0 M14 36 h10 M54 36 h10" fill="none" />
          </g>
          <g transform="translate(556 16) rotate(3)">
            <rect width="78" height="60" fill="#E8E8E2" />
            <path d="M12 50 a27 27 0 0 1 54 0" fill="none" stroke="#333333" strokeWidth="6" />
            <path d="M20 50 a19 19 0 0 1 38 0" fill="none" stroke="#F5E642" strokeWidth="6" />
            <path d="M28 50 a11 11 0 0 1 22 0" fill="none" stroke="#A5A59D" strokeWidth="6" />
          </g>
        </g>
      </svg>
      <div className="relative pt-6 sm:pt-2">{pegs}</div>
      <div className="relative h-[108px] sm:h-[138px] border-t-2 border-[#101010] bg-[#E8E8E2] bg-[repeating-linear-gradient(90deg,transparent_0_46px,#C8C8C0_46px_48px)]">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3 sm:h-4 bg-[#A5A59D] border-t-2 border-[#101010]" />
        <span aria-hidden="true" className="absolute inset-x-3 sm:inset-x-6 bottom-[22px] sm:bottom-[30px] h-3 bg-[#F7F7F2] border-2 border-[#101010]" />
        <span aria-hidden="true" className="absolute left-8 sm:left-14 bottom-1.5 w-2.5 h-4 sm:h-6 bg-[#333333]" />
        <span aria-hidden="true" className="absolute right-8 sm:right-14 bottom-1.5 w-2.5 h-4 sm:h-6 bg-[#333333]" />
        <svg viewBox="0 0 170 96" className="hidden sm:block absolute right-20 bottom-[5px] h-[96px]" aria-hidden="true">
          <g {...ink}>
            <path d="M96 60 V28 q0 -18 20 -18 q20 0 20 18 V60Z" fill="#333333" />
            <path d="M108 10 q8 -11 16 0" fill="none" />
            <rect x="103" y="36" width="26" height="17" rx="3" fill="#A5A59D" />
            <path d="M14 70 h13 v13 h9 v8 h-22Z M42 70 h13 v13 h9 v8 h-22Z" fill="#101010" />
          </g>
        </svg>
        {bench}
      </div>
    </div>
  );
}

const PICK: Record<Mark, string> = {
  number: 'Which number is Noor’s? You’d have to ask someone.',
  name: 'That works for you. Noor is three and can’t read yet.',
  face: 'Now find Noor’s face, and take the coat under it.',
};

function AvatarStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [chosenMark, setChosenMark] = useState<Mark>('number');
  const [chosenBlank, setChosenBlank] = useState<Blank>('empty');
  const [taken, setTaken] = useState(false);
  const { hint, setHint, pass, named } = useBeats(
    { beat, done, showMe },
    {
      whose: () => {
        setChosenMark('face');
        setTaken(true);
      },
      missing: () => setChosenBlank('letter'),
    }
  );

  const finding = beat === 'whose';
  const mark: Mark = finding ? chosenMark : 'face';
  const blank: Blank = beat === 'missing' ? chosenBlank : 'letter';
  const dressed = taken || !finding;

  const take = (kid: (typeof KIDS)[number]) => {
    if (taken) return;
    if (mark === 'number') setHint('Maybe. A number only helps if you remember whose it is.');
    else if (mark === 'name') setHint(kid.id === 'noor' ? 'You found it by reading. Noor can’t do that yet.' : `That one is ${kid.name}’s.`);
    else if (kid.id === 'noor') {
      setTaken(true);
      pass('match');
    } else setHint(`That’s ${kid.name}: ${kid.looks}. Noor has ${KIDS[2]!.looks}.`);
  };

  const coatLabel = (kid: (typeof KIDS)[number], number: number) =>
    mark === 'number' ? `Coat under number ${number}` : mark === 'name' ? `Coat under the name ${kid.name}` : `Coat under the face with ${kid.looks}`;

  const says = finding ? (taken ? 'That’s mine!' : 'Which one’s mine?') : beat === 'missing' ? (blank === 'letter' ? 'S is for Sam!' : 'Which one’s Sam’s?') : null;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Cloakroom
        pegs={
          <>
            <ul className="grid grid-cols-6 m-0 p-0 list-none">
              {KIDS.map((kid, i) => {
                const gone = kid.id === 'noor' && dressed;
                const coat = (
                  <motion.span
                    className="block h-full"
                    initial={false}
                    animate={{ opacity: gone ? 0 : 1, y: gone ? 14 : 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  >
                    <Coat />
                  </motion.span>
                );
                return (
                  <Peg key={kid.id} sign={<KidSign kid={kid} number={i + 1} mark={mark} />}>
                    {finding ? (
                      <button
                        type="button"
                        aria-label={gone ? 'Noor’s empty peg' : coatLabel(kid, i + 1)}
                        aria-disabled={gone}
                        onClick={() => take(kid)}
                        className="block w-full h-full pb-1 transition-colors hover:bg-[#E8E8E2] aria-disabled:hover:bg-transparent"
                      >
                        {coat}
                      </button>
                    ) : (
                      <span className="block h-full pb-1">{coat}</span>
                    )}
                  </Peg>
                );
              })}
              {NEWCOMERS.map((kid) =>
                finding ? (
                  <Peg key={kid.name} />
                ) : (
                  <Peg key={kid.name} sign={<NewSign kid={kid} blank={blank} />}>
                    <span className="block h-full pb-1">
                      <Coat />
                    </span>
                  </Peg>
                )
              )}
            </ul>
            {named && <Tag className="absolute right-2 top-0.5 sm:-top-3">No photo yet? Use a letter</Tag>}
          </>
        }
        bench={
          <>
            <span className="absolute left-5 sm:left-12 bottom-0.5 h-[100px] sm:h-[130px]">
              <Noor dressed={dressed} />
            </span>
            {says && (
              <span className="absolute left-[104px] sm:left-[158px] top-3 sm:top-5 px-3 py-1.5 border-2 border-[#101010] bg-[#F7F7F2] text-sm sm:text-base font-semibold whitespace-nowrap">
                <span aria-hidden="true" className="absolute -left-[7px] top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-[#F7F7F2] border-l-2 border-b-2 border-[#101010]" />
                {says}
              </span>
            )}
          </>
        }
      />

      {finding && (
        <Toggles<Mark>
          label="What goes above each peg"
          options={[
            { id: 'number', label: 'A number' },
            { id: 'name', label: 'A name' },
            { id: 'face', label: 'A face' },
          ]}
          value={chosenMark}
          onPick={(next) => {
            setChosenMark(next);
            setHint(taken ? '' : PICK[next]);
          }}
        />
      )}
      {beat === 'missing' && (
        <Toggles<Blank>
          label="What goes above the new pegs"
          options={[
            { id: 'empty', label: 'An empty frame' },
            { id: 'head', label: 'A plain grey head' },
            { id: 'letter', label: 'A letter in their own colour' },
          ]}
          value={chosenBlank}
          onPick={(next) => {
            setChosenBlank(next);
            if (next === 'letter') pass('letter');
            else if (next === 'empty') setHint('It looks like something broke, and it still doesn’t say whose peg this is.');
            else setHint('Tidy, but both signs are the same. Which peg is Sam’s?');
          }}
        />
      )}
      {(finding || beat === 'missing') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const avatarLesson: Lesson = {
  slug: 'avatar',
  Stage: AvatarStage,
  beats: [
    {
      id: 'whose',
      step: 'Whose',
      kind: 'task',
      say: 'Four yellow coats, all the same. Noor wants to go home.',
      detail: 'Choose a sign Noor can recognise, then take Noor’s coat off its peg.',
      replies: {
        match: 'One look was enough. A face says whose it is before anyone has to read or remember.',
        shown: 'With a face above each peg, Noor finds the right coat at a glance. No reading, no remembering.',
      },
    },
    {
      id: 'missing',
      step: 'Missing',
      kind: 'task',
      say: 'Sam and Bea start today. Nobody has a photo of them yet.',
      detail: 'Choose what goes above their pegs until there is one.',
      replies: {
        letter: 'Nothing looks broken, and the two pegs can’t be mixed up. A photo can take over later.',
        shown: 'A letter in their own colour tells the two pegs apart from day one. A photo can take over later.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where would little faces like these help most?',
      options: [
        { label: 'Beside each message in a group chat', reply: 'Yes. Many people share that list, and a face tells you who is talking before you read a word.' },
        { label: 'Instead of names, in a list of strangers', reply: 'You can’t recognise someone you’ve never met. Keep the name, and put the face next to it.' },
        { label: 'Beside each product in a shop', reply: 'A product isn’t a person. Show the product itself, big enough to judge.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an avatar.',
    plain:
      'A small picture that stands for a person, so you can tell whose something is at a glance. When there’s no photo, it shows their initials on a colour of their own.',
    alsoCalled: ['Profile picture', 'Profile photo', 'User icon'],
    seenIn: 'The circles beside your chats in WhatsApp, the faces at the top of a shared Google Doc, and your own in the corner of Gmail.',
  },
  prompt:
    'Build an avatar component: a circle in 24, 32, 40 and 64px sizes showing the person’s photo with object-fit: cover, at a fixed size so nothing shifts while it loads. While the photo loads, or if it is missing or fails, show their initials (two letters at most) on a background colour picked from their user id, so the same person always gets the same colour, with at least 4.5:1 contrast. Never show a broken image or an identical grey silhouette for everyone. If the name is written next to it, hide the avatar from screen readers; if it stands alone, use the name as its alt text; if it opens a menu, make it a button of at least 44px labelled with what it does. For a group, overlap up to four with a 2px ring in the page colour, end with “+3” for the rest, and give screen readers the full list of names. Fade the photo in over 150ms, or show it at once under prefers-reduced-motion.',
};
