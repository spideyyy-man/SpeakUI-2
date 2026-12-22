import type {
  ConceptDetailDTO,
  PlaygroundControl,
  PlaygroundProperties,
  PrimitivePropertyValue,
} from '@shared/types';

export interface GuidedWalkthroughStep {
  id: string;
  title: string;
  badge: string;
  explanation: string;
  whatToNotice: string;
  variationSlug?: string;
  patchProps?: PlaygroundProperties;
  focusControlKey?: string;
}

const BESPOKE_WALKTHROUGHS: Record<string, GuidedWalkthroughStep[]> = {
  'interactive-button': [
    {
      id: 'primary',
      badge: '01 / Primary Action',
      title: 'Primary visual dominance',
      explanation:
        'Signal Yellow fill with a bold dark frame marks the single most important action on screen so users never hunt for the next step.',
      whatToNotice: 'Compare its immediate visual weight against the quiet Cancel button on the left.',
      patchProps: { tone: 'yellow', size: 'md', isLoading: false, hoverEffect: 'lift' },
      focusControlKey: 'tone',
    },
    {
      id: 'secondary',
      badge: '02 / Secondary Action',
      title: 'Stepping down to secondary emphasis',
      explanation:
        'Removing the solid Signal fill leaves a crisp bordered surface. It stays clearly clickable without competing with a primary CTA.',
      whatToNotice: 'Notice how the eye now balances both buttons equally instead of locking onto one.',
      patchProps: { tone: 'secondary', size: 'md', isLoading: false },
      focusControlKey: 'tone',
    },
    {
      id: 'destructive',
      badge: '03 / Destructive Emphasis',
      title: 'Signaling high-impact actions',
      explanation:
        'An inverted high-contrast treatment warns the user before irreversible actions like deleting data or revoking access.',
      whatToNotice: 'Look at the status tag shifting to High Risk alongside the inverted ink button.',
      patchProps: { tone: 'danger', size: 'md', isLoading: false },
      focusControlKey: 'tone',
    },
    {
      id: 'hover',
      badge: '04 / Hover & Affordance',
      title: 'Tactile micro-feedback on hover',
      explanation:
        'Subtle upward elevation or icon nudge confirms the control is interactive the instant a pointer lands on it.',
      whatToNotice: 'Hover over the button on stage to feel the directional icon nudge and press response.',
      patchProps: { tone: 'yellow', size: 'lg', hoverEffect: 'nudge', isLoading: false },
      focusControlKey: 'hoverEffect',
    },
    {
      id: 'loading',
      badge: '05 / Busy & Loading State',
      title: 'Preventing double submissions',
      explanation:
        'While an async request runs, the button disables itself, sets aria-busy="true", and swaps its icon for a live indicator.',
      whatToNotice: 'Notice the button locks out duplicate clicks while keeping its layout width steady.',
      patchProps: { tone: 'yellow', size: 'md', isLoading: true },
      focusControlKey: 'isLoading',
    },
  ],
  'dropdown-menu': [
    {
      id: 'trigger-anchor',
      badge: '01 / Anchored Trigger',
      title: 'Hidden options behind one trigger',
      explanation:
        'A dropdown keeps secondary commands tucked away until requested, anchored cleanly to the edge of its trigger button.',
      whatToNotice: 'Click the trigger button or press Escape to test opening and closing behavior.',
      variationSlug: 'standard',
      patchProps: { alignment: 'start', animationStyle: 'scale-fade' },
      focusControlKey: 'alignment',
    },
    {
      id: 'alignment',
      badge: '02 / Edge Alignment',
      title: 'Preventing viewport clipping',
      explanation:
        'When a trigger sits near the right edge of a toolbar, end-aligning the menu keeps options inside the visible screen.',
      whatToNotice: 'Watch the floating panel align its right edge cleanly with the trigger button.',
      variationSlug: 'standard',
      patchProps: { alignment: 'end', animationStyle: 'slide-down' },
      focusControlKey: 'alignment',
    },
    {
      id: 'searchable',
      badge: '03 / Typeahead Filter',
      title: 'Scaling beyond 10 choices',
      explanation:
        'Long option lists become slow to scan visually. Embedding a filter input turns the dropdown into a fast searchable combobox.',
      whatToNotice: 'Type "token" or "CSS" inside the menu filter field on stage to watch instant narrowing.',
      variationSlug: 'searchable',
      patchProps: { alignment: 'start' },
    },
    {
      id: 'multi-select',
      badge: '04 / Multi-Select & Pills',
      title: 'Choosing several values at once',
      explanation:
        'Multi-select menus keep the panel open while toggling items and summarize active picks as removable tags.',
      whatToNotice: 'Toggle multiple items and watch the count badge and removable pills update live.',
      variationSlug: 'multi-select',
      patchProps: { alignment: 'start' },
    },
  ],
  'sidebar-navigation': [
    {
      id: 'expanded',
      badge: '01 / Expanded Shell',
      title: 'Persistent wayfinding rail',
      explanation:
        'An expanded sidebar pairs icons with clear text labels so new users understand every section immediately.',
      whatToNotice: 'Notice the Signal Yellow active state clearly separating the current destination.',
      patchProps: { collapsed: false, sidebarWidth: 220, showBadges: true },
      focusControlKey: 'collapsed',
    },
    {
      id: 'collapsed',
      badge: '02 / Icon-Only Rail',
      title: 'Reclaiming canvas width',
      explanation:
        'Collapsing to a narrow 58px icon rail maximizes content workspace while keeping one-click navigation visible.',
      whatToNotice: 'Click any icon or toggle the collapse switch inside the sidebar to feel the layout shift.',
      patchProps: { collapsed: true, showBadges: true },
      focusControlKey: 'collapsed',
    },
    {
      id: 'width-badges',
      badge: '03 / Density & Badges',
      title: 'Balancing metadata and breathing room',
      explanation:
        'Adjusting rail width and toggling count badges lets you keep navigation scannable without visual noise.',
      whatToNotice: 'Compare how clean the rail feels with badges hidden versus shown.',
      patchProps: { collapsed: false, sidebarWidth: 256, showBadges: false },
      focusControlKey: 'showBadges',
    },
  ],
  'modal-dialog': [
    {
      id: 'backdrop',
      badge: '01 / Scrim & Focus',
      title: 'Deliberate interruption with context',
      explanation:
        'A modal places an elevated dialog over a dimmed scrim so the user completes a focused decision before returning.',
      whatToNotice: 'Press Tab inside the modal — focus loops safely inside the dialog until dismissed.',
      patchProps: {},
    },
    {
      id: 'dismiss',
      badge: '02 / Safe Escape Hatch',
      title: 'Predictable dismissal',
      explanation:
        'Users expect Escape, an explicit close button, or Cancel to exit without losing context.',
      whatToNotice: 'Try pressing Escape on stage, then reopen using the stage trigger or Reset button.',
      patchProps: {},
    },
  ],
};

/**
 * Produces an authentic, interactive multi-step Guided Walkthrough for ANY concept in the database.
 * Uses bespoke curated walkthroughs when defined, and intelligently synthesizes live steps from
 * each concept's real variations and controls so all 48+ (or 1,000+) concepts are teachable.
 */
export function buildGuidedWalkthrough(concept: ConceptDetailDTO): GuidedWalkthroughStep[] {
  const bespoke = BESPOKE_WALKTHROUGHS[concept.slug];
  if (bespoke && bespoke.length >= 2) {
    return bespoke;
  }

  const steps: GuidedWalkthroughStep[] = [];
  const variations = concept.variations ?? [];
  const controls = concept.playground.supportedControls ?? [];
  const baseDefaults = concept.playground.defaultProperties ?? {};

  // Step 1: Anchor on the baseline concept demonstration
  steps.push({
    id: 'baseline',
    badge: '01 / Core Pattern',
    title: `Meet ${concept.title}`,
    explanation: concept.shortDescription,
    whatToNotice: `Interact directly with the live specimen on stage—notice how it answers: “${concept.plainIntent}”`,
    variationSlug: variations[0]?.slug,
  });

  // Step 2: Showcase the second variation if present
  if (variations[1]) {
    steps.push({
      id: `var-${variations[1].slug}`,
      badge: '02 / Structural Variation',
      title: variations[1].title,
      explanation: variations[1].description,
      whatToNotice: 'Compare how this variation shifts layout, density, or behavior while staying in the same concept family.',
      variationSlug: variations[1].slug,
    });
  }

  // Step 3 & 4: Demonstrate live parameter changes using actual supportedControls
  const selectCtrl = controls.find((c) => c.type === 'select' && (c.options?.length ?? 0) >= 2);
  if (selectCtrl && selectCtrl.options) {
    const currentVal = String(baseDefaults[selectCtrl.key] ?? '');
    const altOption = selectCtrl.options.find((o) => o.value !== currentVal) ?? selectCtrl.options[1]!;
    steps.push({
      id: `ctrl-${selectCtrl.key}`,
      badge: `0${steps.length + 1} / Live Mode Shift`,
      title: `Switching ${selectCtrl.label} to ${altOption.label}`,
      explanation:
        selectCtrl.description ??
        `Changing ${selectCtrl.label.toLowerCase()} alters how users perceive hierarchy, state, or behavior on screen.`,
      whatToNotice: `Inspect how the specimen responds when ${selectCtrl.label} becomes “${altOption.label}”.`,
      patchProps: { [selectCtrl.key]: altOption.value },
      focusControlKey: selectCtrl.key,
    });
  }

  const sliderCtrl = controls.find((c) => c.type === 'slider' && typeof c.max === 'number' && typeof c.min === 'number');
  if (sliderCtrl && typeof sliderCtrl.min === 'number' && typeof sliderCtrl.max === 'number') {
    const defNum = Number(baseDefaults[sliderCtrl.key] ?? sliderCtrl.min);
    const mid = Math.round((sliderCtrl.min + sliderCtrl.max) / 2);
    const targetVal = Math.abs(sliderCtrl.max - defNum) > Math.abs(sliderCtrl.min - defNum)
      ? Math.round(defNum + (sliderCtrl.max - defNum) * 0.72)
      : Math.max(sliderCtrl.min, mid);
    steps.push({
      id: `ctrl-${sliderCtrl.key}`,
      badge: `0${steps.length + 1} / Fine Calibration`,
      title: `Tuning ${sliderCtrl.label} (${targetVal}${sliderCtrl.unit ?? ''})`,
      explanation:
        sliderCtrl.description ??
        `Subtle numerical tuning of ${sliderCtrl.label.toLowerCase()} separates rough prototypes from refined production interfaces.`,
      whatToNotice: `Try dragging the ${sliderCtrl.label} slider yourself to feel the visual tipping point.`,
      patchProps: { [sliderCtrl.key]: targetVal },
      focusControlKey: sliderCtrl.key,
    });
  }

  const toggleCtrl = controls.find((c) => c.type === 'toggle');
  if (toggleCtrl && steps.length < 5) {
    const flipped = !Boolean(baseDefaults[toggleCtrl.key]);
    steps.push({
      id: `ctrl-${toggleCtrl.key}`,
      badge: `0${steps.length + 1} / State Toggle`,
      title: `${flipped ? 'Enabling' : 'Disabling'} ${toggleCtrl.label}`,
      explanation:
        toggleCtrl.description ??
        `Toggling ${toggleCtrl.label.toLowerCase()} demonstrates how optional visual signals affect clarity and focus.`,
      whatToNotice: 'Compare the interface with this option turned on versus off.',
      patchProps: { [toggleCtrl.key]: flipped },
      focusControlKey: toggleCtrl.key,
    });
  }

  // Final variation if we still have fewer than 4 steps
  if (variations[2] && steps.length < 4) {
    steps.push({
      id: `var-${variations[2].slug}`,
      badge: `0${steps.length + 1} / Extended Pattern`,
      title: variations[2].title,
      explanation: variations[2].description,
      whatToNotice: 'Switch freely between all preset tabs above to compare patterns side by side.',
      variationSlug: variations[2].slug,
    });
  }

  return steps;
}

/**
 * Generates an immediate, clear human explanation of what changed when a user manipulates
 * a playground control or switches variations.
 */
export function explainPropertyChange(params: {
  conceptTitle: string;
  control: PlaygroundControl;
  previousValue: PrimitivePropertyValue | undefined;
  nextValue: PrimitivePropertyValue;
}): { headline: string; explanation: string } {
  const { control, previousValue, nextValue } = params;
  const key = control.key;
  const optionLabel =
    control.options?.find((o) => o.value === String(nextValue))?.label ?? String(nextValue);
  const prevOptionLabel =
    control.options?.find((o) => o.value === String(previousValue))?.label ??
    (previousValue !== undefined ? String(previousValue) : null);

  if (key === 'tone') {
    const toneDescriptions: Record<string, string> = {
      yellow: 'Its high-contrast Signal fill now claims top visual priority as the primary call to action.',
      primary: 'Its high-contrast fill now claims top visual priority as the primary call to action.',
      secondary: 'Its visual emphasis is now reduced to an outlined surface, making it less dominant beside primary actions.',
      ghost: 'Its container border disappeared—now it sits quietly as a low-emphasis tertiary action.',
      danger: 'Its inverted high-contrast signal alerts the user that this action has destructive or irreversible impact.',
    };
    const fromPart = prevOptionLabel ? `from ${prevOptionLabel.toLowerCase()} ` : '';
    return {
      headline: `Visual emphasis → ${optionLabel}`,
      explanation: `You changed the button ${fromPart}into ${optionLabel.toLowerCase()}. ${
        toneDescriptions[String(nextValue)] ?? 'Notice how its visual weight shifted relative to neighboring controls.'
      }`,
    };
  }

  if (key === 'isLoading') {
    return {
      headline: nextValue ? 'Loading state simulated' : 'Interactive ready state restored',
      explanation: nextValue
        ? 'You activated the loading state. The control locks out duplicate clicks, sets aria-busy="true", and shows live progress feedback.'
        : 'You cleared the loading state. The action returns to its normal clickable state.',
    };
  }

  if (key === 'collapsed') {
    return {
      headline: nextValue ? 'Collapsed to icon rail' : 'Expanded full sidebar',
      explanation: nextValue
        ? 'You collapsed the sidebar into a compact icon-only rail. Primary content width expanded while keeping navigation accessible.'
        : 'You expanded the sidebar back to full width so text labels and section cues are immediately readable.',
    };
  }

  if (key === 'alignment') {
    const alignMap: Record<string, string> = {
      start: 'The panel anchors to the left edge of its trigger—natural for left-aligned toolbars.',
      center: 'The panel centers symmetrically under its trigger for balanced visual presentation.',
      end: 'The panel anchors to the right edge so menus near the right edge of the viewport never clip off-screen.',
    };
    return {
      headline: `Popover anchor → ${optionLabel}`,
      explanation: alignMap[String(nextValue)] ?? `You aligned the panel to ${optionLabel.toLowerCase()}.`,
    };
  }

  if (key === 'borderRadius') {
    const num = Number(nextValue);
    const feel =
      num === 0
        ? 'Zero corner radius gives an architectural, sharp, editorial posture.'
        : num >= 14
          ? 'Generous rounding softens the geometry, making the control feel friendlier and more pill-like.'
          : 'Moderate corner radius balances technical crispness with approachable touch affordance.';
    return {
      headline: `Corner radius → ${num}${control.unit ?? 'px'}`,
      explanation: `You set corner rounding to ${num}${control.unit ?? 'px'}. ${feel}`,
    };
  }

  if (key === 'size') {
    const sizeMap: Record<string, string> = {
      sm: 'Compact sizing fits dense toolbars and inline table rows without crowding.',
      md: 'Standard sizing balances comfortable click targets with everyday form density.',
      lg: 'Expanded padding and larger typography increase tap comfort and draw hero attention.',
    };
    return {
      headline: `Control scale → ${optionLabel}`,
      explanation: sizeMap[String(nextValue)] ?? `You resized the component to ${optionLabel}.`,
    };
  }

  if (key === 'blurPx') {
    const num = Number(nextValue);
    return {
      headline: `Backdrop blur → ${num}px`,
      explanation:
        num <= 4
          ? 'Low blur leaves background shapes sharp, which can reduce foreground text legibility.'
          : num >= 18
            ? 'Heavy blur diffuses background detail smoothly so foreground labels stay crisp and readable.'
            : 'Balanced frosting separates the floating layer while still hinting at motion and depth underneath.',
    };
  }

  if (key === 'durationMs') {
    const num = Number(nextValue);
    return {
      headline: `Motion timing → ${num}ms`,
      explanation:
        num <= 260
          ? 'Snappy timing feels instantaneous and responsive for frequent micro-interactions.'
          : num >= 800
            ? 'Slower timing highlights the acceleration curve clearly—ideal for choreographed reveals, though too slow for everyday clicks.'
            : 'Mid-range timing lets the eye comfortably track spatial continuity without feeling sluggish.',
    };
  }

  if (control.type === 'slider') {
    const num = Number(nextValue);
    const prevNum = typeof previousValue === 'number' ? previousValue : null;
    const dir =
      prevNum !== null ? (num > prevNum ? 'increased' : num < prevNum ? 'decreased' : 'set') : 'set';
    return {
      headline: `${control.label} → ${num}${control.unit ?? ''}`,
      explanation: `You ${dir} ${control.label.toLowerCase()} to ${num}${control.unit ?? ''}. ${
        control.description ?? 'Observe how the live geometry and visual rhythm respond immediately on stage.'
      }`,
    };
  }

  if (control.type === 'toggle') {
    const on = Boolean(nextValue);
    return {
      headline: `${control.label} → ${on ? 'On' : 'Off'}`,
      explanation: `You turned ${control.label.toLowerCase()} ${on ? 'on' : 'off'}. ${
        control.description ?? 'Compare the before-and-after clarity directly in the demonstration.'
      }`,
    };
  }

  if (control.type === 'select') {
    return {
      headline: `${control.label} → ${optionLabel}`,
      explanation: `You switched ${control.label.toLowerCase()} ${
        prevOptionLabel ? `from “${prevOptionLabel}” ` : ''
      }to “${optionLabel}”. ${
        control.description ?? 'Notice how this shifts the visual behavior and hierarchy on stage.'
      }`,
    };
  }

  return {
    headline: `${control.label} updated`,
    explanation: `You updated ${control.label.toLowerCase()} to “${String(nextValue)}”. Watch the specimen reflect your change in real time.`,
  };
}

/**
 * Builds an immediately actionable, copy-ready natural-language specification for AI coding agents
 * combining the concept's purpose, active variation, and live playground parameter choices.
 */
export function composeAiPrompt(params: {
  concept: ConceptDetailDTO;
  activeVariationTitle?: string | null;
  effectiveProps: PlaygroundProperties;
}): string {
  const { concept, activeVariationTitle, effectiveProps } = params;
  const controlSummaries = concept.playground.supportedControls
    .slice(0, 5)
    .map((ctrl) => {
      const val = effectiveProps[ctrl.key];
      if (val === undefined) return null;
      if (ctrl.type === 'select') {
        const opt = ctrl.options?.find((o) => o.value === String(val));
        return `${ctrl.label.toLowerCase()}: ${opt?.label ?? String(val)}`;
      }
      if (ctrl.type === 'toggle') {
        return `${ctrl.label.toLowerCase()}: ${val ? 'enabled' : 'disabled'}`;
      }
      return `${ctrl.label.toLowerCase()}: ${val}${ctrl.unit ?? ''}`;
    })
    .filter(Boolean);

  const variationClause = activeVariationTitle
    ? ` using the "${activeVariationTitle}" variation`
    : '';
  const leadCue = concept.vocabulary[0]?.aiPromptCue;
  const specsClause =
    controlSummaries.length > 0 ? ` Configure it with ${controlSummaries.join(', ')}.` : '';

  if (leadCue) {
    return `Implement a ${concept.title}${variationClause}. ${leadCue}${specsClause} Ensure accessible keyboard interaction, clear focus states, and smooth reduced-motion-safe transitions.`;
  }

  return `Create a ${concept.title}${variationClause} (${concept.shortDescription})${specsClause} Ensure accessible keyboard interaction, crisp visual hierarchy, and reduced-motion-safe transitions.`;
}
