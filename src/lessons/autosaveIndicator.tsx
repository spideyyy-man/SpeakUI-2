import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Keep = 'button' | 'auto';
type Tell = 'toast' | 'quiet';

/** An allotment shed at dusk: a shelf of pots, a watering can, a window with a moon. */
function Shed({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M${i * 90 + 40} 370 V180`} fill="none" stroke="#C8C8C0" strokeWidth="2" />
          ))}
          <path d="M20 250 h130" fill="none" strokeWidth="5" />
          {[34, 74, 114].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 250 l4 -24 h22 l4 24Z`} fill={i === 1 ? '#F5E642' : '#C8C8C0'} strokeWidth="2" />
              <path d={`M${x + 15} 226 q-8 -18 -2 -30 M${x + 15} 226 q8 -14 4 -26`} fill="none" strokeWidth="2" />
            </g>
          ))}
          <path d="M40 370 v-40 q0 -8 8 -8 h44 q8 0 8 8 v40Z" fill="#333333" strokeWidth="3" />
          <path d="M100 336 l30 -18" fill="none" strokeWidth="5" />
          <path d="M556 200 h110 v90 h-110Z" fill="#141413" strokeWidth="4" />
          <path d="M611 200 v90 M556 245 h110" fill="none" stroke="#E8E8E2" strokeWidth="4" />
          <circle cx="636" cy="222" r="11" fill="#F5E642" stroke="none" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[180px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function AutosaveIndicatorStage({ beat, done, showMe }: StageProps) {
  const [keep, setKeep] = useState<Keep>('button');
  const [tell, setTell] = useState<Tell>('toast');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { keep: () => setKeep('auto'), tell: () => setTell('quiet') });
  const keeping = beat === 'keep';
  const telling = beat === 'tell';
  const manual = keeping && keep === 'button';
  const toasts = telling && tell === 'toast';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Shed>
        <div className="relative mx-auto max-w-[340px] rounded-t-[10px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center justify-between gap-2 border-b-2 border-[#101010] px-3 py-1.5 text-[11px]">
            <span className="font-semibold">Greenfield Fund · Application</span>
            {!manual && !toasts && (
              <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] text-[#333333]">
                <Check aria-hidden="true" className="h-3 w-3" />
                Saved · just now
              </span>
            )}
          </p>
          <div className="relative px-3 py-2.5 text-[10px]">
            <p className="m-0 font-semibold">Tell us about your project</p>
            <p className="m-0 mt-1 border-2 border-[#101010] p-1.5 leading-snug">
              Ash Lane allotments want a shared tool shed and two raised beds that wheelchair users can reach. Twelve plot holders have offered to build them over the spring
              <span className="ml-px inline-block h-3 w-px translate-y-0.5 bg-[#101010]" />
            </p>
            <p className="m-0 mt-2 font-semibold">How will you spend the money?</p>
            <p className="m-0 mt-1 h-8 border-2 border-[#101010] p-1.5 text-[#A5A59D]">Timber, screws, soil…</p>
            {manual ? (
              <p className="m-0 mt-2.5 flex items-center justify-between">
                <span className="font-mono text-[9px] text-[#333333]">Last saved: never · 40 minutes typed</span>
                <span className="bg-[#101010] px-3 py-1 font-semibold text-[#F7F7F2]">Save</span>
              </p>
            ) : (
              <p className="m-0 mt-2.5 font-mono text-[11px] leading-tight text-[#333333]">{toasts ? 'Every few seconds, while he types:' : 'Kept as he types. Nothing to press.'}</p>
            )}
            {toasts && (
              <div className="absolute inset-x-3 bottom-8 flex flex-col gap-1">
                {['Your application has been saved!', 'Your application has been saved!'].map((t, i) => (
                  <p key={i} className={`m-0 flex items-center gap-1.5 px-2.5 py-2 font-semibold text-[#F7F7F2] ${i === 0 ? 'bg-[#333333]' : 'bg-[#101010]'}`}>
                    <Check aria-hidden="true" className="h-3 w-3 text-[#F5E642]" />
                    {t}
                    <span className="ml-auto font-normal">✕</span>
                  </p>
                ))}
              </div>
            )}
          </div>
          {named && <Tag className="absolute right-2 -top-3">Saves itself, says so quietly</Tag>}
        </div>
      </Shed>
      {keeping && (
        <Toggles<Keep>
          label="Marek’s answers are kept"
          options={[
            { id: 'button', label: 'When he presses Save' },
            { id: 'auto', label: 'As he types, with a small status' },
          ]}
          value={keep}
          onPick={(next) => {
            setKeep(next);
            if (next === 'auto') pass('auto');
            else setHint('Forty minutes of writing, then the laptop battery dies. Nothing was saved.');
          }}
        />
      )}
      {telling && (
        <Toggles<Tell>
          label="Each time it saves"
          options={[
            { id: 'toast', label: 'A message pops up' },
            { id: 'quiet', label: 'A quiet line by the title changes' },
          ]}
          value={tell}
          onPick={(next) => {
            setTell(next);
            if (next === 'quiet') pass('quiet');
            else setHint('A pop-up every few seconds. Marek keeps losing his sentence to close them.');
          }}
        />
      )}
      {(keeping || telling) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const autosaveIndicatorLesson: Lesson = {
  slug: 'autosave-indicator',
  Stage: AutosaveIndicatorStage,
  beats: [
    {
      id: 'keep',
      step: 'Keep',
      kind: 'task',
      say: 'Marek is writing a grant application for his allotment’s new tool shed, on an old laptop in the shed itself. The form is long.',
      detail: 'Decide how his answers are kept.',
      replies: {
        auto: 'Every few seconds his words are kept, and a small line by the title says so. If the battery dies, he loses a sentence at most.',
        shown: 'Keeping work as people type, and showing a small status, means a crash or a closed tab never costs them more than a moment.',
      },
    },
    {
      id: 'tell',
      step: 'Tell',
      kind: 'task',
      say: 'Now it saves every few seconds.',
      detail: 'Decide how he hears about it.',
      replies: {
        quiet: '“Saving…”, then “Saved · just now”, in small grey type by the title. It’s there when he looks, and never in his way.',
        shown: 'A quiet status in a fixed place, not a pop-up, reassures without interrupting.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does saving as you type, with a quiet status, fit best?',
      options: [
        { label: 'Long writing: documents, forms, notes, designs', reply: 'Yes. Anything that would hurt to lose.' },
        { label: 'A payment form', reply: 'Card details shouldn’t be kept half-typed. Ask before paying.' },
        { label: 'A one-line search box', reply: 'Nothing worth keeping there.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an autosave indicator.',
    plain: 'Work is kept automatically as people type, and a small, quiet status near the title says “Saving…” and then “Saved”, so they never have to wonder.',
    alsoCalled: ['Save status', 'Saving indicator', 'Autosave'],
    seenIn: 'Google Docs, Notion, Figma, Canva and most online forms that take more than a few minutes.',
  },
  prompt:
    'Add autosave to the application form: save the draft 1 second after typing stops and when a field loses focus. Show an autosave indicator beside the page title: “Saving…” while a request is in flight, “Saved · just now” (then relative time) when done, and “Offline · will save when back” if it fails, with aria-live="polite". No pop-ups for routine saves.',
};
