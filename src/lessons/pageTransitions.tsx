import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Slider, Tag, Toggles } from './kit';

type Way = 'cut' | 'right' | 'left';
const PAGES: Record<string, string[]> = {
  Notifications: ['Messages · On', 'Mentions · On', 'Weekly summary · Off'],
  Privacy: ['Profile · Friends', 'Location · Off', 'Read receipts · On'],
  Display: ['Theme · Dark', 'Text size · Large', 'Reduce motion · Off'],
  Sounds: ['Ringtone · Harbour', 'Keyboard clicks · Off', 'Vibrate · On'],
};

const slide = {
  enter: (d: number) => ({ x: d > 0 ? '100%' : '-30%', opacity: d > 0 ? 1 : 0.5 }),
  center: { x: '0%', opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? '-30%' : '100%', opacity: d > 0 ? 0.5 : 1 }),
};

function Phone({ page, dir, ms, onOpen, onBack, named }: { page: string | null; dir: number; ms: number; onOpen: (p: string) => void; onBack: () => void; named: boolean }) {
  const row = 'w-full flex items-center justify-between h-12 px-4 border-t border-[#101010]/10 text-left text-[14px] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642]';
  return (
    <div className="relative w-[300px] h-[340px] shrink-0 overflow-hidden rounded-[34px] bg-[#F7F7F2] text-[#101010] border-[8px] border-[#101010] ring-1 ring-[#F7F7F2]/20 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
      <span aria-hidden="true" className="absolute left-1/2 top-1.5 z-10 w-16 h-4 -translate-x-1/2 rounded-full bg-[#101010]" />
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={page ?? 'home'}
          custom={dir}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: ms / 1000, ease: [0.32, 0.72, 0, 1] }}
          className="absolute inset-0 bg-[#F7F7F2] shadow-[-12px_0_24px_-12px_rgba(16,16,16,0.25)]"
        >
          {page ? (
            <>
              <button type="button" onClick={onBack} className="flex items-center gap-1 h-11 px-2 text-[14px] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642]">
                <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Settings
              </button>
              <p className="m-0 px-4 pb-3 font-display text-2xl font-bold">{page}</p>
              <ul className="m-0 p-0 list-none">
                {PAGES[page]!.map((r) => (
                  <li key={r} className="flex items-center justify-between h-12 px-4 border-t border-[#101010]/10 text-[14px]">
                    {r.split(' · ')[0]}
                    <span className="text-[#333333]">{r.split(' · ')[1]}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="m-0 px-4 pt-8 pb-3 font-display text-2xl font-bold">Settings</p>
              {Object.keys(PAGES).map((p) => (
                <button key={p} type="button" onClick={() => onOpen(p)} className={row}>
                  {p}
                  <ChevronRight className="w-4 h-4 text-[#333333]" aria-hidden="true" />
                </button>
              ))}
            </>
          )}
        </motion.div>
      </AnimatePresence>
      {named && (
        <>
          <Tag className="absolute left-2 bottom-12">Deeper: in from the right</Tag>
          <Tag className="absolute left-2 bottom-3">Back: out to the right</Tag>
        </>
      )}
    </div>
  );
}

/** A page waiting off-screen, drawn as a dashed outline beside the phone. */
function Ghost({ title, rows, deck }: { title: string; rows: string[]; deck?: boolean }) {
  return (
    <div className="relative w-[150px] h-[300px] shrink-0">
      {deck && (
        <>
          <span className="absolute inset-0 translate-x-4 translate-y-2 rounded-[26px] border-2 border-dashed border-[#A5A59D]/20" />
          <span className="absolute inset-0 translate-x-2 translate-y-1 rounded-[26px] border-2 border-dashed border-[#A5A59D]/30" />
        </>
      )}
      <div className="absolute inset-0 rounded-[26px] border-2 border-dashed border-[#A5A59D]/50 bg-[#1C1C1A] px-3 text-[#A5A59D]">
        <p className="m-0 pt-6 pb-2 font-display text-[15px] font-bold">{title}</p>
        {rows.map((r) => (
          <p key={r} className="m-0 h-8 flex items-center border-t border-[#A5A59D]/25 text-[11px]">
            {r}
          </p>
        ))}
      </div>
    </div>
  );
}

/** The app's pages laid out in a row: the phone is a window onto one of them, deeper pages wait to its right. */
function PageRow({ page, children }: { page: string | null; children: ReactNode }) {
  return (
    <div className="relative w-full max-w-[740px] border-2 border-[#333333] bg-[#141413] px-3 py-8 flex flex-col items-center gap-4">
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#333333]" />
      <div className="relative flex items-center justify-center gap-6">
        <div aria-hidden="true" className="hidden xl:block">
          {page ? <Ghost title="Settings" rows={Object.keys(PAGES)} /> : <div className="w-[150px]" />}
        </div>
        {children}
        <div aria-hidden="true" className="hidden xl:block">
          {page ? <div className="w-[150px]" /> : <Ghost title="Notifications" rows={PAGES.Notifications!.map((r) => r.split(' · ')[0]!)} deck />}
        </div>
      </div>
      <p aria-hidden="true" className="relative m-0 px-2 bg-[#141413] font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A59D]">
        ← Back · Deeper →
      </p>
    </div>
  );
}

function TransitionStage({ beat, done, showMe }: StageProps) {
  const [way, setWay] = useState<Way>('cut');
  const [ms, setMs] = useState(900);
  const [page, setPage] = useState<string | null>(null);
  const [dir, setDir] = useState(1);
  const [hint, setHint] = useState('');
  const wentIn = useRef(false);
  const passed = useRef(new Set<string>());
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    setPage(named ? 'Notifications' : null);
    wentIn.current = false;
  }, [beat, named]);

  const pass = (id: string, outcome: string, note?: string) => {
    if (passed.current.has(id)) return;
    passed.current.add(id);
    setHint('');
    done(outcome, note);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'way') setWay('right');
    else if (beat === 'speed') setMs(300);
    else return;
    passed.current.add(beat);
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const effWay: Way = beat === 'way' ? way : 'right';
  const effMs = effWay === 'cut' ? 0 : beat === 'speed' ? ms : 300;

  const judge = (forward: boolean) => {
    if (beat === 'way') {
      if (effWay === 'cut') setHint(forward ? 'It just swapped. Did you go deeper, or somewhere else entirely?' : 'Back, and again it just swapped.');
      else if (effWay === 'left') setHint('It came in from the left, the way going back usually does. Forward and back now feel alike.');
      else if (forward) {
        wentIn.current = true;
        setHint('Now go back.');
      } else if (wentIn.current) pass('way', 'directional');
    }
    if (beat === 'speed') {
      if (ms < 200) setHint('A blink: you can’t tell which way it went.');
      else if (ms > 400) setHint('You’re waiting for the slide before you can read the page.');
      else pass('speed', 'timed', `${ms} milliseconds.`);
    }
  };

  const open = (p: string) => {
    setDir(effWay === 'left' ? -1 : 1);
    setPage(p);
    judge(true);
  };
  const back = () => {
    setDir(effWay === 'left' ? 1 : -1);
    setPage(null);
    judge(false);
  };

  return (
    <div className="w-full max-w-[740px] flex flex-col items-center gap-5">
      <PageRow page={page}>
        <Phone page={page} dir={dir} ms={named ? 300 : effMs} onOpen={open} onBack={back} named={named} />
      </PageRow>
      {beat === 'way' && (
        <Toggles
          label="Opening a page brings it in"
          options={[
            { id: 'cut', label: 'All at once' },
            { id: 'right', label: 'From the right' },
            { id: 'left', label: 'From the left' },
          ]}
          value={way}
          onPick={(v) => {
            setWay(v);
            wentIn.current = false;
            setPage(null);
            setHint('Now open a setting, then go back.');
          }}
        />
      )}
      {beat === 'speed' && (
        <Slider
          label="Slide length"
          value={ms}
          min={50}
          max={1200}
          step={50}
          readout={`${ms} ms`}
          onChange={(v) => {
            setMs(v);
            setHint('Now open a setting to feel it.');
          }}
        />
      )}
      {(beat === 'way' || beat === 'speed') && <Hint>{hint}</Hint>}
    </div>
  );
}

export const pageTransitionsLesson: Lesson = {
  slug: 'page-view-transitions',
  Stage: TransitionStage,
  beats: [
    {
      id: 'way',
      step: 'Direction',
      kind: 'task',
      say: 'Open a setting, then come back. Where did you go?',
      detail: 'Choose how a page arrives, so going deeper and coming back feel different.',
      replies: {
        directional: 'Deeper pages arrive from the right and leave the same way when you go back, so you can feel where you are without reading a thing.',
        shown: 'From the right going in, back out to the right coming back: you feel where you are without reading a thing.',
      },
    },
    {
      id: 'speed',
      step: 'Speed',
      kind: 'task',
      say: 'This slide takes its time.',
      detail: 'Set how long the slide lasts, then open a setting to feel it.',
      replies: {
        timed: 'Quick enough that you never wait for it, slow enough to see which way it went.',
        shown: 'About 300 milliseconds: you never wait for it, and you still see which way it went.',
      },
    },
    {
      id: 'tabs',
      step: 'Tabs',
      kind: 'choice',
      say: 'Switching tabs in the bottom bar. How should the new tab arrive?',
      options: [
        { label: 'Sliding in from the side', reply: 'Tabs sit side by side, not one inside another. A slide suggests you went deeper, which you didn’t.' },
        { label: 'A quick fade, or straight away', reply: 'Yes. Tabs are neighbours, not steps deeper, so a quick fade (or no motion at all) is honest about it.' },
        { label: 'Zooming up from the tab', reply: 'A zoom says “this grew out of what you tapped”. That fits opening a photo, not switching between neighbours.' },
      ],
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'Those are page transitions.',
    plain:
      'The motion between one screen and the next. Its direction tells you where you went (deeper pages slide in from the right and leave the same way), and it should be quick enough that you never wait for it.',
    alsoCalled: ['View transitions', 'Screen transitions', 'Navigation animation', 'Push and pop', 'Route transitions'],
    seenIn: 'iPhone Settings and every app’s back button, Android’s predictive back, and websites using the View Transitions API.',
  },
  prompt:
    'Animate navigation by its meaning: pushing a deeper page slides it in from the right (translateX 100% → 0) while the old page shifts left by about 30% and dims, and going back reverses both; switching between sibling tabs cross-fades in about 150ms or swaps instantly. Keep page transitions around 250–350ms with an ease-out curve, use the View Transitions API (document.startViewTransition) or AnimatePresence with a direction value, keep focus management correct after each change, and under prefers-reduced-motion replace slides with a short fade.',
};
