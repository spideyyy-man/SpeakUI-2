/** The frame a recipe runs in gets scripts and nothing else: never add allow-same-origin. */
export const PREVIEW_SANDBOX = 'allow-scripts';

const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; media-src blob:";

/**
 * A frame without allow-forms never fires "submit", so a form's own handler would look broken here but work once copied.
 * This fires it for the recipe instead; nothing is ever sent.
 */
const FORMS = `
addEventListener('click', (e) => {
  const b = e.target.closest?.('button, input');
  if (e.defaultPrevented || !b?.form || !/^(submit|image)$/.test(b.type)) return;
  e.preventDefault();
  b.form.requestSubmit(b);
});
addEventListener('keydown', (e) => {
  // Enter in a form without a submit button: the browser would submit it, and here nothing does.
  const f = e.target.form;
  if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented || !f || !e.target.matches('input')) return;
  if (f.querySelector('button:not([type]), [type=submit], [type=image]')) return;
  e.preventDefault();
  f.requestSubmit();
});
HTMLFormElement.prototype.requestSubmit = function (submitter = null) {
  if (!this.noValidate && !submitter?.formNoValidate && !this.reportValidity()) return;
  const go = this.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter }));
  const method = submitter?.getAttribute('formmethod') ?? this.getAttribute('method');
  if (go && method?.toLowerCase() === 'dialog') this.closest('dialog')?.close(submitter?.value);
};`;

/** Tells the page that shows the preview when a script in it fails. The line counts from the top of the whole frame. */
const REPORT = `
addEventListener('error', (e) => {
  if (e.lineno) parent.postMessage({ recipeError: String(e.message), line: e.lineno }, '*');
});`;

/**
 * The code as it is shown and copied: its script in a block of its own, so two recipes on one page can both have a "list".
 * The brace stays on the first line, so line numbers in errors still match the editor.
 */
export const isolated = (code: string): string =>
  code.replace(/<script>([\s\S]*?)<\/script>/g, (_, script: string) => `<script>{${script}\n}</script>`);

/** The page around a recipe. The base address keeps "#part" links inside the frame instead of loading the app in it. */
const HEAD = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="about:srcdoc">
<title>Preview</title>
<style>body { margin: 0; padding: 24px; background: #F7F7F2; color: #101010; font-family: system-ui, sans-serif; }</style>
<script>${REPORT}${FORMS}</script>
</head>
<body>
`;

export const previewDocument = (code: string): string => `${HEAD}${isolated(code)}\n</body>\n</html>`;

/** A message from the preview as one line to read, or null when it is not an error report. The code in there may send anything. */
export function previewError(data: unknown): string | null {
  const { recipeError, line } = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>;
  if (typeof recipeError !== 'string' || typeof line !== 'number') return null;
  const inCode = line - (HEAD.split('\n').length - 1);
  const message = recipeError.replace(/^Uncaught /, '').slice(0, 200);
  return inCode > 0 ? `Line ${inCode}: ${message}` : message;
}

/** What the recipe's first line tells the learner to notice: "<!-- Title: note -->". */
export const recipeNote = (code: string): string =>
  (/^<!--[^\n]*?: (.+?) -->/.exec(code)?.[1] ?? '').replace(/^[a-z]/, (c) => c.toUpperCase());
