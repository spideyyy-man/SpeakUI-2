import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Which = 'all' | 'headline';
type Ends = 'dark' | 'light';

const LIGHT = 'linear-gradient(100deg, #F5E642 15%, #F7F7F2 85%)';
const DARK = 'linear-gradient(100deg, #F5E642 15%, #262623 85%)';
const clip = (bg: string): CSSProperties => ({ backgroundImage: bg, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' });

/** A festival field: a stage truss with lights, flags on poles, two bell tents. */
function Field({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M40 370 V200 M150 370 V200 M40 200 H150 M40 216 H150" fill="none" strokeWidth="5" />
          <path d="M40 216 l18 -16 l18 16 l18 -16 l18 16 l18 -16 l18 16" fill="none" strokeWidth="2" />
          {[62, 95, 128].map((x) => (
            <path key={x} d={`M${x} 216 v8 l-6 10 h12 l-6 -10`} fill="#F5E642" strokeWidth="2" />
          ))}
          <path d="M560 370 V210 M612 370 V232" fill="none" strokeWidth="3" />
          <path d="M560 210 l32 11 l-32 11Z" fill="#F5E642" strokeWidth="2" />
          <path d="M612 232 l28 10 l-28 10Z" fill="#F7F7F2" strokeWidth="2" />
          <path d="M500 370 l44 -66 l44 66Z" fill="#F7F7F2" strokeWidth="3" />
          <path d="M544 370 v-30 l-10 30" fill="#333333" strokeWidth="2" />
          <path d="M600 370 l38 -54 l38 54Z" fill="#C8C8C0" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[170px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function GradientTextStage({ beat, done, showMe }: StageProps) {
  const [which, setWhich] = useState<Which>('all');
  const [ends, setEnds] = useState<Ends>('dark');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { which: () => setWhich('headline'), ends: () => setEnds('light') });
  const whiching = beat === 'which';
  const ending = beat === 'ends';
  const all = whiching && which === 'all';
  const dark = ending && ends === 'dark';
  const small = all ? clip(LIGHT) : undefined;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Field>
        <div className="relative mx-auto max-w-[350px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#101010] text-[#F7F7F2]">
          <p className="m-0 flex justify-between border-b border-[#333333] px-3 py-1.5 font-mono text-[9px] text-[#A5A59D]">
            <span>riverlight.example</span>
            <span>Tickets · Line-up · Camping</span>
          </p>
          <div className="px-4 py-4">
            <p className="m-0 font-mono text-[9px] tracking-[0.12em] text-[#A5A59D]" style={small}>
              18–20 JULY · BY THE WYE
            </p>
            <p className="m-0 mt-1 w-fit font-display text-[40px] font-bold leading-[0.95]" style={clip(dark ? DARK : LIGHT)}>
              Riverlight
              <br />
              Festival
            </p>
            <p className="m-0 mt-2.5 text-[10px] leading-snug text-[#C8C8C0]" style={small}>
              Three days, two stages, one river. Camping opens Thursday at noon.
            </p>
            <p className="m-0 mt-1.5 font-mono text-[9px] text-[#C8C8C0]" style={small}>
              Fri · The Lanterns · Soft Harbour · Night Ferry
            </p>
            <p className="m-0 mt-3 flex items-center gap-3">
              <span className="bg-[#F5E642] px-3 py-1.5 text-[11px] font-semibold text-[#101010]">Get tickets</span>
              <span className="text-[10px] text-[#C8C8C0] underline" style={small}>
                See the line-up
              </span>
            </p>
          </div>
          <p className="m-0 border-t border-[#333333] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#A5A59D]">
            {all ? 'Every line shimmers. It reads like a sale banner.' : dark ? '“Festival” fades into the night. Half the name is gone.' : 'One bright blend, on the one line that matters'}
          </p>
          {named && <Tag className="absolute right-2 -top-3">Colour blended inside letters</Tag>}
        </div>
      </Field>
      {whiching && (
        <Toggles<Which>
          label="The yellow-to-white blend goes on"
          options={[
            { id: 'all', label: 'Every line, top to bottom' },
            { id: 'headline', label: 'Only the festival name' },
          ]}
          value={which}
          onPick={(next) => {
            setWhich(next);
            if (next === 'headline') pass('headline');
            else setHint('The dates, the line-up and even the link all shimmer. Nothing stands out, and the small print gets harder to read.');
          }}
        />
      )}
      {ending && (
        <Toggles<Ends>
          label="The blend runs from yellow to"
          options={[
            { id: 'dark', label: 'Near-black, like the night' },
            { id: 'light', label: 'White, bright at both ends' },
          ]}
          value={ends}
          onPick={(next) => {
            setEnds(next);
            if (next === 'light') pass('light');
            else setHint('The dark end melts into the dark page. From the back of the room, the site just says “Riverlight Fest”.');
          }}
        />
      )}
      {(whiching || ending) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const gradientTextLesson: Lesson = {
  slug: 'gradient-text',
  Stage: GradientTextStage,
  beats: [
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'Kwame is building the website for Riverlight, a small music festival by the river. He wants the name to glow like the stage lights at night.',
      detail: 'Decide which words get the yellow-to-white blend.',
      replies: {
        headline: 'Only the festival name gets the blend. It glows against the dark page, and everything else stays plain and easy to read.',
        shown: 'Save a colour blend for one big, short line, like the name or headline, and keep the rest plain.',
      },
    },
    {
      id: 'ends',
      step: 'Ends',
      kind: 'task',
      say: 'Now pick where the blend ends.',
      detail: 'The page behind it is almost black.',
      replies: {
        light: 'Yellow to white: both ends are bright against the dark page, so every letter of “Festival” stays readable.',
        shown: 'Check both ends of the blend against the background. The weaker end decides whether the word can be read.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a colour blend inside letters work?',
      options: [
        { label: 'One hero headline, a logo, or one big number', reply: 'Yes. Big, short and meant to be noticed.' },
        { label: 'Body paragraphs and small print', reply: 'Thin small letters lose the colour and get harder to read.' },
        { label: 'Links and buttons', reply: 'People find links by their colour. A blend makes them look like decoration.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called gradient text.',
    plain: 'Letters filled with a colour blend instead of one flat colour, made by clipping a gradient to the text, and used sparingly on big headlines.',
    alsoCalled: ['Text gradient', 'Gradient headline', 'Clipped gradient'],
    seenIn: 'Apple and Stripe launch pages, festival and event sites, and game title screens.',
  },
  prompt:
    'Make the hero headline gradient text: background-image: linear-gradient(100deg, #F5E642, #F7F7F2); -webkit-background-clip: text; background-clip: text; color: transparent. Use it on the one big headline only, check that both ends of the gradient have enough contrast with the background, and give a solid colour fallback with @supports not (background-clip: text).',
};
