"use client";

import { useCallback, useEffect, useState } from "react";
import type { CategoryWithProducts } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { MenuSection } from "@/components/public/MenuSection";

type LiveMenuProps = {
  initialMenu: CategoryWithProducts[];
};

/**
 * Cardápio vivo: quando o admin abre/fecha produto, some/volta aqui
 * sem o cliente precisar dar F5 (Realtime + refetch + poll de segurança).
 */
export function LiveMenu({ initialMenu }: LiveMenuProps) {
  const [menu, setMenu] = useState(initialMenu);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const next = (await res.json()) as CategoryWithProducts[];
      setMenu(next);
    } catch {
      // Mantém o último cardápio conhecido
    }
  }, []);

  useEffect(() => {
    setMenu(initialMenu);
  }, [initialMenu]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("public-menu-products")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => {
          void refresh();
        },
      )
      .subscribe();

    const poll = window.setInterval(() => {
      void refresh();
    }, 12_000);

    return () => {
      window.clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [refresh]);

  return <MenuSection menu={menu} />;
}
