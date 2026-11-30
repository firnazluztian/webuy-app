'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  applySearchFilters,
  collectSearchFacets,
  countActiveSearchFilters,
} from '@/features/search/lib/filter-products';
import {
  parseSearchParams,
  serializeSearchParams,
} from '@/features/search/lib/search-url';
import { DEFAULT_SEARCH_FILTERS } from '@/features/search/constants';
import type { SearchFiltersState } from '@/features/search/types';
import type { Product } from '@/lib/schemas';

export function useSearchFilters(products: Product[] | undefined) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { query, filters } = parseSearchParams(searchParams);

  const source = products ?? [];
  const facets = collectSearchFacets(source);
  const results = applySearchFilters(source, filters);
  const activeCount = countActiveSearchFilters(filters);

  const writeFilters = (next: SearchFiltersState) => {
    const params = serializeSearchParams({ query, filters: next });
    const qs = params.toString();
    const href = qs ? `${pathname}?${qs}` : pathname;
    router.replace(href, { scroll: false });
  };

  const clearFilters = () => {
    writeFilters({
      ...DEFAULT_SEARCH_FILTERS,
      sort: filters.sort,
    });
  };

  const patchFilters = (patch: Partial<SearchFiltersState>) => {
    writeFilters({ ...filters, ...patch });
  };

  const setFilters = (next: SearchFiltersState) => {
    writeFilters(next);
  };

  return {
    filters,
    facets,
    results,
    activeCount,
    clearFilters,
    patchFilters,
    setFilters,
  };
}
