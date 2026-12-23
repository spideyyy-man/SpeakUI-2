import { useEffect } from 'react';

/** Names the browser tab. Pass undefined to leave it to the page inside. */
export function useTitle(title: string | undefined) {
  useEffect(() => {
    if (title) document.title = title === 'SpeakUI' ? 'SpeakUI — Learn to speak the language of UI' : `${title} · SpeakUI`;
  }, [title]);
}
