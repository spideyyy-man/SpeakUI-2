import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  ChartColumn,
  ChevronsLeft,
  ChevronsRight,
  CreditCard,
  FolderKanban,
  House,
  Inbox,
  Menu,
  Users,
} from 'lucide-react';
import { MOTION_TOKENS } from '@/lib/motion';
import type { Lesson, StageProps } from './types';
import { Tag } from './kit';

type SectionId = 'home' | 'projects' | 'inbox' | 'calendar' | 'reports' | 'team' | 'billing';
interface Section {
  id: SectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: number;
}

const MAIN: Section[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'inbox', label: 'Inbox', icon: Inbox, badge: 3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'reports', label: 'Reports', icon: ChartColumn },
];
const SETTINGS: Section[] = [
  { id: 'team', label: 'Team', icon: Users },
  { id: 'billing', label: 'Billing', icon: CreditCard },
];
const ALL = [...MAIN, ...SETTINGS];
const labelOf = (id: SectionId) => ALL.find((s) => s.id === id)!.label;
const COLUMNS = ['To do', 'Doing', 'Review', 'Done'];

function NavList({
  active,
  collapsed,
  onPick,
}: {
  active: SectionId;
  collapsed: boolean;
  onPick: (id: SectionId) => void;
}) {
  const item = (s: Section) => {
    const on = s.id === active;
    const Icon = s.icon;
    return (
      <li key={s.id} className="relative group">
        <button
          type="button"
          onClick={() => onPick(s.id)}
          aria-current={on ? 'page' : undefined}
          aria-label={collapsed ? (s.badge ? `${s.label}, ${s.badge} new` : s.label) : undefined}
          className={`relative w-full flex items-center gap-2.5 h-8 rounded-md text-sm transition-colors ${
            collapsed ? 'justify-center' : 'px-2.5'
          } ${on ? 'bg-[#101010] text-[#F7F7F2]' : 'text-[#101010] hover:bg-[#F7F7F2]'}`}
        >
          <Icon className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="flex-1 truncate text-left">{s.label}</span>}
          {s.badge &&
            (collapsed ? (
              <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-[#F5E642] border border-[#101010]" />
            ) : (
              <span className={`px-1.5 rounded-full text-xs font-semibold ${on ? 'bg-[#F5E642] text-[#101010]' : 'bg-[#101010] text-[#F7F7F2]'}`}>
                {s.badge}
              </span>
            ))}
        </button>
        {collapsed && (
          <span
            role="tooltip"
            className="pointer-events-none absolute z-20 left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-[#101010] text-[#F7F7F2] text-xs whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          >
            {s.label}
          </span>
        )}
      </li>
    );
  };
  return (
    <>
      <ul className="m-0 p-0 list-none space-y-0.5">{MAIN.map(item)}</ul>
      {collapsed ? (
        <div className="my-2 mx-2 h-px bg-[#A5A59D]" />
      ) : (
        <p className="m-0 mt-4 mb-1 px-2.5 text-[11px] font-semibold text-[#333333]">Settings</p>
      )}
      <ul className="m-0 p-0 list-none space-y-0.5">{SETTINGS.map(item)}</ul>
    </>
  );
}

function Workspace({ section, boardRef }: { section: SectionId; boardRef?: Ref<HTMLDivElement> }) {
  if (section === 'inbox') {
    return (
      <ul className="m-0 mt-3 p-0 list-none space-y-2">
        {['Mina: Review the launch copy?', 'Jo: Notes from Tuesday', 'Sam: New invoice attached'].map((m) => (
          <li key={m} className="px-3 py-2 bg-[#E8E8E2] text-xs truncate">
            {m}
          </li>
        ))}
      </ul>
    );
  }
  if (section === 'reports') {
    return (
      <div aria-hidden="true" className="mt-4 flex items-end gap-2 h-28">
        {[40, 65, 52, 88, 70, 96].map((h, i) => (
          <span key={i} className="w-6 bg-[#101010]" style={{ height: `${h}%` }} />
        ))}
      </div>
    );
  }
  return (
    <div ref={boardRef} className="relative mt-3 flex gap-2 sm:gap-2.5 overflow-hidden">
      {COLUMNS.map((c, i) => (
        <div key={c} className="w-[104px] sm:w-[132px] shrink-0 p-2 bg-[#E8E8E2]">
          <p className="m-0 text-[11px] font-semibold">{c}</p>
          {Array.from({ length: 3 - (i % 2) }, (_, k) => (
            <div key={k} className="mt-1.5 h-7 bg-[#F7F7F2]" />
          ))}
        </div>
      ))}
    </div>
  );
}

/** A small working app: the learner finds a section, collapses the sidebar, uses the rail, then opens the phone drawer. */
function SidebarStage({ beat, done, showMe }: StageProps) {
  const [active, setActive] = useState<SectionId>('projects');
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [miss, setMiss] = useState<string | null>(null);
  const [room, setRoom] = useState({ width: 0, fit: 0 });
  const sidebarRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const firstDrawerItem = useRef<HTMLDivElement>(null);

  const railForced = beat === 'rail' || beat === 'name';
  const isCollapsed = railForced || ((beat === 'try' || beat === 'use' || beat === 'save') && collapsed);
  const shownSection: SectionId = beat === 'try' ? 'projects' : active;

  useEffect(() => setMiss(null), [beat]);

  // Measure the work area as the sidebar animates, so the readout counts up while it grows.
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const measure = () => {
      const board = boardRef.current;
      const fit = board
        ? Array.from(board.children).filter(
            (c) => (c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth <= board.clientWidth + 1
          ).length
        : 0;
      setRoom({ width: Math.round(main.clientWidth), fit });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    return () => ro.disconnect();
  }, [beat]);

  const collapse = (note = true) => {
    const grown = (sidebarRef.current?.offsetWidth ?? 0) - 56;
    setCollapsed(true);
    if (beat === 'try') done(note ? 'collapsed' : 'shown', grown > 0 ? `The board got ${grown}px wider.` : undefined);
  };

  useEffect(() => {
    if (showMe === 0) return;
    if (beat === 'notice') {
      setActive('inbox');
      done('shown');
    } else if (beat === 'try') {
      collapse(false);
    } else if (beat === 'rail') {
      setActive('reports');
      done('shown');
    } else if (beat === 'phones') {
      setDrawer(true);
      done('shown');
    }
  }, [showMe, beat, done]);

  useEffect(() => {
    if (drawer) firstDrawerItem.current?.querySelector('button')?.focus();
  }, [drawer]);

  const pick = (id: SectionId) => {
    setActive(id);
    if (beat === 'notice') {
      if (id === 'inbox') done('inbox');
      else setMiss(`That’s ${labelOf(id)}. Inbox is the one with the 3.`);
    } else if (beat === 'rail') {
      if (id === 'reports') done('reports');
      else setMiss(`That’s ${labelOf(id)}. Point at the icons to see their names.`);
    }
  };

  if (beat === 'phones') {
    return (
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-[230px] h-[420px] rounded-[30px] border-[6px] border-[#333333] bg-[#F7F7F2] text-[#101010] overflow-hidden shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-2 h-12 px-2 border-b border-[#E8E8E2]">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={drawer}
              onClick={() => {
                setDrawer(true);
                done('opened');
              }}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md hover:bg-[#E8E8E2]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold">{labelOf(active)}</span>
          </div>
          <div className="px-3">
            <Workspace section={active} />
          </div>
          <AnimatePresence>
            {drawer && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setDrawer(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#101010]/50"
                />
                <motion.div
                  ref={firstDrawerItem}
                  role="dialog"
                  aria-label="Menu"
                  onKeyDown={(e) => e.key === 'Escape' && setDrawer(false)}
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={MOTION_TOKENS.shift}
                  className="absolute inset-y-0 left-0 w-[172px] p-2 pt-4 bg-[#E8E8E2]"
                >
                  <NavList
                    active={active}
                    collapsed={false}
                    onPick={(id) => {
                      setActive(id);
                      setDrawer(false);
                    }}
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
        {drawer && <Tag>Navigation drawer</Tag>}
      </div>
    );
  }

  const showRoom = shownSection !== 'inbox' && shownSection !== 'reports' && (beat === 'try' || beat === 'name');

  return (
    <div className="w-full max-w-[760px] flex flex-col items-center gap-5">
      {beat === 'why' && (
        <div className="w-full flex flex-wrap justify-between gap-2">
          <Tag>Sidebar: stays put</Tag>
          <Tag>Work area: changes with your pick</Tag>
        </div>
      )}
      <div className="relative w-full h-[360px] sm:h-[392px] flex bg-[#F7F7F2] text-[#101010] rounded-lg overflow-hidden shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)]">
        <nav
          ref={sidebarRef}
          aria-label="App sections"
          className={`relative shrink-0 flex flex-col p-2 bg-[#E8E8E2] ${
            isCollapsed ? 'w-[56px]' : 'w-[148px] sm:w-[208px]'
          } transition-[width] duration-300 ease-out motion-reduce:transition-none`}
        >
          <p className={`m-0 mb-3 px-2.5 pt-1 font-display font-bold text-sm ${isCollapsed ? 'text-center px-0' : ''}`}>
            {isCollapsed ? 'S' : 'Studio'}
          </p>
          <NavList active={shownSection} collapsed={isCollapsed} onPick={pick} />
          {(beat === 'try' || beat === 'use' || beat === 'save') && (
            <button
              type="button"
              data-testid="sidebar-collapse"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isCollapsed}
              onClick={() => (isCollapsed ? setCollapsed(false) : collapse())}
              className={`mt-auto flex items-center gap-2 h-8 rounded-md text-sm hover:bg-[#F7F7F2] ${isCollapsed ? 'justify-center' : 'px-2.5'} ${
                beat === 'try' && !isCollapsed ? 'outline outline-2 outline-offset-1 outline-[#F5E642]' : ''
              }`}
            >
              {isCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
              {!isCollapsed && 'Collapse'}
            </button>
          )}
        </nav>

        <div ref={mainRef} className="relative flex-1 min-w-0 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="m-0 font-display font-bold text-base sm:text-lg truncate">{labelOf(shownSection)}</p>
            {showRoom && (
              <span className="shrink-0 px-1.5 py-0.5 bg-[#101010] text-[#F5E642] font-mono text-[11px] tabular-nums">
                {room.fit} of {COLUMNS.length} columns<span className="hidden sm:inline"> · {room.width}px</span>
              </span>
            )}
          </div>
          <Workspace section={shownSection} boardRef={boardRef} />
        </div>

        {beat === 'name' && <Tag className="absolute left-[64px] bottom-3">Collapsed icon rail</Tag>}
      </div>

      <p aria-live="polite" className="m-0 min-h-[1.5rem] text-sm text-[#F5E642] font-semibold text-center">
        {miss ?? (beat === 'rail' ? 'Point at an icon, or tab to it, to see its name.' : '')}
      </p>
    </div>
  );
}

export const sidebarRailLesson: Lesson = {
  slug: 'sidebar-navigation',
  Stage: SidebarStage,
  beats: [
    {
      id: 'notice',
      step: 'Notice',
      kind: 'task',
      say: 'Most apps you work in keep their main sections in a column down the left.',
      detail: 'Find your Inbox in this app and open it.',
      replies: {
        inbox: 'Found it. Every section sits in that one column, one click away, wherever you are in the app.',
        shown: 'There it is. Every section sits in that one column, one click away, wherever you are in the app.',
      },
    },
    {
      id: 'why',
      step: 'Why',
      kind: 'next',
      say: 'Think of it as the app’s table of contents.',
      detail: 'The column on the left stays put. Only the work area on the right changes when you pick something.',
    },
    {
      id: 'try',
      step: 'Try it',
      kind: 'task',
      say: 'The board is cut off. Give it more room without losing the menu.',
      detail: 'Look at the bottom of the left column.',
      replies: {
        collapsed:
          'You collapsed the sidebar. The labels tucked away and only the icons stayed, so the work area grew, and every section is still one click away.',
        shown: 'The sidebar collapsed: the labels tucked away and only the icons stayed, so the work area grew.',
      },
    },
    {
      id: 'rail',
      step: 'Rail',
      kind: 'task',
      say: 'Can you still get to Reports?',
      detail: 'Open Reports from the slim column of icons.',
      replies: {
        reports: 'Yes. The slim version keeps every destination; it just trades the words for space. That trade is the whole point.',
        shown: 'Reports is still one click away. The slim version keeps every destination; it just trades the words for space.',
      },
    },
    {
      id: 'phones',
      step: 'Phones',
      kind: 'task',
      say: 'On a phone there’s no room for a column at all.',
      detail: 'So the menu hides behind a button. Open it.',
      replies: {
        opened: 'On small screens the same sections live in a drawer that slides in over the page and away again. Same menu, different container.',
        shown: 'On small screens the same sections live in a drawer that slides in over the page and away again.',
      },
    },
    { id: 'name', step: 'Name', kind: 'name' },
    { id: 'use', step: 'Say it', kind: 'use' },
    { id: 'save', step: 'Save', kind: 'save' },
  ],
  name: {
    say: 'That’s a sidebar, and the slim version is a collapsed icon rail.',
    plain:
      'A column down the side of an app that lists its main sections. It can shrink to just icons to give your work more room, and becomes a slide-in drawer on phones.',
    alsoCalled: ['Side navigation (side nav)', 'Navigation rail (icons only)', 'Navigation drawer (on phones)'],
    seenIn: 'Gmail, Slack, Notion, Figma and VS Code: most tools people work in all day.',
  },
  prompt:
    'Add a collapsible left sidebar: 240px wide with icons, labels and section headings, that collapses into a 60px icon-only rail with tooltips. Keep the work area filling the rest of the width, and on phones turn the sidebar into a drawer behind a menu button.',
};
