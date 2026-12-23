import { useState, type ReactNode } from 'react';
import { Mail } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type How = 'password' | 'link';
type Sent = 'vague' | 'clear';

/** A windowsill: seed trays of seedlings, a watering can, a row of labelled packets. */
function Sill({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 350 H700 V440 H0Z" fill="#C8C8C0" />
        <g {...ink}>
          <path d="M0 350 H700" fill="none" strokeWidth="6" />
          <path d="M20 350 v-24 h140 v24Z" fill="#333333" strokeWidth="3" />
          {[34, 58, 82, 106, 130].map((x, i) => (
            <path key={x} d={`M${x} 326 q-6 -14 -2 -24 M${x} 326 q6 -12 4 -22`} fill="none" stroke={i === 2 ? '#F5E642' : '#101010'} strokeWidth="2.5" />
          ))}
          {[560, 596, 632].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 350 v-56 h30 v56Z`} fill={i === 1 ? '#F5E642' : '#F7F7F2'} strokeWidth="2.5" />
              <circle cx={x + 15} cy="314" r="7" fill="none" strokeWidth="2" />
            </g>
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function MagicLinkStage({ beat, done, showMe }: StageProps) {
  const [how, setHow] = useState<How>('password');
  const [sent, setSent] = useState<Sent>('vague');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { how: () => setHow('link'), sent: () => setSent('clear') });
  const howing = beat === 'how';
  const senting = beat === 'sent';
  const password = howing && how === 'password';
  const vague = senting && sent === 'vague';
  const after = !howing;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Sill>
        <div className="relative mx-auto max-w-[300px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-[11px] font-semibold">Seed Swap Circle · Sign in</p>
          {!after ? (
            <div className="flex flex-col gap-1.5 px-3 py-3 text-[10px]">
              <label className="block">
                <span className="font-semibold">Email</span>
                <span className="mt-0.5 flex h-6 items-center border-2 border-[#101010] px-1.5 font-mono text-[10px]">wanda.b@example.com</span>
              </label>
              {password ? (
                <>
                  <label className="block">
                    <span className="font-semibold">Password</span>
                    <span className="mt-0.5 flex h-6 items-center border-2 border-[#101010] px-1.5 font-mono tracking-[0.2em]">••••••</span>
                  </label>
                  <p className="m-0 flex justify-between">
                    <span className="font-mono text-[9px] text-[#333333]">Wrong password (3 tries left)</span>
                    <span className="underline">Forgot password?</span>
                  </p>
                  <span className="mt-1 bg-[#101010] py-1.5 text-center font-semibold text-[#F7F7F2]">Sign in</span>
                </>
              ) : (
                <>
                  <span className="mt-1 flex items-center justify-center gap-1.5 bg-[#101010] py-1.5 font-semibold text-[#F7F7F2]">
                    <Mail aria-hidden="true" className="h-3.5 w-3.5" /> Email me a link to sign in
                  </span>
                  <p className="m-0 font-mono text-[11px] leading-tight text-[#333333]">No password to remember. Tap the link in the email.</p>
                </>
              )}
            </div>
          ) : vague ? (
            <div className="px-3 py-6 text-center">
              <p className="m-0 font-display text-[18px] font-bold">Sent!</p>
              <p className="m-0 mt-2 font-mono text-[11px] leading-tight text-[#333333]">Sent what? Where? Wanda waits. Nothing arrives; it’s in spam.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 px-3 py-3 text-[10px]">
              <p className="m-0 flex items-center gap-1.5 font-display text-[15px] font-bold">
                <Mail aria-hidden="true" className="h-4 w-4" /> Check your inbox
              </p>
              <p className="m-0">
                We sent a link to <span className="bg-[#F5E642] px-0.5 font-semibold">wanda.b@example.com</span>. It works once, for 15 minutes.
              </p>
              <p className="m-0 text-[#333333]">Not there? Check spam, or wait a minute.</p>
              <p className="m-0 flex gap-2">
                <span className="bg-[#101010] px-2 py-1 font-semibold text-[#F7F7F2]">Open email app</span>
                <span className="border-2 border-[#101010] px-2 py-0.5 font-semibold">Send again</span>
              </p>
              <p className="m-0 underline">Wrong address? Change it</p>
            </div>
          )}
          {named && <Tag className="absolute right-2 -top-3">Sign in from your inbox</Tag>}
        </div>
      </Sill>
      {howing && (
        <Toggles<How>
          label="Wanda signs in twice a year. She"
          options={[
            { id: 'password', label: 'Types a password she set last spring' },
            { id: 'link', label: 'Gets a one-time link by email' },
          ]}
          value={how}
          onPick={(next) => {
            setHow(next);
            if (next === 'link') pass('link');
            else setHint('Three wrong guesses later, she’s resetting a password she’ll forget again by autumn.');
          }}
        />
      )}
      {senting && (
        <Toggles<Sent>
          label="After she asks for the link, the page says"
          options={[
            { id: 'vague', label: '“Sent!”' },
            { id: 'clear', label: 'Where it went, how long it lasts, what to do if it’s missing' },
          ]}
          value={sent}
          onPick={(next) => {
            setSent(next);
            if (next === 'clear') pass('clear');
            else setHint('“Sent!” Wanda waits by her inbox. Nothing comes; it went to spam, and the page never said to look there.');
          }}
        />
      )}
      {(howing || senting) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const magicLinkLesson: Lesson = {
  slug: 'magic-link',
  Stage: MagicLinkStage,
  beats: [
    {
      id: 'how',
      step: 'How',
      kind: 'task',
      say: 'Wanda runs the seed table at her village swap. She signs in to the club’s website about twice a year, to list what she’s saved.',
      detail: 'Decide how she proves it’s her.',
      replies: {
        link: 'She types her email and taps one button. A link arrives; she taps it and she’s in. Nothing to remember until next spring.',
        shown: 'For rarely used sites, emailing a one-time sign-in link replaces a password people will only forget.',
      },
    },
    {
      id: 'sent',
      step: 'Sent',
      kind: 'task',
      say: 'Now she’s waiting for the email.',
      detail: 'Decide what the page tells her.',
      replies: {
        clear: 'It names the address, says the link lasts 15 minutes, suggests checking spam, and offers Send again and Open email app.',
        shown: 'After sending, say exactly where it went, how long it lasts, and what to do if it doesn’t arrive.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does signing in by emailed link suit best?',
      options: [
        { label: 'Sites people visit rarely: clubs, tools, newsletters', reply: 'Yes. Nothing to forget between visits.' },
        { label: 'An app used ten times a day', reply: 'Opening email every time gets tiresome. Keep people signed in, or use passkeys.' },
        { label: 'When people sign in on a shared computer but read email on their phone', reply: 'The link opens on the wrong device. Offer a code to type as well.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a magic link.',
    plain: 'Signing in by typing your email and tapping a one-time link that arrives there, instead of remembering a password.',
    alsoCalled: ['Passwordless sign-in', 'Email sign-in link', 'Login link'],
    seenIn: 'Slack, Notion, Medium, Substack and many small club and community sites.',
  },
  prompt:
    'Add magic link sign-in: an email field and “Email me a link to sign in”. Send a single-use, signed token valid for 15 minutes, bound to the requesting browser. Then show “Check your inbox” naming the address, with Open email app, Send again (rate-limited to once a minute), “Wrong address? Change it”, and a 6-digit code alternative for other devices.',
};
