import { useState } from 'react';
import { Check, ImageUp, RotateCw } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Rules = 'after' | 'small' | 'here';
type Going = 'spin' | 'total' | 'each';

/** A photo booth in a station: stool and curtain on one side, the screen on the other. */
function Booth({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#333333] overflow-hidden">
      <div aria-hidden="true" className="hidden sm:flex h-12 items-center justify-center gap-4 bg-[#F5E642] border-b-2 border-[#101010] text-[#101010] font-display font-bold text-xl">
        <span className="w-3 h-3 rounded-full bg-[#101010]" /> Passport photos <span className="w-3 h-3 rounded-full bg-[#101010]" />
      </div>
      <div className="grid sm:grid-cols-[210px_1fr]">
        <svg viewBox="0 0 210 300" className="hidden sm:block w-full h-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <rect width="210" height="300" fill="#141413" />
          <path d="M0 0 H210 V10 H0Z" fill="#A5A59D" />
          <path d="M0 10 H150 q-10 60 0 110 q10 60 -4 118 H0Z" fill="#E8E8E2" {...ink} />
          <path d="M28 12 q-8 110 4 224 M62 12 q8 110 -2 224 M96 12 q-8 110 4 224 M126 12 q8 110 -2 224" fill="none" stroke="#A5A59D" strokeWidth="3" />
          <g {...ink}>
            <path d="M120 262 h64 v10 h-64Z" fill="#F5E642" />
            <path d="M152 272 v24 M130 298 h44" fill="none" stroke="#A5A59D" strokeWidth="5" />
          </g>
          <g transform="translate(166 40)">
            <rect width="32" height="112" fill="#F7F7F2" />
            {[6, 41, 76].map((y) => (
              <g key={y}>
                <rect x="4" y={y} width="24" height="29" fill="#C8C8C0" />
                <circle cx="16" cy={y + 12} r="6" fill="#333333" />
                <path d={`M6 ${y + 29} q0 -10 10 -10 q10 0 10 10Z`} fill="#333333" />
              </g>
            ))}
          </g>
        </svg>
        <div className="p-3 sm:p-6 bg-[#A5A59D] sm:border-l-2 border-[#101010]">
          <div className="relative border-2 border-[#101010] bg-[#F7F7F2] text-[#101010] p-3 sm:p-5 min-h-[248px] flex flex-col justify-center">{children}</div>
        </div>
      </div>
    </div>
  );
}

const FILES = [
  { name: 'front.jpg', done: 100 },
  { name: 'left.jpg', done: 62 },
  { name: 'right.jpg', done: 18 },
];

function FileUploadStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [rules, setRules] = useState<Rules>('after');
  const [going, setGoing] = useState<Going>('spin');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { rules: () => setRules('here'), going: () => setGoing('each') });
  const where: Rules = beat === 'rules' ? rules : 'here';
  const sending = beat === 'going';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Booth>
        {sending ? (
          going === 'spin' ? (
            <div className="text-center">
              <RotateCw aria-hidden="true" className={`w-9 h-9 mx-auto ${reducedMotion ? '' : 'animate-spin'}`} />
              <p className="m-0 mt-3 font-semibold">Sending…</p>
            </div>
          ) : going === 'total' ? (
            <div>
              <p className="m-0 font-semibold">Sending 3 photos</p>
              <span className="block mt-3 h-4 border-2 border-[#101010]">
                <span className="block h-full w-[60%] bg-[#F5E642]" />
              </span>
              <p className="m-0 mt-2 font-mono text-sm">60%</p>
            </div>
          ) : (
            <ul className="m-0 p-0 list-none space-y-3.5">
              {FILES.map((f) => (
                <li key={f.name}>
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                    <span className="font-mono">{f.name}</span>
                    {f.done === 100 ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-4 h-4" /> Sent
                      </span>
                    ) : f.done === 18 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#101010] text-[#F7F7F2]">
                        <RotateCw className="w-3.5 h-3.5" /> Stopped. Try again
                      </span>
                    ) : (
                      <span className="font-mono">{f.done}%</span>
                    )}
                  </span>
                  <span className="block mt-1.5 h-2.5 border-2 border-[#101010]">
                    <span className={`block h-full ${f.done === 18 ? 'bg-[#A5A59D]' : 'bg-[#F5E642]'}`} style={{ width: `${f.done}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            <div className={`flex flex-col items-center text-center border-2 border-dashed border-[#101010] px-3 py-6 ${where === 'here' ? 'bg-[#E8E8E2]' : ''}`}>
              <ImageUp aria-hidden="true" className="w-9 h-9" strokeWidth={1.6} />
              <span className="mt-2 font-semibold">
                {where === 'here' ? 'Drag your photo here, or ' : ''}
                <span className="underline underline-offset-4">{where === 'here' ? 'choose one' : 'Choose a photo'}</span>
              </span>
              {where === 'here' && <span className="mt-1.5 text-sm">JPG or PNG, up to 10 MB</span>}
            </div>
            {where === 'after' && <p className="m-0 mt-3 bg-[#101010] text-[#F7F7F2] px-3 py-2 text-sm font-semibold">holiday.heic: wrong type of file.</p>}
            {where === 'small' && (
              <p className="m-0 mt-3 text-[8px] leading-tight text-[#333333]">
                By continuing you accept the terms of the booth. Photos must be JPG or PNG and no larger than 10 MB. Prints are not refundable once made.
              </p>
            )}
            {named && <Tag className="absolute right-3 -top-3">Rules first, then the photo</Tag>}
          </>
        )}
      </Booth>
      {beat === 'rules' && (
        <Toggles<Rules>
          label="Where the rules are"
          options={[
            { id: 'after', label: 'After you’ve sent it' },
            { id: 'small', label: 'In the small print' },
            { id: 'here', label: 'Right where you add it' },
          ]}
          value={rules}
          onPick={(next) => {
            setRules(next);
            if (next === 'here') pass('here');
            else if (next === 'small') setHint('It’s there, but would you have read it?');
            else setHint('You waited for nothing, and it still doesn’t say what would work.');
          }}
        />
      )}
      {sending && (
        <Toggles<Going>
          label="What you see while it sends"
          options={[
            { id: 'spin', label: 'A spinning arrow' },
            { id: 'total', label: 'One bar for all' },
            { id: 'each', label: 'A line for each photo' },
          ]}
          value={going}
          onPick={(next) => {
            setGoing(next);
            if (next === 'each') pass('each');
            else if (next === 'total') setHint('60% of what? One photo has stopped, and the bar can’t say which.');
            else setHint('It could spin like this forever. Nothing says one photo is stuck.');
          }}
        />
      )}
      {(beat === 'rules' || sending) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const fileUploadLesson: Lesson = {
  slug: 'file-upload',
  Stage: FileUploadStage,
  beats: [
    {
      id: 'rules',
      step: 'Rules',
      kind: 'task',
      say: 'You sent a photo, waited, and got a no.',
      detail: 'Put the rules where they would have saved you the wait.',
      replies: {
        here: 'Now you know what works before you choose. And you can drag a photo in, or pick one.',
        shown: 'With the rules right there, you know what works before you choose. No wasted wait.',
      },
    },
    {
      id: 'going',
      step: 'Sending',
      kind: 'task',
      say: 'Three photos are on their way. One is stuck.',
      detail: 'Find a view that shows which one, and what to do.',
      replies: {
        each: 'Two are fine and one needs a second try. You fix that one and keep the rest.',
        shown: 'A line for each photo shows which one stopped, so you retry that one and keep the rest.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'On a phone, what should change?',
      options: [
        { label: 'Lead with “Take a photo” and “Choose one”', reply: 'Yes. Nobody drags a file with a thumb, so offer the camera and the photo library instead.' },
        { label: 'Nothing, dragging works everywhere', reply: 'There’s nothing to drag on a phone. That big dashed box would be a dead end.' },
        { label: 'Ask people to use a computer', reply: 'The photo is already on the phone in their hand. Let them send it from there.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a file upload.',
    plain: 'The place where you hand a file to a website, by dragging it in or choosing it. A good one states the rules first and shows how each file is doing.',
    alsoCalled: ['Dropzone', 'File picker', 'Drag and drop area'],
    seenIn: 'Attaching files in Gmail, adding photos to a listing on eBay, and sending a CV to almost any employer.',
  },
  prompt:
    'Build a file upload: a dashed drop area that is also a real button opening the file chooser, with the accepted types and size limit written inside it. Highlight it while a file is dragged over. Check type and size before sending, and explain a refusal in plain words next to that file, including what would work. List every file with its name, size, a progress bar and a cancel button; when one fails, keep the others going and offer “Try again” on that one only. On phones, show “Take a photo” and “Choose a file” instead of the drop text. Announce finished and failed files politely to screen readers, and make everything work by keyboard.',
};
