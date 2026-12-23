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
HTMLFormElement.prototype.requestSubmit = function (submitter = null) {
  if (!this.noValidate && !submitter?.formNoValidate && !this.reportValidity()) return;
  const go = this.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter }));
  const method = submitter?.getAttribute('formmethod') ?? this.getAttribute('method');
  if (go && method?.toLowerCase() === 'dialog') this.closest('dialog')?.close(submitter?.value);
};`;

/** The page around a recipe. The base address keeps "#part" links inside the frame instead of loading the app in it. */
export function previewDocument(code: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="about:srcdoc">
<title>Preview</title>
<style>body { margin: 0; padding: 24px; background: #F7F7F2; color: #101010; font-family: system-ui, sans-serif; }</style>
<script>${FORMS}</script>
</head>
<body>
${code}
</body>
</html>`;
}

/** What the recipe's first line tells the learner to notice: "<!-- Title: note -->". */
export const recipeNote = (code: string): string =>
  (/^<!--[^\n]*?: (.+?) -->/.exec(code)?.[1] ?? '').replace(/^[a-z]/, (c) => c.toUpperCase());
