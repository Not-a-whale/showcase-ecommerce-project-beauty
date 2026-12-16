import { apiFetch } from '@/shared/api/fetch-client';
import { buildProductsPath } from './products.path';
import type { Product, ProductsPage, ProductsQuery } from '../model/types';

export function getProductsClient(
  query: ProductsQuery,
): Promise<ProductsPage> {
  return apiFetch<ProductsPage>(buildProductsPath(query));
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const page = await apiFetch<ProductsPage>(buildProductsPath({ ids }));
  return page.items;
}
