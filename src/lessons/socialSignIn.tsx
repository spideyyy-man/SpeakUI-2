import { useState, type ReactNode } from 'react';
import { Apple } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Join = 'form' | 'buttons';
type Back = 'same' | 'marked';

/** A park after a run: a bench, a water bottle, trainers kicked off, a tree. */
function Park({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 330 h150 M20 310 h150 M20 290 h150" fill="none" stroke="#333333" strokeWidth="8" />
          <path d="M30 370 v-40 M160 370 v-40" fill="none" strokeWidth="5" />
          <path d="M120 330 v-26 h14 v26Z" fill="#F5E642" strokeWidth="2.5" />
          <path d="M40 370 l4 -14 h26 l10 8 v6Z M80 370 l4 -14 h26 l10 8 v6Z" fill="#F7F7F2" strokeWidth="2" />
          <path d="M610 370 V260" fill="none" strokeWidth="10" />
          <circle cx="610" cy="230" r="54" fill="#C8C8C0" strokeWidth="3" />
          <circle cx="580" cy="250" r="30" fill="#C8C8C0" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function SocialSignInStage({ beat, done, showMe }: StageProps) {
  const [join, setJoin] = useState<Join>('form');
  const [back, setBack] = useState<Back>('same');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { join: () => setJoin('buttons'), back: () => setBack('marked') });
  const joining = beat === 'join';
  const backing = beat === 'back';
  const form = joining && join === 'form';
  const marked = !joining && !(backing && back === 'same');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Park>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <div className="flex flex-col items-center px-4 pt-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#101010] font-display text-[18px] font-bold text-[#F5E642]">S</span>
            <p className="m-0 mt-2 font-display text-[16px] font-bold">{joining ? 'Join Stride' : 'Welcome back'}</p>
            <p className="m-0 text-[10px] text-[#333333]">Save your routes and splits</p>
          </div>
          {form ? (
            <div className="mt-3 flex flex-col gap-1.5 px-4 text-[10px]">
              {['Email', 'Create a password', 'Confirm password'].map((f) => (
                <label key={f} className="block">
                  <span className="font-semibold">{f}</span>
                  <span className="mt-0.5 block h-6 border-2 border-[#101010]" />
                </label>
              ))}
              <p className="m-0 font-mono text-[8px] text-[#333333]">8+ characters, a number, a symbol</p>
              <span className="mt-1 bg-[#101010] py-1.5 text-center font-semibold text-[#F7F7F2]">Create account</span>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2 px-4 text-[11px] font-semibold">
              <span className="flex items-center justify-center gap-2 bg-[#101010] py-2 text-[#F7F7F2]">
                <Apple aria-hidden="true" className="h-3.5 w-3.5" /> Continue with Apple
              </span>
              <span className="relative flex items-center justify-center gap-2 border-2 border-[#101010] py-1.5">
                <span className="font-display text-[13px] font-bold">G</span> Continue with Google
                {marked && <span className="absolute -right-1.5 -top-2.5 bg-[#F5E642] px-1 font-mono text-[8px] font-semibold">Last used</span>}
              </span>
              <p className="m-0 my-1 flex items-center gap-2 text-[9px] font-normal text-[#333333]">
                <span className="h-px flex-1 bg-[#C8C8C0]" />
                or
                <span className="h-px flex-1 bg-[#C8C8C0]" />
              </p>
              <span className="border-2 border-[#101010] py-1.5 text-center font-normal">Use email instead</span>
              {backing && !marked && <p className="m-0 font-mono text-[11px] leading-tight font-normal text-[#333333]">Was it Apple or Google last time?</p>}
            </div>
          )}
          {named && <Tag className="absolute right-2 bottom-3">Use an account you already have</Tag>}
        </div>
      </Park>
      {joining && (
        <Toggles<Join>
          label="Henrik signs up"
          options={[
            { id: 'form', label: 'With an email and a new password' },
            { id: 'buttons', label: 'With an account he already has' },
          ]}
          value={join}
          onPick={(next) => {
            setJoin(next);
            if (next === 'buttons') pass('buttons');
            else setHint('Sweaty thumbs, a tiny keyboard, and password rules. Henrik gives up and closes the app.');
          }}
        />
      )}
      {backing && (
        <Toggles<Back>
          label="A month later, on a new phone"
          options={[
            { id: 'same', label: 'The same choice of buttons' },
            { id: 'marked', label: 'The one he used last time is marked' },
          ]}
          value={back}
          onPick={(next) => {
            setBack(next);
            if (next === 'marked') pass('marked');
            else setHint('He guesses Apple, and gets a brand-new, empty account. His routes are under Google.');
          }}
        />
      )}
      {(joining || backing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const socialSignInLesson: Lesson = {
  slug: 'social-sign-in',
  Stage: SocialSignInStage,
  beats: [
    {
      id: 'join',
      step: 'Join',
      kind: 'task',
      say: 'Henrik has just finished a run and wants to save the route in a new running app, standing in the park, on his phone.',
      detail: 'Decide how he creates his account.',
      replies: {
        buttons: '“Continue with Apple” and “Continue with Google” at the top, email underneath. One tap, Face ID, done; no new password to invent.',
        shown: 'Offering sign-in with an account people already have removes the password step entirely, with email as a fallback.',
      },
    },
    {
      id: 'back',
      step: 'Back',
      kind: 'task',
      say: 'A month later he installs it on a new phone.',
      detail: 'Decide what the sign-in screen shows.',
      replies: {
        marked: 'A small “Last used” tag sits on Google. He taps it and his routes are all there.',
        shown: 'Mark the method someone used last time, so they don’t create a second, empty account.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do “Continue with…” buttons fit?',
      options: [
        { label: 'Consumer apps where quick sign-up matters', reply: 'Yes. Fewer passwords, fewer drop-offs.' },
        { label: 'A bank or a health record', reply: 'Those usually need their own strong sign-in and checks.' },
        { label: 'Instead of email, with no other way in', reply: 'Always keep an email option for people without those accounts.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are social sign-in buttons.',
    plain: '“Continue with Apple” or “Continue with Google” buttons that create or open an account using one people already have, with email kept as an option.',
    alsoCalled: ['Social login', 'Single sign-on', 'Sign in with Google'],
    seenIn: 'Strava, Airbnb, Notion, Spotify, Figma and most consumer apps.',
  },
  prompt:
    'Add social sign-in buttons above the email form: “Continue with Apple” (black, per Apple’s guidelines) and “Continue with Google” (official G mark), full width, 44px tall, then an “or” divider and “Use email instead”. Use OAuth/OpenID Connect via our auth provider, link accounts by verified email, and store the last method in localStorage to show a “Last used” tag.',
};
