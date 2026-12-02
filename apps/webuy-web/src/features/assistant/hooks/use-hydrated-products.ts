'use client';

import { useQueries } from '@tanstack/react-query';
import { fetchProduct } from '@/lib/client-api';
import { queryKeys, staleTimes } from '@/lib/query-keys';
import type { Product } from '@/lib/schemas';

export type HydratedProduct =
  | { id: number; status: 'pending' }
  | { id: number; status: 'error' }
  | { id: number; status: 'ready'; product: Product };

/**
 * Resolves catalog ids supplied by the model into real products.
 * Shares the product detail cache, so repeated ids never refetch.
 */
export function useHydratedProducts(ids: number[]): HydratedProduct[] {
  const queries = useQueries({
    queries: ids.map((id) => ({
      queryKey: queryKeys.products.detail(String(id)),
      queryFn: () => fetchProduct(id),
      staleTime: staleTimes.products,
    })),
  });

  return ids.map((id, index): HydratedProduct => {
    const query = queries[index];
    if (query?.data) {
      return { id, status: 'ready', product: query.data };
    }
    if (query?.isError) {
      return { id, status: 'error' };
    }
    return { id, status: 'pending' };
  });
}
