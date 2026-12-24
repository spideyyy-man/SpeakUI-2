/**
 * Words people mix up, each pair with the one difference that tells them apart. It reads the same from either lesson.
 * tests/confusable.test.ts holds the titles to the catalogue.
 */
type Word = readonly [slug: string, title: string];

export const CONFUSABLE: Array<{ words: readonly [Word, Word]; difference: string }> = [
  { words: [['toast-notification', 'Toast & Inline Status Feedback'], ['alert-banner', 'Alert Banner']], difference: 'A toast confirms what one person just did, then leaves. A banner tells everyone something and stays until it is closed or no longer true.' },
  { words: [['toast-notification', 'Toast & Inline Status Feedback'], ['notification-centre', 'Notification Centre']], difference: 'A toast passes by once. A notification centre keeps the messages so they can be read later.' },
  { words: [['modal-dialog', 'Modal Dialog'], ['popover-tooltip', 'Popovers & Tooltips']], difference: 'A modal stops the page until it is answered. A popover sits beside the thing it is about and leaves the page working.' },
  { words: [['modal-dialog', 'Modal Dialog'], ['bottom-sheet', 'Bottom Sheet']], difference: 'A modal sits over the page and asks for an answer. A bottom sheet slides up from a phone’s lower edge, and can stop partway so the page behind stays in view.' },
  { words: [['modal-dialog', 'Modal Dialog'], ['lightbox', 'Lightbox']], difference: 'Both cover the page. A dialog asks for a decision; a lightbox only shows a picture larger.' },
  { words: [['modal-dialog', 'Modal Dialog'], ['focus-trap', 'Focus Trap']], difference: 'The dialog is the window people see. The focus trap is the keyboard behaviour that keeps Tab inside it.' },
  { words: [['dropdown-menu', 'Dropdown Menu'], ['combobox', 'Combobox']], difference: 'A dropdown menu opens a list from a button. A combobox has a text box, so typing narrows the list.' },
  { words: [['dropdown-menu', 'Dropdown Menu'], ['split-button', 'Split Button']], difference: 'A dropdown’s button only opens the menu. A split button runs its usual action, with the menu behind a separate arrow.' },
  { words: [['dropdown-menu', 'Dropdown Menu'], ['mega-menu-command', 'Mega Menus & Command Palettes']], difference: 'A dropdown is one short list. A mega menu spreads many links over columns, and a command palette is searched by typing.' },
  { words: [['popover-tooltip', 'Popovers & Tooltips'], ['image-hotspots', 'Image Hotspots']], difference: 'A popover can belong to any control. Hotspots are dots placed on a picture that open one.' },
  { words: [['tabs-segmented-control', 'Tabs & Segmented Controls'], ['accordion-disclosure', 'Accordion & Progressive Disclosure']], difference: 'Tabs swap one panel for another in the same place. An accordion opens sections downwards, and the headings stay in one column.' },
  { words: [['tabs-segmented-control', 'Tabs & Segmented Controls'], ['view-switcher', 'View Switcher']], difference: 'Tabs change what you are looking at. A view switcher shows the same items laid out another way.' },
  { words: [['accordion-disclosure', 'Accordion & Progressive Disclosure'], ['tree-view', 'Tree View']], difference: 'An accordion opens sections of content, usually one level deep. A tree opens items that hold more items, as deep as needed.' },
  { words: [['navigation-bar', 'Navigation Bar'], ['sidebar-navigation', 'Sidebar & Workspace Rail']], difference: 'A navigation bar runs along the top and suits a handful of places. A sidebar runs down the edge and has room for many.' },
  { words: [['breadcrumbs-pagination', 'Breadcrumbs & Pagination'], ['progress-stepper', 'Progress Stepper']], difference: 'Breadcrumbs show where a page sits in the site. A stepper shows how far through a task you are.' },
  { words: [['pagination', 'Pagination'], ['load-more', 'Load More Button']], difference: 'Pagination replaces the list with a numbered page you can return to. Load more adds the next items below the ones already there.' },
  { words: [['skeleton-empty-state', 'Skeleton Loaders & Empty States'], ['skeleton-loading-motion', 'Loading & Infinite Loop Motion']], difference: 'A skeleton shows the shape of what is coming. Loading motion only says that something is still working.' },
  { words: [['skeleton-empty-state', 'Skeleton Loaders & Empty States'], ['blur-placeholder', 'Blur-Up Placeholder']], difference: 'A skeleton is a plain grey shape for any content. A blur-up placeholder is a tiny copy of the actual photo.' },
  { words: [['top-loading-bar', 'Top Loading Bar'], ['scroll-progress', 'Scroll Progress Bar']], difference: 'They look alike at the top of a page. One fills while the next page loads; the other fills as you scroll.' },
  { words: [['progress-ring', 'Progress Ring'], ['progress-stepper', 'Progress Stepper']], difference: 'A ring shows an amount out of a goal. A stepper shows named stages in order.' },
  { words: [['badge', 'Badge'], ['tag-chips', 'Chips']], difference: 'A badge reports a state and is not pressed. A chip stands for one choice, and can often be removed.' },
  { words: [['badge', 'Badge'], ['presence-indicator', 'Presence Indicator']], difference: 'A badge carries a number or a word about anything. A presence indicator only says whether a person is around.' },
  { words: [['avatar', 'Avatar & Initials'], ['facepile', 'Facepile']], difference: 'An avatar stands for one person. A facepile overlaps several and counts the rest.' },
  { words: [['tag-chips', 'Chips'], ['filter-panel', 'Filters']], difference: 'Filters are the choices that narrow a collection. Chips are one way to show which of them are on.' },
  { words: [['text-search-input', 'Text & Search Inputs'], ['fuzzy-search', 'Fuzzy Search']], difference: 'The input is the box people type in. Fuzzy search is how the matching forgives a misspelling.' },
  { words: [['form-validation', 'Form Validation'], ['input-mask', 'Input Mask']], difference: 'A mask shapes what is typed while it is typed. Validation checks the answer and says what would work.' },
  { words: [['password-field', 'Password Field'], ['one-time-code', 'One-Time Code Input']], difference: 'A password is chosen by the person and kept. A one-time code is sent to them and works once.' },
  { words: [['magic-link', 'Magic Link'], ['one-time-code', 'One-Time Code Input']], difference: 'Both prove who you are with something sent to you. A magic link is tapped; a code is typed or pasted.' },
  { words: [['magic-link', 'Magic Link'], ['social-sign-in', 'Social Sign-in']], difference: 'A magic link relies on your email inbox. Social sign-in relies on an account you already have with another company.' },
  { words: [['range-slider', 'Range Slider'], ['quantity-selector', 'Quantity Selector']], difference: 'A slider is for a rough amount found by feel. Plus and minus buttons are for a small exact count.' },
  { words: [['color-picker', 'Color Picker'], ['colour-swatches', 'Colour Swatches']], difference: 'A picker can reach any colour. Swatches offer only the few a product comes in.' },
  { words: [['autosave-indicator', 'Autosave Indicator'], ['optimistic-update', 'Optimistic Update']], difference: 'Autosave says when work has been stored. An optimistic update shows the result before the server has agreed to it.' },
  { words: [['autosave-indicator', 'Autosave Indicator'], ['version-history', 'Version History']], difference: 'Autosave keeps the latest version. Version history keeps the earlier ones too, so you can go back.' },
  { words: [['product-tour', 'Product Tour'], ['onboarding-checklist', 'Onboarding Checklist']], difference: 'A tour points things out in one sitting. A checklist waits, and is ticked off whenever each step gets done.' },
  { words: [['sparkline', 'Sparkline'], ['data-chart', 'Line & Bar Charts']], difference: 'A sparkline shows only a direction, at the size of a word. A chart has axes, so values can be read off it.' },
  { words: [['stat-cards', 'Stat Cards'], ['data-table', 'Data Table']], difference: 'Stat cards show a few headline numbers. A table lets people compare many rows.' },
  { words: [['carousel', 'Carousel & Peeking Slides'], ['marquee', 'Marquee']], difference: 'A carousel moves when people move it. A marquee moves by itself and never ends.' },
  { words: [['carousel', 'Carousel & Peeking Slides'], ['stories', 'Stories']], difference: 'A carousel sits in the page and waits for you. Stories fill the screen and move on by themselves.' },
  { words: [['before-after', 'Before & After Slider'], ['split-panes', 'Split Panes']], difference: 'Both have a line to drag. One uncovers a second version of the same picture; the other shares space between two areas.' },
  { words: [['image-magnifier', 'Image Magnifier'], ['lightbox', 'Lightbox']], difference: 'A magnifier enlarges the spot under the pointer, beside the photo. A lightbox opens the whole photo large.' },
  { words: [['list-detail', 'List-Detail Layout'], ['split-panes', 'Split Panes']], difference: 'List-detail is about what the two sides hold: a list and the chosen item. Split panes are about the handle that resizes them.' },
  { words: [['sticky-section-headers', 'Sticky Section Headers'], ['stacking-cards', 'Stacking Cards']], difference: 'Both stick while you scroll. A sticky header is replaced by the next one; stacked cards stay and pile up.' },
  { words: [['back-to-top', 'Back to Top Button'], ['floating-action-button', 'Floating Action Button']], difference: 'Both float in a corner. One only scrolls the page up; the other does the main job of the screen.' },
  { words: [['back-to-top', 'Back to Top Button'], ['skip-link', 'Skip Link']], difference: 'Back to top returns to the start of a long page. A skip link jumps past the menu, and appears when it gets keyboard focus.' },
  { words: [['timeline', 'Timeline'], ['progress-stepper', 'Progress Stepper']], difference: 'A timeline records events and when they happened. A stepper guides you through steps you are doing now.' },
  { words: [['hover-transitions', 'Hover Transitions'], ['micro-interactions', 'Stateful Micro-Interactions']], difference: 'A hover transition answers the pointer arriving. A micro-interaction confirms that something actually changed.' },
  { words: [['easing-curves', 'Easing Functions & Timing Curves'], ['spring-physics', 'Spring Animations']], difference: 'An easing curve fills a fixed length of time. A spring has stiffness and damping instead, and can be interrupted smoothly.' },
  { words: [['scroll-triggered-reveal', 'Scroll-Triggered & Scrubbed Motion'], ['parallax-depth', 'Parallax Depth Layers']], difference: 'A reveal plays when something scrolls into view. Parallax moves layers at different speeds the whole way.' },
  { words: [['scroll-triggered-reveal', 'Scroll-Triggered & Scrubbed Motion'], ['scrollytelling', 'Scrollytelling']], difference: 'A reveal decorates a page that would read the same without it. In scrollytelling the changing picture is part of the story.' },
  { words: [['page-view-transitions', 'Page & View Transitions'], ['shared-layout-morph', 'Shared Element & Layout Morphing']], difference: 'A page transition moves whole screens. A shared element is one thing that travels from the old place to the new.' },
  { words: [['anticipation', 'Anticipation'], ['squash-and-stretch', 'Squash and Stretch']], difference: 'Anticipation is the small pull back before a move. Squash and stretch is the shape changing during it.' },
  { words: [['magnetic-cursor-pull', 'Magnetic & Cursor-Aware Interactions'], ['tilt-card', '3D Tilt Card']], difference: 'Both follow the pointer. A magnetic control moves towards it; a tilt card leans and stays where it is.' },
  { words: [['text-scramble', 'Text Scramble'], ['split-flap', 'Split-Flap Text']], difference: 'Scrambled text swaps random characters in place. Split-flap letters turn over like a station board.' },
  { words: [['drop-inner-shadows', 'Drop & Inner Shadows'], ['layering-elevation-depth', 'Surface Layering & Luminance Hierarchy']], difference: 'A shadow shows height on light backgrounds. On dark ones shadows vanish, so height is shown with lighter surfaces.' },
  { words: [['drop-inner-shadows', 'Drop & Inner Shadows'], ['neumorphism', 'Neumorphism']], difference: 'A shadow lifts one thing off the page. Neumorphism pairs a light and a dark one so the control looks moulded from the page itself.' },
  { words: [['backdrop-blur-glass', 'Backdrop Blur & Glassmorphism'], ['opacity-transparency', 'Transparency, Scrims & Tinted Alpha']], difference: 'Transparency lets what is behind show through sharply. Backdrop blur softens it, so text on top stays readable.' },
  { words: [['color-gradients', 'Linear, Radial & Conic Gradients'], ['gradient-mesh-aurora', 'Atmospheric Mesh Lighting']], difference: 'A gradient blends along one line, circle or angle. A mesh layers several soft spots of colour with no single direction.' },
  { words: [['glow-ambient-lighting', 'Ambient Lighting & Specular Rims'], ['border-beam', 'Border Beam']], difference: 'A glow is light that stays still around a shape. A border beam is a spot of light travelling along its edge.' },
  { words: [['noise-grain-texture', 'Tactile Grain & Anti-Banding Dither'], ['halftone', 'Halftone']], difference: 'Grain is random specks laid over a surface. Halftone is ordered dots whose size draws the picture.' },
  { words: [['whitespace-negative-space', 'Whitespace & Negative Space'], ['proximity-grouping', 'Proximity & Gestalt Grouping']], difference: 'Whitespace is the empty room itself. Proximity is using less of it between things that belong together.' },
  { words: [['whitespace-negative-space', 'Whitespace & Negative Space'], ['content-density-balance', 'Content Density & Scannability']], difference: 'Whitespace gives one thing room. Density is how much a whole screen shows at once.' },
  { words: [['flexbox-one-dimensional', 'Flexbox Layout & Axis Distribution'], ['css-grid-systems', 'CSS Grid & Two-Dimensional Composition']], difference: 'Flexbox lays things out along one line, a row or a column. Grid lines things up in rows and columns together.' },
  { words: [['bento-grid', 'Bento Grid'], ['masonry', 'Masonry Layout']], difference: 'Bento tiles have sizes chosen by the designer to show what matters. Masonry items keep their own height and fill the gaps.' },
  { words: [['truncation', 'Truncation'], ['accordion-disclosure', 'Accordion & Progressive Disclosure']], difference: 'Truncation shows the beginning of a text and cuts the rest. An accordion shows only a heading until it is opened.' },
  { words: [['drop-cap', 'Drop Cap'], ['pull-quote', 'Pull Quote']], difference: 'A drop cap enlarges the first letter where it stands. A pull quote repeats a whole line of the article in large type.' },
  { words: [['visual-hierarchy', 'Visual Hierarchy'], ['typography-scale-hierarchy', 'Typography Scale, Measure & Pairing']], difference: 'Visual hierarchy is what gets noticed first, by any means. A type scale is the set of text sizes that helps do it.' },
];

/** The words a lesson is mixed up with, and how to tell them apart. */
export function confusedWith(slug: string): Array<{ slug: string; title: string; difference: string }> {
  return CONFUSABLE.flatMap(({ words: [a, b], difference }) => {
    const other = a[0] === slug ? b : b[0] === slug ? a : null;
    return other ? [{ slug: other[0], title: other[1], difference }] : [];
  });
}
