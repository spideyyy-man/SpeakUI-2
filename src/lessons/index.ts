import type { Lesson } from './types';

/** Each lesson is its own chunk, fetched when it is needed: together they weigh more than the rest of the app. */
const files = import.meta.glob<Record<string, unknown>>(['./*.tsx', '!./kit.tsx']);

/** Early lessons whose file name is shorter than their slug. `npm run lesson` names new files after the slug. */
const SHORT_NAMES: Record<string, string> = {
  'accordion-disclosure': 'accordion',
  'alignment-grid-edges': 'alignment',
  'backdrop-blur-glass': 'backdropBlur',
  'blend-modes-duotone': 'blendModes',
  'borders-hairlines': 'hairlines',
  'breadcrumbs-pagination': 'breadcrumbs',
  'clipping-image-masking': 'clipping',
  'color-contrast-legibility': 'contrast',
  'color-gradients': 'gradients',
  'content-density-balance': 'density',
  'css-grid-systems': 'cssGrid',
  'drop-inner-shadows': 'dropShadows',
  'flexbox-one-dimensional': 'flexbox',
  'glow-ambient-lighting': 'glow',
  'gradient-mesh-aurora': 'meshGradient',
  'interactive-button': 'buttonHierarchy',
  'layering-elevation-depth': 'elevation',
  'magnetic-cursor-pull': 'magnetic',
  'mega-menu-command': 'megaMenu',
  'noise-grain-texture': 'grain',
  'opacity-transparency': 'opacity',
  'page-view-transitions': 'pageTransitions',
  'parallax-depth': 'parallax',
  'perspective-3d-transforms': 'transforms3d',
  'proximity-grouping': 'proximity',
  'responsive-breakpoints': 'responsive',
  'scroll-triggered-reveal': 'scrollReveal',
  'shared-layout-morph': 'sharedLayout',
  'sidebar-navigation': 'sidebarRail',
  'skeleton-empty-state': 'skeletonEmpty',
  'skeleton-loading-motion': 'loading',
  'spacing-scale-rhythm': 'spacingScale',
  'staggered-animation': 'staggeredChoreography',
  'tabs-segmented-control': 'tabsSegmented',
  'text-search-input': 'textInputs',
  'toast-notification': 'toast',
  'toggle-checkbox-radio': 'selectionControls',
  'typography-scale-hierarchy': 'typography',
  'whitespace-negative-space': 'whitespace',
};

/** The file that teaches a concept, whether or not it exists. */
export const lessonPath = (slug: string) =>
  `./${SHORT_NAMES[slug] ?? slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())}.tsx`;

export const hasLesson = (slug: string) => lessonPath(slug) in files;

const isLesson = (value: unknown): value is Lesson => typeof value === 'object' && value !== null && 'slug' in value && 'Stage' in value;
const loaded = new Map<string, Lesson | null>();

/** A lesson that has already arrived; undefined until loadLesson has brought it. */
export const loadedLesson = (slug: string): Lesson | null | undefined => (hasLesson(slug) ? loaded.get(slug) : null);

/** Fetches one lesson; null when the concept has none. Rejects when its file cannot be fetched. */
export async function loadLesson(slug: string): Promise<Lesson | null> {
  const known = loadedLesson(slug);
  if (known !== undefined) return known;
  const file = await files[lessonPath(slug)]!();
  const lesson = Object.values(file).filter(isLesson).find((l) => l.slug === slug) ?? null;
  loaded.set(slug, lesson);
  return lesson;
}
