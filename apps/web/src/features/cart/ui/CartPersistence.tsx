'use client';

import { useEffect } from 'react';
import { CART_STORAGE_KEY, useCartStore } from '@/entities/cart/model/cart.store';

export function CartPersistence() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();

    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY || event.key === null) {
        void useCartStore.persist.rehydrate();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return null;
}
