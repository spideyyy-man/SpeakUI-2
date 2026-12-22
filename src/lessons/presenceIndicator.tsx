import { useState, type ReactNode } from 'react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type See = 'none' | 'dot';
type Mark = 'colour' | 'shape';
type State = 'in' | 'away' | 'busy' | 'off';

const TEAM: { who: string; lang: string; initials: string; state: State }[] = [
  { who: 'Mei Tanaka', lang: 'Japanese', initials: 'MT', state: 'busy' },
  { who: 'Karim Haddad', lang: 'Arabic', initials: 'KH', state: 'in' },
  { who: 'Sofia Rossi', lang: 'Italian', initials: 'SR', state: 'away' },
  { who: 'Jonas Berg', lang: 'German', initials: 'JB', state: 'in' },
  { who: 'Anaïs Petit', lang: 'French', initials: 'AP', state: 'off' },
];
const WORD: Record<State, string> = { in: 'Available', away: 'Away', busy: 'In a meeting', off: 'Offline' };
const HUE: Record<State, string> = { in: '#F5E642', away: '#C8C8C0', busy: '#A5A59D', off: '#E8E8E2' };

function Dot({ state, mark }: { state: State; mark: Mark }) {
  const base = 'absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#F7F7F2]';
  if (mark === 'colour') return <span className={base} style={{ background: HUE[state] }} />;
  if (state === 'in') return <span className={`${base} bg-[#101010]`} />;
  if (state === 'away') return <span className={`${base} bg-[#F7F7F2] shadow-[inset_0_0_0_2px_#101010]`} />;
  if (state === 'busy')
    return (
      <span className={`${base} flex items-center justify-center bg-[#101010]`}>
        <span className="h-[2px] w-[6px] bg-[#F7F7F2]" />
      </span>
    );
  return null;
}

/** A translation agency: a wall of clocks for different cities, a globe, stacked dictionaries. */
function Agency({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[[60, 175, 30], [130, 215, 0], [60, 255, 90], [620, 175, 60], [620, 250, 150]].map(([cx, cy, a], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="26" fill="#F7F7F2" strokeWidth="3" />
              <path d={`M${cx} ${cy} v-16`} fill="none" strokeWidth="3" transform={`rotate(${a} ${cx} ${cy})`} />
              <path d={`M${cx} ${cy} h10`} fill="none" strokeWidth="2" />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={30 + (i % 2) * 6} y={350 - i * 16} width="110" height="16" fill={['#333333', '#F5E642', '#C8C8C0', '#101010'][i]} strokeWidth="2" />
          ))}
          <circle cx="630" cy="320" r="34" fill="#C8C8C0" strokeWidth="3" />
          <path d="M600 310 q30 -12 60 0 M600 330 q30 12 60 0 M630 286 v68" fill="none" strokeWidth="2" />
          <path d="M610 370 h40 l-6 -14 h-28Z" fill="#333333" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function PresenceIndicatorStage({ beat, done, showMe }: StageProps) {
  const [see, setSee] = useState<See>('none');
  const [mark, setMark] = useState<Mark>('colour');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { see: () => setSee('dot'), mark: () => setMark('shape') });
  const seeing = beat === 'see';
  const marking = beat === 'mark';
  const dots = !seeing || see === 'dot';
  const m: Mark = seeing ? 'shape' : marking ? mark : 'shape';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Agency>
        <div className={`relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] ${marking && mark === 'colour' ? 'grayscale' : ''}`}>
          <p className="m-0 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">Lingo Bridge · translators</p>
          <ul className="m-0 list-none p-0">
            {TEAM.map((t) => (
              <li key={t.who} className="flex items-center gap-2.5 border-b border-[#C8C8C0] px-3 py-1.5 text-[11px]">
                <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#333333] text-[9px] font-semibold text-[#F7F7F2]">
                  {t.initials}
                  {dots && <Dot state={t.state} mark={m} />}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-semibold">{t.who}</span>
                  <span className="block text-[10px] text-[#333333]">{t.lang}</span>
                </span>
                {dots && m === 'shape' && <span className="font-mono text-[9px] text-[#333333]">{WORD[t.state]}</span>}
              </li>
            ))}
          </ul>
          {marking && mark === 'colour' && <p className="m-0 px-3 py-1.5 font-mono text-[10px]">As Lucía sees it, without colour</p>}
          {named && <Tag className="absolute right-2 top-1">A small mark on each picture</Tag>}
        </div>
      </Agency>
      {seeing && (
        <Toggles<See>
          label="Next to each translator’s picture"
          options={[
            { id: 'none', label: 'Nothing' },
            { id: 'dot', label: 'A small mark: here, away, busy' },
          ]}
          value={see}
          onPick={(next) => {
            setSee(next);
            if (next === 'dot') pass('dot');
            else setHint('Lucía messages Mei, who’s in a meeting, then Anaïs, who has gone home. Twenty minutes, no answer.');
          }}
        />
      )}
      {marking && (
        <Toggles<Mark>
          label="How the marks differ"
          options={[
            { id: 'colour', label: 'By colour only' },
            { id: 'shape', label: 'By shape, with a word' },
          ]}
          value={mark}
          onPick={(next) => {
            setMark(next);
            if (next === 'shape') pass('shape');
            else setHint('Lucía doesn’t see colour well. To her, every dot is the same grey.');
          }}
        />
      )}
      {(seeing || marking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const presenceIndicatorLesson: Lesson = {
  slug: 'presence-indicator',
  Stage: PresenceIndicatorStage,
  beats: [
    {
      id: 'see',
      step: 'See',
      kind: 'task',
      say: 'Lucía runs a translation agency. A client needs one German sentence checked in the next ten minutes.',
      detail: 'Decide what shows next to each translator so she asks the right one.',
      replies: {
        dot: 'A small mark on each picture. Jonas is here, so Lucía asks him and has an answer in two minutes.',
        shown: 'A small mark on each person’s picture shows who is around right now before anyone sends a message.',
      },
    },
    {
      id: 'mark',
      step: 'Mark',
      kind: 'task',
      say: 'Lucía is colour-blind.',
      detail: 'Decide how the marks tell here, away and busy apart.',
      replies: {
        shape: 'Filled for here, a hollow ring for away, a bar for busy, and the word beside it. Clear with or without colour.',
        shown: 'Using a different shape for each state, plus a word, works for everyone, whatever colours they see.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does showing who’s around help?',
      options: [
        { label: 'Team chat and tools where people work together live', reply: 'Yes. People pick who to ask and know when to expect a reply.' },
        { label: 'A dating app or social network', reply: 'Showing strangers when someone is online can be a safety risk. Make it opt-in at least.' },
        { label: 'A support form', reply: 'People don’t choose an agent there. Show the expected reply time instead.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a presence indicator.',
    plain: 'A small mark on someone’s picture that shows whether they’re available, away or busy right now. Good ones use shapes and words, not colour alone.',
    alsoCalled: ['Status dot', 'Online indicator', 'Availability status'],
    seenIn: 'Slack, Microsoft Teams, Google Chat, and the avatars in Figma and Notion when people are in the same file.',
  },
  prompt:
    'Add a presence indicator to every avatar: a 12px badge at the bottom-right with a 2px ring in the background colour, filled for available, a hollow ring for away, a filled circle with a bar for busy, and nothing for offline. Never rely on colour alone, include the state in the avatar’s accessible name (“Jonas Berg, available”), update it live, and let people hide their own status.',
};
