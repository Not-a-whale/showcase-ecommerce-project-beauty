import type { Product } from '@/entities/product/model/types';
import { formatPrice } from '@/shared/lib/format-price';
import { ProductActions } from './ProductActions';
import { ProductGallery } from './ProductGallery';
import styles from './ProductDetails.module.scss';

export function ProductDetails({ product }: { product: Product }) {
  const effectivePrice = product.effectivePrice ?? product.price;
  const isOnSale = effectivePrice < product.price;
  const images = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];

  return (
    <section className={styles.product}>
      <div className={styles.info}>
        <h1 className={styles.name}>{product.name}</h1>
        <p className={styles.price}>
          {isOnSale && <s className={styles.oldPrice}>{formatPrice(product.price)}</s>}
          <span>{formatPrice(effectivePrice)}</span>
        </p>
        <ProductActions product={product} />
      </div>

      <ProductGallery images={images} alt={product.name} />

      <div className={styles.text}>
        {product.description && <p className={styles.paragraph}>{product.description}</p>}
      </div>
    </section>
  );
}
