import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Hint, Tag, Toggles } from './kit';

const FAQ = [
  { id: 'bike', q: 'Can I bring a bike?', a: 'Yes. Bikes travel free in the cycle carriage at the front. Book a space when you buy your ticket: there are only six.' },
  { id: 'dog', q: 'Can I travel with my dog?', a: 'Dogs travel free in sleeper cabins you book whole. They aren’t allowed in couchettes or seats.' },
  { id: 'couchette', q: 'What is a couchette?', a: 'A shared compartment of four or six fold-down bunks, with a pillow, sheet and blanket. Cheaper than a cabin, and less private.' },
  { id: 'cabin', q: 'What is a sleeper cabin?', a: 'A private room with one to three proper beds, a washbasin and a lock. Breakfast is brought to your door.' },
  { id: 'food', q: 'Is there food on board?', a: 'The café car is open until 23:00 and again from 06:30. Bring your own snacks for the night.' },
  { id: 'change', q: 'Can I change my ticket?', a: 'Until 24 hours before departure, for a €10 fee. After that, tickets can’t be changed.' },
  { id: 'board', q: 'Where do I board?', a: 'Platform 3, from 21:10. Your carriage number is on your ticket and on the screens along the platform.' },
  { id: 'wifi', q: 'Is there Wi-Fi?', a: 'In the café car only. Most of the route has phone signal, except in the mountains.' },
];
type Mode = 'one' | 'many';
const BOARD = ['NIGHT TRAIN 412', 'LISBOA › MADRID', '21:40 · PLAT 3'];

/** The station's split-flap board, hung above the help desk. Its letters flip in once. */
function Departures({ still }: { still: boolean }) {
  return (
    <div aria-hidden="true" className="relative w-fit max-w-full">
      <span className="absolute -top-10 left-10 w-px h-10 bg-[#333333]" />
      <span className="absolute -top-10 right-10 w-px h-10 bg-[#333333]" />
      <div className="bg-[#141413] border-2 border-[#333333] p-3 sm:p-4 space-y-1.5 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.9)] [perspective:400px]">
        {BOARD.map((row, r) => (
          <div key={row} className="flex gap-[3px]">
            {[...row.padEnd(15)].map((ch, i) => (
              <motion.span
                key={i}
                initial={still ? false : { rotateX: -90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ delay: 0.15 + (r * 15 + i) * 0.018, duration: 0.22 }}
                className="relative w-[17px] h-[24px] sm:w-[20px] sm:h-[28px] flex items-center justify-center bg-[#1C1C1A] font-mono text-[13px] sm:text-[15px] font-bold text-[#F5E642]"
              >
                {ch.trim()}
                <span className="absolute inset-x-0 top-1/2 h-px bg-[#101010]" />
              </motion.span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The help page as a ticket: a perforated top edge and a stub line. */
function Ticket({ children }: { children: ReactNode }) {
  return (
    <div className="w-full drop-shadow-[0_28px_28px_rgba(0,0,0,0.6)]">
      <span aria-hidden="true" className="block h-2 w-full bg-[radial-gradient(circle_at_7px_0,transparent_5px,#F7F7F2_5.5px)] bg-[size:14px_8px]" />
      <div className="bg-[#F7F7F2] text-[#101010]">
        <div aria-hidden="true" className="flex justify-between px-4 pt-2 pb-2 border-b border-dashed border-[#A5A59D] font-mono text-[10px] uppercase tracking-[0.16em] text-[#333333]">
          <span>Help desk</span>
          <span>Platform 3</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function Item({ item, open, onToggle, named, first }: { item: (typeof FAQ)[number]; open: boolean; onToggle: () => void; named: boolean; first: boolean }) {
  const id = useId();
  return (
    <div className="relative border-b border-[#101010]/15">
      <h4 className="m-0">
        <button
          type="button"
          id={`${id}-h`}
          aria-expanded={open}
          aria-controls={`${id}-p`}
          onClick={onToggle}
          className="w-full flex items-center justify-between gap-3 px-4 min-h-[48px] text-left text-[15px] font-semibold hover:bg-[#E8E8E2] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642]"
        >
          {item.q}
          <ChevronDown aria-hidden="true" className={`w-4 h-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
      </h4>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-p`}
            role="region"
            aria-labelledby={`${id}-h`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <p className="m-0 px-4 pb-4 text-[14px] leading-relaxed text-[#333333]">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
      {named && first && (
        <>
          <Tag className="absolute right-10 top-3">Heading</Tag>
          <Tag className="absolute right-3 bottom-2">Panel</Tag>
        </>
      )}
    </div>
  );
}

function AccordionStage({ beat, done, showMe, reducedMotion }: StageProps) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [mode, setMode] = useState<Mode>('one');
  const [hint, setHint] = useState('');
  const started = useRef(Date.now());
  const firstSecs = useRef(0);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setHint('');
    started.current = Date.now();
    setOpen(new Set(named ? ['bike'] : []));
  }, [beat, named]);

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'fold') setOpen(new Set(['dog']));
    else if (beat === 'compare') {
      setMode('many');
      setOpen(new Set(['couchette', 'cabin']));
    } else if (beat !== 'wall') return;
    setHint('');
    done('shown');
  }, [showMe, beat, done]);

  const secs = () => Math.max(1, Math.round((Date.now() - started.current) / 1000));

  const toggle = (id: string) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else {
      if (mode === 'one' && beat !== 'fold') next.clear();
      next.add(id);
    }
    setOpen(next);
    if (beat === 'fold' && id === 'dog' && next.has('dog')) {
      const s = secs();
      done('opened', firstSecs.current ? `${s} seconds this time, against ${firstSecs.current} on the open page.` : `That took you ${s} seconds.`);
    } else if (beat === 'compare') {
      if (next.has('couchette') && next.has('cabin')) {
        setHint('');
        done('compared');
      } else if (mode === 'one' && (id === 'couchette' || id === 'cabin') && next.has(id) && (open.has('couchette') || open.has('cabin'))) {
        setHint('Opening one closed the other. Change how the list behaves.');
      }
    }
  };

  const panel =
    beat === 'wall' ? (
      <Ticket>
        <div tabIndex={0} aria-label="Night train questions" className="h-[340px] overflow-y-auto overscroll-contain outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5E642]/60">
          <p className="m-0 px-4 pt-4 pb-2 font-display text-xl font-bold">Night train questions</p>
          {FAQ.map((f) => (
            <div key={f.id} className="px-4 py-3 border-b border-[#101010]/15">
              <p className="m-0 text-[15px] font-semibold">{f.q}</p>
              <button
                type="button"
                onClick={() => {
                  if (f.id !== 'food') return setHint('Not that one. When does the café close?');
                  setHint('');
                  firstSecs.current = secs();
                  done('found', `That took you ${firstSecs.current} seconds.`);
                }}
                className="mt-1 block text-left text-[14px] leading-relaxed text-[#333333] hover:bg-[#F5E642]/40 outline-none focus-visible:ring-2 focus-visible:ring-[#101010]"
              >
                {f.a}
              </button>
            </div>
          ))}
        </div>
      </Ticket>
    ) : (
      <Ticket>
        <div className="px-4 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 font-display text-xl font-bold">Night train questions</p>
          {beat === 'compare' && (
            <Toggles
              tone="paper"
              label="When you open one"
              options={[
                { id: 'one', label: 'Close the others' },
                { id: 'many', label: 'Keep the others open' },
              ]}
              value={mode}
              onPick={(id) => {
                setMode(id);
                setHint(id === 'many' ? 'Now open both cabin questions.' : '');
              }}
              className="[&>button]:!px-3 [&>button]:!text-[13px]"
            />
          )}
        </div>
        {FAQ.map((f, i) => (
          <Item key={f.id} item={f} open={open.has(f.id)} onToggle={() => toggle(f.id)} named={named} first={i === 0} />
        ))}
      </Ticket>
    );

  return (
    <div className="w-full max-w-[460px] flex flex-col items-center gap-6 pt-6">
      <Departures still={reducedMotion} />
      {panel}
      {!named && <Hint>{hint}</Hint>}
    </div>
  );
}

export const accordionLesson: Lesson = {
  slug: 'accordion-disclosure',
  Stage: AccordionStage,
  beats: [
    {
      id: 'wall',
      step: 'Find',
      kind: 'task',
      say: 'When does the café car close?',
      detail: 'Find the answer on this help page and tap it.',
      replies: {
        found: 'Every answer was open at once, so you read your way through the others to reach it.',
        shown: 'It’s the fifth answer down. With every answer open, you have to read through the others to reach it.',
      },
    },
    {
      id: 'fold',
      step: 'Fold',
      kind: 'task',
      say: 'Same page, folded. Can you bring a dog?',
      detail: 'Open the question that answers it.',
      replies: {
        opened:
          'With the answers folded away, the page is just eight questions you can scan in a glance. You opened only the one you needed.',
        shown: 'Folded, the page is eight questions you can scan in a glance, and you open only the one you need.',
      },
    },
    {
      id: 'compare',
      step: 'Compare',
      kind: 'task',
      say: 'Couchette or sleeper cabin? Compare them side by side.',
      detail: 'Open both cabin questions at the same time.',
      replies: {
        compared:
          'Letting several stay open is right when people compare answers. Closing the others suits steps that are read one at a time, like a checkout.',
        shown: 'Keep the others open: comparing needs both answers visible. Closing the others suits steps read one at a time.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called an accordion.',
    plain:
      'A stack of headings that each fold their details away and open them on a tap, so a long page becomes a short list you can scan. Showing detail only when it’s asked for is called progressive disclosure.',
    alsoCalled: ['Progressive disclosure', 'Expandable sections', 'Collapsible panel', 'Disclosure widget', 'FAQ list'],
    seenIn: 'Help and FAQ pages, product details on shop pages, settings screens and mobile filters.',
  },
  prompt:
    'Build an accordion: each heading wraps a <button> with aria-expanded and aria-controls pointing to its panel (role="region", aria-labelledby the button). Animate the panel height from 0 to auto in about 200–250ms with a chevron that rotates 180°, and keep the whole heading row at least 48px tall and clickable. Allow several panels open at once for reference content such as FAQs; use single-expand only for sequential steps. Keep the content in the DOM or searchable (or use <details>/<summary>) so find-in-page still works.',
};
