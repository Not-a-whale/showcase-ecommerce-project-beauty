import { getRelatedServer } from '@/entities/product/api/products.api.server';
import { CartProductCard } from '@/features/cart/ui/CartProductCard';
import styles from './RelatedProducts.module.scss';

export async function RelatedProducts({ productId }: { productId: string }) {
  const products = await getRelatedServer(productId);

  if (products.length === 0) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>You may also like</h2>
      <div className={styles.grid}>
        {products.map((product) => (
          <CartProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
