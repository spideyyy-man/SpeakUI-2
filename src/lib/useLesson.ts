import { useEffect, useState } from 'react';
import type { Lesson } from '@/lessons/types';
import { loadLesson, loadedLesson } from '@/lessons';

/** One concept's lesson: undefined while it loads, null when it has none, 'failed' when it could not be fetched. */
export function useLesson(slug: string | undefined): Lesson | null | undefined | 'failed' {
  const [settled, setSettled] = useState<{ slug: string; failed: boolean } | null>(null);

  useEffect(() => {
    if (!slug || loadedLesson(slug) !== undefined) return;
    let alive = true;
    const settle = (failed: boolean) => alive && setSettled({ slug, failed });
    loadLesson(slug).then(
      () => settle(false),
      () => settle(true)
    );
    return () => {
      alive = false;
    };
  }, [slug]);

  const lesson = slug ? loadedLesson(slug) : undefined;
  return lesson === undefined && settled?.failed && settled.slug === slug ? 'failed' : lesson;
}
