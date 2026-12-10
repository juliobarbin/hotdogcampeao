"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, CheckoutInfo } from "@/lib/cart-types";
import { emptyCheckout } from "@/lib/cart-types";

type CartContextValue = {
  items: CartItem[];
  checkout: CheckoutInfo;
  open: boolean;
  setOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  setCheckout: (patch: Partial<CheckoutInfo>) => void;
  itemCount: number;
  subtotal: number;
  lastAddedId: string | null;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "hdc-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [checkout, setCheckoutState] = useState<CheckoutInfo>(emptyCheckout);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          items?: CartItem[];
          checkout?: CheckoutInfo;
        };
        if (parsed.items) setItems(parsed.items);
        if (parsed.checkout) setCheckoutState({ ...emptyCheckout(), ...parsed.checkout });
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items, checkout }),
    );
  }, [items, checkout, hydrated]);

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, qty: p.qty + qty } : p,
        );
      }
      return [...prev, { ...item, qty }];
    });
    setLastAddedId(item.id);
    setOpen(true);
    window.setTimeout(() => setLastAddedId(null), 900);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((p) => p.id !== id);
      return prev.map((p) => (p.id === id ? { ...p, qty } : p));
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  const setCheckout = useCallback((patch: Partial<CheckoutInfo>) => {
    setCheckoutState((prev) => ({ ...prev, ...patch }));
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      checkout,
      open,
      setOpen,
      addItem,
      setQty,
      removeItem,
      clear,
      setCheckout,
      itemCount,
      subtotal,
      lastAddedId,
    }),
    [
      items,
      checkout,
      open,
      addItem,
      setQty,
      removeItem,
      clear,
      setCheckout,
      itemCount,
      subtotal,
      lastAddedId,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
