import { useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Snip = 'start' | 'around';
type Mark = 'plain' | 'mark';

const QUERY = 'ginger';
const RECIPES = [
  { title: 'Ginger beef noodles', start: 'Slice the beef as thin as you can and set it aside.', around: 'Fry the garlic and a thumb of ginger until fragrant, then add the beef.' },
  { title: 'Carrot soup', start: 'Peel and chop a kilo of carrots into coins.', around: 'Stir in grated ginger with the stock; it lifts the sweetness.' },
  { title: 'Sticky toffee pudding', start: 'Soak the dates in boiling water for ten minutes.', around: 'A pinch of ground ginger in the sponge, if you like warmth.' },
  { title: 'Morning smoothie', start: 'Use frozen fruit, so there’s no need for ice.', around: 'Add half a banana, oats and a coin of fresh ginger.' },
];

function Marked({ text, on }: { text: string; on: boolean }) {
  if (!on) return <>{text}</>;
  const parts = text.split(new RegExp(`(${QUERY})`, 'i'));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === QUERY ? (
          <mark key={i} className="bg-[#F5E642] text-[#101010] font-semibold px-px">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** A home kitchen: hanging pans, a ginger root and a grater on the board, a steaming pot. */
function Kitchen({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 340 H700 V440 H0Z" fill="#C8C8C0" />
        <path d="M0 340 H700" stroke="#101010" strokeWidth="4" />
        <path d="M20 40 H680" stroke="#333333" strokeWidth="4" />
        <g {...ink}>
          {[60, 120, 600].map((px, i) => (
            <g key={px}>
              <path d={`M${px} 40 v20`} fill="none" strokeWidth="3" />
              <circle cx={px} cy={84 + i * 4} r={22 + i * 4} fill="#333333" />
              <path d={`M${px} ${62 + i * 4} v-2`} fill="none" />
            </g>
          ))}
          <path d="M40 340 v-12 h120 v12Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M60 328 q10 -18 26 -8 q10 -14 22 -2 q14 -4 14 10Z" fill="#F5E642" strokeWidth="2.5" />
          <path d="M560 340 v-60 h90 v60Z M550 280 h110" fill="#333333" strokeWidth="3" />
          <path d="M585 262 q-8 -14 0 -26 M605 262 q-8 -14 0 -26 M625 262 q-8 -14 0 -26" fill="none" stroke="#A5A59D" strokeWidth="3" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[150px] sm:pt-[90px] sm:pb-[60px]">{children}</div>
    </div>
  );
}

function SearchHighlightStage({ beat, done, showMe }: StageProps) {
  const [snip, setSnip] = useState<Snip>('start');
  const [mark, setMark] = useState<Mark>('plain');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { snippet: () => setSnip('around'), mark: () => setMark('mark') });
  const snipping = beat === 'snippet';
  const marking = beat === 'mark';
  const which: Snip = snipping ? snip : 'around';
  const on = !snipping && (!marking || mark === 'mark');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Kitchen>
        <div className="relative mx-auto max-w-[380px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center gap-1.5 border-b-2 border-[#101010] px-3 py-1.5 text-xs">
            <Search aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="font-mono">{QUERY}</span>
            <span className="ml-auto text-[11px]">4 recipes</span>
          </p>
          <ul className="m-0 p-0 list-none">
            {RECIPES.map((r) => (
              <li key={r.title} className="border-b border-[#C8C8C0] px-3 py-1.5 last:border-b-0">
                <span className="block text-xs font-bold">
                  <Marked text={r.title} on={on} />
                </span>
                <span className="block text-[11px] leading-snug">
                  <Marked text={which === 'around' ? `…${r.around}` : r.start} on={on} />
                </span>
              </li>
            ))}
          </ul>
          {named && <Tag className="absolute right-3 -top-3">The word you typed, found and marked</Tag>}
        </div>
      </Kitchen>
      {snipping && (
        <Toggles<Snip>
          label="Under each recipe"
          options={[
            { id: 'start', label: 'Its first line' },
            { id: 'around', label: 'The line where the word appears' },
          ]}
          value={snip}
          onPick={(next) => {
            setSnip(next);
            if (next === 'around') pass('around');
            else setHint('“Soak the dates in boiling water.” Why did a toffee pudding turn up for ginger?');
          }}
        />
      )}
      {marking && (
        <Toggles<Mark>
          label="The word itself"
          options={[
            { id: 'plain', label: 'Looks like the rest' },
            { id: 'mark', label: 'Is marked in yellow' },
          ]}
          value={mark}
          onPick={(next) => {
            setMark(next);
            if (next === 'mark') pass('mark');
            else setHint('The right lines are there, but Jun still reads each one to find the word.');
          }}
        />
      )}
      {(snipping || marking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const searchHighlightLesson: Lesson = {
  slug: 'search-highlight',
  Stage: SearchHighlightStage,
  beats: [
    {
      id: 'snippet',
      step: 'Snippet',
      kind: 'task',
      say: 'Jun has a lump of ginger going soft and searches the recipe app for “ginger”.',
      detail: 'Decide which line of each recipe shows under its title.',
      replies: {
        around: 'Each result shows the line with ginger in it. Jun sees at once that the pudding only needs a pinch.',
        shown: 'Showing the line where the word appears explains why each result matched.',
      },
    },
    {
      id: 'mark',
      step: 'Mark',
      kind: 'task',
      say: 'Jun skims the four results on a phone, one hand stirring a pot.',
      detail: 'Help the eye land on the word straight away.',
      replies: {
        mark: 'Ginger lights up in every title and line. The eye jumps from yellow to yellow.',
        shown: 'Marking the searched word lets the eye jump straight to each match.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does marking the matched word help?',
      options: [
        { label: 'Search results and find in page', reply: 'Yes. Ctrl+F, Google’s bold words, Slack search: the match is the point.' },
        { label: 'Every important word in an article', reply: 'Then everything is yellow and nothing stands out.' },
        { label: 'A list nobody searched', reply: 'With no search there’s nothing to match. The marks would look random.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called search highlighting.',
    plain: 'Showing the bit of each result where the searched word appears, and marking that word, so people see why it matched and find it at a glance.',
    alsoCalled: ['Match highlighting', 'Hit highlighting', 'Keyword in context'],
    seenIn: 'Google’s bold words in results, Ctrl+F in your browser, and search in Gmail, Slack and Notion.',
  },
  prompt:
    'Add search highlighting to the results: for each result, show a one-line snippet around the first match (with “…” where it’s cut), and wrap every match of the query in titles and snippets in a <mark> with the accent background. Match case-insensitively, escape the query before building the regex, and keep the text readable for screen readers.',
};
