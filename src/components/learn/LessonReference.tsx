import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Check, Copy } from 'lucide-react';
import type { ConceptDetailDTO } from '@shared/types';
import type { Lesson } from '@/lessons/types';
import { confusedWith } from '@/lib/confusable';
import { PATHS } from '@/lib/paths';

const link = 'font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642] hover:decoration-[var(--ink-primary)]';

/** The library writes code between backticks. */
const withCode = (text: string) =>
  text.split('`').map((part, i) => (i % 2 ? <code key={i} className="font-mono text-[0.9em]">{part}</code> : part));

/** Copies one prompt and says what happened next to it. */
function CopyPrompt({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'blocked'>('idle');
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={() =>
          void Promise.resolve()
            .then(() => navigator.clipboard.writeText(text))
            .then(
              () => setState('copied'),
              () => setState('blocked')
            )
        }
        className="inline-flex items-center gap-2 px-3 min-h-[44px] text-sm font-semibold border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] transition-colors"
      >
        {state === 'copied' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        Copy<span className="sr-only"> {label}</span>
      </button>
      <span role="status" className="text-sm">
        {state === 'copied' ? 'Copied' : state === 'blocked' ? 'Copying was blocked. Select the text instead.' : ''}
      </span>
    </div>
  );
}

/**
 * The lesson's entry to look things up in: what it is, when to use it, what it gets mixed up with.
 * Like the code, it waits until the idea is named, or until someone asks for it.
 */
export function LessonReference({ concept, lesson, named }: { concept: ConceptDetailDTO; lesson: Lesson; named: boolean }) {
  const [asked, setAsked] = useState(false);
  const root = useRef<HTMLElement>(null);
  const mixedUp = confusedWith(concept.slug);
  const paths = PATHS.filter((p) => p.stops.some((s) => s.slug === concept.slug));

  return (
    <section
      ref={root}
      id="look-it-up"
      tabIndex={-1}
      aria-label="Look it up"
      data-testid="lesson-reference"
      className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 pt-10 sm:pt-16 focus:outline-none"
    >
      {!named && !asked ? (
        <div className="pt-6 border-t-2 border-[var(--border-strong)] flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="m-0 text-base text-[var(--ink-secondary)]">In a hurry? The definition is here too, but it gives the name away.</p>
          <button
            type="button"
            data-testid="show-reference"
            onClick={() => {
              setAsked(true);
              root.current?.focus({ preventScroll: true }); // the button is about to go
            }}
            className="inline-flex items-center gap-2 min-h-[44px] text-base font-semibold underline underline-offset-4 decoration-2 decoration-[#F5E642]"
          >
            <ArrowDown className="w-4 h-4" />
            Go straight to the definition
          </button>
        </div>
      ) : (
        <div className="pt-6 border-t-2 border-[var(--border-strong)] grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2 className="m-0 font-display text-3xl sm:text-4xl font-bold leading-[1] tracking-[-0.03em]">{concept.title}</h2>
              <p className="m-0 text-lg leading-relaxed max-w-[52ch]">{concept.shortDescription}</p>
              <p className="m-0 text-sm text-[var(--text-secondary)]">Also called {lesson.name.alsoCalled.join(', ')}.</p>
            </div>
            {[
              ['How it works', concept.fullExplanation],
              ['When to use it', concept.usageContext],
            ].map(([heading, body]) => (
              <div key={heading} className="space-y-1.5">
                <h3 className="m-0 font-display text-lg font-bold">{heading}</h3>
                <p className="m-0 text-base leading-relaxed text-[var(--ink-secondary)] max-w-[60ch]">{withCode(body ?? '')}</p>
              </div>
            ))}
            <div className="space-y-2">
              <h3 className="m-0 font-display text-lg font-bold">Ask an AI for it</h3>
              <p className="m-0 p-4 bg-[var(--bg-surface)] font-mono text-sm leading-relaxed">{lesson.prompt}</p>
              <CopyPrompt text={lesson.prompt} label="the prompt" />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-10">
            {mixedUp.length > 0 && (
              <div>
                <h3 className="m-0 pb-3 border-b-2 border-[var(--border-strong)] font-display text-xl font-bold">Easily confused with</h3>
                <dl className="m-0">
                  {mixedUp.map((w) => (
                    <div key={w.slug} className="py-4 border-b border-[var(--border-subtle)] space-y-1">
                      <dt>
                        <Link to={`/concept/${w.slug}`} className={`inline-flex items-center min-h-[28px] text-lg ${link}`}>
                          {w.title}
                        </Link>
                      </dt>
                      <dd className="m-0 text-base leading-relaxed text-[var(--ink-secondary)] max-w-[62ch]">{w.difference}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {concept.vocabulary.length > 0 && (
              <div>
                <h3 className="m-0 pb-3 border-b-2 border-[var(--border-strong)] font-display text-xl font-bold">Words that come with it</h3>
                <dl className="m-0">
                  {concept.vocabulary.map((v) => (
                    <div key={v.term} className="py-4 border-b border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-[minmax(0,12rem)_1fr] gap-x-6 gap-y-1">
                      <dt className="font-semibold">{v.term}</dt>
                      <dd className="m-0 text-base leading-relaxed text-[var(--ink-secondary)] max-w-[62ch]">{v.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {paths.length > 0 && (
              <p className="m-0 text-base">
                On the path{paths.length > 1 ? 's' : ''}{' '}
                {paths.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 && ', '}
                    <Link to={`/paths/${p.id}`} className={link}>
                      {p.title}
                    </Link>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
