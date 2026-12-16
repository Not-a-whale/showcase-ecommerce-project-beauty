import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getProductsServer } from '@/entities/product/api/products.api.server';
import { HeroSlider } from '@/features/home/ui/HeroSlider';
import { Highlights } from '@/features/home/ui/Highlights/Highlights';
import { ProductCarousel } from '@/features/catalog/ui/ProductCarousel';
import { ProductCarouselSkeleton } from '@/features/catalog/ui/ProductCarouselSkeleton';
import { ParallaxBanner } from '@/features/home/ui/ParallaxBanner/ParallaxBanner';
import { GiftCard } from '@/features/gift-card/ui/GiftCard';
import { Favorites } from '@/features/home/ui/Favorites/Favorites';
import { BlogPreview } from '@/features/home/ui/BlogPreview/BlogPreview';
import { Video } from '@/features/home/ui/Video/Video';
import { InPress } from '@/features/home/ui/InPress/InPress';
import { Community } from '@/features/home/ui/Community/Community';
import { Benefits } from '@/features/home/ui/Benefits/Benefits';
import { NewsletterForm } from '@/features/newsletter/ui/NewsletterForm';

export const revalidate = 300;

const DESCRIPTION = 'Clean, modern beauty and skincare — shop our curated collection.';

async function JustDropped() {
  const { items } = await getProductsServer({ sort: 'newest', limit: 8 });
  return <ProductCarousel products={items} title="Just dropped" href="/collection?sort=newest" />;
}

async function SkincareSuperSellers() {
  const { items } = await getProductsServer({
    category: 'skin-care',
    sort: 'popular',
    limit: 8,
  });
  return (
    <ProductCarousel
      products={items}
      title="Skincare super sellers"
      href="/collection?category=skin-care&sort=popular"
      autoplay={false}
    />
  );
}

export function generateMetadata(): Metadata {
  return {
    title: 'Beauty',
    description: DESCRIPTION,
    openGraph: {
      title: 'Beauty',
      description: DESCRIPTION,
      images: ['/images/home/hero-1.jpg'],
    },
  };
}

export default function HomePage() {
  return (
    <>
      <h1 className="visually-hidden">Beauty Club — skincare, make-up, fragrance and body care</h1>
      <HeroSlider />
      <Suspense fallback={<ProductCarouselSkeleton title="Just dropped" />}>
        <JustDropped />
      </Suspense>
      <Highlights />
      <Suspense fallback={<ProductCarouselSkeleton title="Skincare super sellers" />}>
        <SkincareSuperSellers />
      </Suspense>
      <ParallaxBanner
        variant="tall"
        image="/images/home/sale.jpg"
        label="Beauty sale"
        heading="Up to 30% off selected brands"
        text="Save even more on our seasonal sale with code SEASON20 + free shipping on all orders over €50"
        href="/collection?sale=1"
        cta="Shop sale"
      />
      <GiftCard />
      <Favorites />
      <BlogPreview />
      <Video />
      <InPress />
      <Community />
      <Benefits />
      <ParallaxBanner
        variant="low"
        image="/images/home/parallax-low.jpg"
        label="Newsletter"
        heading="Join the Beauty Club"
        text="VIP offers, new drops and skincare tips, straight to your inbox. No spam, unsubscribe any time."
      >
        <NewsletterForm variant="banner" />
      </ParallaxBanner>
    </>
  );
}
