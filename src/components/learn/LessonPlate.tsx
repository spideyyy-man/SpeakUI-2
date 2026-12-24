import { Suspense, lazy, useEffect, useRef, useState, type ComponentProps } from 'react';
import type { ExploreConceptItemDTO } from '@shared/types';
import { ThumbnailErrorBoundary } from '@/components/playground/ThumbnailErrorBoundary';
import { hasLesson } from '@/lessons';
import { useLesson } from '@/lib/useLesson';

// Only a concept without a lesson needs the playground engines, so they load when one is shown.
const Thumbnail = lazy(() => import('@/components/playground/SpecimenCanvas').then((m) => ({ default: m.SpecimenPreviewThumbnail })));
export function SpecimenPreviewThumbnail(props: ComponentProps<typeof Thumbnail>) {
  return (
    <Suspense fallback={<div className={props.heightClass ?? 'h-[212px]'} />}>
      <Thumbnail {...props} />
    </Suspense>
  );
}

const noop = () => {};
/** The size a lesson's stage is laid out at (its desktop stage) before it is shrunk to fit inside the plate. */
const SCENE = { w: 760, h: 560 };

/** The lesson's opening scene, shrunk onto the plate: the same specimen the concept opens with, untouchable. */
export function LessonPlate({ slug, className, title, still }: { slug: string; className: string; title: string; still: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  // Fetch the lesson and lay its scene out only once the plate nears the screen, then keep it fitted to the plate's size.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const fit = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r) setBox({ w: r.width, h: r.height });
    });
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        fit.observe(el);
        near.disconnect();
      },
      { rootMargin: '220px 0px' }
    );
    near.observe(el);
    return () => {
      near.disconnect();
      fit.disconnect();
    };
  }, []);

  const scale = box ? Math.min(box.w / SCENE.w, box.h / SCENE.h) : 0;
  const lesson = useLesson(box ? slug : undefined);
  return (
    <div
      ref={host}
      aria-hidden="true"
      inert
      className={`relative w-full overflow-hidden bg-[#101010] text-[#F7F7F2] pointer-events-none select-none ${className}`}
    >
      {lesson === 'failed' && (
        <span className="absolute inset-0 flex items-center justify-center p-4 text-center font-display text-xl font-bold">{title}</span>
      )}
      {lesson && lesson !== 'failed' && box && scale > 0 && (
        <div
          className="absolute flex items-center justify-center px-10 py-12"
          style={{
            width: SCENE.w,
            height: SCENE.h,
            left: (box.w - SCENE.w * scale) / 2,
            top: (box.h - SCENE.h * scale) / 2,
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
          }}
        >
          <ThumbnailErrorBoundary fallbackLabel={title}>
            <lesson.Stage beat={lesson.beats[0]?.id ?? ''} done={noop} showMe={0} reducedMotion={still} />
          </ThumbnailErrorBoundary>
        </div>
      )}
    </div>
  );
}

/** A concept's live specimen, untouchable: its lesson's scene, or its playground's when it has no lesson. */
export function SpecimenPlate({
  concept,
  className,
  still,
}: {
  concept: Pick<ExploreConceptItemDTO, 'slug' | 'title' | 'preview'>;
  className: string;
  still: boolean;
}) {
  if (hasLesson(concept.slug)) return <LessonPlate slug={concept.slug} title={concept.title} className={className} still={still} />;
  return (
    <SpecimenPreviewThumbnail
      rendererType={concept.preview.rendererType}
      props={concept.preview.props}
      title={concept.title}
      heightClass={className}
    />
  );
}
