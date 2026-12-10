"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/components/public/cart/CartProvider";
import { OrderDock } from "@/components/public/cart/OrderDock";
import { AmbientMusic } from "@/components/public/AmbientMusic";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      {children}
      <AmbientMusic />
      <OrderDock />
    </CartProvider>
  );
}
