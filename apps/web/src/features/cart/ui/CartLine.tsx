'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/entities/cart/model/cart.store';
import type { Product } from '@/entities/product/model/types';
import { formatPrice } from '@/shared/lib/format-price';
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton';
import type { CartLineState } from '../model/use-cart-lines';
import { QtyStepper } from './QtyStepper';
import styles from './CartLine.module.scss';

const LOW_STOCK = 5;

function productImage(product: Product): string | null {
  return product.imageUrl ?? product.images[0] ?? null;
}

function Photo({ product, href }: { product: Product | null; href?: string }) {
  const src = product ? productImage(product) : null;
  const img = (
    <span className={styles.photo}>
      {src ? (
        <Image src={src} alt={product?.name ?? ''} fill sizes="128px" className={styles.photoImg} />
      ) : (
        <span className={styles.photoEmpty} aria-hidden />
      )}
    </span>
  );
  return href ? (
    <Link href={href} className={styles.photoLink} tabIndex={-1} aria-hidden>
      {img}
    </Link>
  ) : (
    img
  );
}

function RemoveLink({ id }: { id: string }) {
  const remove = useCartStore((state) => state.remove);
  return (
    <button type="button" className={styles.remove} onClick={() => remove(id)}>
      Remove
    </button>
  );
}

function ReadyLine({ product, qty }: { product: Product; qty: number }) {
  const setQty = useCartStore((state) => state.setQty);
  const [clamped, setClamped] = useState(false);
  const href = `/product/${product.id}`;
  const isOnSale = product.effectivePrice < product.price;

  useEffect(() => {
    if (qty > product.stock) {
      setQty(product.id, product.stock);
      setClamped(true);
    }
  }, [qty, product.id, product.stock, setQty]);

  return (
    <>
      <Photo product={product} href={href} />
      <div className={styles.body}>
        <h3 className={styles.name}>
          <Link href={href} className={styles.nameLink}>
            {product.name}
          </Link>
        </h3>
        <p className={styles.price}>
          {isOnSale && <s className={styles.oldPrice}>{formatPrice(product.price)}</s>}
          <span className={isOnSale ? styles.salePrice : undefined}>{formatPrice(product.effectivePrice)}</span>
        </p>

        <div className={styles.controls}>
          <QtyStepper
            value={qty}
            max={product.stock}
            onChange={(next) => setQty(product.id, next)}
            label={`Quantity of ${product.name}`}
          />
          <RemoveLink id={product.id} />
        </div>

        {(product.stock < LOW_STOCK || clamped) && (
          <p className={styles.hint}>
            {clamped ? `Quantity adjusted — only ${product.stock} left` : `Only ${product.stock} left`}
          </p>
        )}
      </div>
    </>
  );
}

function UnavailableLine({ id, product }: { id: string; product: Product | null }) {
  return (
    <>
      <Photo product={product} />
      <div className={styles.body}>
        <h3 className={`${styles.name} ${styles.nameMuted}`}>{product?.name ?? 'Unknown product'}</h3>
        <p className={styles.unavailable}>No longer available</p>
        <div className={styles.controls}>
          <RemoveLink id={id} />
        </div>
      </div>
    </>
  );
}

export function CartLineSkeleton() {
  return (
    <div className={styles.line} aria-hidden>
      <Skeleton className={styles.photo} />
      <div className={styles.body}>
        <Skeleton width="70%" height={16} />
        <Skeleton width={72} height={14} style={{ marginBlockStart: 8 }} />
        <Skeleton width={110} height={38} style={{ marginBlockStart: 16 }} />
      </div>
    </div>
  );
}

export function CartLine({ line }: { line: CartLineState }) {
  if (line.kind === 'loading') return <CartLineSkeleton />;
  return (
    <div className={styles.line}>
      {line.kind === 'ready' ? (
        <ReadyLine product={line.product} qty={line.qty} />
      ) : (
        <UnavailableLine id={line.id} product={line.product} />
      )}
    </div>
  );
}
