import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../data/products";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  stock: number;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  toastMessage: string | null;
  clearToast: () => void;
  add: (product: Product, qty?: number) => void;
  updateQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "shop_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const add = (product: Product, qty = 1) => {
    if (product.stock <= 0) return;

    setItems((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) {
        const nextQty = Math.min(found.qty + qty, product.stock);
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: nextQty } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock,
          qty: Math.min(qty, product.stock),
        },
      ];
    });

    setToastMessage(`Đã thêm "${product.name}" (x${qty}) vào giỏ hàng!`);
  };

  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, qty: Math.min(qty, i.stock) } : i
      )
    );
  };

  const remove = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clear = () => setItems([]);

  const clearToast = () => setToastMessage(null);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        total,
        toastMessage,
        clearToast,
        add,
        updateQty,
        remove,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}