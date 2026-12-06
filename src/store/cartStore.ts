import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { getProductById, type ProductId } from '@/data/products';
import type { CoatOfArmsConfig } from '@/types/heraldry';

export interface CartItem {
  id: string;
  productId: ProductId;
  variantLabel: string;
  options: Record<string, string>;
  quantity: number;
  unitPriceCents: number;
  crestSnapshot: CoatOfArmsConfig;
}

export interface AddCartItemInput {
  productId: ProductId;
  variantLabel: string;
  options: Record<string, string>;
  quantity?: number;
  unitPriceCents?: number;
  crestSnapshot: CoatOfArmsConfig;
}

export interface CartStoreState {
  items: CartItem[];
  isOpen: boolean;
}

export interface CartStore extends CartStoreState {
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (
    input: AddCartItemInput,
    behavior?: { openDrawer?: boolean }
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

const MAX_ITEM_QUANTITY = 25;
const memoryStorage = new Map<string, string>();

const safeStateStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.getItem === 'function'
      ) {
        return window.localStorage.getItem(name);
      }
    } catch {
      // Fallback to in-memory storage when localStorage is unavailable
    }
    return memoryStorage.get(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.setItem === 'function'
      ) {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorage.set(name, value);
  },
  removeItem: (name: string): void => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.removeItem === 'function'
      ) {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorage.delete(name);
  },
};

function buildCartItemKey(
  productId: ProductId,
  options: Record<string, string>,
  crest: CoatOfArmsConfig
): string {
  const sortedOptionEntries = Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join('&');

  const crestFingerprint = [
    crest.familyName.trim().toLowerCase(),
    crest.shieldShape,
    crest.division,
    crest.fieldColor,
    crest.secondaryFieldColor ?? '',
    crest.ordinary,
    crest.ordinaryColor ?? '',
    crest.mainCharge,
    crest.chargeColor,
    crest.chargeLayout,
    crest.chiefCharge ?? '',
    crest.chiefCenterCharge ?? '',
    crest.ornaments,
    crest.motto.trim(),
    crest.useLatinMotto ? 'la' : 'nl',
  ].join('|');

  return `${productId}::${sortedOptionEntries}::${crestFingerprint}`;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (input, behavior) => {
        const product = getProductById(input.productId);
        const unitPriceCents =
          input.unitPriceCents ?? product?.priceCents ?? 0;
        const addedQty = Math.max(1, Math.floor(input.quantity ?? 1));
        const normalizedOptions = { ...input.options };
        const crestCopy: CoatOfArmsConfig = { ...input.crestSnapshot };
        const key = buildCartItemKey(
          input.productId,
          normalizedOptions,
          crestCopy
        );

        const currentItems = get().items;
        const existingIdx = currentItems.findIndex((item) => item.id === key);

        let nextItems: CartItem[];
        if (existingIdx >= 0) {
          nextItems = currentItems.map((item, idx) =>
            idx === existingIdx
              ? {
                  ...item,
                  variantLabel: input.variantLabel,
                  unitPriceCents,
                  quantity: Math.min(
                    MAX_ITEM_QUANTITY,
                    item.quantity + addedQty
                  ),
                }
              : item
          );
        } else {
          const newItem: CartItem = {
            id: key,
            productId: input.productId,
            variantLabel: input.variantLabel,
            options: normalizedOptions,
            quantity: Math.min(MAX_ITEM_QUANTITY, addedQty),
            unitPriceCents,
            crestSnapshot: crestCopy,
          };
          nextItems = [newItem, ...currentItems];
        }

        const shouldOpen = behavior?.openDrawer ?? true;
        set((state) => ({
          items: nextItems,
          isOpen: shouldOpen ? true : state.isOpen,
        }));
      },

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => {
          const rounded = Math.floor(quantity);
          if (rounded <= 0) {
            return {
              items: state.items.filter((item) => item.id !== id),
            };
          }
          const clamped = Math.min(MAX_ITEM_QUANTITY, rounded);
          return {
            items: state.items.map((item) =>
              item.id === id ? { ...item, quantity: clamped } : item
            ),
          };
        }),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'armorial-cart-v1',
      version: 1,
      storage: createJSONStorage(() => safeStateStorage),
      merge: (persisted, current) => {
        try {
          const raw = persisted as Partial<CartStoreState> | undefined;
          const validItems = Array.isArray(raw?.items)
            ? raw.items.filter(
                (item): item is CartItem =>
                  Boolean(
                    item &&
                      typeof item === 'object' &&
                      typeof item.id === 'string' &&
                      typeof item.productId === 'string' &&
                      typeof item.quantity === 'number' &&
                      Number.isFinite(item.quantity) &&
                      item.quantity > 0 &&
                      typeof item.unitPriceCents === 'number' &&
                      Number.isFinite(item.unitPriceCents) &&
                      item.crestSnapshot &&
                      typeof item.crestSnapshot === 'object'
                  )
              )
            : [];
          return {
            ...current,
            items: validItems,
          };
        } catch {
          return current;
        }
      },
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);

export const selectCartCount = (state: CartStore): number =>
  Array.isArray(state.items)
    ? state.items.reduce((sum, item) => sum + (item?.quantity ?? 0), 0)
    : 0;

export const selectCartSubtotalCents = (state: CartStore): number =>
  Array.isArray(state.items)
    ? state.items.reduce(
        (sum, item) =>
          sum + (item?.unitPriceCents ?? 0) * (item?.quantity ?? 0),
        0
      )
    : 0;
