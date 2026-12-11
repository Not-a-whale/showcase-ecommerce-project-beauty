import 'server-only';

import { publicFetch } from '@/shared/api/public-fetch';
import {
  buildProductsPath,
  buildRelatedPath,
  PRODUCTS_TAG,
  productTag,
} from './products.path';
import type { Product, ProductsPage, ProductsQuery } from '../model/types';

export function getProductsServer(
  query: ProductsQuery,
): Promise<ProductsPage> {
  return publicFetch<ProductsPage>(buildProductsPath(query), {
    revalidate: 60,
    tags: [PRODUCTS_TAG],
  });
}

export function getProductServer(id: string): Promise<Product> {
  return publicFetch<Product>(`/products/${id}`, {
    revalidate: 300,
    tags: [PRODUCTS_TAG, productTag(id)],
  });
}

export function getRelatedServer(id: string, limit = 8): Promise<Product[]> {
  return publicFetch<Product[]>(buildRelatedPath(id, limit), {
    revalidate: 300,
    tags: [PRODUCTS_TAG, productTag(id)],
  });
}
