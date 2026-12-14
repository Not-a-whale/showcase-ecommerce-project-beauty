import { getRelatedServer } from '@/entities/product/api/products.api.server';
import { ProductCarousel } from '@/features/catalog/ui/ProductCarousel';

interface RelatedProductsProps {
  productId: string;
  categorySlug?: string;
}

export async function RelatedProducts({ productId, categorySlug }: RelatedProductsProps) {
  const products = await getRelatedServer(productId);

  if (products.length === 0) return null;

  const href = categorySlug ? `/collection?category=${categorySlug}` : '/collection';

  return (
    <ProductCarousel
      products={products}
      title="You may also like"
      href={href}
      autoplay={false}
    />
  );
}
