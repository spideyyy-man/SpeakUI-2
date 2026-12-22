import { useState, type ReactNode } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Ask = 'survey' | 'thumbs';
type After = 'thanks' | 'why';

/** A garden centre greenhouse: glass panes, staging with pots, a watering can, a hanging basket. */
function Greenhouse({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${i * 116} 40 V370`} fill="none" stroke="#A5A59D" strokeWidth="3" />
          ))}
          <path d="M0 160 H700" fill="none" stroke="#A5A59D" strokeWidth="3" />
          <path d="M20 300 h150 M30 300 v70 M160 300 v70" fill="none" strokeWidth="4" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M${36 + i * 44} 300 l4 -26 h24 l4 26Z`} fill="#333333" strokeWidth="2" />
              <path d={`M${52 + i * 44} 274 q-10 -26 -2 -40 M${52 + i * 44} 274 q10 -20 16 -30`} fill="none" strokeWidth="2" />
              <ellipse cx={52 + i * 44} cy="236" rx="9" ry="5" fill="#F5E642" strokeWidth="1.5" />
            </g>
          ))}
          <path d="M570 370 v-50 h70 v50Z M640 330 l30 -20" fill="#C8C8C0" strokeWidth="3" />
          <path d="M610 150 v40 M580 190 q30 40 60 0Z" fill="#333333" strokeWidth="2" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[200px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function FeedbackWidgetStage({ beat, done, showMe }: StageProps) {
  const [ask, setAsk] = useState<Ask>('survey');
  const [after, setAfter] = useState<After>('thanks');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { ask: () => setAsk('thumbs'), after: () => setAfter('why') });
  const asking = beat === 'ask';
  const aftering = beat === 'after';
  const survey = asking && ask === 'survey';
  const said = !asking;
  const why = !aftering || after === 'why';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Greenhouse>
        <div className="relative mx-auto max-w-[300px] border-[6px] border-[#101010] bg-[#F7F7F2] px-3 py-2.5 text-[11px] leading-snug text-[#101010]">
          <p className="m-0 font-mono text-[10px] text-[#333333]">Bloomfield Garden Centre · plant care</p>
          <p className="m-0 mt-1 text-[13px] font-semibold">How to repot an orchid</p>
          <p className="m-0 mt-1">4. Trim any soft, brown roots with clean scissors. 5. Settle it in fresh bark, not soil, and wait a week before watering.</p>
          <div className="mt-2.5 border-t-2 border-[#101010] pt-2">
            {said ? (
              <>
                <p className="m-0 flex items-center gap-2 font-semibold">
                  Did this answer your question?
                  <span className="inline-flex items-center gap-1 border-2 border-[#101010] px-1.5 py-0.5 font-normal">
                    <ThumbsUp aria-hidden="true" className="h-3 w-3" /> Yes
                  </span>
                  <span className="inline-flex items-center gap-1 border-2 border-[#101010] bg-[#101010] px-1.5 py-0.5 font-normal text-[#F7F7F2]">
                    <ThumbsDown aria-hidden="true" className="h-3 w-3" /> No
                  </span>
                </p>
                {why ? (
                  <div className="mt-2">
                    <p className="m-0">What was missing?</p>
                    <p className="m-0 mt-1 flex flex-wrap gap-1">
                      {['How often to water', 'Which bark', 'Photos of the roots'].map((c, i) => (
                        <span key={c} className={`border border-[#101010] px-1.5 py-0.5 ${i === 0 ? 'bg-[#F5E642]' : ''}`}>
                          {c}
                        </span>
                      ))}
                    </p>
                  </div>
                ) : (
                  <p className="m-0 mt-2">Thanks for your feedback.</p>
                )}
              </>
            ) : (
              <p className="m-0 font-semibold">Did this answer your question? Yes / No</p>
            )}
          </div>
          {survey && (
            <div className="absolute inset-0 flex items-center justify-center bg-[rgba(16,16,16,0.75)] p-3">
              <div className="w-full border-2 border-[#101010] bg-[#F7F7F2] p-2.5">
                <p className="m-0 font-semibold">Help us improve! (1 of 10)</p>
                <p className="m-0 mt-1">How likely are you to recommend Bloomfield to a friend or colleague?</p>
                <p className="m-0 mt-1.5 flex justify-between font-mono text-[10px]">
                  {Array.from({ length: 11 }, (_, i) => (
                    <span key={i}>{i}</span>
                  ))}
                </p>
                <p className="m-0 mt-1.5 text-right font-semibold">Next →</p>
              </div>
            </div>
          )}
          {named && <Tag className="absolute right-2 -top-3">One tap, then one short question</Tag>}
        </div>
      </Greenhouse>
      {asking && (
        <Toggles<Ask>
          label="Asking Nell whether the guide helped"
          options={[
            { id: 'survey', label: 'A pop-up survey, 10 questions' },
            { id: 'thumbs', label: 'Yes / No at the end of the guide' },
          ]}
          value={ask}
          onPick={(next) => {
            setAsk(next);
            if (next === 'thumbs') pass('thumbs');
            else setHint('Halfway through step 4, a survey covers the guide. Nell closes it, and the shop learns nothing.');
          }}
        />
      )}
      {aftering && (
        <Toggles<After>
          label="Nell taps No. Then"
          options={[
            { id: 'thanks', label: '“Thanks for your feedback”' },
            { id: 'why', label: 'One quick question: what was missing?' },
          ]}
          value={after}
          onPick={(next) => {
            setAfter(next);
            if (next === 'why') pass('why');
            else setHint('The shop learns the page failed, but not why. It stays broken.');
          }}
        />
      )}
      {(asking || aftering) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const feedbackWidgetLesson: Lesson = {
  slug: 'feedback-widget',
  Stage: FeedbackWidgetStage,
  beats: [
    {
      id: 'ask',
      step: 'Ask',
      kind: 'task',
      say: 'Nell is repotting her first orchid with a garden centre’s online guide. The shop wants to know which guides actually help.',
      detail: 'Decide how to ask her.',
      replies: {
        thumbs: 'One line at the end: Yes or No. It costs Nell a tap, at the moment she knows the answer.',
        shown: 'A single Yes or No at the end of the content asks at the right moment and costs one tap.',
      },
    },
    {
      id: 'after',
      step: 'After',
      kind: 'task',
      say: 'Nell still doesn’t know how often to water. She taps No.',
      detail: 'Decide what happens next.',
      replies: {
        why: 'Three likely gaps as chips, plus room to type. Nell taps “How often to water”, and the shop knows what to add.',
        shown: 'After a No, one short question with likely answers to tap turns a bad score into something to fix.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a quick Yes / No about the page belong?',
      options: [
        { label: 'Help articles, guides and documentation', reply: 'Yes. Each answer tells the writers which pages to fix.' },
        { label: 'Halfway through checkout', reply: 'Don’t interrupt people paying. Ask afterwards, if at all.' },
        { label: 'Every page of a shop', reply: 'Nobody can say whether a product listing “helped”. Keep it for pages that answer questions.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a feedback widget.',
    plain: 'A small Yes or No question at the end of a help page, followed by one quick “what was missing?” after a No, so writers learn which pages need fixing and why.',
    alsoCalled: ['Helpfulness rating', 'Thumbs rating', 'Page feedback'],
    seenIn: 'Help centres built on Zendesk and Intercom, Apple Support, MDN and GOV.UK pages.',
  },
  prompt:
    'Add a feedback widget to the end of each help article: “Did this answer your question?” with Yes and No buttons. After No, show three likely reasons as toggle chips plus an optional text box and a Send button; after Yes, just thank them. Save the article id, answer and reason, allow one answer per visit, and never show a pop-up survey over the content.',
};
