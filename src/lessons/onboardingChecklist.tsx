import { useState, type ReactNode } from 'react';
import { Check, PartyPopper } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Start = 'tour' | 'list';
type Finish = 'stays' | 'clears';

const STEPS = ['Add your first product', 'Set delivery prices', 'Connect payments', 'Choose your shop’s address'];

/** A pottery studio: a wheel, a kiln, shelves of drying pots. */
function Pottery({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 380 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[110, 200].map((y) => (
            <g key={y}>
              <path d={`M10 ${y} h160`} fill="none" strokeWidth="4" />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M${24 + i * 38} ${y} q-6 -20 4 -30 h16 q10 10 4 30Z`} fill={i % 2 ? '#C8C8C0' : '#F7F7F2'} strokeWidth="2" />
              ))}
            </g>
          ))}
          <path d="M40 380 v-60 h100 v60" fill="none" strokeWidth="4" />
          <ellipse cx="90" cy="316" rx="56" ry="10" fill="#333333" strokeWidth="3" />
          <path d="M74 306 q16 -26 32 0" fill="#C8C8C0" strokeWidth="2" />
          <path d="M560 380 V180 h120 v200" fill="#333333" strokeWidth="4" />
          <path d="M576 210 h88 v120 h-88Z" fill="#101010" stroke="#F5E642" strokeWidth="3" />
          <path d="M620 180 v-40 h20 v40" fill="#333333" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function OnboardingChecklistStage({ beat, done, showMe }: StageProps) {
  const [start, setStart] = useState<Start>('tour');
  const [finish, setFinish] = useState<Finish>('stays');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { start: () => setStart('list'), finish: () => setFinish('clears') });
  const starting = beat === 'start';
  const finishing = beat === 'finish';
  const tour = starting && start === 'tour';
  const doneCount = finishing ? 4 : 1;
  const cleared = finishing && finish === 'clears';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Pottery>
        <div className="relative mx-auto max-w-[320px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex justify-between border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <span>Kiln &amp; Co · your shop</span>
            <span className="font-mono font-normal text-[10px]">Dami</span>
          </p>
          <div className="relative min-h-[176px] px-3 py-2.5 text-[11px] leading-snug">
            {tour ? (
              <>
                <p className="m-0 font-mono text-[10px] text-[#333333]">Orders · Products · Customers · Reports · Settings</p>
                <div className="mt-3 border-2 border-[#101010] bg-[#101010] p-2 text-[#F7F7F2]">
                  <p className="m-0 font-mono text-[10px] text-[#C8C8C0]">Tip 1 of 12</p>
                  <p className="m-0 mt-0.5">This is Reports. Here you’ll see sales by day, week, month and channel once you have orders…</p>
                  <p className="m-0 mt-1.5 text-right font-semibold">Next →</p>
                </div>
              </>
            ) : cleared ? (
              <div className="flex h-[156px] flex-col items-center justify-center gap-1 text-center">
                <PartyPopper aria-hidden="true" className="h-6 w-6" />
                <p className="m-0 text-[13px] font-semibold">Your shop is ready</p>
                <p className="m-0">kilnandco.example is live. This list will tuck itself away.</p>
              </div>
            ) : (
              <>
                <p className="m-0 flex justify-between font-semibold">
                  <span>Get your shop ready</span>
                  <span className="font-mono font-normal">{doneCount} of 4</span>
                </p>
                <span className="mt-1.5 block h-[5px] bg-[#E8E8E2]">
                  <span className="block h-full bg-[#101010]" style={{ width: `${doneCount * 25}%` }} />
                </span>
                <ol className="m-0 mt-2 list-none p-0">
                  {STEPS.map((step, i) => {
                    const ticked = i < doneCount;
                    const next = i === doneCount;
                    return (
                      <li key={step} className={`flex items-center gap-2 border-b border-[#C8C8C0] py-1.5 ${next ? 'font-semibold' : ''}`}>
                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-[#101010] ${ticked ? 'bg-[#101010] text-[#F7F7F2]' : ''}`}>
                          {ticked && <Check aria-hidden="true" className="h-2.5 w-2.5" />}
                        </span>
                        <span className={ticked ? 'line-through decoration-[#A5A59D]' : ''}>{step}</span>
                        {next && <span className="ml-auto bg-[#F5E642] px-1 text-[10px]">Start</span>}
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </div>
          {named && <Tag className="absolute right-2 -top-3">Four steps, ticked off, then gone</Tag>}
        </div>
      </Pottery>
      {starting && (
        <Toggles<Start>
          label="When Dami first opens her new shop’s dashboard"
          options={[
            { id: 'tour', label: 'A tour of every screen' },
            { id: 'list', label: 'A short list of what to set up' },
          ]}
          value={start}
          onPick={(next) => {
            setStart(next);
            if (next === 'list') pass('list');
            else setHint('Twelve tips about Reports and Customers, for a shop with no products. Dami clicks Skip and is lost.');
          }}
        />
      )}
      {finishing && (
        <Toggles<Finish>
          label="When all four are done"
          options={[
            { id: 'stays', label: 'The list stays, all ticked' },
            { id: 'clears', label: 'A short “ready” moment, then it goes' },
          ]}
          value={finish}
          onPick={(next) => {
            setFinish(next);
            if (next === 'clears') pass('clears');
            else setHint('Four ticks at the top of her dashboard, every day, forever, pushing today’s orders down.');
          }}
        />
      )}
      {(starting || finishing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const onboardingChecklistLesson: Lesson = {
  slug: 'onboarding-checklist',
  Stage: OnboardingChecklistStage,
  beats: [
    {
      id: 'start',
      step: 'Start',
      kind: 'task',
      say: 'Dami makes pottery and has just opened an online shop. Her new dashboard is empty: no products, no prices, no payments.',
      detail: 'Decide what greets her.',
      replies: {
        list: 'Four steps to a working shop, with the first one ticked and a bar showing 1 of 4. Dami knows exactly what to do next.',
        shown: 'A short list of the few things that make the product work, with progress, gets people started faster than a tour.',
      },
    },
    {
      id: 'finish',
      step: 'Finish',
      kind: 'task',
      say: 'A week later, Dami ticks off the last step.',
      detail: 'Decide what happens to the list.',
      replies: {
        clears: '“Your shop is ready” for a moment, then the list folds away and the dashboard is all hers.',
        shown: 'Celebrating briefly and then removing the list gives the space back once it has done its job.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When does a short setup list help most?',
      options: [
        { label: 'A new account that needs a few steps before it’s useful', reply: 'Yes. Shops, workspaces, apps that start empty.' },
        { label: 'An app that works the moment it opens', reply: 'Nothing to set up. Let people get on with it.' },
        { label: 'Twenty optional settings', reply: 'That’s a settings page. Keep the list to the few steps that matter.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an onboarding checklist.',
    plain: 'A short list of the few steps a new account needs before it’s useful, with progress, ticked off as each is done, and removed once everything is set up.',
    alsoCalled: ['Setup checklist', 'Getting started list', 'Activation checklist'],
    seenIn: 'Shopify, Notion, Canva and Stripe dashboards for new accounts.',
  },
  prompt:
    'Add an onboarding checklist to the dashboard for new shops: four steps (add a product, set delivery, connect payments, choose a domain), each linking to its page and ticking itself off when done, with a “1 of 4” progress bar and the next step highlighted. When all four are done, show “Your shop is ready” once, then hide the checklist for good. Let people dismiss it early.',
};
