import type { ExploreConceptItemDTO, ExploreResponseDTO } from '@shared/types';
import { apiFetch } from '@/lib/api';

/** Every published concept with the person's own progress on it, most everyday first. */
export async function fetchCatalogue(): Promise<ExploreConceptItemDTO[]> {
  const page = (n: number) => apiFetch<ExploreResponseDTO>(`/api/explore?sort=importance&pageSize=500&page=${n}`);
  const first = await page(1);
  const rest = await Promise.all(Array.from({ length: first.pagination.totalPages - 1 }, (_, i) => page(i + 2)));
  return [first, ...rest].flatMap((r) => r.items);
}
