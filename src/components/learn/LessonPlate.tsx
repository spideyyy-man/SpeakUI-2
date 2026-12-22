import { useEffect, useRef, useState } from 'react';
import { ThumbnailErrorBoundary } from '@/components/playground/SpecimenCanvas';
import type { Lesson } from '@/lessons/types';

const noop = () => {};
/** The size a lesson's stage is laid out at (its desktop stage) before it is shrunk to fit inside the plate. */
const SCENE = { w: 760, h: 560 };

/** The lesson's opening scene, shrunk onto the plate: the same specimen the concept opens with, untouchable. */
export function LessonPlate({ lesson, className, title, still }: { lesson: Lesson; className: string; title: string; still: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  // Lay the scene out only once the plate nears the screen, then keep it fitted to the plate's size.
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
  const Stage = lesson.Stage;
  return (
    <div
      ref={host}
      aria-hidden="true"
      inert
      className={`relative w-full overflow-hidden bg-[#101010] text-[#F7F7F2] pointer-events-none select-none ${className}`}
    >
      {box && scale > 0 && (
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
            <Stage beat={lesson.beats[0]?.id ?? ''} done={noop} showMe={0} reducedMotion={still} />
          </ThumbnailErrorBoundary>
        </div>
      )}
    </div>
  );
}
