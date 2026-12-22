import React, { useEffect, useRef, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import type { PlaygroundProperties, RendererType } from '@shared/types';
import { DropdownLabRenderer } from './renderers/DropdownLabRenderer';
import { ButtonAndControlLabRenderer } from './renderers/ButtonAndControlLabRenderer';
import {
  InteractiveStateLabRenderer,
  NavigationShellLabRenderer,
} from './renderers/NavigationAndStateLabRenderer';
import {
  MotionPhysicsLabRenderer,
  ScrollSpatialLabRenderer,
} from './renderers/MotionAndSpatialLabRenderer';
import {
  LayoutCompositionLabRenderer,
  SurfaceOpticsLabRenderer,
} from './renderers/SurfaceAndLayoutLabRenderer';

export function renderSpecimenByType(
  rendererType: RendererType,
  props: PlaygroundProperties
): React.ReactNode {
  switch (rendererType) {
    case 'dropdown-lab':
      return <DropdownLabRenderer props={props} />;
    case 'button-control-lab':
      return <ButtonAndControlLabRenderer props={props} />;
    case 'navigation-shell-lab':
      return <NavigationShellLabRenderer props={props} />;
    case 'interactive-state-lab':
      return <InteractiveStateLabRenderer props={props} />;
    case 'motion-physics-lab':
      return <MotionPhysicsLabRenderer props={props} />;
    case 'scroll-spatial-lab':
      return <ScrollSpatialLabRenderer props={props} />;
    case 'surface-optics-lab':
      return <SurfaceOpticsLabRenderer props={props} />;
    case 'layout-composition-lab':
      return <LayoutCompositionLabRenderer props={props} />;
    default:
      return (
        <div className="text-center text-xs text-[var(--text-secondary)] py-8">
          Unsupported renderer configuration ({String(rendererType)}).
        </div>
      );
  }
}

export class ThumbnailErrorBoundary extends React.Component<
  { fallbackLabel: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallbackLabel: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-[var(--text-secondary)]">
          <TriangleAlert className="w-4 h-4" />
          <span className="font-mono text-[10px] uppercase tracking-wider">
            {this.props.fallbackLabel}
          </span>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Lazy-loaded live visual specimen preview powered by the REAL shared ConceptRenderer engines.
 * Uses IntersectionObserver so large catalogs (1,000+ concepts) mount only visible previews
 * and remain smooth at 60fps without blocking clicks or scrolling.
 */
export function SpecimenPreviewThumbnail({
  rendererType,
  props,
  title,
  featured = false,
  interactive = false,
  heightClass,
}: {
  rendererType: RendererType;
  props: PlaygroundProperties;
  title: string;
  featured?: boolean;
  interactive?: boolean;
  heightClass?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = featured ? 0.82 : 0.66;
  const innerWidthPct = `${Math.round((1 / scale) * 100)}%`;

  return (
    <div
      ref={hostRef}
      aria-hidden={!interactive}
      className={`relative w-full overflow-hidden stage-dot-matrix bg-[var(--bg-canvas)] ${
        heightClass ?? (featured ? 'h-[260px] sm:h-[296px]' : 'h-[196px] sm:h-[212px]')
      }`}
    >
      {mounted ? (
        <div
          className={`w-full h-full flex items-center justify-center p-3 overflow-hidden ${
            interactive ? '' : 'pointer-events-none select-none'
          }`}
        >
          <div
            style={{
              width: innerWidthPct,
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
            }}
            className="shrink-0 flex items-center justify-center"
          >
            <ThumbnailErrorBoundary fallbackLabel={title}>
              {renderSpecimenByType(rendererType, props)}
            </ThumbnailErrorBoundary>
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="w-full h-full flex items-center justify-center">
          {/* Quiet stand-in until the live specimen scrolls near; no label, so nothing reads as debug text */}
          <div className="w-[46%] max-w-[180px] space-y-2">
            <div className="h-2.5 w-2/3 bg-[var(--border-subtle)]" />
            <div className="h-9 bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
          </div>
        </div>
      )}
    </div>
  );
}
