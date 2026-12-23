import { Suspense, lazy, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ChunkBoundary } from '@/components/layout/ChunkBoundary';

const CodeBench = lazy(() => import('@/components/learn/CodeBench'));

/** The code bench under a lesson. It keeps quiet until the idea is named, because the code would give the name away. */
export function CodeSection({ slug, title, named }: { slug: string; title: string; named: boolean }) {
  const [asked, setAsked] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} tabIndex={-1} className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 focus:outline-none">
      {named || asked ? (
        <ChunkBoundary resetKey={slug} what="The code">
          <Suspense fallback={<div role="status" aria-label="Opening the bench" className="h-[680px] bg-[var(--bg-surface)]" />}>
            <CodeBench slug={slug} title={title} />
          </Suspense>
        </ChunkBoundary>
      ) : (
        <div className="pt-6 border-t-2 border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="m-0 text-base text-[var(--ink-secondary)]">Working code for this opens here once you know its name.</p>
          <button
            type="button"
            data-testid="show-code"
            onClick={() => {
              setAsked(true);
              root.current?.focus({ preventScroll: true }); // the button is about to go
            }}
            className="inline-flex items-center gap-2 min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
          >
            <ArrowDown className="w-4 h-4" />
            Go straight to the code
          </button>
        </div>
      )}
    </div>
  );
}
