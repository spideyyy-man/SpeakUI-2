import { useEffect, useState } from 'react';
import type { Lesson, StageProps } from './types';
import { Tag, Toggles } from './kit';

const DRAFTS = ['Ten tiny habits…', 'On slow Sundays', 'Letters from Porto', 'What the sea keeps'];

type Weight = 'solid' | 'outline' | 'text';
type Btn = 'cancel' | 'draft' | 'publish';

const ORDER: Btn[] = ['cancel', 'draft', 'publish'];
const LABEL: Record<Btn, string> = { cancel: 'Cancel', draft: 'Save draft', publish: 'Publish' };
const NEXT_WEIGHT: Record<Weight, Weight> = { solid: 'outline', outline: 'text', text: 'solid' };
const HIERARCHY: Record<Btn, Weight> = { publish: 'solid', draft: 'outline', cancel: 'text' };
const WEIGHT_TAG: Record<Weight, string> = { solid: 'Solid fill', outline: 'Outline', text: 'Text only' };
const ROLE_TAG: Record<Btn, string> = { publish: 'Primary', draft: 'Secondary', cancel: 'Tertiary' };

const weightClass: Record<Weight, string> = {
  solid: 'bg-[#101010] text-[#F7F7F2] border-2 border-[#101010]',
  outline: 'bg-transparent text-[#101010] border-2 border-[#101010]',
  text: 'bg-transparent text-[#101010] border-2 border-transparent underline-offset-4 hover:underline',
};

function verdict(w: Record<Btn, Weight>): string {
  const solid = ORDER.filter((b) => w[b] === 'solid');
  if (solid.length === 0) return 'No solid button: nothing leads.';
  if (solid.length > 1) return `${solid.length} solid buttons: they’re competing.`;
  return solid[0] === 'publish'
    ? 'One solid button: Publish leads.'
    : `${LABEL[solid[0]!]} leads now. Is that what this screen is for?`;
}

/** A real "publish your post" screen whose buttons the learner taps, compares and re-weights. */
function ButtonStage({ beat, done, showMe }: StageProps) {
  const [picked, setPicked] = useState<Btn | null>(null);
  const [allSolid, setAllSolid] = useState(false);
  const [mine, setMine] = useState<Record<Btn, Weight>>({ publish: 'solid', draft: 'solid', cancel: 'text' });

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'notice') setPicked('publish');
    else if (beat === 'compare') setAllSolid(true);
    else if (beat === 'try') setMine(HIERARCHY);
    else return;
    done('shown');
  }, [showMe, beat, done]);

  const weights: Record<Btn, Weight> =
    beat === 'compare' && allSolid
      ? { publish: 'solid', draft: 'solid', cancel: 'solid' }
      : beat === 'try'
        ? mine
        : HIERARCHY;

  const press = (b: Btn) => {
    if (beat === 'notice') {
      setPicked(b);
      done(b);
    } else if (beat === 'try') {
      const next = { ...mine, [b]: NEXT_WEIGHT[mine[b]] };
      setMine(next);
      if (next.publish === 'solid' && next.draft !== 'solid' && next.cancel !== 'solid') {
        done(next.draft === 'outline' ? 'outline' : 'text');
      }
    }
  };

  const tagFor = (b: Btn): string | null => {
    if (beat === 'notice') return picked === b ? 'Your pick' : null;
    if (beat === 'why' || beat === 'compare' || beat === 'try') return WEIGHT_TAG[weights[b]];
    return ROLE_TAG[b];
  };

  // A writing app: the draft list, the manuscript, and the actions where such apps keep them, top right.
  return (
    <div className="@container w-full max-w-[700px]">
      <div className="bg-[#F7F7F2] text-[#101010] rounded-[10px] overflow-hidden shadow-[0_48px_90px_-40px_rgba(0,0,0,0.95)]">
        <div className="relative z-10 flex items-center gap-3 px-3 sm:px-4 py-2.5 bg-[#E8E8E2] border-b border-[#A5A59D]/70">
          <span aria-hidden="true" className="hidden @min-[330px]:flex gap-1.5 shrink-0">
            {[0, 1, 2].map((i) => (
              <i key={i} className="block w-2.5 h-2.5 rounded-full bg-[#A5A59D]" />
            ))}
          </span>
          <span aria-hidden="true" className="hidden @min-[560px]:block min-w-0 truncate text-xs text-[#333333]">
            Drafts / <b className="font-semibold text-[#101010]">Ten tiny habits</b>
          </span>
          <div className="ml-auto flex gap-1.5 sm:gap-2">
            {ORDER.map((b) => {
              const tag = tagFor(b);
              return (
                <div key={b} className="relative flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => press(b)}
                    className={`px-2 @min-[330px]:px-3 sm:px-4 h-9 sm:h-10 rounded-md text-sm font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] ${
                      weightClass[weights[b]]
                    } ${picked === b && beat === 'notice' ? 'outline outline-[3px] outline-offset-4 outline-[#F5E642]' : ''}`}
                  >
                    {LABEL[b]}
                  </button>
                  {tag && (
                    <Tag key={`${beat}-${tag}`} className="absolute top-full mt-2.5">
                      {tag}
                    </Tag>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex min-h-[250px] sm:min-h-[300px]">
          <aside aria-hidden="true" className="hidden @min-[540px]:block w-[150px] shrink-0 border-r border-[#E8E8E2] px-3 py-5 text-xs">
            <p className="m-0 mb-2 px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A5A59D]">Drafts · 4</p>
            {DRAFTS.map((d, i) => (
              <p key={d} className={`m-0 px-2 py-1.5 truncate ${i === 0 ? 'bg-[#101010] text-[#F7F7F2] font-semibold' : 'text-[#333333]'}`}>
                {d}
              </p>
            ))}
          </aside>
          <article className="flex-1 min-w-0 px-5 sm:px-10 pt-14 pb-8">
            <p className="m-0 text-xs text-[#333333]">Draft · 640 words · saved 2 min ago</p>
            <p className="m-0 mt-2 font-display text-2xl sm:text-[30px] font-bold leading-[1.08] tracking-[-0.02em]">
              Ten tiny habits that changed my mornings
            </p>
            <p aria-hidden="true" className="m-0 mt-4 max-w-[52ch] text-sm leading-relaxed text-[#333333]">
              It began with a glass of water before the coffee, and a window opened for five minutes, even in January.
            </p>
            <div aria-hidden="true" className="mt-4 space-y-2">
              <div className="h-2 w-full bg-[#E8E8E2]" />
              <div className="h-2 w-11/12 bg-[#E8E8E2]" />
              <div className="h-2 w-2/3 bg-[#E8E8E2]" />
            </div>
          </article>
        </div>

        {(beat === 'compare' || beat === 'try') && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-[#E8E8E2] bg-[#F7F7F2]">
            {beat === 'compare' ? (
              <>
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#333333]">Preview</span>
                <Toggles
                  label="Button styles"
                  tone="paper"
                  options={[
                    { id: 'lead', label: 'One clear lead' },
                    { id: 'solid', label: 'Everything solid' },
                  ]}
                  value={allSolid ? 'solid' : 'lead'}
                  onPick={(id) => {
                    setAllSolid(id === 'solid');
                    if (id === 'solid') done('flipped');
                  }}
                />
              </>
            ) : (
              <>
                <p className="m-0 text-xs text-[#333333]">Tap a button to change its weight: solid → outline → text</p>
                <p aria-live="polite" className="m-0 px-2 py-1 bg-[#F5E642] text-sm font-semibold">
                  {verdict(mine)}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export const buttonHierarchyLesson: Lesson = {
  slug: 'interactive-button',
  Stage: ButtonStage,
  beats: [
    {
      id: 'notice',
      step: 'Notice',
      kind: 'task',
      say: 'Ever noticed how one button on a screen looks more important than the rest?',
      detail: 'Tap the button your eye goes to first.',
      replies: {
        publish: 'Most people pick Publish, and you found it without reading all three.',
        draft: 'Interesting. Most people’s eyes land on Publish first. Look again: it’s the only one filled in.',
        cancel: 'Most people’s eyes land on Publish first. It’s the only one filled in solid.',
        shown: 'This one. Publish is the only button filled in solid, so that’s where most eyes land first.',
      },
    },
    {
      id: 'why',
      step: 'Why',
      kind: 'choice',
      say: 'So why does Publish stand out?',
      detail: 'Pick what you think. There’s no wrong answer.',
      options: [
        {
          label: 'It’s filled in solid',
          reply: 'Exactly. A solid fill carries the most visual weight, so it reads as the main thing to do.',
        },
        {
          label: 'It’s on the right',
          reply: 'Position helps a little, but the solid fill does most of the work. Your eye got there before it judged the position.',
        },
        {
          label: 'Its word matters most',
          reply: 'Words matter, but you found it before you read it. The solid fill is what pulled your eye.',
        },
      ],
    },
    {
      id: 'compare',
      step: 'Compare',
      kind: 'task',
      say: 'Now see what happens when every button shouts.',
      detail: 'Flip the switch under the screen to “Everything solid”.',
      replies: {
        flipped: 'With three solid buttons, nothing leads. You have to read every label to know what to do.',
        shown: 'With three solid buttons, nothing leads. You have to read every label to know what to do.',
      },
    },
    {
      id: 'try',
      step: 'Try it',
      kind: 'task',
      say: 'Your turn. Two buttons are fighting for attention.',
      detail: 'Make “Save draft” step back so Publish clearly leads. Tap a button to change how heavy it looks.',
      replies: {
        outline:
          'You made Save draft an outlined button. Publish is now the only solid one, so it leads, and Save draft is still easy to find. That quieter style is called a secondary button.',
        text: 'You made Save draft a plain text button. Publish clearly leads now. Text-only is the quietest weight, usually kept for things like Cancel; an outline keeps Save draft easier to spot.',
        shown: 'Save draft became an outlined button. Publish is now the only solid one, so it clearly leads.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called button hierarchy.',
    plain:
      'Giving the most important action the heaviest look and making the others quieter, so people know what to do without reading everything.',
    alsoCalled: ['Action hierarchy', 'Primary, secondary and tertiary buttons', 'Call-to-action (CTA) hierarchy'],
    seenIn: 'Checkout pages, sign-up forms, pop-up dialogs, and every “Save / Cancel” pair.',
  },
  prompt:
    'On each screen, make the main action a solid, high-contrast primary button, make the other options outlined secondary buttons, and make Cancel a plain text button. Use only one solid button per section.',
};
