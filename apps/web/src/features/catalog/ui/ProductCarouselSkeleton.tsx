import { ProductCardSkeleton } from '@/entities/product/ui/ProductCardSkeleton';
import styles from './ProductCarousel.module.scss';

export function ProductCarouselSkeleton({ title }: { title: string }) {
  return (
    <section className={styles.carousel} aria-hidden>
      <h2 className={styles.header}>{title}</h2>
      <div className={styles.viewport}>
        <div className={styles.track}>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={styles.item} style={{ inlineSize: '25%' }}>
              <ProductCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
