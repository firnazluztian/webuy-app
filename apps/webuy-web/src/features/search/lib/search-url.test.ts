import { describe, expect, it } from 'vitest';
import { DEFAULT_SEARCH_FILTERS } from '@/features/search/constants';
import {
  buildSearchHref,
  parseSearchParams,
  serializeSearchParams,
} from '@/features/search/lib/search-url';

describe('search-url', () => {
  it('round-trips query and non-default filters', () => {
    const state = {
      query: 'laptop',
      filters: {
        ...DEFAULT_SEARCH_FILTERS,
        categories: ['laptops', 'smartphones'],
        brands: ['Apple'],
        priceRange: '50-100' as const,
        minRating: '4' as const,
        inStockOnly: true,
        sort: 'price-asc' as const,
      },
    };

    const params = serializeSearchParams(state);
    expect(params.get('q')).toBe('laptop');
    expect(params.get('cat')).toBe('laptops,smartphones');
    expect(params.get('brand')).toBe('Apple');
    expect(params.get('price')).toBe('50-100');
    expect(params.get('rating')).toBe('4');
    expect(params.get('stock')).toBe('1');
    expect(params.get('sort')).toBe('price-asc');

    expect(parseSearchParams(params)).toEqual(state);
  });

  it('omits default filter values from the query string', () => {
    const params = serializeSearchParams({
      query: '',
      filters: { ...DEFAULT_SEARCH_FILTERS },
    });
    expect(params.toString()).toBe('');
  });

  it('falls back to defaults for invalid params', () => {
    const params = new URLSearchParams(
      'q=bag&sort=nope&price=xyz&rating=9&stock=yes&cat=a,,b&brand=',
    );
    expect(parseSearchParams(params)).toEqual({
      query: 'bag',
      filters: {
        ...DEFAULT_SEARCH_FILTERS,
        categories: ['a', 'b'],
        brands: [],
      },
    });
  });

  it('builds locale-prefixed search hrefs', () => {
    expect(buildSearchHref('en', { query: 'phones' })).toBe(
      '/en/search?q=phones',
    );
    expect(
      buildSearchHref('ko', {
        query: '뷰티',
        filters: { sort: 'price-asc', priceRange: 'under-50' },
      }),
    ).toBe('/ko/search?q=%EB%B7%B0%ED%8B%B0&sort=price-asc&price=under-50');
    expect(buildSearchHref('id', {})).toBe('/id/search');
  });
});
