import { Link } from 'react-router-dom';

const SECTIONS: Array<[string, string[]]> = [
  [
    'What this is',
    [
      'SpeakUI teaches the names of things you already see every day on screens: components, motion, visual effects and layout. Each lesson lets you use the idea first, then tells you what it is called and how to ask for it.',
      'Learn one a day or ten at once. There are no streaks, and nothing is lost when you stay away.',
    ],
  ],
  [
    'What is kept, and where',
    [
      'Without an account, the words you have learned, your practice, your settings and any code you change are kept in this browser only. We have no copy. Clearing this site’s data deletes them, so download a copy from Settings if they matter to you.',
      'There are no adverts and no visitor tracking.',
    ],
  ],
  [
    'Who else sees your visit',
    [
      'The site is hosted by Vercel and its typefaces come from Google Fonts. Like any web server, both receive your IP address and browser type when a page loads.',
    ],
  ],
];

export function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-12">
      <h1 className="m-0 font-display font-bold text-4xl sm:text-6xl leading-[0.95] tracking-[-0.04em]">About SpeakUI</h1>
      {SECTIONS.map(([heading, paragraphs]) => (
        <section key={heading} className="pt-5 border-t-2 border-[var(--border-strong)] space-y-3">
          <h2 className="m-0 font-display text-2xl font-bold">{heading}</h2>
          {paragraphs.map((text) => (
            <p key={text} className="m-0 text-lg leading-relaxed max-w-[60ch]">{text}</p>
          ))}
        </section>
      ))}
      <p className="m-0 flex flex-wrap gap-x-8 gap-y-2 text-base font-semibold">
        <Link to="/explore" className="inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-2">Browse every lesson</Link>
        <Link to="/settings" className="inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-2">Download your words</Link>
      </p>
    </div>
  );
}
