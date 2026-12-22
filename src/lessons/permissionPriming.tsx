import { useState, type ReactNode } from 'react';
import { Bell, Bus } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type When = 'open' | 'tap';
type How = 'system' | 'explain';

/** A rainy bus stop: the shelter, the stop sign, rain streaks, a puddle. */
function BusStop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#A5A59D] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <path key={i} d={`M${(i * 53) % 700} ${(i * 37) % 300} l-8 22`} stroke="#E8E8E2" strokeWidth="2" opacity="0.7" />
        ))}
        <path d="M0 370 H700 V440 H0Z" fill="#333333" />
        <ellipse cx="560" cy="400" rx="80" ry="10" fill="#A5A59D" />
        <g {...ink}>
          <path d="M20 370 V150 h160 v220 M10 150 h180 v-14 h-180Z" fill="none" strokeWidth="5" />
          <path d="M30 160 h140 v150 h-140Z" fill="rgba(247,247,242,0.35)" strokeWidth="2" />
          <path d="M40 330 h120 v10 h-120Z" fill="#E8E8E2" strokeWidth="3" />
          <path d="M640 370 V170" fill="none" strokeWidth="5" />
          <circle cx="640" cy="150" r="30" fill="#F5E642" strokeWidth="4" />
        </g>
        <text x="640" y="160" textAnchor="middle" className="font-display" fontSize="28" fontWeight="700" fill="#101010">
          14
        </text>
      </svg>
      <div className="relative p-3 sm:px-[210px] sm:pt-6 sm:pb-[70px]">{children}</div>
    </div>
  );
}

function SystemBox() {
  return (
    <div className="absolute inset-x-4 top-[34%] rounded-[12px] bg-[#E8E8E2] text-center shadow-[0_8px_24px_rgba(16,16,16,0.35)]">
      <p className="m-0 px-3 pt-3 text-xs font-semibold">“Stopwatch” would like to send you notifications</p>
      <p className="m-0 px-3 pt-1 pb-2 text-[10px]">These may include alerts, sounds and icon badges.</p>
      <div className="grid grid-cols-2 border-t border-[#A5A59D] text-xs">
        <span className="border-r border-[#A5A59D] py-2">Don’t allow</span>
        <span className="py-2 font-semibold">Allow</span>
      </div>
    </div>
  );
}

function PermissionPrimingStage({ beat, done, showMe }: StageProps) {
  const [when, setWhen] = useState<When>('open');
  const [how, setHow] = useState<How>('system');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { when: () => setWhen('tap'), how: () => setHow('explain') });
  const timing = beat === 'when';
  const asking = beat === 'how';
  const moment: When = timing ? when : 'tap';
  const style: How = timing ? 'system' : asking ? how : 'explain';
  const atOpen = moment === 'open';

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <BusStop>
        <div className="relative mx-auto w-[250px] h-[380px] rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010] overflow-hidden">
          <p className="m-0 flex items-center gap-1.5 border-b-2 border-[#101010] px-3 py-1.5 text-xs font-semibold">
            <Bus aria-hidden="true" className="h-3.5 w-3.5" /> Stopwatch
          </p>
          {atOpen ? (
            <div className="px-3 py-4 text-center">
              <p className="m-0 font-display font-bold text-lg leading-tight">Welcome!</p>
              <p className="m-0 mt-1 text-xs">Live times for every stop in town.</p>
            </div>
          ) : (
            <div className="px-3 py-3">
              <p className="m-0 text-[11px] font-semibold">Mill Road · stop K</p>
              <p className="m-0 mt-1 flex items-baseline justify-between border-2 border-[#101010] px-2 py-1.5">
                <span className="font-display font-bold text-lg">14</span>
                <span className="text-xs">City centre</span>
                <span className="font-mono text-sm font-semibold">9 min</span>
              </p>
              <span className="mt-2 flex items-center justify-center gap-1 bg-[#101010] text-[#F7F7F2] py-1.5 text-[11px] font-semibold">
                <Bell aria-hidden="true" className="h-3.5 w-3.5" /> Tell me when it’s 2 stops away
              </span>
              <p className="m-0 mt-2 font-mono text-[11px] text-[#333333]">Next: 14 in 24 min · 7 in 11 min</p>
            </div>
          )}
          {(timing || style === 'system') && <span aria-hidden="true" className="absolute inset-0 top-[30px] bg-[rgba(16,16,16,0.35)]" />}
          {(timing || style === 'system') && <SystemBox />}
          {!timing && style === 'explain' && (
            <div className="absolute inset-x-3 bottom-3 border-2 border-[#101010] bg-[#F7F7F2] px-3 py-2.5">
              <p className="m-0 flex items-center gap-1.5 text-xs font-semibold">
                <Bell aria-hidden="true" className="h-3.5 w-3.5" /> One buzz, when your bus is near
              </p>
              <p className="m-0 mt-1 text-[11px] leading-snug">We’ll tell you when the 14 is two stops away, so you can wait inside. Nothing else, ever.</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                <span className="border-2 border-[#101010] py-1 text-center">Not now</span>
                <span className="bg-[#101010] text-[#F7F7F2] py-1 text-center">Turn on</span>
              </div>
            </div>
          )}
          {named && <Tag className="absolute right-2 top-1">Asked when it helps, explained first</Tag>}
        </div>
      </BusStop>
      {timing && (
        <Toggles<When>
          label="The app asks to send alerts"
          options={[
            { id: 'open', label: 'The first time it opens' },
            { id: 'tap', label: 'When she taps “Tell me”' },
          ]}
          value={when}
          onPick={(next) => {
            setWhen(next);
            if (next === 'tap') pass('tap');
            else setHint('Before Lin has seen a single bus time, the app wants to buzz her. Why? She taps Don’t allow.');
          }}
        />
      )}
      {asking && (
        <Toggles<How>
          label="Before the phone’s own question"
          options={[
            { id: 'system', label: 'Nothing: straight to Allow or Don’t allow' },
            { id: 'explain', label: 'A short card saying what she’ll get' },
          ]}
          value={how}
          onPick={(next) => {
            setHow(next);
            if (next === 'explain') pass('explain');
            else setHint('“Alerts, sounds and icon badges” sounds like spam. And once she says no, the app can never ask again.');
          }}
        />
      )}
      {(timing || asking) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const permissionPrimingLesson: Lesson = {
  slug: 'permission-priming',
  Stage: PermissionPrimingStage,
  beats: [
    {
      id: 'when',
      step: 'When',
      kind: 'task',
      say: 'It’s raining. Lin downloads a bus app so she can wait in the café until her bus is close.',
      detail: 'Decide when the app asks to send her alerts.',
      replies: {
        tap: 'She taps “Tell me when it’s 2 stops away”, and only then does the app ask. The reason is obvious, so she says yes.',
        shown: 'Asking at the moment people want the feature makes the reason obvious, and they say yes.',
      },
    },
    {
      id: 'how',
      step: 'Explain',
      kind: 'task',
      say: 'The phone’s own question can only be asked once. Say no, and it’s gone for good.',
      detail: 'Decide what comes before it.',
      replies: {
        explain: 'A small card first: one buzz, when the 14 is near, nothing else. She taps Turn on, then Allow. “Not now” keeps the door open.',
        shown: 'A short card in the app’s own words first, with “Not now”, protects the one chance the phone gives you.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'When should an app explain before the phone asks?',
      options: [
        { label: 'Before asking for alerts, location or the camera', reply: 'Yes. Say what people get, at the moment they want it.' },
        { label: 'After someone already said no', reply: 'The phone won’t ask again. Show how to turn it on in Settings, once, when they ask for the feature.' },
        { label: 'Before every button', reply: 'Only for the phone’s permissions. Everything else should just work.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called permission priming.',
    plain: 'Asking for access, like alerts or location, at the moment someone wants the feature, with a short card in your own words first, before the phone’s one-time question.',
    alsoCalled: ['Soft ask', 'Pre-permission prompt', 'Permission primer'],
    seenIn: 'Citymapper and Uber asking for location, Duolingo asking for reminders, and most banking apps before turning on alerts.',
  },
  prompt:
    'Ask for notification permission only when the user taps “Tell me when it’s 2 stops away”. First show an in-app card explaining exactly what they’ll get (“One alert when your bus is 2 stops away”) with “Turn on” and “Not now”; call Notification.requestPermission() only after “Turn on”. Remember “Not now” for a week, and if permission is already denied, show how to enable it in settings instead of asking.',
};
