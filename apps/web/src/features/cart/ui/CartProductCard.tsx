'use client';

import type { Product } from '@/entities/product/model/types';
import { ProductCard } from '@/entities/product/ui/ProductCard';
import { useAddToCart } from '../model/use-add-to-cart';

export function CartProductCard({ product, sizes }: { product: Product; sizes?: string }) {
  const addToCart = useAddToCart();
  return <ProductCard product={product} onAdd={addToCart} sizes={sizes} />;
}
