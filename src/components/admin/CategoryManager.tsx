"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Category } from "@/lib/types";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/app/admin/actions";
import { Alert } from "@/components/admin/Alert";

type CategoryManagerProps = {
  categories: Category[];
};

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "error" | "success" | "info"; text: string } | null>(
    null,
  );

  function refreshAfter(
    action: () => Promise<{ ok: boolean; message: string }>,
  ) {
    setMessage(null);
    startTransition(async () => {
      const result = await action();
      setMessage({
        tone: result.ok ? "success" : "error",
        text: result.message,
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <form
        className="space-y-3 rounded-2xl border border-white/10 bg-ink-elevated p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          refreshAfter(() => createCategory(formData));
          e.currentTarget.reset();
        }}
      >
        <h2 className="font-display text-xl text-gold">Nova categoria</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_100px_auto]">
          <input
            name="name"
            required
            placeholder="Nome"
            className="admin-input"
          />
          <input
            name="order"
            type="number"
            defaultValue={categories.length + 1}
            className="admin-input"
            aria-label="Ordem"
          />
          <button type="submit" disabled={pending} className="btn-primary !py-3">
            Criar
          </button>
        </div>
      </form>

      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

      <ul className="space-y-4">
        {categories.map((cat) => (
          <li
            key={cat.id}
            className="rounded-2xl border border-white/10 bg-ink-soft p-4"
          >
            <form
              className="grid gap-3 sm:grid-cols-[1fr_100px_auto_auto]"
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                refreshAfter(() => updateCategory(formData));
              }}
            >
              <input type="hidden" name="id" value={cat.id} />
              <input
                name="name"
                required
                defaultValue={cat.name}
                className="admin-input"
              />
              <input
                name="order"
                type="number"
                defaultValue={cat.order}
                className="admin-input"
                aria-label="Ordem"
              />
              <button
                type="submit"
                disabled={pending}
                className="rounded-full bg-gold px-4 py-2 text-xs font-bold uppercase text-ink"
              >
                Salvar
              </button>
              <button
                type="button"
                disabled={pending}
                className="rounded-full bg-ketchup px-4 py-2 text-xs font-bold uppercase text-white"
                onClick={() => {
                  if (
                    confirm(
                      `Excluir "${cat.name}"? Produtos desta categoria também serão removidos.`,
                    )
                  ) {
                    refreshAfter(() => deleteCategory(cat.id));
                  }
                }}
              >
                Excluir
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
