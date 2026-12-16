'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getProductsByIds } from '../api/products.api';
import { productsKeys } from './query-keys';
import type { Product } from './types';

export function useProductsByIds(ids: string[]) {
  return useQuery({
    queryKey: productsKeys.byIds(ids),
    queryFn: () => getProductsByIds(ids),
    enabled: ids.length > 0,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    select: (products: Product[]) => new Map(products.map((p) => [p.id, p])),
  });
}
