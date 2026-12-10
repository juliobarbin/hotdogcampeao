"use client";

import { useCallback, useEffect, useState } from "react";
import type { CategoryWithProducts, Complement } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { MenuSection } from "@/components/public/MenuSection";

type LiveMenuProps = {
  initialMenu: CategoryWithProducts[];
  initialComplements: Complement[];
};

type MenuPayload = {
  menu: CategoryWithProducts[];
  complements: Complement[];
};

/**
 * Cardápio vivo: quando o admin abre/fecha produto ou complemento,
 * a vitrine atualiza sem F5.
 */
export function LiveMenu({
  initialMenu,
  initialComplements,
}: LiveMenuProps) {
  const [menu, setMenu] = useState(initialMenu);
  const [complements, setComplements] = useState(initialComplements);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const next = (await res.json()) as MenuPayload | CategoryWithProducts[];
      if (Array.isArray(next)) {
        setMenu(next);
        return;
      }
      if (next.menu) setMenu(next.menu);
      if (next.complements) setComplements(next.complements);
    } catch {
      // Mantém o último cardápio conhecido
    }
  }, []);

  useEffect(() => {
    setMenu(initialMenu);
  }, [initialMenu]);

  useEffect(() => {
    setComplements(initialComplements);
  }, [initialComplements]);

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
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "complements" },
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

  return <MenuSection menu={menu} complements={complements} />;
}
