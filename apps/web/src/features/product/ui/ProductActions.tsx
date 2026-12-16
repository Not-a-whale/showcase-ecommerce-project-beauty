'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import type { Product } from '@/entities/product/model/types';
import { useAddToCart } from '@/features/cart/model/use-add-to-cart';
import { QtyStepper } from '@/features/cart/ui/QtyStepper';
import { Button } from '@/shared/ui/Button/Button';
import { DropsSpinner } from '@/shared/ui/icons/DropsSpinner';
import { PRODUCT_MEDIA_ID } from './ProductGallery';
import styles from './ProductActions.module.scss';

const ADDED_FEEDBACK_MS = 1400;

const labelMotion = {
  initial: { y: 12, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -12, opacity: 0 },
  transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const },
};

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outOfStock = product.stock <= 0;

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const handleAdd = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await addToCart(product, document.getElementById(PRODUCT_MEDIA_ID), qty);
    } finally {
      setAdding(false);
    }
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), ADDED_FEEDBACK_MS);
  };

  const handleBuy = () => {
    void addToCart(product, null, qty);
    router.push('/checkout');
  };

  return (
    <div className={styles.actions}>
      {!outOfStock && (
        <div className={styles.qtyRow}>
          <span className={styles.qtyLabel}>Quantity</span>
          <QtyStepper value={qty} max={product.stock} onChange={setQty} label="Quantity" disabled={adding} />
        </div>
      )}
      <Button variant="outline" fullWidth disabled={outOfStock} onClick={handleAdd} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.span key={adding ? 'adding' : added ? 'added' : 'add'} className={styles.label} {...labelMotion}>
            {outOfStock ? (
              'Out of stock'
            ) : adding ? (
              <>
                <DropsSpinner size={16} className={styles.spinner} />
                Adding…
              </>
            ) : added ? (
              'Added to cart ✓'
            ) : (
              'Add to cart'
            )}
          </m.span>
        </AnimatePresence>
      </Button>
      <Button variant="solid" fullWidth disabled={outOfStock} onClick={handleBuy}>
        Buy it now
      </Button>
    </div>
  );
}
