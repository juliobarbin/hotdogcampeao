"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deactivateProduct,
  hardDeleteProduct,
  reactivateProduct,
} from "@/app/admin/actions";
import { Alert } from "@/components/admin/Alert";

type ProductActionsProps = {
  id: string;
  active: boolean;
};

export function ProductActions({ id, active }: ProductActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function run(action: () => Promise<{ ok: boolean; message: string }>) {
    setMessage(null);
    startTransition(async () => {
      const result = await action();
      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {active ? (
          <button
            type="button"
            disabled={pending}
            className="rounded-full bg-ink-elevated px-3 py-1.5 text-xs font-bold uppercase text-gold"
            onClick={() => run(() => deactivateProduct(id))}
          >
            Ocultar
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            className="rounded-full bg-gold px-3 py-1.5 text-xs font-bold uppercase text-ink"
            onClick={() => run(() => reactivateProduct(id))}
          >
            Reativar
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          className="rounded-full bg-ketchup/80 px-3 py-1.5 text-xs font-bold uppercase text-white"
          onClick={() => {
            if (
              confirm(
                "Excluir permanentemente? Prefira ocultar se quiser desfazer depois.",
              )
            ) {
              run(() => hardDeleteProduct(id));
            }
          }}
        >
          Excluir
        </button>
      </div>
      {message ? <Alert tone="info">{message}</Alert> : null}
    </div>
  );
}
