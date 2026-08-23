import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  stock: number;
  quantity: number;
  color?: string;
}

interface CartState {
  items: CartLine[];
  addItem: (item: Omit<CartLine, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, color: string | undefined, quantity: number) => void;
  removeItem: (productId: string, color?: string) => void;
  clear: () => void;
  subtotal: () => number;
  totalQuantity: () => number;
}

function sameLine(a: CartLine, productId: string, color?: string) {
  return a.productId === productId && (a.color ?? undefined) === (color ?? undefined);
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => sameLine(i, item.productId, item.color));
          if (existing) {
            return {
              items: state.items.map((i) =>
                sameLine(i, item.productId, item.color)
                  ? { ...i, quantity: Math.min(i.quantity + quantity, 20) }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: Math.min(quantity, 20) }] };
        });
      },
      updateQuantity: (productId, color, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            sameLine(i, productId, color) ? { ...i, quantity: Math.max(1, Math.min(quantity, 20)) } : i
          ),
        }));
      },
      removeItem: (productId, color) => {
        set((state) => ({ items: state.items.filter((i) => !sameLine(i, productId, color)) }));
      },
      clear: () => set({ items: [] }),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      totalQuantity: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "homevia-cart" }
  )
);
