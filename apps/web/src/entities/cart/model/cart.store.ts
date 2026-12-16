import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type CartItems = Record<string, number>;

interface CartState {
  items: CartItems;
  hydrated: boolean;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setHydrated: (hydrated: boolean) => void;
}

export const CART_STORAGE_KEY = 'beauty-cart';

const without = (items: CartItems, productId: string): CartItems =>
  Object.fromEntries(Object.entries(items).filter(([id]) => id !== productId));

export const sumItems = (items: CartItems): number =>
  Object.values(items).reduce((sum, qty) => sum + qty, 0);

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      hydrated: false,
      add: (productId, qty = 1) =>
        set((state) =>
          qty <= 0 ? state : { items: { ...state.items, [productId]: (state.items[productId] ?? 0) + qty } },
        ),
      setQty: (productId, qty) =>
        set((state) => ({
          items: qty <= 0 ? without(state.items, productId) : { ...state.items, [productId]: qty },
        })),
      remove: (productId) => set((state) => ({ items: without(state.items, productId) })),
      clear: () => set({ items: {} }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      skipHydration: true,
      onRehydrateStorage: () => () => useCartStore.getState().setHydrated(true),
    },
  ),
);

export const useCartCount = () => useCartStore((state) => sumItems(state.items));
export const useCartHydrated = () => useCartStore((state) => state.hydrated);
