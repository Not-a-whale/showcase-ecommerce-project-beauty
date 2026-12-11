import { create } from 'zustand';

export interface Flight {
  id: number;
  src: string;
  from: { left: number; top: number; width: number; height: number };
}

interface FlyToCartState {
  target: HTMLElement | null;
  flights: Flight[];
  setTarget: (el: HTMLElement | null) => void;
  launch: (src: string, from: DOMRect) => Promise<void>;
  land: (id: number) => void;
}

let nextId = 1;
const landings = new Map<number, () => void>();

export const useFlyToCartStore = create<FlyToCartState>()((set) => ({
  target: null,
  flights: [],
  setTarget: (el) => set({ target: el }),
  launch: (src, from) =>
    new Promise<void>((resolve) => {
      const id = nextId++;
      landings.set(id, resolve);
      set((state) => ({
        flights: [
          ...state.flights,
          { id, src, from: { left: from.left, top: from.top, width: from.width, height: from.height } },
        ],
      }));
    }),
  land: (id) => {
    landings.get(id)?.();
    landings.delete(id);
    set((state) => ({ flights: state.flights.filter((f) => f.id !== id) }));
  },
}));
