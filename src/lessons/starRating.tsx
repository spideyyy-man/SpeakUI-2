import { useState } from 'react';
import { Star } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Say = 'stars' | 'score' | 'people';

const WORDS = ['Awful', 'Not for me', 'Fine', 'Very good', 'The best'];

/** A market cheese stall: striped awning, wooden counter, two cheeses with a card each. */
function Stall({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] text-[#101010]">
      <div aria-hidden="true" className="relative z-10 flex h-8 sm:h-16 border-2 border-[#101010]">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`flex-1 ${i % 2 ? 'bg-[#F7F7F2]' : 'bg-[#F5E642]'} rounded-b-[40%] border-b-2 border-[#101010] translate-y-2`} />
        ))}
      </div>
      <div className="mx-2 sm:mx-5 border-x-[6px] sm:border-x-[10px] border-[#A5A59D] bg-[#E8E8E2] px-2 sm:px-6 pt-7 sm:pt-9">{children}</div>
      <div aria-hidden="true" className="h-5 sm:h-7 border-2 border-[#101010] bg-[#C8C8C0]" />
      <div aria-hidden="true" className="hidden sm:flex mx-5 h-14 bg-[#333333] border-x-2 border-b-2 border-[#101010]">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="flex-1 border-r-2 border-[#101010]" />
        ))}
      </div>
    </div>
  );
}

const Wheel = () => (
  <svg viewBox="0 0 160 84" className="block h-[58px] sm:h-[84px] mx-auto" aria-hidden="true">
    <g {...ink}>
      <path d="M16 34 V58 q0 18 64 18 q64 0 64 -18 V34Z" fill="#C8C8C0" />
      <ellipse cx="80" cy="34" rx="64" ry="20" fill="#F7F7F2" />
      <path d="M80 34 L128 22 M80 34 L132 45" fill="none" />
    </g>
  </svg>
);
const Wedge = () => (
  <svg viewBox="0 0 160 84" className="block h-[58px] sm:h-[84px] mx-auto" aria-hidden="true">
    <g {...ink}>
      <path d="M18 46 L132 18 L144 40 V66 L18 74Z" fill="#F5E642" />
      <path d="M18 46 L144 40" fill="none" />
      {[
        [46, 60, 7],
        [84, 54, 5],
        [112, 58, 8],
      ].map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill="#A5A59D" />
      ))}
    </g>
  </svg>
);

/** Five stars, filled up to a score, in quarters. */
function Stars({ score }: { score: number }) {
  return (
    <span aria-hidden="true" className="relative inline-flex">
      <span className="flex">{WORDS.map((w) => <Star key={w} className="w-5 h-5 sm:w-6 sm:h-6 text-[#101010]" strokeWidth={1.6} />)}</span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${(score / 5) * 100}%` }}>
        {WORDS.map((w) => (
          <Star key={w} className="shrink-0 w-5 h-5 sm:w-6 sm:h-6 text-[#101010] fill-[#101010]" strokeWidth={1.6} />
        ))}
      </span>
    </span>
  );
}

function StarRatingStage({ beat, done, showMe }: StageProps) {
  const [say, setSay] = useState<Say>('stars');
  const [given, setGiven] = useState(0);
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { trust: () => setSay('people'), give: () => setGiven(4) });
  const detail: Say = beat === 'trust' ? say : 'people';
  const giving = beat === 'give';

  const card = (name: string, score: number, people: number, art: React.ReactNode) => (
    <div className="flex flex-col min-w-0">
      {art}
      <div className="mt-1 border-2 border-b-0 border-[#101010] bg-[#F7F7F2] px-2 sm:px-4 py-2.5 sm:py-3 text-center flex-1 min-h-[96px] sm:min-h-[108px]">
        <p className="m-0 font-display font-bold sm:text-lg">{name}</p>
        <Stars score={score} />
        <p className="m-0 text-[13px] sm:text-sm">
          {detail !== 'stars' && <span className="font-mono font-semibold">{score.toFixed(1)}</span>}
          {detail === 'people' && <span> from {people} people</span>}
        </p>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Stall>
        {giving ? (
          <div className="flex flex-col">
            <Wedge />
            <div className="mx-auto mt-1 w-full max-w-[420px] border-2 border-b-0 border-[#101010] bg-[#F7F7F2] px-2 py-3 text-center">
              <p className="m-0 font-display font-bold sm:text-lg">How was the Old Amber?</p>
              <div role="group" aria-label="Your score" className="flex justify-center">
                {WORDS.map((word, i) => (
                  <button
                    key={word}
                    type="button"
                    aria-label={`${i + 1} of 5: ${word}`}
                    aria-pressed={given === i + 1}
                    onClick={() => {
                      setGiven(i + 1);
                      if (i === 3) pass('four');
                      else if (i === 4) setHint('“The best”? You said it was very good. One fewer.');
                      else setHint(`That says “${word}”. You liked it more than that.`);
                    }}
                    className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 hover:bg-[#E8E8E2]"
                  >
                    <Star className={`w-8 h-8 sm:w-9 sm:h-9 text-[#101010] ${i < given ? 'fill-[#F5E642]' : ''}`} strokeWidth={1.8} />
                  </button>
                ))}
              </div>
              <p className="m-0 min-h-[24px] font-semibold">{given ? WORDS[given - 1] : 'Tap a star'}</p>
            </div>
          </div>
        ) : (
          <div className="relative grid grid-cols-2 gap-2 sm:gap-8">
            {card('Young Goat', 5, 2, <Wheel />)}
            {card('Old Amber', 4.6, 812, <Wedge />)}
            {named && <Tag className="absolute right-1 -top-3 sm:-top-5">How many people said so</Tag>}
          </div>
        )}
      </Stall>
      {beat === 'trust' && (
        <Toggles<Say>
          label="What the card says"
          options={[
            { id: 'stars', label: 'Only stars' },
            { id: 'score', label: 'Stars and a score' },
            { id: 'people', label: 'And how many people' },
          ]}
          value={say}
          onPick={(next) => {
            setSay(next);
            if (next === 'people') pass('people');
            else if (next === 'score') setHint('5.0 beats 4.6. But who said so? It could be the cheesemaker’s family.');
            else setHint('Five full stars look unbeatable. Something is missing.');
          }}
        />
      )}
      {(beat === 'trust' || giving) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const starRatingLesson: Lesson = {
  slug: 'star-rating',
  Stage: StarRatingStage,
  beats: [
    {
      id: 'trust',
      step: 'Trust',
      kind: 'task',
      say: 'Two cheeses. Which one would you take home?',
      detail: 'Change what the cards say until you’d trust the answer.',
      replies: {
        people: 'Two people against 812. The 4.6 is the safer bet, and only now can you see it.',
        shown: 'Two people gave the 5.0, and 812 gave the 4.6. The number of people is what makes a score believable.',
      },
    },
    {
      id: 'give',
      step: 'Give',
      kind: 'task',
      say: 'You bought the Old Amber. It was very good.',
      detail: 'Tell the stall with the stars on the card.',
      replies: {
        four: 'The words under the stars settled it: four means “very good” for everyone, not just for you.',
        shown: 'Four stars, “Very good”. The words make sure four means the same thing to everyone.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'What are five stars good at?',
      options: [
        { label: 'Comparing many things other people have tried', reply: 'Yes. Films, hotels, cheeses: a quick average from a crowd helps you shortlist.' },
        { label: 'Finding out what went wrong', reply: 'Two stars can’t say “it arrived broken”. Ask one open question instead.' },
        { label: 'A yes or no, like “Did this help?”', reply: 'Five steps is too many for that. Two buttons get far more answers.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a star rating.',
    plain: 'A row of stars that shows what people thought, or lets you say it yourself. The score means little without how many people gave it.',
    alsoCalled: ['Review score', 'Rating stars', 'Five-star rating'],
    seenIn: 'Products on Amazon, places on Google Maps, and the question after an Uber ride.',
  },
  prompt:
    'Add a star rating. For display: five stars filled in tenths, followed by the average to one decimal and the number of reviews (“4.6 from 812 reviews”), with one text alternative for the whole thing; show “No reviews yet” instead of empty stars. For input: a group of five radio buttons styled as stars, each at least 44px, filling up to the one under the pointer or focus, with a word for each step (“Very good”) shown as text. Arrow keys change the choice, and people can change or remove their answer. Don’t preselect a score, and don’t rely on colour alone to show filled stars.',
};
