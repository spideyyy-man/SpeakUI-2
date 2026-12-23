import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Vote = 'form' | 'tap';
type After = 'thanks' | 'results';

const OPTIONS = [
  { label: 'Yellow', votes: 4, mine: true },
  { label: 'Black', votes: 2, mine: false },
  { label: 'Grey stripes', votes: 1, mine: false },
  { label: 'White', votes: 0, mine: false },
] as const;
const TOTAL = 7;

/** A five-a-side pitch: a small goal with a net, cones, a ball. */
function Pitch({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 360 H700 V440 H0Z" fill="#A5A59D" />
        <path d="M0 372 H700" fill="none" stroke="#F7F7F2" strokeWidth="3" />
        <g {...ink}>
          <path d="M30 360 V250 h140 V360" fill="none" strokeWidth="6" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${50 + i * 20} 254 V358 M34 ${274 + i * 16} H166`} fill="none" stroke="#C8C8C0" strokeWidth="1.5" />
          ))}
          {[560, 610, 660].map((x) => (
            <path key={x} d={`M${x} 360 l10 -26 l10 26Z`} fill="#F5E642" strokeWidth="2" />
          ))}
          <circle cx="520" cy="346" r="14" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M514 340 l6 -4 l6 4 l-2 7 h-8Z" fill="#101010" strokeWidth="1" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[40px]">{children}</div>
    </div>
  );
}

function PollStage({ beat, done, showMe }: StageProps) {
  const [vote, setVote] = useState<Vote>('form');
  const [after, setAfter] = useState<After>('thanks');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { vote: () => setVote('tap'), after: () => setAfter('results') });
  const voting = beat === 'vote';
  const aftering = beat === 'after';
  const form = voting && vote === 'form';
  const thanks = aftering && after === 'thanks';
  const results = !voting && !thanks;

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Pitch>
        <div className="relative mx-auto flex h-[360px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#E8E8E2] text-[#101010]">
          <p className="m-0 border-b-2 border-[#101010] bg-[#F7F7F2] px-3 pb-1.5 pt-3 text-xs font-semibold">
            Thursday Five-a-side <span className="font-mono text-[9px] font-normal">· 9</span>
          </p>
          <div className="flex flex-1 flex-col justify-end gap-2 px-2.5 py-2.5 text-[10px]">
            <p className="m-0 self-start rounded-[12px] rounded-bl-[3px] bg-[#F7F7F2] px-2.5 py-1.5">
              <span className="block font-semibold">Rory</span>
              New kits! Pick a colour, lads
            </p>
            <div className="self-start w-[200px] rounded-[12px] rounded-bl-[3px] border-2 border-[#101010] bg-[#F7F7F2] p-2.5">
              <p className="m-0 font-semibold">Kit colour</p>
              <p className="m-0 font-mono text-[8px] text-[#333333]">
                Voting closes Sunday · {results ? TOTAL : TOTAL - 1} votes
              </p>
              {thanks ? (
                <p className="m-0 mt-3 mb-2 text-center font-semibold">Thanks for voting!</p>
              ) : (
                OPTIONS.map((o) =>
                  form ? (
                    <p key={o.label} className="m-0 mt-1.5 flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full border border-[#101010] ${o.mine ? 'bg-[#101010]' : ''}`} />
                      {o.label}
                    </p>
                  ) : results ? (
                    <p key={o.label} className="relative m-0 mt-1.5 flex h-7 items-center justify-between overflow-hidden border border-[#101010] px-2">
                      <span className={`absolute inset-y-0 left-0 ${o.mine ? 'bg-[#F5E642]' : 'bg-[#C8C8C0]'}`} style={{ width: `${(o.votes / TOTAL) * 100}%` }} />
                      <span className="relative flex items-center gap-1 font-semibold">
                        {o.label}
                        {o.mine && <Check aria-hidden="true" className="h-3 w-3" />}
                      </span>
                      <span className="relative font-mono text-[9px]">{Math.round((o.votes / TOTAL) * 100)}%</span>
                    </p>
                  ) : (
                    <p key={o.label} className="m-0 mt-1.5 flex h-7 items-center border border-[#101010] px-2 font-semibold">
                      {o.label}
                    </p>
                  ),
                )
              )}
              {form && <span className="mt-2 block w-[70px] bg-[#101010] py-1 text-center text-[9px] font-semibold text-[#F7F7F2]">Submit vote</span>}
            </div>
          </div>
          <p className="m-0 border-t border-[#C8C8C0] bg-[#F7F7F2] px-3 py-1.5 font-mono text-[11px] leading-tight text-[#333333]">
            {form ? 'Tiny circle, then find Submit. The bus lurches.' : thanks ? 'Voted. But who’s winning?' : results ? 'Yellow’s ahead; his pick is ticked' : 'One tap on a colour and it counts'}
          </p>
          {named && <Tag className="absolute right-2 top-[42px]">Tap to vote, see the split</Tag>}
        </div>
      </Pitch>
      {voting && (
        <Toggles<Vote>
          label="Ibrahim votes by"
          options={[
            { id: 'form', label: 'Picking a circle, then pressing Submit' },
            { id: 'tap', label: 'Tapping a colour; that’s it' },
          ]}
          value={vote}
          onPick={(next) => {
            setVote(next);
            if (next === 'tap') pass('tap');
            else setHint('He hits a tiny circle, hunts for Submit, and the bus lurches. His vote never goes in.');
          }}
        />
      )}
      {aftering && (
        <Toggles<After>
          label="Once he’s voted, he sees"
          options={[
            { id: 'thanks', label: '“Thanks for voting!”' },
            { id: 'results', label: 'How everyone voted, his choice ticked' },
          ]}
          value={after}
          onPick={(next) => {
            setAfter(next);
            if (next === 'results') pass('results');
            else setHint('“Thanks for voting!”, then nothing. He keeps reopening the chat to see if Yellow is winning.');
          }}
        />
      )}
      {(voting || aftering) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const pollLesson: Lesson = {
  slug: 'poll',
  Stage: PollStage,
  beats: [
    {
      id: 'vote',
      step: 'Vote',
      kind: 'task',
      say: 'Rory’s five-a-side team needs new kits, so he asks the group chat to pick a colour. Ibrahim answers on his phone, on a packed bus.',
      detail: 'Decide how voting works.',
      replies: {
        tap: 'Each colour is a big row he can tap. One tap on Yellow and his vote is in.',
        shown: 'Make each answer the button itself: one tap to vote, no separate Submit.',
      },
    },
    {
      id: 'after',
      step: 'After',
      kind: 'task',
      say: 'He’s voted.',
      detail: 'Decide what he sees next.',
      replies: {
        results: 'Bars fill to show the split: Yellow 57%, Black 29%, Grey stripes 14%. His pick has a tick, and he can see Yellow is winning.',
        shown: 'After voting, show the results as bars with percentages, and mark the person’s own choice.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a one-tap vote with live results fit?',
      options: [
        { label: 'Quick group decisions in chats, communities and meetings', reply: 'Yes. Fast, light and fun to watch.' },
        { label: 'Elections or anything binding', reply: 'Those need verified, private voting, not a quick tap.' },
        { label: 'A sensitive question, with results shown before voting', reply: 'Seeing the leader first sways the answers.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a poll.',
    plain: 'A quick question with tappable answers, where one tap casts a vote and the results appear as bars with percentages and your own choice marked.',
    alsoCalled: ['Quick vote', 'Inline survey', 'Voting card'],
    seenIn: 'WhatsApp, Slack, X, Instagram stories, Discord and Microsoft Teams.',
  },
  prompt:
    'Add a poll message type: a question, 2–6 options as full-width buttons (at least 44px tall), and “Voting closes Sunday · 7 votes”. Tapping an option casts the vote at once (optimistically); then each option shows a bar filled to its percentage, the percentage, and a tick on the user’s choice. Allow changing the vote until it closes, and announce the update with aria-live.',
};
