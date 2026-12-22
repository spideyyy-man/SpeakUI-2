import { useState, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles, ink, useBeats } from './kit';

type Small = 'squeeze' | 'hide' | 'stack';

const ORIGINAL = 'Il treno per Genova parte alle sette. Porta un ombrello: domani piove sulla costa.';
const ENGLISH = 'The train to Genoa leaves at seven. Bring an umbrella: tomorrow it rains on the coast.';

function Pane({ title, text, lang }: { title: string; text: string; lang?: string }) {
  return (
    <div className="min-w-0 h-full overflow-hidden px-2.5 sm:px-4 py-2.5">
      <p className="m-0 font-mono text-[11px] font-semibold tracking-wider text-[#333333] truncate">{title}</p>
      <p lang={lang} className="m-0 mt-1.5 text-[15px] leading-relaxed break-words">
        {text}
      </p>
    </div>
  );
}

/** A translator’s desk: lamp, dictionary and a cup beside the screen. */
function Desk({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] text-[#101010] overflow-hidden">
      <div className="grid sm:grid-cols-[110px_1fr_110px] items-end">
        <svg viewBox="0 0 110 260" className="hidden sm:block w-full" aria-hidden="true">
          <g {...ink}>
            <path d="M20 260 h60 v-10 h-60Z" fill="#333333" />
            <path d="M50 250 L30 150 L80 90" fill="none" strokeWidth="5" />
            <path d="M64 80 l40 22 l-18 24 l-40 -22Z" fill="#F5E642" />
          </g>
        </svg>
        <div className="px-3 pt-3 sm:px-0 sm:pt-6">{children}</div>
        <svg viewBox="0 0 110 260" className="hidden sm:block w-full" aria-hidden="true">
          <g {...ink}>
            <path d="M14 260 V196 h80 v64Z" fill="#101010" />
            <path d="M20 202 h68 v52 h-68Z" fill="#A5A59D" />
            <path d="M54 200 v56" fill="none" />
            <path d="M26 176 h40 v20 h-40Z M66 180 q12 0 12 8 q0 8 -12 8" fill="#F7F7F2" />
          </g>
        </svg>
      </div>
      <div aria-hidden="true" className="h-6 sm:h-8 border-t-2 border-[#101010] bg-[#A5A59D]" />
    </div>
  );
}

function SplitPanesStage({ beat, done, showMe }: StageProps) {
  const [split, setSplit] = useState(85);
  const [small, setSmall] = useState<Small>('squeeze');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { balance: () => setSplit(50), narrow: () => setSmall('stack') });
  const balancing = beat === 'balance';
  const narrow = beat === 'narrow';
  const at = balancing ? split : 50;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Desk>
        {narrow ? (
          <div className="relative mx-auto w-[220px] h-[300px] rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] overflow-hidden flex flex-col">
            <p className="m-0 shrink-0 px-3 py-1.5 border-b-2 border-[#101010] text-xs font-semibold">Translate · phone</p>
            {small === 'squeeze' && (
              <div className="flex-1 grid grid-cols-[1fr_6px_1fr] text-[13px]">
                <Pane title="ITALIANO" text={ORIGINAL} lang="it" />
                <span className="bg-[#101010]" />
                <Pane title="ENGLISH" text={ENGLISH} />
              </div>
            )}
            {small === 'hide' && (
              <div className="flex-1">
                <Pane title="ENGLISH" text={ENGLISH} />
                <p className="m-0 px-3 text-xs text-[#333333]">Where did “piove sulla costa” go? The original is gone.</p>
              </div>
            )}
            {small === 'stack' && (
              <div className="flex-1 flex flex-col">
                <div className="flex-1 border-b-[6px] border-[#101010]">
                  <Pane title="ITALIANO" text={ORIGINAL} lang="it" />
                </div>
                <div className="flex-1">
                  <Pane title="ENGLISH" text={ENGLISH} />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="relative border-[6px] border-[#101010] bg-[#F7F7F2]">
            <p className="m-0 px-3 py-1.5 border-b-2 border-[#101010] text-xs font-semibold">Translate · chapter 3, page 12</p>
            <div className="grid h-[200px] sm:h-[220px]" style={{ gridTemplateColumns: `${at}fr 10px ${100 - at}fr` }}>
              <Pane title="ITALIANO" text={ORIGINAL} lang="it" />
              <span aria-hidden="true" className="flex items-center justify-center bg-[#101010] text-[#F7F7F2]">
                <GripVertical className="w-3 h-5 shrink-0" />
              </span>
              <Pane title="ENGLISH" text={ENGLISH} />
            </div>
            {named && <Tag className="absolute right-3 -top-3">Two views, one handle between</Tag>}
          </div>
        )}
      </Desk>
      {balancing && (
        <Slider
          label="Where the divider sits"
          value={split}
          min={10}
          max={90}
          step={5}
          readout={`${split}% original`}
          onChange={(next) => {
            setSplit(next);
            if (next >= 35 && next <= 65) pass('balanced');
            else if (next < 35) setHint('The Italian is two words wide. You can’t follow a sentence you can’t see.');
            else setHint('Your translation is squeezed into a strip. Where are you typing?');
          }}
        />
      )}
      {narrow && (
        <Toggles<Small>
          label="On a phone, the two texts are"
          options={[
            { id: 'squeeze', label: 'Side by side, squeezed' },
            { id: 'hide', label: 'Only the translation' },
            { id: 'stack', label: 'One above the other' },
          ]}
          value={small}
          onPick={(next) => {
            setSmall(next);
            if (next === 'stack') pass('stack');
            else if (next === 'hide') setHint('Tidy, but translating without the original is guessing.');
            else setHint('Two columns of two words each. Nobody can read either.');
          }}
        />
      )}
      {(balancing || narrow) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const splitPanesLesson: Lesson = {
  slug: 'split-panes',
  Stage: SplitPanesStage,
  beats: [
    {
      id: 'balance',
      step: 'Balance',
      kind: 'task',
      say: 'The translator needs the Italian and the English side by side.',
      detail: 'Move the divider until both texts are easy to work with.',
      replies: {
        balanced: 'Both texts have room for a whole line of thought. And the translator can move it again whenever the work changes.',
        shown: 'Around the middle, both texts get a full line of thought, and the handle stays there to move again.',
      },
    },
    {
      id: 'narrow',
      step: 'Phone',
      kind: 'task',
      say: 'On the train home, the translator opens the same page on a phone.',
      detail: 'Choose how the two texts should share the small screen.',
      replies: {
        stack: 'One above the other, both at full width. The divider simply turns on its side.',
        shown: 'Stacked, both texts get the full width of the phone. The divider turns on its side.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where do two views with a handle between them help?',
      options: [
        { label: 'Comparing or editing two things at once', reply: 'Yes. Code and preview, original and translation, list and message: people set the balance.' },
        { label: 'A landing page for a new product', reply: 'Visitors scroll and read. A handle to drag is just one more thing to figure out.' },
        { label: 'A sign-in screen', reply: 'There’s only one job there. One calm column is enough.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are split panes.',
    plain: 'Two areas side by side with a handle between them. People drag the handle to give one side more room, and on a phone the two stack instead.',
    alsoCalled: ['Resizable panels', 'Split view', 'Pane divider'],
    seenIn: 'Code and preview in VS Code, the folder list and inbox in Outlook, and side-by-side documents in Google Translate.',
  },
  prompt:
    'Build resizable split panes: two panels side by side with a 6px divider that has a 24px grab area and a grip icon. Dragging the divider resizes both, with minimum widths of 240px each; double-click restores 50/50. Make the divider a focusable separator (role="separator", aria-valuenow, aria-orientation) that arrow keys move by 5%. Remember the split per user. Under 768px, stack the panels vertically with the divider turned horizontal, or switch between them with tabs.',
};
