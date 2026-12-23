import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Who = 'vague' | 'real';
type Where = 'page' | 'button';

/** A pottery studio: a wheel, a shelf of drying pots, a bucket of slip. */
function Studio({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 240 h150" fill="none" strokeWidth="5" />
          {[
            [30, 'M0 0 q-4 -18 4 -28 h16 q8 10 4 28Z'],
            [74, 'M0 0 q-10 -10 -2 -22 h28 q8 12 -2 22Z'],
            [124, 'M0 0 v-34 q14 -8 28 0 v34Z'],
          ].map(([x, d], i) => (
            <path key={i} d={String(d)} transform={`translate(${x} 240)`} fill={i === 1 ? '#F5E642' : '#C8C8C0'} strokeWidth="2.5" />
          ))}
          <path d="M560 370 v-60 h100 v60" fill="#333333" strokeWidth="3" />
          <ellipse cx="610" cy="306" rx="56" ry="10" fill="#C8C8C0" strokeWidth="3" />
          <path d="M596 300 q-6 -22 6 -32 h16 q12 10 6 32Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M60 370 l6 -40 h48 l6 40Z" fill="#F7F7F2" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-5 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function Quote({ real }: { real: boolean }) {
  return real ? (
    <figure className="m-0 flex gap-2 border-2 border-[#101010] bg-[#F7F7F2] p-2">
      <svg viewBox="0 0 32 32" className="h-9 w-9 shrink-0 rounded-full" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#333333" />
        <circle cx="16" cy="13" r="6" fill="#C8C8C0" />
        <path d="M5 30 q11 -14 22 0" fill="#C8C8C0" />
      </svg>
      <figcaption className="text-[9px] leading-snug">
        <span className="block text-[10px]">“I’d never touched clay. By week six I’d made the cups for my sister’s wedding.”</span>
        <span className="mt-0.5 block font-semibold">Beth Adair · nurse · spring course</span>
      </figcaption>
    </figure>
  ) : (
    <p className="m-0 border-2 border-[#101010] bg-[#F7F7F2] p-2 text-[10px]">
      “Amazing course!!! Highly recommend.” <span className="font-semibold">J.</span>
    </p>
  );
}

function TestimonialsStage({ beat, done, showMe }: StageProps) {
  const [who, setWho] = useState<Who>('vague');
  const [where, setWhere] = useState<Where>('page');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { who: () => setWho('real'), spot: () => setWhere('button') });
  const whoing = beat === 'who';
  const whereing = beat === 'spot';
  const real = !whoing || who === 'real';
  const near = !whoing && !(whereing && where === 'page');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Studio>
        <div className="relative mx-auto max-w-[320px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] bg-[#F7F7F2] px-3 py-1.5 text-[11px]">
            <span className="font-semibold">Kiln &amp; Co</span>
            <span className="font-mono text-[9px] underline">What people say</span>
          </p>
          <div className="flex flex-col gap-2 p-3">
            <p className="m-0 font-display text-[16px] font-bold leading-tight">Wheel throwing for beginners</p>
            <p className="m-0 text-[10px]">Six Tuesday evenings · 8 places · all clay and firing included</p>
            {whoing && <Quote real={real} />}
            <p className="m-0 flex items-center justify-between">
              <span className="font-mono text-[12px] font-semibold">£180</span>
              <span className="bg-[#101010] px-3 py-1.5 text-[11px] font-semibold text-[#F7F7F2]">Book a place</span>
            </p>
            {near && <Quote real />}
            {!whoing && !near && (
              <p className="m-0 font-mono text-[11px] leading-tight text-[#333333]">The quotes are one click away, behind “What people say”. Imani never clicks it.</p>
            )}
          </div>
          {named && <Tag className="absolute right-2 -top-3">A real person, a real result</Tag>}
        </div>
      </Studio>
      {whoing && (
        <Toggles<Who>
          label="The quote from a past student says"
          options={[
            { id: 'vague', label: '“Amazing!” from an initial' },
            { id: 'real', label: 'A name, a face, and what changed for them' },
          ]}
          value={who}
          onPick={(next) => {
            setWho(next);
            if (next === 'real') pass('real');
            else setHint('“Amazing!!!” from “J.” could be anyone, or no one. Imani doesn’t believe it.');
          }}
        />
      )}
      {whereing && (
        <Toggles<Where>
          label="The quotes live"
          options={[
            { id: 'page', label: 'On their own page, linked from the menu' },
            { id: 'button', label: 'Right beside the Book button' },
          ]}
          value={where}
          onPick={(next) => {
            setWhere(next);
            if (next === 'button') pass('button');
            else setHint('At £180, Imani hesitates over the button. The reassurance is a page away, where she’ll never see it.');
          }}
        />
      )}
      {(whoing || whereing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const testimonialsLesson: Lesson = {
  slug: 'testimonials',
  Stage: TestimonialsStage,
  beats: [
    {
      id: 'who',
      step: 'Who',
      kind: 'task',
      say: 'Imani is thinking about a six-week pottery course. It’s £180, and she has never made anything with her hands.',
      detail: 'Decide what the quote from a past student looks like.',
      replies: {
        real: 'Beth Adair, a nurse, with her photo: “I’d never touched clay. By week six I’d made the cups for my sister’s wedding.” Specific, human, believable.',
        shown: 'A real name, face and role, with a specific result, makes praise believable where “Amazing!” doesn’t.',
      },
    },
    {
      id: 'spot',
      step: 'Spot',
      kind: 'task',
      say: 'The doubt hits when she’s about to pay.',
      detail: 'Decide where the quotes appear.',
      replies: {
        button: 'Beth’s quote sits right under the Book button, answering “could someone like me do this?” at the exact moment Imani asks it.',
        shown: 'Put the strongest quote next to the decision it supports, not on a separate page.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do quotes from past customers help most?',
      options: [
        { label: 'Beside sign-up, pricing and booking, where people hesitate', reply: 'Yes. Reassurance at the moment of doubt.' },
        { label: 'In a carousel at the very top that auto-scrolls', reply: 'Moving quotes get skipped. Show one still, near the decision.' },
        { label: 'Made up, to fill space', reply: 'Never. Fake praise is easy to spot and breaks trust.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are testimonials.',
    plain: 'Short quotes from real customers, with their name, photo and a specific result, placed beside the decision they help people make.',
    alsoCalled: ['Customer quotes', 'Social proof', 'Endorsements'],
    seenIn: 'Course and booking pages, SaaS pricing pages like Basecamp and Notion, and trades’ websites.',
  },
  prompt:
    'Add a testimonial beside the Book button: a real customer’s photo (40px circle), a specific one- or two-sentence quote about the result, and their name and role in bold, in a figure/figcaption. Only use real quotes with permission, keep one strong quote near each decision point rather than a carousel, and link to more.',
};
