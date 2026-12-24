import type { AdminConceptUpsertInput } from '../../shared/types.js';

export const layoutPrinciplesConcepts: AdminConceptUpsertInput[] = [
  {
    slug: 'visual-hierarchy',
    title: 'Visual Hierarchy',
    shortDescription: 'Directing human attention deliberately through size, contrast, weight, and spatial prominence.',
    plainIntent: 'Everything on my screen competes for attention—how do I make it obvious what to read first?',
    fullExplanation:
      'When every heading, label, and button shares similar size and contrast, the eye has nowhere to land. Visual Hierarchy establishes an unmistakable reading order: a dominant primary heading, calm mid-contrast supporting copy, quiet technical metadata, and one unmistakable primary action.',
    usageContext:
      'Squint-test any screen: if three elements shout equally loudly, quiet down two of them using lower contrast (`#4D4D47`) or lighter weight rather than making the main heading gigantic.',
    domainSlug: 'layout-principles',
    importanceScore: 99,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: null,
    vocabulary: [
      {
        term: 'Focal Dominance',
        definition: 'Ensuring one clear entry point leads the composition before secondary details.',
        aiPromptCue: 'Establish strong visual hierarchy: 28px bold title, 15px muted body, and one solid primary action.',
      },
      {
        term: 'De-emphasis via Contrast',
        definition: 'Stepping timestamps and metadata down to secondary text tokens so primary labels pop effortlessly.',
        aiPromptCue: 'Render secondary timestamps in muted ink (#4D4D47) so record titles dominate.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'hierarchy' },
      defaultProperties: {
        headingScale: 28,
        metadataContrast: 55,
        singlePrimaryCta: true,
      },
      supportedControls: [
        { key: 'headingScale', label: 'Headline Size', type: 'slider', min: 15, max: 36, step: 1, unit: 'px' },
        { key: 'metadataContrast', label: 'Metadata Opacity', type: 'slider', min: 35, max: 100, step: 5, unit: '%' },
        { key: 'singlePrimaryCta', label: 'Enforce Single Primary CTA', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'clear-three-tier',
        title: 'Balanced Three-Tier Hierarchy',
        description: 'Distinct headline weight, calm body copy, quiet metadata, and one primary button.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'hierarchy', headingScale: 28, metadataContrast: 55, singlePrimaryCta: true },
        isActive: true,
      },
      {
        slug: 'flat-competing-antipattern',
        title: 'Flat Competing Weights (Before)',
        description: 'Notice how equal text sizes and multiple loud solid buttons stall scanning.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'hierarchy', headingScale: 16, metadataContrast: 100, singlePrimaryCta: false },
        isActive: true,
      },
    ],
  },
  {
    slug: 'whitespace-negative-space',
    title: 'Whitespace & Negative Space',
    shortDescription: 'Using empty canvas intentionally as active structural breathing room rather than wasted screen area.',
    plainIntent: 'My UI feels cramped and overwhelming even though it only has a few sections—how do I make it feel calm?',
    fullExplanation:
      'Whitespace (negative space) is not empty leftover background—it is the invisible architecture that separates ideas, frames focal points, and lowers cognitive load. Premium editorial interfaces often replace visible divider boxes with generous spatial separation.',
    usageContext:
      'Pair tight internal spacing inside related groups (8px–12px) with generous macro breathing room between sections (32px–64px).',
    domainSlug: 'layout-principles',
    importanceScore: 95,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: null,
    vocabulary: [
      {
        term: 'Macro vs Micro Whitespace',
        definition: 'Macro whitespace separates major page sections; micro whitespace pads text lines and inline controls.',
        aiPromptCue: 'Increase macro section padding to 48px and remove redundant inner card borders.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'whitespace' },
      defaultProperties: {
        containerPadding: 32,
        sectionGap: 28,
        removeExtraBorders: true,
      },
      supportedControls: [
        { key: 'containerPadding', label: 'Outer Breathing Room', type: 'slider', min: 8, max: 56, step: 4, unit: 'px' },
        { key: 'sectionGap', label: 'Section Separation', type: 'slider', min: 6, max: 48, step: 2, unit: 'px' },
        { key: 'removeExtraBorders', label: 'Replace Inner Boxes with Space', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'editorial-calm',
        title: 'Generous Editorial Space',
        description: 'Lets typography and alignment organize the content without noisy boxes.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'whitespace', containerPadding: 36, sectionGap: 30, removeExtraBorders: true },
        isActive: true,
      },
      {
        slug: 'cramped-boxed',
        title: 'Cramped & Over-Bordered',
        description: 'Tight 10px margins plus nested borders create immediate visual tension.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'whitespace', containerPadding: 10, sectionGap: 8, removeExtraBorders: false },
        isActive: true,
      },
    ],
  },
  {
    slug: 'flexbox-one-dimensional',
    title: 'Flexbox Layout & Axis Distribution',
    shortDescription: 'One-dimensional row or column layout distributing space dynamically along a main and cross axis.',
    plainIntent: 'I want a logo on the left, links in the middle, or items spaced evenly in a row that wraps cleanly.',
    fullExplanation:
      'CSS Flexbox excels at one-dimensional flow—aligning a toolbar, centering an icon beside a label, pushing actions to opposite ends (`justify-content: space-between`), or letting tags wrap naturally (`flex-wrap: wrap`). Understanding `main-axis` vs `cross-axis` solves 80% of everyday component alignment.',
    usageContext:
      'Use Flexbox for component-level rows, stacks, navbars, and button groups; reach for CSS Grid when aligning both rows and columns simultaneously.',
    domainSlug: 'layout-principles',
    importanceScore: 90,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: null,
    vocabulary: [
      {
        term: 'Main Axis (justify-content) vs Cross Axis (align-items)',
        definition: 'justify-content distributes space along the flow direction; align-items aligns perpendicular to it.',
        aiPromptCue: 'Use display: flex; align-items: center; justify-content: space-between; gap: 12px.',
      },
      {
        term: 'Flex-Wrap Cluster',
        definition: 'Allowing variable-width pills or chips to flow onto subsequent lines without horizontal overflow.',
        aiPromptCue: 'Wrap filter chips in a flex-wrap container with 8px gap.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'flexbox' },
      defaultProperties: {
        direction: 'row',
        justify: 'space-between',
        align: 'center',
        gapPx: 12,
      },
      supportedControls: [
        {
          key: 'direction',
          label: 'Flex Direction',
          type: 'select',
          options: [
            { label: 'Row (Horizontal)', value: 'row' },
            { label: 'Column (Vertical)', value: 'column' },
          ],
        },
        {
          key: 'justify',
          label: 'Main-Axis (justify-content)',
          type: 'select',
          options: [
            { label: 'Space Between', value: 'space-between' },
            { label: 'Flex Start', value: 'flex-start' },
            { label: 'Center', value: 'center' },
            { label: 'Flex End', value: 'flex-end' },
          ],
        },
        {
          key: 'align',
          label: 'Cross-Axis (align-items)',
          type: 'select',
          options: [
            { label: 'Center', value: 'center' },
            { label: 'Stretch', value: 'stretch' },
            { label: 'Flex Start', value: 'flex-start' },
          ],
        },
        { key: 'gapPx', label: 'Flex Gap', type: 'slider', min: 4, max: 32, step: 4, unit: 'px' },
      ],
    },
    variations: [
      {
        slug: 'space-between-bar',
        title: 'Space-Between Header Bar',
        description: 'Anchors primary identity left and actions right with optical vertical centering.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'flexbox', direction: 'row', justify: 'space-between', align: 'center' },
        isActive: true,
      },
      {
        slug: 'vertical-stack',
        title: 'Stretched Vertical Stack',
        description: 'Switches main axis vertical while stretching children to equal width.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'flexbox', direction: 'column', justify: 'flex-start', align: 'stretch' },
        isActive: true,
      },
    ],
  },
  {
    slug: 'css-grid-systems',
    title: 'CSS Grid & Two-Dimensional Composition',
    shortDescription: 'Two-dimensional column and row tracks aligning entire page architectures and asymmetric bento layouts.',
    plainIntent: 'I want an asymmetric two-column or multi-panel layout where edges line up cleanly across both rows and columns.',
    fullExplanation:
      'CSS Grid defines explicit column and row tracks (`grid-template-columns: 1.4fr 1fr` or `repeat(auto-fit, minmax(220px, 1fr))`) from the outside in. Unlike Flexbox, where each row calculates item widths independently, Grid locks vertical edges into continuous architectural alignment across the entire viewport.',
    usageContext:
      'Use asymmetric ratios (e.g. `7fr 5fr` for stage + inspector) rather than monotonous 3-equal-column card walls everywhere.',
    domainSlug: 'layout-principles',
    importanceScore: 88,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: 'flexbox-one-dimensional',
    vocabulary: [
      {
        term: 'Fractional Track Units (fr)',
        definition: 'Proportional shares of available grid container space after subtracting fixed gaps.',
        aiPromptCue: 'Use a 7fr 5fr asymmetric two-column grid on desktop collapsing to 1fr below 1024px.',
      },
      {
        term: 'Column Span (grid-column: span 2)',
        definition: 'Allowing a featured specimen to span multiple tracks while siblings occupy single cells.',
        aiPromptCue: 'Let the primary interactive stage span 2 columns in an asymmetric bento composition.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'grid' },
      defaultProperties: {
        gridTemplate: 'asymmetric',
        gapPx: 16,
        featuredSpan: true,
      },
      supportedControls: [
        {
          key: 'gridTemplate',
          label: 'Column Architecture',
          type: 'select',
          options: [
            { label: 'Asymmetric Editorial (1.6fr / 1fr)', value: 'asymmetric' },
            { label: 'Balanced Three-Track (1fr 1fr 1fr)', value: 'three-col' },
            { label: 'Two-Track Equal (1fr 1fr)', value: 'two-col' },
          ],
        },
        { key: 'gapPx', label: 'Track Gutter Gap', type: 'slider', min: 8, max: 32, step: 4, unit: 'px' },
        { key: 'featuredSpan', label: 'Span Featured Lead Block', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'asymmetric-editorial',
        title: 'Asymmetric Studio Split',
        description: 'Gives dominant width to the primary artifact alongside a focused supporting column.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'grid', gridTemplate: 'asymmetric', featuredSpan: true },
        isActive: true,
      },
      {
        slug: 'three-track-matrix',
        title: 'Structured Three-Track Grid',
        description: 'Locks cards to rigid vertical column edges.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'grid', gridTemplate: 'three-col', featuredSpan: false },
        isActive: true,
      },
    ],
  },
  {
    slug: 'typography-scale-hierarchy',
    title: 'Typography Scale, Measure & Pairing',
    shortDescription: 'Controlling font pairing, line length (measure), line height, and tracking for effortless reading.',
    plainIntent: 'Why does text on Stripe or Linear feel effortless to read while my paragraphs look wide and tiring?',
    fullExplanation:
      'Great UI typography relies on three numbers more than exotic fonts: Measure (constraining body paragraphs to `60ch–72ch` so the eye never loses its place returning to the left margin), Leading (`1.55–1.65` line-height on body text, tighter `1.08–1.18` on large display headings), and Tracking (`-0.025em` on large headings, `0` on body).',
    usageContext:
      'Pair one characterful geometric display face (Space Grotesk) with a neutral high-legibility body sans (Inter) and a monospace face strictly for technical tokens and tabular numbers.',
    domainSlug: 'layout-principles',
    importanceScore: 87,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: 'visual-hierarchy',
    vocabulary: [
      {
        term: 'Measure (60ch–72ch)',
        definition: 'Optimal character count per line preventing horizontal eye fatigue on wide monitors.',
        aiPromptCue: 'Constrain prose explanation blocks to max-w-[65ch] with 1.6 line-height.',
      },
      {
        term: 'Tabular Numerals (tabular-nums)',
        definition: 'Equal-width digits ensuring dates, counters, and metrics align vertically without jitter.',
        aiPromptCue: 'Apply font-variant-numeric: tabular-nums to all statistics, timers, and calendar dates.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'typography' },
      defaultProperties: {
        measureCh: 62,
        lineHeightPct: 160,
        headingTracking: -25,
      },
      supportedControls: [
        { key: 'measureCh', label: 'Line Measure (ch)', type: 'slider', min: 38, max: 95, step: 4, unit: 'ch' },
        { key: 'lineHeightPct', label: 'Body Line Height', type: 'slider', min: 120, max: 190, step: 5, unit: '%' },
        { key: 'headingTracking', label: 'Heading Tracking (×0.001em)', type: 'slider', min: -40, max: 20, step: 5 },
      ],
    },
    variations: [
      {
        slug: 'optimal-editorial',
        title: 'Optimal 62ch Editorial Measure',
        description: 'Crisp display tracking (-0.025em) paired with comfortable 1.6 body leading.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'typography', measureCh: 62, lineHeightPct: 160, headingTracking: -25 },
        isActive: true,
      },
      {
        slug: 'unconstrained-fatigue',
        title: 'Over-Wide 95ch Tight Lines (Avoid)',
        description: 'Wide unconstrained lines with cramped 1.25 leading tire the reader immediately.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'typography', measureCh: 95, lineHeightPct: 125, headingTracking: 10 },
        isActive: true,
      },
    ],
  },
  {
    slug: 'color-contrast-legibility',
    title: 'Contrast, Legibility & WCAG AA',
    shortDescription: 'Measurable luminance contrast ratios and non-color redundancy ensuring universal readability.',
    plainIntent: 'How do I check if my muted gray text is still readable for everyone in dark and light themes?',
    fullExplanation:
      'Low-contrast gray-on-slate text may look subtle on a calibrated studio monitor indoors, yet turns invisible on a laptop in daylight or for users with low vision. WCAG 2.2 AA sets clear engineering floors: `4.5:1` minimum contrast for normal body text and `3.0:1` for large headings and essential UI boundaries.',
    usageContext:
      'Never rely on color alone (red vs green dot) to communicate status—always pair status colors with an icon or explicit text label ("Learned", "Error").',
    domainSlug: 'layout-principles',
    importanceScore: 85,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: null,
    vocabulary: [
      {
        term: 'WCAG 2.2 AA Contrast Floor (4.5:1)',
        definition: 'Minimum relative luminance ratio required between normal body text and its immediate surface.',
        aiPromptCue: 'Verify all body and helper text maintains at least 4.5:1 contrast against #101010 and #F7F7F2 surfaces.',
      },
      {
        term: 'Non-Color Status Redundancy',
        definition: 'Combining hue with shape, iconography, or text labels for color-vision accessibility.',
        aiPromptCue: 'Include a check icon and explicit status badge text instead of a color-only dot.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'contrast' },
      defaultProperties: {
        foregroundLightness: 74,
        includeStatusIcons: true,
      },
      supportedControls: [
        { key: 'foregroundLightness', label: 'Secondary Text Brightness', type: 'slider', min: 30, max: 95, step: 5, unit: '%' },
        { key: 'includeStatusIcons', label: 'Include Non-Color Status Icons & Labels', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'wcag-aa-pass',
        title: 'High-Clarity AA/AAA Pass (7.4:1)',
        description: 'Secondary silver text stays effortless to scan with icon-paired status pills.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'contrast', foregroundLightness: 74, includeStatusIcons: true },
        isActive: true,
      },
      {
        slug: 'low-contrast-fail',
        title: 'Muddy Low-Contrast Fail (2.1:1)',
        description: 'Dropping brightness to 35% fails WCAG AA and obscures secondary guidance.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'contrast', foregroundLightness: 35, includeStatusIcons: false },
        isActive: true,
      },
    ],
  },
  {
    slug: 'spacing-scale-rhythm',
    title: '4px/8px Spacing Scale & Vertical Rhythm',
    shortDescription: 'Using a finite geometric spacing scale and asymmetrical heading margins for cohesive visual cadence.',
    plainIntent: 'Why do random pixel numbers like 13px and 27px make a layout feel slightly off?',
    fullExplanation:
      'Picking arbitrary margins per component slowly drifts an interface out of tune. Constraining spacing to a harmonic 4px/8px scale (`4, 8, 12, 16, 24, 32, 48, 64px`) creates subconscious visual rhythm—especially when headings carry noticeably more space above them than below them so they bind cleanly to the paragraph they introduce.',
    usageContext:
      'Always give section headings more top margin (e.g. `32px`) than bottom margin (`8px–12px`) so headings never float ambiguously halfway between two blocks.',
    domainSlug: 'layout-principles',
    importanceScore: 78,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: 'whitespace-negative-space',
    vocabulary: [
      {
        term: 'Heading Top-to-Bottom Ratio',
        definition: 'Placing 2x–3x more space above a heading than below it to anchor it to its own content.',
        aiPromptCue: 'Use mt-8 mb-2 on section subheadings so they bind visually to the paragraph below.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'rhythm' },
      defaultProperties: {
        headingTopPx: 28,
        headingBottomPx: 8,
        baseUnitPx: 8,
      },
      supportedControls: [
        { key: 'headingTopPx', label: 'Space Above Subheading', type: 'slider', min: 8, max: 44, step: 4, unit: 'px' },
        { key: 'headingBottomPx', label: 'Space Below Subheading', type: 'slider', min: 4, max: 28, step: 4, unit: 'px' },
        { key: 'baseUnitPx', label: 'Paragraph Stack Gap', type: 'slider', min: 8, max: 24, step: 4, unit: 'px' },
      ],
    },
    variations: [
      {
        slug: 'anchored-rhythm',
        title: 'Anchored 28px / 8px Heading Ratio',
        description: 'Each heading clearly belongs to the paragraph immediately beneath it.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'rhythm', headingTopPx: 28, headingBottomPx: 8 },
        isActive: true,
      },
      {
        slug: 'floating-ambiguous',
        title: 'Equal 16px / 16px Floating Heading',
        description: 'Equal top and bottom margins leave subheadings stranded between sections.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'rhythm', headingTopPx: 16, headingBottomPx: 20 },
        isActive: true,
      },
    ],
  },
  {
    slug: 'alignment-grid-edges',
    title: 'Alignment & Shared Plumb Lines',
    shortDescription: 'Locking headings, panels, and controls onto crisp shared left and right container axes.',
    plainIntent: 'My page has centered text mixed with indented cards and jagged edges—how do I make it look sharp?',
    fullExplanation:
      'Every time an element introduces a new slightly offset left edge (indenting a paragraph 12px inside a card whose header wasn’t indented, or mixing centered titles over left-aligned lists), the eye has to re-index. Shared vertical plumb lines and equal left/right container edges instantly make a page feel engineered.',
    usageContext:
      'Default to strong left-aligned text axes for multi-line reading and ensure every block aligns cleanly to the container edges.',
    domainSlug: 'layout-principles',
    importanceScore: 75,
    difficulty: 'foundational',
    estimatedDuration: 2,
    relatedConceptSlug: null,
    vocabulary: [
      {
        term: 'Shared Vertical Plumb Line',
        definition: 'An invisible vertical axis along which headings, copy, and primary actions align crisply.',
        aiPromptCue: 'Left-align section headings with the grid’s first column edge rather than centering over left-aligned cards.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'alignment' },
      defaultProperties: {
        headerAlignment: 'left',
        showPlumbLines: true,
        flushEdges: true,
      },
      supportedControls: [
        {
          key: 'headerAlignment',
          label: 'Section Header Axis',
          type: 'select',
          options: [
            { label: 'Flush Left Axis', value: 'left' },
            { label: 'Centered Mixed Axis', value: 'center' },
          ],
        },
        { key: 'flushEdges', label: 'Lock Equal Left/Right Edges', type: 'toggle' },
        { key: 'showPlumbLines', label: 'Visualize Alignment Guides', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'locked-axes',
        title: 'Crisp Flush Plumb Lines',
        description: 'Header, copy, and grid columns snap to exact left and right guide rails.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'alignment', headerAlignment: 'left', flushEdges: true, showPlumbLines: true },
        isActive: true,
      },
      {
        slug: 'drifting-indents',
        title: 'Mismatched Indents & Axes',
        description: 'Toggle off Flush Edges to see how staggered offsets weaken structure.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'alignment', headerAlignment: 'center', flushEdges: false, showPlumbLines: true },
        isActive: true,
      },
    ],
  },
  {
    slug: 'proximity-grouping',
    title: 'Proximity & Gestalt Grouping',
    shortDescription: 'Signaling which labels, controls, and values belong together purely through spatial closeness.',
    plainIntent: 'Users get confused about which label belongs to which input or metric—how do I fix that cleanly?',
    fullExplanation:
      'By the Gestalt Law of Proximity, objects placed close together are perceived as a unified group long before the brain reads borders or colors. Keeping a field label `6px` from its input while placing `20px` between separate fields makes form structure unmistakable.',
    usageContext:
      'Audit label-to-control gaps vs field-to-field gaps: intra-group distance should always be less than half of inter-group distance.',
    domainSlug: 'layout-principles',
    importanceScore: 68,
    difficulty: 'intermediate',
    estimatedDuration: 2,
    relatedConceptSlug: 'whitespace-negative-space',
    vocabulary: [
      {
        term: 'Intra-Group vs Inter-Group Gap',
        definition: 'Tight spacing inside a semantic unit (6px) contrasted with wider separation between units (20px).',
        aiPromptCue: 'Use 6px gap between label and input, and 20px vertical gap between form fields.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'proximity' },
      defaultProperties: {
        labelGapPx: 6,
        fieldGroupGapPx: 22,
      },
      supportedControls: [
        { key: 'labelGapPx', label: 'Label-to-Input Gap', type: 'slider', min: 4, max: 24, step: 2, unit: 'px' },
        { key: 'fieldGroupGapPx', label: 'Between-Field Gap', type: 'slider', min: 8, max: 36, step: 2, unit: 'px' },
      ],
    },
    variations: [
      {
        slug: 'clear-gestalt-pairs',
        title: 'Clear 6px / 22px Proximity Pairs',
        description: 'Instant visual pairing between each label and its corresponding input.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'proximity', labelGapPx: 6, fieldGroupGapPx: 22 },
        isActive: true,
      },
      {
        slug: 'ambiguous-uniform-gaps',
        title: 'Ambiguous 16px / 14px Gaps',
        description: 'When label gap equals field gap, labels appear attached to the wrong input above.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'proximity', labelGapPx: 16, fieldGroupGapPx: 12 },
        isActive: true,
      },
    ],
  },
  {
    slug: 'responsive-breakpoints',
    title: 'Responsive Breakpoints & Fluid Reflow',
    shortDescription: 'Adapting multi-column layouts, touch target sizes, and navigation across mobile, tablet, and desktop widths.',
    plainIntent: 'How should a two-column desktop workspace reorganize itself cleanly on a 390px phone screen?',
    fullExplanation:
      'Responsive design is more than shrinking columns until text wraps vertically one letter per line. True responsive architecture reflows hierarchy intentionally: stacking interactive stages near the top on mobile, guaranteeing `44×44px` touch targets with `8px` clearance, using fluid `clamp()` typography, and eliminating horizontal overflow down to `320px`.',
    usageContext:
      'Verify real layouts at 320px, 390px, 768px, 1024px, and 1440px—never rely solely on desktop browser assumptions.',
    domainSlug: 'layout-principles',
    importanceScore: 64,
    difficulty: 'intermediate',
    estimatedDuration: 2,
    relatedConceptSlug: 'css-grid-systems',
    vocabulary: [
      {
        term: '44px Touch Target Floor',
        definition: 'Minimum interactive tap area on mobile viewports preventing accidental neighbor taps.',
        aiPromptCue: 'Ensure all mobile interactive buttons and nav items meet a 44x44px minimum hit area.',
      },
      {
        term: 'Priority Stack Reflow',
        definition: 'Reordering or stacking multi-column desktop panes so the primary specimen stays near the top on mobile.',
        aiPromptCue: 'Stack the interactive preview above the control inspector below 1024px.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'responsive' },
      defaultProperties: {
        simulatedViewport: 1024,
        enforceTouchTargets: true,
      },
      supportedControls: [
        { key: 'simulatedViewport', label: 'Simulated Container Width', type: 'slider', min: 340, max: 1100, step: 20, unit: 'px' },
        { key: 'enforceTouchTargets', label: '44px Mobile Touch Targets', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'desktop-split',
        title: 'Desktop Multi-Pane (1024px+)',
        description: 'Side-by-side workspace rail, stage, and inspector.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'responsive', simulatedViewport: 1040, enforceTouchTargets: true },
        isActive: true,
      },
      {
        slug: 'mobile-reflow',
        title: 'Mobile Priority Stack (380px)',
        description: 'Collapses cleanly to one column with full-width 44px controls and zero overflow.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'responsive', simulatedViewport: 380, enforceTouchTargets: true },
        isActive: true,
      },
    ],
  },
  {
    slug: 'content-density-balance',
    title: 'Content Density & Scannability',
    shortDescription: 'Calibrating information density to match whether the user is deciding, reading, or operating.',
    plainIntent: 'When should a screen be airy and spacious versus compact and information-dense?',
    fullExplanation:
      'Density is a deliberate dial, not a single universal rule. Landing and learning pages thrive on low-to-medium density with generous breathing room so new concepts register quickly; inventory tables and power-user inspectors benefit from compact row heights (`36px–44px`), tabular numerals, and inline metadata so users scan dozens of items without endless scrolling.',
    usageContext:
      'Match density to surface mode: spacious on Persuade/Learn surfaces, compact and crisp on Operate/Inventory surfaces.',
    domainSlug: 'layout-principles',
    importanceScore: 48,
    difficulty: 'intermediate',
    estimatedDuration: 2,
    relatedConceptSlug: 'visual-hierarchy',
    vocabulary: [
      {
        term: 'Density Mode Calibration',
        definition: 'Adjusting row padding, font size, and secondary column visibility to match task frequency.',
        aiPromptCue: 'Provide a compact table density mode with 40px rows and tabular numerals for power users.',
      },
    ],
    isPublished: true,
    isArchived: false,
    playground: {
      rendererType: 'layout-composition-lab',
      configuration: { specimen: 'density' },
      defaultProperties: {
        densityLevel: 'comfortable',
        showSecondaryMeta: true,
      },
      supportedControls: [
        {
          key: 'densityLevel',
          label: 'Information Density',
          type: 'select',
          options: [
            { label: 'Spacious Editorial', value: 'spacious' },
            { label: 'Comfortable Default', value: 'comfortable' },
            { label: 'Compact Operator', value: 'compact' },
          ],
        },
        { key: 'showSecondaryMeta', label: 'Display Inline Metadata Columns', type: 'toggle' },
      ],
    },
    variations: [
      {
        slug: 'comfortable-balanced',
        title: 'Balanced Reference Density',
        description: 'Readable row spacing with aligned domain and timestamp metadata.',
        variationOrder: 1,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'density', densityLevel: 'comfortable', showSecondaryMeta: true },
        isActive: true,
      },
      {
        slug: 'compact-operator',
        title: 'High-Density Operator View',
        description: 'Fits 2x more items above the fold while preserving crisp alignment.',
        variationOrder: 2,
        rendererType: 'layout-composition-lab',
        configuration: { specimen: 'density', densityLevel: 'compact', showSecondaryMeta: true },
        isActive: true,
      },
    ],
  },
];
