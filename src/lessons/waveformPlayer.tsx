import { useState, type ReactNode } from 'react';
import { Download, FileAudio, Play } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles, ink, useBeats } from './kit';

type Show = 'file' | 'wave';
type Progress = 'none' | 'fill';

const BARS = [6, 10, 14, 9, 18, 22, 12, 8, 16, 24, 20, 11, 7, 13, 19, 23, 15, 9, 6, 12, 17, 21, 14, 8, 5, 10, 16];
const PLAYED = 12;

/** A bus stop: the shelter, a timetable in a frame, the stop sign on its pole. */
function Stop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[700px] border-2 border-[#333333] bg-[#E8E8E2] overflow-hidden">
      <svg viewBox="0 0 700 440" preserveAspectRatio="xMidYMax slice" className="hidden sm:block absolute inset-0 w-full h-full" aria-hidden="true">
        <path d="M0 370 H700 V440 H0Z" fill="#A5A59D" />
        <g {...ink}>
          <path d="M70 370 V200" fill="none" strokeWidth="5" />
          <circle cx="70" cy="200" r="22" fill="#F5E642" strokeWidth="3" />
          <path d="M60 200 h20" fill="none" strokeWidth="4" />
          <path d="M100 250 h40 v56 h-40Z" fill="#F7F7F2" strokeWidth="2.5" />
          <path d="M108 262 h24 M108 274 h18 M108 286 h22" fill="none" stroke="#A5A59D" strokeWidth="3" />
          <path d="M540 370 V210 h150 M540 210 l-10 -8 h160" fill="none" strokeWidth="4" />
          <path d="M550 216 h130 v110 h-130Z" fill="rgba(247,247,242,0.5)" strokeWidth="2" />
          <path d="M556 340 h120" fill="none" strokeWidth="6" />
        </g>
      </svg>
      <div className="relative p-3 sm:px-[230px] sm:pt-6 sm:pb-[50px]">{children}</div>
    </div>
  );
}

function WaveformPlayerStage({ beat, done, showMe }: StageProps) {
  const [show, setShow] = useState<Show>('file');
  const [progress, setProgress] = useState<Progress>('none');
  const { hint, setHint, pass, named } = useBeats({ beat, done, showMe }, { show: () => setShow('wave'), progress: () => setProgress('fill') });
  const showing = beat === 'show';
  const progressing = beat === 'progress';
  const file = showing && show === 'file';
  const filled = !showing && !(progressing && progress === 'none');

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center gap-5">
      <Stop>
        <div className="relative mx-auto flex h-[340px] w-[240px] flex-col overflow-hidden rounded-[26px] border-[6px] border-[#101010] bg-[#F7F7F2] text-[#101010]">
          <p className="m-0 flex items-center gap-2 border-b-2 border-[#101010] px-3 pb-1.5 pt-3 text-xs font-semibold">
            <span className="h-6 w-6 rounded-full border-2 border-[#101010] bg-[#C8C8C0]" />
            Nonno Arturo
          </p>
          <div className="flex flex-1 flex-col justify-end gap-2 px-3 py-3 text-[10px]">
            <p className="m-0 self-end rounded-[12px] rounded-br-[3px] bg-[#101010] px-2.5 py-1.5 text-[#F7F7F2]">How was the doctor? x</p>
            {file ? (
              <div className="flex items-center gap-2 self-start rounded-[12px] rounded-bl-[3px] border-2 border-[#101010] px-2.5 py-2">
                <FileAudio aria-hidden="true" className="h-6 w-6" />
                <span>
                  <span className="block font-semibold">AUD-20260321-WA0004.opus</span>
                  <span className="font-mono text-[9px] text-[#333333]">218 KB</span>
                </span>
                <Download aria-hidden="true" className="h-4 w-4" />
              </div>
            ) : (
              <div className="flex w-[200px] items-center gap-2 self-start rounded-[12px] rounded-bl-[3px] border-2 border-[#101010] px-2 py-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#101010]">
                  <Play aria-hidden="true" className="ml-0.5 h-3.5 w-3.5 fill-[#F7F7F2] text-[#F7F7F2]" />
                </span>
                <span className="flex-1">
                  <span className="relative flex h-6 items-center gap-[2px]">
                    {BARS.map((h, i) => (
                      <span key={i} className={`w-[3px] rounded-full ${filled && i < PLAYED ? 'bg-[#101010]' : 'bg-[#A5A59D]'}`} style={{ height: h }} />
                    ))}
                    {filled && <span className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-[#F7F7F2] bg-[#101010]" style={{ left: PLAYED * 5 - 4 }} />}
                  </span>
                  <span className="mt-0.5 flex justify-between font-mono text-[9px] text-[#333333]">
                    <span>{filled ? '0:17 / 0:42' : '0:42'}</span>
                    <span>1×</span>
                  </span>
                </span>
              </div>
            )}
            <p className="m-0 font-mono text-[11px] leading-tight text-[#333333]">
              {file ? 'Download, open, find a player app…' : filled ? 'Halfway: she taps back to the part about the tablets' : 'Playing… but where is the bit about the tablets?'}
            </p>
          </div>
          {named && <Tag className="absolute right-2 top-[42px]">The sound, drawn as bars</Tag>}
        </div>
      </Stop>
      {showing && (
        <Toggles<Show>
          label="Arturo’s 42-second voice message arrives as"
          options={[
            { id: 'file', label: 'An audio file to download' },
            { id: 'wave', label: 'A play button beside a drawing of the sound' },
          ]}
          value={show}
          onPick={(next) => {
            setShow(next);
            if (next === 'wave') pass('wave');
            else setHint('A file name full of numbers. At the bus stop, Ilse has to download it and find an app that plays it.');
          }}
        />
      )}
      {progressing && (
        <Toggles<Progress>
          label="While it plays"
          options={[
            { id: 'none', label: 'Only the play button changes' },
            { id: 'fill', label: 'The bars fill in as it plays; tap one to jump there' },
          ]}
          value={progress}
          onPick={(next) => {
            setProgress(next);
            if (next === 'fill') pass('fill');
            else setHint('The bus pulls up halfway through. To hear the part about his tablets again, she has to start from the top.');
          }}
        />
      )}
      {(showing || progressing) && <Hint>{hint}</Hint>}
    </div>
  );
}

export const waveformPlayerLesson: Lesson = {
  slug: 'waveform-player',
  Stage: WaveformPlayerStage,
  beats: [
    {
      id: 'show',
      step: 'Show',
      kind: 'task',
      say: 'Ilse’s grandad hates typing, so he sends voice messages. She’s at a bus stop when one arrives, about his doctor’s visit.',
      detail: 'Decide how the message appears in the chat.',
      replies: {
        wave: 'A bubble with a play button, a row of bars showing the loud and quiet parts, and the length. She can see it’s short and play it in place.',
        shown: 'Showing audio as a play button with a drawing of its loudness and its length makes it feel like a message, not a file.',
      },
    },
    {
      id: 'progress',
      step: 'Progress',
      kind: 'task',
      say: 'She starts playing it.',
      detail: 'Decide what the bars do.',
      replies: {
        fill: 'The bars darken from the left as it plays, with a dot at the current spot. She taps a few bars back to hear the part about the tablets again.',
        shown: 'Filling the bars as audio plays, and letting people tap them to jump, turns the drawing into a seek bar.',
      },
    },
    {
      id: 'where',
      step: 'Where',
      kind: 'choice',
      say: 'Where does a drawing of the sound help?',
      options: [
        { label: 'Voice messages, podcast clips and recordings in a feed', reply: 'Yes. You can see length, pauses and where you are.' },
        { label: 'A three-hour audiobook', reply: 'Too long to draw usefully. Chapters and a time bar work better.' },
        { label: 'Background music on a website', reply: 'Nobody needs to see or scrub that, and it shouldn’t autoplay anyway.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a waveform player.',
    plain: 'An audio player drawn as a row of bars showing loud and quiet parts, with play, length and progress; the bars fill as it plays, and tapping them jumps there.',
    alsoCalled: ['Voice note player', 'Audio waveform', 'Voice message bubble'],
    seenIn: 'WhatsApp and Telegram voice notes, iMessage audio, SoundCloud and podcast clip players.',
  },
  prompt:
    'Render voice messages as a waveform player: a play/pause button, 30–40 bars computed from the audio’s peak levels (precompute on upload), the duration, and a 1×/1.5×/2× speed toggle. Fill played bars as audio progresses, make the bar row a slider (role="slider", arrow keys seek 5s) that seeks on tap or drag, and pause other players when one starts.',
};
