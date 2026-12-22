import { useState, type ReactNode } from 'react';
import { Radio } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type When = 'after' | 'live';
type Over = 'cut' | 'allow';

const LIMIT = 160;
const SHORT = 'Please play Sunny Afternoon for my dad Ray, who is 80 today! He still sings it in the kitchen every morning. Love from Gemma and the kids in Hebden xx';
const LONG = `${SHORT} PS he says hi to Dave on the breakfast show`;

/** A community radio studio: an ON AIR light, a microphone on an arm, a mixing desk, foam on the walls. */
function Studio({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#C8C8C0] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M${20 + (i % 3) * 44} ${170 + Math.floor(i / 3) * 44} l20 20 l20 -20 l-20 -20Z`} fill="#333333" strokeWidth="1.5" />
          ))}
          <path d="M560 150 h110 v36 h-110Z" fill="#101010" strokeWidth="3" />
          <text x="615" y="174" textAnchor="middle" fontSize="16" fontFamily="monospace" fontWeight="700" fill="#F5E642" stroke="none">ON AIR</text>
          <path d="M600 360 V300 L560 240 M560 240 l-10 -22" fill="none" strokeWidth="4" />
          <rect x="530" y="190" width="24" height="40" rx="12" fill="#333333" strokeWidth="3" />
          <path d="M520 360 v-24 h170 v24" fill="#333333" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${536 + i * 26} 344 v-10`} fill="none" stroke="#F5E642" strokeWidth="6" />
          ))}
        </g>
      </svg>
      <div className="relative p-3 sm:px-[190px] sm:pt-6 sm:pb-[60px]">{children}</div>
    </div>
  );
}

function CharacterCounterStage({ beat, done, showMe }: StageProps) {
  const [when, setWhen] = useState<When>('after');
  const [over, setOver] = useState<Over>('cut');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { when: () => setWhen('live'), over: () => setOver('allow') });
  const timing = beat === 'when';
  const overing = beat === 'over';
  const live = !timing || when === 'live';
  const pasted = overing;
  const cut = overing && over === 'cut';
  const text = pasted ? (cut ? LONG.slice(0, LIMIT) : LONG) : SHORT;
  const left = LIMIT - text.length;
  const fits = text.slice(0, LIMIT);
  const extra = text.slice(LIMIT);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Studio>
        <div className="relative mx-auto max-w-[320px] border-[6px] border-[#101010] bg-[#F7F7F2] px-3 py-2.5 text-[#101010]">
          <p className="m-0 flex items-center gap-1.5 text-xs font-semibold">
            <Radio aria-hidden="true" className="h-3.5 w-3.5" /> Calder Valley FM · requests
          </p>
          <p className="m-0 mt-2 text-[11px] font-semibold">Your message for the breakfast show</p>
          <div className="mt-1 min-h-[96px] border-2 border-[#101010] px-2 py-1.5 text-[11px] leading-snug">
            {fits}
            {extra && <mark className="bg-[#F5E642] text-[#101010] underline decoration-wavy">{extra}</mark>}
          </div>
          <p className="m-0 mt-1 flex min-h-[1.3em] justify-between font-mono text-[10px]">
            <span className="text-[#333333]">{cut ? 'Stopped at 160 · “hi to Dave on the breakfast show” lost' : ''}</span>
            {live && <span className={left < 0 ? 'bg-[#101010] px-1 text-[#F7F7F2]' : left <= 20 ? 'font-semibold' : 'text-[#333333]'}>{left}</span>}
          </p>
          <p className="m-0 mt-1.5 bg-[#101010] py-1.5 text-center text-xs font-semibold text-[#F7F7F2]">Send request</p>
          {!live && <p className="m-0 mt-1 font-mono text-[10px]">✕ After pressing Send: “Message too long”</p>}
          {named && <Tag className="absolute right-2 -top-3">Counts down as you type</Tag>}
        </div>
      </Studio>
      {timing && (
        <Toggles<When>
          label="The station reads out up to 160 characters"
          options={[
            { id: 'after', label: 'Gemma finds out after pressing Send' },
            { id: 'live', label: 'What’s left counts down as she types' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'live') pass('live');
            else setHint('“Too long.” By how much? Gemma deletes a word, presses Send, and tries again. Three times.');
          }}
        />
      )}
      {overing && (
        <Toggles<Over>
          label="She pastes a longer version from her notes"
          options={[
            { id: 'cut', label: 'The box stops at 160' },
            { id: 'allow', label: 'It shows the extra, counting below zero' },
          ]}
          value={over}
          onPick={(next) => {
            setOver(next);
            if (next === 'allow') pass('allow');
            else setHint('The end of her message silently vanishes mid-sentence. She sends it without noticing.');
          }}
        />
      )}
      {(timing || overing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const characterCounterLesson: Lesson = {
  slug: 'character-counter',
  Stage: CharacterCounterStage,
  beats: [
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'Gemma is sending a birthday request to her local radio station for her dad. The presenter reads out up to 160 characters.',
      detail: 'Decide when she finds out how much room she has.',
      replies: {
        live: 'A small number under the box counts down as she types. With 10 left it turns bold, and she finishes in one go.',
        shown: 'A number that counts down as people type lets them fit their words before they press Send.',
      },
    },
    {
      id: 'over',
      step: 'Over',
      kind: 'task',
      say: 'Gemma pastes a longer version she wrote earlier.',
      detail: 'Decide what happens to the text past 160.',
      replies: {
        allow: 'All her words stay. The extra is marked, the count shows −34, and she trims it herself before sending.',
        shown: 'Keeping the extra text, marking it, and counting below zero lets people decide what to cut.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a live count of what’s left help?',
      options: [
        { label: 'Fields with a real cap: messages, bios, headlines', reply: 'Yes. People shape their words to fit.' },
        { label: 'A name or email field', reply: 'Nobody writes to a length there. Just allow enough room.' },
        { label: 'A long comment with no cap', reply: 'There’s no cap to count toward. A count just adds pressure.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a character counter.',
    plain: 'A small number under a text box that counts down how many characters are left as people type, and goes below zero, marking the extra, instead of cutting text off.',
    alsoCalled: ['Character limit', 'Word counter', 'Remaining characters'],
    seenIn: 'X (Twitter), LinkedIn headlines, SMS apps, and Google Ads text fields.',
  },
  prompt:
    'Add a character counter to the message box: show how many of the 160 characters are left under the field, bold within 20 of the cap and inverted below zero. Don’t use maxlength: let people type or paste past the cap, highlight the extra text, and block sending until it fits. Link the counter with aria-describedby and announce it politely only at 20, 10 and 0 left.',
};
