import { useState, type ReactNode } from 'react';
import { Check, Plus } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Swap = 'signout' | 'switch';
type Which = 'same' | 'labelled';

function Pic({ shop, size = 'h-7 w-7' }: { shop: boolean; size?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full border-2 border-[#101010] font-display text-[11px] font-bold ${size} ${shop ? 'bg-[#F5E642]' : 'bg-[#C8C8C0]'}`}>
      {shop ? 'C' : 'N'}
    </span>
  );
}

/** A bakery shelf: loaves on wire racks, a cake under a glass dome. */
function Bakery({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[240, 300].map((y) => (
            <g key={y}>
              <path d={`M20 ${y} h150`} fill="none" strokeWidth="4" />
              {[30, 76, 122].map((x, i) => (
                <path key={x} d={`M${x} ${y} q0 -24 20 -24 q20 0 20 24Z`} fill={y === 240 && i === 1 ? '#F5E642' : '#C8C8C0'} strokeWidth="2.5" />
              ))}
            </g>
          ))}
          <path d="M560 370 v-40 h110 v40" fill="#333333" strokeWidth="3" />
          <path d="M580 330 v-30 h70 v30Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M572 330 v-50 q0 -36 43 -36 q43 0 43 36 v50" fill="none" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function AccountSwitcherStage({ beat, done, showMe }: StageProps) {
  const [swap, setSwap] = useState<Swap>('signout');
  const [which, setWhich] = useState<Which>('same');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { swap: () => setSwap('switch'), which: () => setWhich('labelled') });
  const swapping = beat === 'swap';
  const whiching = beat === 'which';
  const signout = swapping && swap === 'signout';
  const same = whiching && which === 'same';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Bakery>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between border-b-2 border-[#101010] px-3 pb-1.5 pt-3">
            <span className="font-display text-[14px] font-bold">Snapgram</span>
            <Pic shop={!signout} size="h-6 w-6" />
          </p>
          {whiching || named ? (
            <div className="flex flex-1 flex-col px-3 py-2 text-[10px]">
              <span className="block h-[110px] border-2 border-[#101010] bg-[#C8C8C0]" />
              <p className="m-0 mt-1 text-[#333333]">New post · sourdough, fresh out at 7</p>
              <div className="mt-2 flex items-center gap-2 border-2 border-[#101010] p-1.5">
                {same ? (
                  <span className="h-7 w-7 shrink-0 rounded-full border-2 border-[#101010] bg-[#E8E8E2]" />
                ) : (
                  <Pic shop />
                )}
                <span className="flex-1">{same ? 'Write a caption…' : 'Posting as Crumb & Co'}</span>
              </div>
              <span className="mt-2 bg-[#101010] py-1.5 text-center font-semibold text-[#F7F7F2]">Share</span>
              <p className="m-0 mt-1 font-mono text-[11px] leading-tight text-[#333333]">{same ? 'Which account is this going to?' : 'Her shop’s picture and name, right on the post'}</p>
            </div>
          ) : signout ? (
            <div className="flex flex-1 flex-col gap-1.5 px-3 py-3 text-[10px]">
              <p className="m-0 font-semibold">To post as the shop:</p>
              {['Settings → Log out', 'Type the shop’s email', 'Type the shop’s password', 'Wait for the code by text'].map((s, i) => (
                <p key={s} className="m-0 flex gap-1.5">
                  <span className="font-mono">{i + 1}.</span> {s}
                </p>
              ))}
              <p className="m-0 mt-auto font-mono text-[11px] leading-tight text-[#333333]">…and back again for her own account. Six times a day.</p>
            </div>
          ) : (
            <div className="relative flex-1">
              <div className="absolute inset-x-0 bottom-0 rounded-t-[14px] border-t-2 border-[#101010] bg-[#E8E8E2] px-3 pb-3 pt-2 text-[10px]">
                <span className="mx-auto block h-1 w-8 rounded-full bg-[#A5A59D]" />
                <p className="m-0 mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-[#333333]">Signed in</p>
                {[
                  { shop: false, name: 'nkechi.o', note: 'Personal' },
                  { shop: true, name: 'Crumb & Co', note: 'Business · 3 new' },
                ].map((a) => (
                  <p key={a.name} className="m-0 mt-1.5 flex items-center gap-2">
                    <Pic shop={a.shop} />
                    <span className="flex-1">
                      <span className="block font-semibold">{a.name}</span>
                      <span className="text-[#333333]">{a.note}</span>
                    </span>
                    {a.shop && <Check aria-hidden="true" className="h-4 w-4" />}
                  </p>
                ))}
                <p className="m-0 mt-2 flex items-center gap-2 border-t border-[#C8C8C0] pt-2">
                  <Plus aria-hidden="true" className="h-4 w-4" /> Add another
                </p>
              </div>
            </div>
          )}
          {named && <Tag className="absolute right-2 top-[42px]">Both signed in, one tap apart</Tag>}
        </div>
      </Bakery>
      {swapping && (
        <Toggles<Swap>
          label="Nkechi moves between her own account and the bakery’s by"
          options={[
            { id: 'signout', label: 'Logging out and in again' },
            { id: 'switch', label: 'Tapping her picture and picking the other' },
          ]}
          value={swap}
          onPick={(next) => {
            setSwap(next);
            if (next === 'switch') pass('switch');
            else setHint('Email, password, text code, every time. With flour on her hands, she starts posting less.');
          }}
        />
      )}
      {whiching && (
        <Toggles<Which>
          label="While she writes a post"
          options={[
            { id: 'same', label: 'Both accounts look the same' },
            { id: 'labelled', label: 'Who she’s posting as is shown on it' },
          ]}
          value={which}
          onPick={(next) => {
            setWhich(next);
            if (next === 'labelled') pass('labelled');
            else setHint('The sourdough photo goes out on her personal account, to her aunties, at 7am.');
          }}
        />
      )}
      {(swapping || whiching) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const accountSwitcherLesson: Lesson = {
  slug: 'account-switcher',
  Stage: AccountSwitcherStage,
  beats: [
    {
      id: 'swap',
      step: 'Swap',
      kind: 'task',
      say: 'Nkechi runs a small bakery. She posts for the shop and for herself from the same phone, many times a day.',
      detail: 'Decide how she moves between the two.',
      replies: {
        switch: 'Both stay signed in. She taps her picture, a panel lists both accounts, and one tap puts her in the other.',
        shown: 'Keeping several accounts signed in, one tap apart, saves people logging out and in all day.',
      },
    },
    {
      id: 'which',
      step: 'Which',
      kind: 'task',
      say: 'Now it’s easy to be in the wrong one.',
      detail: 'Decide how she knows which account she’s using.',
      replies: {
        labelled: 'The shop’s yellow picture sits in the corner and on the post itself: “Posting as Crumb & Co”. No surprises for the aunties.',
        shown: 'Always show which account is active, in the header and on anything about to be posted.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does keeping several accounts one tap apart help?',
      options: [
        { label: 'Social, email and work tools people use for home and work', reply: 'Yes. Gmail, Slack, Instagram all do it.' },
        { label: 'A banking app shared by a couple', reply: 'Money needs its own sign-in each time, not a quick swap.' },
        { label: 'A site where everyone only ever has one account', reply: 'Nothing to switch to.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an account switcher.',
    plain: 'A panel, usually opened from your profile picture, that lists every account you’re signed into and moves between them in one tap, always showing which one is active.',
    alsoCalled: ['Profile switcher', 'Multiple accounts', 'Switch account'],
    seenIn: 'Instagram, Gmail, Slack workspaces, YouTube channels and X.',
  },
  prompt:
    'Add an account switcher: tapping the avatar opens a sheet listing all signed-in accounts (avatar, name, type, unread count) with a check on the active one and “Add another”. Switching keeps each session’s token separately and reloads data for that account. Always show the active account’s avatar in the header and “Posting as …” on compose screens.',
};
