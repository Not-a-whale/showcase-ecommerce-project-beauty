import { ProductCardSkeleton } from '@/entities/product/ui/ProductCardSkeleton';
import styles from './RelatedProducts.module.scss';

export function RelatedProductsSkeleton() {
  return (
    <section className={styles.section} aria-hidden>
      <h2 className={styles.title}>You may also like</h2>
      <div className={styles.grid}>
        {Array.from({ length: 4 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}
