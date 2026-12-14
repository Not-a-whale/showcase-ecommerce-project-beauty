import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getProductServer } from '@/entities/product/api/products.api.server';
import { ApiError } from '@/shared/api/errors';
import { Breadcrumbs, type BreadcrumbItem } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { ProductDetails } from '@/features/product/ui/ProductDetails';
import { ProductShare } from '@/features/product/ui/ProductShare';
import { RelatedProducts } from '@/features/product/ui/RelatedProducts';
import { RelatedProductsSkeleton } from '@/features/product/ui/RelatedProductsSkeleton';

export const revalidate = 300;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100';

type ProductPageParams = Promise<{ id: string }>;

function getProduct(id: string) {
  return getProductServer(id).catch((err) => {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) notFound();
    throw err;
  });
}

export async function generateMetadata({
  params,
}: {
  params: ProductPageParams;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  const image = product.images?.[0] ?? product.imageUrl ?? undefined;

  return {
    title: `${product.name} — Beauty`,
    description: product.description?.slice(0, 160),
    openGraph: {
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: ProductPageParams;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  const effectivePrice = product.effectivePrice ?? product.price;
  const images = product.images?.length
    ? product.images
    : product.imageUrl
      ? [product.imageUrl]
      : [];

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Collection', href: '/collection#catalog' },
    ...(product.category
      ? [{ label: product.category.name, href: `/collection?category=${product.category.slug}#catalog` }]
      : []),
    { label: product.name },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? undefined,
    image: images.length ? images.map((img) => `${SITE_URL}${img}`) : undefined,
    offers: {
      '@type': 'Offer',
      price: effectivePrice,
      priceCurrency: 'EUR',
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={breadcrumbs} variant="page" />
      <ProductDetails product={product} />
      <ProductShare url={`${SITE_URL}/product/${product.id}`} title={product.name} />
      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProducts productId={product.id} categorySlug={product.category?.slug} />
      </Suspense>
    </>
  );
}
