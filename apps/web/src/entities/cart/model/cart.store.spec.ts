import { beforeEach, describe, expect, it, vi } from 'vitest';

const fakeStorage = vi.hoisted(() => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
    key: (index: number) => [...data.keys()][index] ?? null,
    get length() {
      return data.size;
    },
  };
  vi.stubGlobal('localStorage', storage);
  return storage;
});

import { CART_STORAGE_KEY, sumItems, useCartStore } from './cart.store';

const A = 'product-a';
const B = 'product-b';

const stored = () => JSON.parse(fakeStorage.getItem(CART_STORAGE_KEY) ?? 'null');

beforeEach(() => {
  fakeStorage.clear();
  useCartStore.setState({ items: {}, hydrated: false });
});

describe('cart store actions', () => {
  it('add() accumulates quantity per product and ignores non-positive qty', () => {
    const { add } = useCartStore.getState();
    add(A);
    add(A, 2);
    add(B, 0);
    add(B, -3);
    expect(useCartStore.getState().items).toEqual({ [A]: 3 });
  });

  it('setQty() overwrites and removes the line at qty <= 0', () => {
    const { add, setQty } = useCartStore.getState();
    add(A);
    add(B);
    setQty(A, 5);
    setQty(B, 0);
    expect(useCartStore.getState().items).toEqual({ [A]: 5 });
    setQty(A, -1);
    expect(useCartStore.getState().items).toEqual({});
  });

  it('remove() drops one line, clear() drops all', () => {
    const { add, remove, clear } = useCartStore.getState();
    add(A);
    add(B);
    remove(A);
    expect(useCartStore.getState().items).toEqual({ [B]: 1 });
    clear();
    expect(useCartStore.getState().items).toEqual({});
  });

  it('sumItems() counts units, not lines', () => {
    expect(sumItems({ [A]: 2, [B]: 3 })).toBe(5);
    expect(sumItems({})).toBe(0);
  });
});

describe('cart store persistence', () => {
  it('writes only items under the beauty-cart key with version 1', () => {
    useCartStore.getState().add(A, 2);

    const snapshot = stored();
    expect(snapshot.version).toBe(1);
    expect(snapshot.state).toEqual({ items: { [A]: 2 } });
    expect(snapshot.state).not.toHaveProperty('hydrated');
  });

  it('stays unhydrated until rehydrate() is called explicitly', async () => {
    fakeStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ state: { items: { [B]: 4 } }, version: 1 }));

    expect(useCartStore.getState().hydrated).toBe(false);
    expect(useCartStore.getState().items).toEqual({});

    await useCartStore.persist.rehydrate();

    expect(useCartStore.getState().items).toEqual({ [B]: 4 });
    expect(useCartStore.getState().hydrated).toBe(true);
  });

  it('round-trips: what one store instance writes, rehydrate() reads back', async () => {
    const { add, setQty } = useCartStore.getState();
    add(A, 3);
    add(B);
    setQty(B, 2);
    const snapshot = fakeStorage.getItem(CART_STORAGE_KEY);

    useCartStore.setState({ items: {}, hydrated: false });
    fakeStorage.setItem(CART_STORAGE_KEY, snapshot ?? '');
    await useCartStore.persist.rehydrate();

    expect(useCartStore.getState().items).toEqual({ [A]: 3, [B]: 2 });
  });

  it('marks hydrated even when storage is empty', async () => {
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().hydrated).toBe(true);
    expect(useCartStore.getState().items).toEqual({});
  });
});
