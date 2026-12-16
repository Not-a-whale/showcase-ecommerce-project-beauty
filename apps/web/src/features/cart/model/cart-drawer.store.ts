import { create } from 'zustand';

interface CartDrawerState {
  open: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useCartDrawerStore = create<CartDrawerState>()((set) => ({
  open: false,
  openDrawer: () => set({ open: true }),
  closeDrawer: () => set({ open: false }),
}));

export const useCartDrawerOpen = () => useCartDrawerStore((state) => state.open);
