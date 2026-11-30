import {
  DEFAULT_SEARCH_FILTERS,
  PRICE_RANGE_IDS,
  SORT_OPTIONS,
} from '@/features/search/constants';
import type {
  PriceRangeId,
  RatingFilter,
  SearchFiltersState,
  SortOption,
} from '@/features/search/types';
import type { Locale } from '@/i18n/types';

export interface SearchUrlState {
  query: string;
  filters: SearchFiltersState;
}

const RATING_VALUES = ['all', '4', '3'] as const;

function isSortOption(value: string): value is SortOption {
  return (SORT_OPTIONS as readonly string[]).includes(value);
}

function isPriceRangeId(value: string): value is PriceRangeId {
  return (PRICE_RANGE_IDS as readonly string[]).includes(value);
}

function isRatingFilter(value: string): value is RatingFilter {
  return (RATING_VALUES as readonly string[]).includes(value);
}

function parseList(raw: string | null): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function readParam(
  params: URLSearchParams | { get: (key: string) => string | null },
  key: string,
): string | null {
  return params.get(key);
}

/** Parse search URL params into query + filters. Invalid values fall back to defaults. */
export function parseSearchParams(
  params: URLSearchParams | { get: (key: string) => string | null },
): SearchUrlState {
  const query = (readParam(params, 'q') ?? '').trim();

  const sortRaw = readParam(params, 'sort') ?? '';
  const priceRaw = readParam(params, 'price') ?? '';
  const ratingRaw = readParam(params, 'rating') ?? '';
  const stockRaw = readParam(params, 'stock');

  const filters: SearchFiltersState = {
    categories: parseList(readParam(params, 'cat')),
    brands: parseList(readParam(params, 'brand')),
    priceRange: isPriceRangeId(priceRaw) ? priceRaw : DEFAULT_SEARCH_FILTERS.priceRange,
    minRating: isRatingFilter(ratingRaw) ? ratingRaw : DEFAULT_SEARCH_FILTERS.minRating,
    inStockOnly: stockRaw === '1',
    sort: isSortOption(sortRaw) ? sortRaw : DEFAULT_SEARCH_FILTERS.sort,
  };

  return { query, filters };
}

/** Serialize query + filters into URLSearchParams (omits defaults). */
export function serializeSearchParams(state: SearchUrlState): URLSearchParams {
  const params = new URLSearchParams();
  const { query, filters } = state;

  if (query) {
    params.set('q', query);
  }
  if (filters.sort !== DEFAULT_SEARCH_FILTERS.sort) {
    params.set('sort', filters.sort);
  }
  if (filters.categories.length > 0) {
    params.set('cat', filters.categories.join(','));
  }
  if (filters.brands.length > 0) {
    params.set('brand', filters.brands.join(','));
  }
  if (filters.priceRange !== DEFAULT_SEARCH_FILTERS.priceRange) {
    params.set('price', filters.priceRange);
  }
  if (filters.minRating !== DEFAULT_SEARCH_FILTERS.minRating) {
    params.set('rating', filters.minRating);
  }
  if (filters.inStockOnly) {
    params.set('stock', '1');
  }

  return params;
}

export function buildSearchHref(
  locale: Locale,
  state: SearchUrlState | { query?: string; filters?: Partial<SearchFiltersState> },
): string {
  const query =
    'query' in state && typeof state.query === 'string'
      ? state.query.trim()
      : '';
  const filters: SearchFiltersState = {
    ...DEFAULT_SEARCH_FILTERS,
    ...('filters' in state && state.filters ? state.filters : {}),
  };

  const params = serializeSearchParams({ query, filters });
  const qs = params.toString();
  return qs ? `/${locale}/search?${qs}` : `/${locale}/search`;
}
