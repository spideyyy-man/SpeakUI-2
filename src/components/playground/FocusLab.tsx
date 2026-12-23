import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Check, CheckCheck, X } from 'lucide-react';
import type { ConceptDetailDTO, ProgressStatus } from '@shared/types';
import { MOTION_TOKENS } from '@/lib/motion';
import { ConceptRenderer } from './ConceptRenderer';

/**
 * A word in free play: the specimen fills the screen, controls dock beside it
 * (a sheet under it on phones) and the answer stays in reach at the bottom.
 */
export function FocusLab({
  concept,
  heading = 'Free play',
  reducedMotion,
  initialVariationSlug,
  onClose,
  onAnswer,
  submitting = null,
  error = null,
}: {
  concept: ConceptDetailDTO;
  heading?: string;
  reducedMotion: boolean;
  initialVariationSlug?: string;
  onClose: () => void;
  /** Omit when the concept is already filed: no answer bar is shown. */
  onAnswer?: (action: ProgressStatus) => void;
  submitting?: ProgressStatus | null;
  error?: string | null;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const root = document.getElementById('root');
    const html = document.documentElement;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = html.style.overflow;
    // The page behind is inert, so focus and screen readers stay in here.
    root?.setAttribute('inert', '');
    html.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Escape inside the specimen closes the specimen's own menus and dialogs. The path is checked, not
      // target.closest(): the specimen's handler may already have removed the focused element from the page.
      if (e.composedPath().some((n) => n instanceof Element && n.hasAttribute('data-specimen-stage'))) return;
      onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      root?.removeAttribute('inert');
      html.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, []);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-lab-title"
      data-testid="focus-lab"
      data-theme="light"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
      transition={MOTION_TOKENS.settle}
      className="fixed inset-0 z-[70] flex flex-col bg-[var(--bg-canvas)] text-[#101010]"
    >
      <header className="shrink-0 flex items-center gap-3 sm:gap-4 px-3 sm:px-5 py-2 min-h-[60px] border-b-2 border-[#101010]">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close full screen"
          className="shrink-0 inline-flex items-center gap-2 px-3 min-h-[44px] min-w-[44px] justify-center border-2 border-[#101010] text-sm font-semibold hover:bg-[#F5E642] transition-colors"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Close</span>
        </button>
        <div className="min-w-0">
          <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[#333333]">
            {heading}
          </p>
          <h2
            id="focus-lab-title"
            className="m-0 font-display font-bold text-xl sm:text-2xl leading-tight tracking-[-0.02em] truncate"
          >
            {concept.title}
          </h2>
        </div>
        <p className="hidden xl:block ml-auto m-0 max-w-[44ch] text-sm italic truncate">
          “{concept.plainIntent}”
        </p>
      </header>

      <div className="flex-1 min-h-0">
        <ConceptRenderer
          concept={concept}
          mode="focus"
          reducedMotion={reducedMotion}
          initialVariationSlug={initialVariationSlug}
        />
      </div>

      {onAnswer && (
      <footer className="shrink-0 border-t-2 border-[#101010] bg-[#F7F7F2] px-3 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        {error ? (
          <p role="alert" className="m-0 flex items-center gap-2 text-sm font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </p>
        ) : (
          <p className="hidden sm:block m-0 font-display text-lg font-bold leading-tight">
            Was this word new to you?
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5 sm:flex shrink-0">
          <button
            type="button"
            data-testid="focus-btn-already-knew"
            disabled={submitting !== null}
            onClick={() => onAnswer('already_known')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 border-2 border-[#101010] text-sm sm:text-base font-semibold hover:bg-[#E8E8E2] transition-colors disabled:opacity-60 min-h-[52px]"
          >
            <CheckCheck className="w-5 h-5" />
            {submitting === 'already_known' ? 'Saving…' : 'Already knew it'}
          </button>
          <button
            type="button"
            data-testid="focus-btn-learned-it"
            disabled={submitting !== null}
            onClick={() => onAnswer('learned')}
            className="group inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#101010] text-[#F7F7F2] border-2 border-[#101010] text-sm sm:text-base font-semibold hover:bg-[#F5E642] hover:text-[#101010] transition-colors disabled:opacity-60 min-h-[52px]"
          >
            <Check className="w-5 h-5 text-[#F5E642] group-hover:text-[#101010]" />
            {submitting === 'learned' ? 'Saving…' : 'Learned it'}
          </button>
        </div>
      </footer>
      )}
    </motion.div>,
    document.body
  );
}
