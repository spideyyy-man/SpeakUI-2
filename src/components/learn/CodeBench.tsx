import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { PREVIEW_SANDBOX, isolated, previewDocument, previewError, recipeNote } from '@/lib/recipePreview';
import { loadRecipe } from '@/lib/recipes';
import { readStored, writeStored } from '@/lib/storage';

const PREVIEW_DELAY = 350;
const actionBtn =
  'inline-flex items-center justify-center gap-2 px-3.5 min-h-[44px] text-sm font-semibold transition-colors disabled:opacity-60';

/** The lesson's idea as code to take away: edit it, see it run, copy it. Shows nothing for a concept without a recipe. */
export default function CodeBench({ slug, title }: { slug: string; title: string }) {
  const id = useId();
  const storageKey = `speakui_code_${slug}`;
  const [state, setState] = useState<'loading' | 'ready' | 'none' | 'failed'>('loading');
  const [source, setSource] = useState('');
  const [code, setCode] = useState('');
  const [shown, setShown] = useState('');
  const [phone, setPhone] = useState(false);
  const [kept, setKept] = useState(true);
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState('');
  // Changes from an earlier visit wait for a press: a loop that never ends would otherwise freeze every visit.
  const [held, setHeld] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let alive = true;
    setState('loading');
    loadRecipe(slug).then(
      (recipe) => {
        if (!alive) return;
        if (recipe === null) return setState('none');
        const mine = readStored(storageKey) ?? recipe;
        setSource(recipe);
        setCode(mine);
        setShown(mine);
        setHeld(mine !== recipe);
        setState('ready');
      },
      () => alive && setState('failed')
    );
    return () => {
      alive = false;
    };
  }, [slug, storageKey]);

  // The preview restarts from scratch on every change, so it waits for a pause in the typing.
  useEffect(() => {
    const timer = window.setTimeout(() => setShown(code), PREVIEW_DELAY);
    return () => window.clearTimeout(timer);
  }, [code]);

  // Before the new frame can run, so its first error is heard.
  useLayoutEffect(() => {
    setProblem('');
    const listen = (e: MessageEvent) => {
      const found = e.source !== null && e.source === frame.current?.contentWindow ? previewError(e.data) : null;
      if (found) setProblem((first) => first || found); // later errors mostly follow from the first
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [shown]);

  if (state === 'none') return null;

  const edit = (next: string) => {
    setCode(next);
    setHeld(false);
    setNote('');
    setKept(writeStored(storageKey, next === source ? null : next));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(isolated(code));
      setNote('Copied');
    } catch {
      setNote('Copying was blocked by the browser. Select the code and copy it by hand.');
    }
  };

  const edited = code !== source;

  return (
    <section id="take-the-code" tabIndex={-1} data-testid="code-bench" aria-labelledby={`${id}-title`} className="scroll-mt-4 space-y-5 focus:outline-none">
      <div className="pt-6 border-t-2 border-[var(--border-strong)] grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-3 items-end">
        <h2
          id={`${id}-title`}
          style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}
          className="lg:col-span-5 font-display font-bold leading-[0.98] tracking-[-0.035em]"
        >
          Take the code
        </h2>
        <p className="lg:col-span-7 m-0 text-base text-[var(--ink-secondary)] leading-relaxed max-w-[62ch]">
          {(state === 'ready' && recipeNote(source)) || 'Plain HTML, CSS and JavaScript. Change it here, then paste it into your project.'}
        </p>
      </div>

      {state === 'failed' ? (
        <div role="alert" className="py-8 flex flex-wrap items-center gap-4">
          <p className="m-0">The code didn’t arrive. You may be offline, or SpeakUI was just updated.</p>
          <button type="button" onClick={() => window.location.reload()} className={`${actionBtn} border-2 border-[var(--border-strong)]`}>
            <RotateCcw className="w-4 h-4" />
            Reload
          </button>
        </div>
      ) : state === 'loading' ? (
        <div role="status" aria-label="Fetching the code" className="h-[560px] bg-[var(--bg-surface)] animate-pulse motion-reduce:animate-none" />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 border-2 border-[var(--border-strong)]">
          <div className="flex flex-col min-w-0 bg-[#101010] text-[#F7F7F2]">
            <div className="flex flex-wrap items-center justify-between gap-x-4 px-3 sm:px-4 py-1.5 border-b border-[#383834]">
              <label htmlFor={`${id}-code`} className="text-sm font-semibold">
                The code{edited && <span className="font-normal text-[#A5A59D]"> · your version</span>}
              </label>
              <div className="flex items-center">
                <button
                  type="button"
                  disabled={!edited}
                  onClick={() => {
                    edit(source);
                    setNote('Back to the original');
                  }}
                  className={`${actionBtn} hover:text-[#F5E642]`}
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset code
                </button>
                <button type="button" data-testid="code-copy" onClick={() => void copy()} className={`${actionBtn} bg-[#F5E642] text-[#101010] hover:bg-[#F7F7F2]`}>
                  {note === 'Copied' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  Copy code
                </button>
              </div>
            </div>
            <textarea
              id={`${id}-code`}
              data-testid="code-editor"
              value={code}
              onChange={(e) => edit(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              aria-describedby={`${id}-help`}
              className="block w-full h-[320px] sm:h-[420px] xl:h-auto xl:flex-1 xl:min-h-[520px] resize-none p-4 bg-transparent font-mono text-base sm:text-[13px] leading-relaxed caret-[#F5E642] focus-visible:outline-[#F5E642] focus-visible:-outline-offset-2 focus-visible:shadow-none"
            />
            <p role="status" data-testid="code-problem" className="m-0 px-4 text-sm break-words">
              {problem && <span className="block py-3 border-t border-[#383834] text-[#F5E642]">Script error. {problem}</span>}
            </p>
          </div>

          <div className="flex flex-col min-w-0 border-t-2 xl:border-t-0 xl:border-l-2 border-[var(--border-strong)]">
            <div className="flex items-center justify-between gap-4 px-3 sm:px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <span className="text-sm font-semibold">Running</span>
              <div role="group" aria-label="Preview width" className="inline-flex">
                {[true, false].map((isPhone) => (
                  <button
                    key={String(isPhone)}
                    type="button"
                    aria-pressed={phone === isPhone}
                    onClick={() => setPhone(isPhone)}
                    className={`px-3.5 min-h-[44px] text-sm font-semibold transition-colors ${
                      phone === isPhone ? 'bg-[#F5E642] text-[#101010]' : 'text-[var(--text-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {isPhone ? 'Phone' : 'Full'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-1 bg-[var(--bg-surface)]">
              {/* A fresh frame per version: rewriting srcDoc in place would add a step to the Back button. */}
              {held ? (
                <div className="m-auto p-6 min-h-[520px] flex flex-col items-center justify-center gap-4 text-center">
                  <p className="m-0 text-base max-w-[34ch]">This is your own version from an earlier visit.</p>
                  <button
                    type="button"
                    data-testid="run-kept-code"
                    onClick={() => setHeld(false)}
                    className={`${actionBtn} bg-[#101010] text-[#F7F7F2] border-2 border-[#101010] hover:bg-[#F5E642] hover:text-[#101010]`}
                  >
                    Run it
                  </button>
                </div>
              ) : (
              <iframe
                ref={frame}
                key={shown}
                title={`${title}, running`}
                data-testid="code-preview"
                sandbox={PREVIEW_SANDBOX}
                srcDoc={previewDocument(shown)}
                className={`block mx-auto h-[520px] xl:h-auto xl:min-h-[520px] border-0 bg-[#F7F7F2] transition-[width] duration-300 motion-reduce:transition-none ${
                  phone ? 'w-full max-w-[360px]' : 'w-full'
                }`}
              />
              )}
            </div>
          </div>
        </div>
      )}

      {state === 'ready' && (
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-[var(--text-secondary)]">
          <p id={`${id}-help`} className="m-0">
            {kept ? 'Your changes stay in this browser.' : 'This browser won’t store your changes, so copy them before you leave.'}
          </p>
          <p role="status" className="m-0 font-semibold text-[var(--ink-primary)]">
            {note}
          </p>
        </div>
      )}
    </section>
  );
}
