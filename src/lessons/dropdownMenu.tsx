import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  Archive,
  Ban,
  ChevronDown,
  ChevronLeft,
  Copy,
  Download,
  Ellipsis,
  Forward,
  Mail,
  Pencil,
  Printer,
  Reply,
  Share2,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import type { Lesson, StageProps } from './types';
import { Tag } from './kit';

interface Action {
  id: string;
  label: string;
  Icon: LucideIcon;
}

const PHOTO_ACTIONS: Action[] = [
  { id: 'share', label: 'Share', Icon: Share2 },
  { id: 'rename', label: 'Rename', Icon: Pencil },
  { id: 'duplicate', label: 'Duplicate', Icon: Copy },
  { id: 'download', label: 'Download', Icon: Download },
  { id: 'delete', label: 'Delete', Icon: Trash2 },
];
const MAIL_ACTIONS: Action[] = [
  { id: 'reply', label: 'Reply', Icon: Reply },
  { id: 'forward', label: 'Forward', Icon: Forward },
  { id: 'archive', label: 'Archive', Icon: Archive },
  { id: 'delete', label: 'Delete', Icon: Trash2 },
  { id: 'unread', label: 'Mark unread', Icon: Mail },
  { id: 'print', label: 'Print', Icon: Printer },
  { id: 'block', label: 'Block sender', Icon: Ban },
];
const ROOM = 3;
const RARE = ['print', 'block'];
const TUCKED_WELL = ['forward', 'unread', 'print', 'block'];
const OLD_NAME = 'IMG_2041.jpg';
const NEW_NAME = 'Lisbon at dusk.jpg';

const card = 'w-full bg-[#F7F7F2] text-[#101010] shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]';
const menuPanel = 'bg-[#F7F7F2] text-[#101010] border-2 border-[#101010] shadow-[0_2px_4px_rgba(16,16,16,0.2),0_18px_36px_-8px_rgba(16,16,16,0.55)]';
const label = (id: string) => MAIL_ACTIONS.find((a) => a.id === id)!.label;
const viewOf = (inMenu: string[]) => MAIL_ACTIONS.map((a) => a.id).filter((id) => !inMenu.includes(id));

function verdict(inView: string[]): { ok: boolean; say: string } {
  if (!inView.includes('reply'))
    return { ok: false, say: 'Reply is hidden. It’s why people open an email, so hiding it costs a click every time.' };
  if (inView.length > ROOM) return { ok: false, say: `${inView.length} in view, room for ${ROOM}.` };
  const rare = inView.find((id) => RARE.includes(id));
  if (rare) return { ok: false, say: `${label(rare)} is in view. How often do you do that?` };
  return { ok: true, say: 'It fits: everyday actions in view, rare ones one tap away.' };
}

type CloseReason = 'outside' | 'escape' | 'trigger';

type ThumbKind = 'sea' | 'tram' | 'tiles' | 'moon' | 'pier';
const THUMBS: ThumbKind[] = ['sea', 'tram', 'tiles', 'moon', 'pier'];

/** The other photos in the library, drawn in shapes. */
function Thumb({ kind, className = '' }: { kind: ThumbKind; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative aspect-square sm:aspect-auto sm:min-h-[120px] overflow-hidden rounded-[3px] ${className}`}>
      {kind === 'sea' && (
        <>
          <span className="absolute inset-0 bg-[#E8E8E2]" />
          <span className="absolute left-[22%] top-[16%] w-7 h-7 rounded-full bg-[#F5E642]" />
          <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[repeating-linear-gradient(180deg,#101010_0_7px,#333333_7px_14px)]" />
        </>
      )}
      {kind === 'tram' && (
        <>
          <span className="absolute inset-0 bg-[#A5A59D]" />
          <span className="absolute left-[16%] right-[16%] top-[26%] bottom-[20%] rounded-t-[12px] bg-[#F5E642]" />
          <span className="absolute left-[24%] right-[24%] top-[36%] h-[18%] bg-[#101010]" />
          <span className="absolute inset-x-0 bottom-[14%] h-[6%] bg-[#101010]" />
        </>
      )}
      {kind === 'tiles' && (
        <span className="absolute inset-0 bg-[#E8E8E2] [background-image:repeating-conic-gradient(#101010_0_25%,#E8E8E2_0_50%)] [background-size:28px_28px]" />
      )}
      {kind === 'moon' && (
        <>
          <span className="absolute inset-0 bg-[#101010]" />
          <span className="absolute right-[24%] top-[22%] w-9 h-9 rounded-full bg-[#F7F7F2]" />
          <span className="absolute inset-x-0 bottom-0 h-[30%] bg-[#333333]" />
        </>
      )}
      {kind === 'pier' && (
        <>
          <span className="absolute inset-0 bg-[#333333]" />
          <span className="absolute inset-x-0 top-[44%] h-[8%] bg-[#E8E8E2]" />
          {[16, 38, 60, 82].map((x) => (
            <span key={x} className="absolute top-[44%] bottom-0 w-[5%] bg-[#E8E8E2]" style={{ left: `${x}%` }} />
          ))}
        </>
      )}
    </div>
  );
}

/** A phone around the mail screen: its width is why only three buttons fit. */
function MailPhone({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-[380px] p-2 rounded-[40px] bg-[#1C1C1A] ring-1 ring-[#F7F7F2]/10 shadow-[0_40px_80px_-36px_rgba(0,0,0,0.95)]">
      <div className="rounded-[32px] overflow-hidden bg-[#F7F7F2] text-[#101010]">
        <div aria-hidden="true" className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="w-16 h-4 rounded-full bg-[#101010]" />
          <span className="w-5 h-2.5 rounded-[3px] border border-current" />
        </div>
        <p aria-hidden="true" className="m-0 px-3 pt-3 inline-flex items-center gap-0.5 text-sm font-semibold">
          <ChevronLeft className="w-4 h-4" />
          Inbox
        </p>
        {children}
        <div aria-hidden="true" className="px-4 sm:px-5 pb-7 text-sm leading-relaxed text-[#333333]">
          <p className="m-0">Are you free on Friday? We’re thinking of the place by the river, around eight.</p>
          <div className="mt-3 space-y-2">
            <div className="h-2 w-full bg-[#E8E8E2]" />
            <div className="h-2 w-3/4 bg-[#E8E8E2]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A photo with a ⋯ button whose box of actions opens below it, follows the keyboard, and closes on Escape or outside. */
function PhotoMenu({
  name,
  open,
  onOpen,
  onClose,
  onPick,
  focusItem,
}: {
  name: string;
  open: boolean;
  onOpen: () => void;
  onClose: (why: CloseReason) => void;
  onPick: (id: string) => void;
  /** Moves keyboard focus to this item while open (used by "Show me"). */
  focusItem: number | null;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const [up, setUp] = useState(false);

  // Open upward when the menu won't fit between the button and the phone's bottom bar (or the screen's edge) but fits above.
  useLayoutEffect(() => {
    const t = triggerRef.current?.getBoundingClientRect();
    const h = menuRef.current?.offsetHeight;
    if (!open || !t || !h) return;
    const bar = document.querySelector('nav[aria-label="Mobile navigation"]');
    const floor = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : window.innerHeight;
    const ceiling = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
    setUp(t.bottom + 6 + h > floor && t.top - 6 - h >= ceiling);
  }, [open]);

  // On opening, focus goes to the first item, as in any menu.
  useEffect(() => {
    if (open) items.current[focusItem ?? 0]?.focus({ preventScroll: true });
  }, [open, focusItem]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !triggerRef.current?.contains(t)) onClose('outside');
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open, onClose]);

  const onKey = (e: KeyboardEvent) => {
    const list = items.current.filter(Boolean) as HTMLButtonElement[];
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    const move = (i: number) => {
      e.preventDefault();
      list[(i + list.length) % list.length]?.focus();
    };
    if (e.key === 'ArrowDown') move(at + 1);
    else if (e.key === 'ArrowUp') move(at - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(list.length - 1);
    else if (e.key === 'Escape') {
      e.preventDefault();
      onClose('escape');
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') onClose('outside');
  };

  return (
    <div className={`${card} p-3`}>
      {/* A photo drawn in shapes: sun over two hills */}
      <div aria-hidden="true" className="relative h-32 sm:h-56 bg-[#E8E8E2] overflow-hidden">
        <span className="absolute left-[58%] top-6 w-12 h-12 rounded-full bg-[#F5E642]" />
        <span className="absolute -left-10 -bottom-16 w-64 h-32 rounded-[50%] bg-[#333333]" />
        <span className="absolute -right-12 -bottom-20 w-72 h-36 rounded-[50%] bg-[#101010]" />
      </div>
      <div className="relative mt-3 flex items-center justify-between gap-3">
        <motion.span
          key={name}
          initial={name === OLD_NAME ? false : { backgroundColor: 'rgba(245,230,66,1)' }}
          animate={{ backgroundColor: 'rgba(245,230,66,0)' }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="font-medium px-1 -mx-1 truncate"
        >
          {name}
        </motion.span>
        <button
          ref={triggerRef}
          type="button"
          aria-label="More actions"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="photo-menu"
          onClick={() => (open ? onClose('trigger') : onOpen())}
          className={`shrink-0 inline-flex items-center justify-center w-11 h-11 border-2 transition-colors ${
            open ? 'border-[#101010] bg-[#101010] text-[#F7F7F2]' : 'border-transparent hover:border-[#101010]'
          }`}
        >
          <Ellipsis className="w-5 h-5" />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menuRef}
              id="photo-menu"
              role="menu"
              aria-label="Photo actions"
              onKeyDown={onKey}
              initial={{ opacity: 0, scale: 0.94, y: up ? 6 : -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.1 } }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              style={{ transformOrigin: up ? 'bottom right' : 'top right' }}
              className={`${menuPanel} absolute right-0 ${up ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'} z-10 w-48 py-1.5`}
            >
              {PHOTO_ACTIONS.map((a, i) => (
                <button
                  key={a.id}
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={() => onPick(a.id)}
                  className={`w-full flex items-center gap-3 px-3.5 min-h-[44px] text-left text-sm font-medium outline-none hover:bg-[#E8E8E2] focus:bg-[#F5E642] ${
                    a.id === 'delete' ? 'mt-1.5 border-t border-[#A5A59D] pt-0.5' : ''
                  }`}
                >
                  <a.Icon className="w-4 h-4" aria-hidden="true" />
                  {a.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** An email whose toolbar has room for three buttons; the learner decides what stays in view and what moves into the menu. */
function MailToolbar({ inMenu, onMove, named }: { inMenu: string[]; onMove?: (id: string) => void; named?: boolean }) {
  const inView = MAIL_ACTIONS.filter((a) => !inMenu.includes(a.id));
  const tucked = MAIL_ACTIONS.filter((a) => inMenu.includes(a.id));
  const item = (a: Action, where: 'bar' | 'menu') => {
    const body = (
      <>
        <a.Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        {a.label}
      </>
    );
    const look =
      where === 'bar'
        ? 'inline-flex items-center gap-2 px-3 min-h-[44px] border-2 border-[#101010] text-sm font-semibold bg-[#F7F7F2]'
        : 'w-full flex items-center gap-3 px-3.5 min-h-[44px] text-left text-sm font-medium';
    return (
      <motion.li key={a.id} layoutId={`mail-${a.id}`} transition={{ type: 'spring', stiffness: 520, damping: 40 }}>
        {onMove ? (
          <button type="button" onClick={() => onMove(a.id)} className={`${look} hover:bg-[#E8E8E2]`}>
            {body}
          </button>
        ) : (
          <span className={look}>{body}</span>
        )}
      </motion.li>
    );
  };

  return (
    <LayoutGroup id="mail-toolbar">
      <div className="w-full px-4 sm:px-5 pt-3 pb-5">
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#333333]">Ana · 09:12</p>
        <p className="m-0 mt-1 font-display text-xl font-bold">Dinner on Friday?</p>
        <div className="mt-4 flex items-start gap-2">
          <div role="group" aria-label="In view" className="flex-1">
            <ul className="m-0 p-0 list-none flex flex-wrap gap-2">{inView.map((a) => item(a, 'bar'))}</ul>
          </div>
          <div className="relative shrink-0 flex flex-col items-end">
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1.5 px-3 min-h-[44px] border-2 border-[#101010] bg-[#101010] text-[#F7F7F2] text-sm font-semibold"
            >
              More
              <ChevronDown className="w-4 h-4" />
            </span>
            {named && <Tag className="absolute -top-7 right-0">Trigger</Tag>}
          </div>
        </div>
        <div className="mt-1.5 flex justify-end">
          <div className="relative w-52">
            {named && <Tag className="absolute top-2 -left-3 -translate-x-full">Menu</Tag>}
            <div role="group" aria-label="In the menu">
            <ul
              className={`${menuPanel} m-0 list-none py-1.5 min-h-[52px] ${tucked.length === 0 ? 'border-dashed !shadow-none' : ''}`}
            >
              {tucked.length === 0 && (
                <li className="px-3.5 py-2 text-sm text-[#333333]">Empty</li>
              )}
              {tucked.map((a) => item(a, 'menu'))}
            </ul>
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
}

function DropdownStage({ beat, done, showMe }: StageProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(OLD_NAME);
  const [focusItem, setFocusItem] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const [inMenu, setInMenu] = useState<string[]>([]);
  const named = beat === 'name' || beat === 'use' || beat === 'save';

  useEffect(() => {
    setOpen(false);
    setFocusItem(null);
    setHint('');
  }, [beat]);

  // "Show me" plays the move out slowly enough to follow: open, move to the item, then act.
  useEffect(() => {
    if (showMe === 0) return;
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    if (beat === 'open') {
      setOpen(true);
      later(500, () => setFocusItem(1));
      later(1100, () => {
        setOpen(false);
        setName(NEW_NAME);
        done('shown');
      });
    } else if (beat === 'close') {
      setOpen(true);
      later(900, () => {
        setOpen(false);
        done('shown');
      });
    } else if (beat === 'tuck') {
      setInMenu(TUCKED_WELL);
      done('shown');
    }
    return () => timers.forEach(clearTimeout);
  }, [showMe, beat, done]);

  const close = (why: CloseReason) => {
    setOpen(false);
    setFocusItem(null);
    if (beat === 'close') done(why);
  };

  const pick = (id: string) => {
    setOpen(false);
    setFocusItem(null);
    if (beat === 'close') {
      setHint('That chose something. Open it again and leave without choosing.');
      return;
    }
    if (id === 'rename') {
      setName(NEW_NAME);
      setHint('');
      if (beat === 'open') done('renamed');
    } else if (beat === 'open') {
      setHint(`Not ${PHOTO_ACTIONS.find((a) => a.id === id)!.label}: you’re after Rename.`);
    }
  };

  const hintLine = (
    <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-center font-semibold text-[#F5E642]">
      {hint}
    </p>
  );

  if (beat === 'open' || beat === 'close') {
    return (
      <div className="w-full max-w-[620px] flex flex-col items-center gap-4 pb-28 sm:pb-12">
        <div className="w-full p-2 sm:p-3 bg-[#1C1C1A] border border-[#333333] rounded-lg">
          <div aria-hidden="true" className="hidden sm:flex items-baseline justify-between gap-3 px-1 pb-2 text-xs text-[#A5A59D]">
            <span>
              <b className="font-display text-sm text-[#F7F7F2]">Lisbon, 2026</b> · 6 photos
            </span>
            <span>Select</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className={`relative col-span-2 sm:row-span-2 ${open ? 'z-20' : ''}`}>
              <PhotoMenu
                name={name}
                open={open}
                onOpen={() => {
                  setOpen(true);
                  setHint('');
                }}
                onClose={close}
                onPick={pick}
                focusItem={focusItem}
              />
            </div>
            {THUMBS.map((k, i) => (
              <Thumb key={k} kind={k} className={i === 4 ? 'hidden sm:block' : ''} />
            ))}
          </div>
        </div>
        {hintLine}
      </div>
    );
  }

  // tuck, and the steps after it
  // After the task, show the learner's toolbar if it works, otherwise a good one.
  const shownMenu = beat === 'tuck' || verdict(viewOf(inMenu)).ok ? inMenu : TUCKED_WELL;
  const v = verdict(viewOf(shownMenu));
  const move = (id: string) => {
    const next = inMenu.includes(id) ? inMenu.filter((x) => x !== id) : [...inMenu, id];
    setInMenu(next);
    if (verdict(viewOf(next)).ok) done('fits');
  };

  return (
    <div className="w-full max-w-[460px] flex flex-col items-center gap-4">
      <MailPhone>
        <MailToolbar inMenu={shownMenu} onMove={beat === 'tuck' ? move : undefined} named={named} />
      </MailPhone>
      {beat === 'tuck' && (
        <div className="text-center space-y-1.5">
          <p className="m-0 text-sm text-[#E8E8E2]">Tap a button to move it into the menu, or back out.</p>
          <p aria-live="polite" className="m-0 font-semibold text-[#F5E642]">
            {v.say}
          </p>
        </div>
      )}
    </div>
  );
}

export const dropdownMenuLesson: Lesson = {
  slug: 'dropdown-menu',
  Stage: DropdownStage,
  beats: [
    {
      id: 'open',
      step: 'Find it',
      kind: 'task',
      say: 'Give this photo a better name.',
      detail: 'There’s no Rename button on screen. Find one and use it.',
      replies: {
        renamed:
          'Rename was waiting behind the ⋯ button, with four other actions you only need now and then. They stay out of sight until you ask, so the photo gets the space.',
        shown:
          'Rename was behind the ⋯ button, with four other occasional actions. They stay out of sight until you ask, so the photo gets the space.',
      },
    },
    {
      id: 'close',
      step: 'Leave',
      kind: 'task',
      say: 'Changed your mind? You need a way out.',
      detail: 'Open the actions again, then close them without choosing anything.',
      replies: {
        outside:
          'You clicked away and it closed, nothing chosen. A box like this should also close with Escape or with a second tap on its button. Every way out must work.',
        escape:
          'Escape closed it and put you back on the ⋯ button, nothing chosen. Clicking anywhere else or tapping the button again should work too.',
        trigger:
          'A second tap on the button closed it, nothing chosen. Escape and a click anywhere else should close it too: every way out must work.',
        shown: 'It closed with nothing chosen. Escape, a click anywhere else, or a second tap on the button should all do that.',
      },
    },
    {
      id: 'tuck',
      step: 'Decide',
      kind: 'task',
      say: 'Seven actions, room for three. What stays in view?',
      detail: 'Move buttons into the menu until three are left: the ones people use most.',
      replies: {
        fits: 'Everyday actions stay in view; rare ones wait one tap away. That is the whole job of this box: room for what matters, without losing the rest.',
        shown:
          'Reply, Archive and Delete stay in view; Forward, Mark unread, Print and Block sender wait one tap away. Room for what matters, without losing the rest.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s called a dropdown menu.',
    plain:
      'A button that opens a short list of actions or options right below it, and closes again when you pick one, press Escape or click elsewhere. It keeps occasional actions out of sight without losing them.',
    alsoCalled: ['Menu button', 'Overflow menu', 'Kebab or meatball menu (⋮ ⋯)'],
    seenIn: 'The ⋯ on photos and files, “More” in email, account menus in the top corner, and “Sort by” buttons.',
  },
  prompt:
    'Add an accessible dropdown menu: a button with aria-haspopup="menu" and aria-expanded that opens a list of role="menuitem" actions anchored just below it. Focus the first item on open, move with the arrow keys, Home and End, close on Escape (returning focus to the button), on outside click and after a selection. Animate it in from the button’s corner with a short ease-out scale and fade. Keep the main action visible outside the menu; only put occasional actions inside.',
};
