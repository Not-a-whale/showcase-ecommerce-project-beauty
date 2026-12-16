'use client';

import { useMemo } from 'react';
import { useCartStore } from '@/entities/cart/model/cart.store';
import type { Product } from '@/entities/product/model/types';
import { useProductsByIds } from '@/entities/product/model/use-products-by-ids';

export type CartLineState =
  | { kind: 'loading'; id: string; qty: number }
  | { kind: 'unavailable'; id: string; qty: number; product: Product | null }
  | { kind: 'ready'; id: string; qty: number; product: Product };

export function useCartLines() {
  const items = useCartStore((state) => state.items);
  const ids = useMemo(() => Object.keys(items), [items]);
  const query = useProductsByIds(ids);
  const { data: products, isPending, isPlaceholderData, isFetching } = query;

  const lines = useMemo<CartLineState[]>(() => {
    const settling = isPending || isPlaceholderData || isFetching;
    return ids.map((id) => {
      const qty = items[id];
      const product = products?.get(id);
      if (!product) {
        return settling ? { kind: 'loading', id, qty } : { kind: 'unavailable', id, qty, product: null };
      }
      if (product.stock <= 0) return { kind: 'unavailable', id, qty, product };
      return { kind: 'ready', id, qty, product };
    });
  }, [ids, items, products, isPending, isPlaceholderData, isFetching]);

  const subtotal = useMemo(
    () =>
      lines.reduce(
        (sum, line) =>
          line.kind === 'ready' ? sum + line.product.effectivePrice * Math.min(line.qty, line.product.stock) : sum,
        0,
      ),
    [lines],
  );

  return { lines, subtotal, isEmpty: ids.length === 0, query };
}
