"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Complement } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import {
  createComplement,
  deleteComplement,
  updateComplement,
} from "@/app/admin/actions";
import { Alert } from "@/components/admin/Alert";

type ComplementManagerProps = {
  complements: Complement[];
};

export function ComplementManager({ complements }: ComplementManagerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    tone: "error" | "success" | "info";
    text: string;
  } | null>(null);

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
          formData.set(
            "active",
            (e.currentTarget.elements.namedItem("active") as HTMLInputElement)
              .checked
              ? "true"
              : "false",
          );
          refreshAfter(() => createComplement(formData));
          e.currentTarget.reset();
        }}
      >
        <h2 className="font-display text-xl text-gold">Novo complemento</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_110px_90px_auto]">
          <input
            name="name"
            required
            placeholder="Nome (ex: Bacon)"
            className="admin-input"
          />
          <input
            name="price"
            required
            inputMode="decimal"
            defaultValue="2.00"
            placeholder="Preço"
            className="admin-input"
            aria-label="Preço"
          />
          <input
            name="order"
            type="number"
            defaultValue={complements.length + 1}
            className="admin-input"
            aria-label="Ordem"
          />
          <button type="submit" disabled={pending} className="btn-primary !py-3">
            Criar
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm text-cream/80">
          <input
            type="checkbox"
            name="active"
            defaultChecked
            className="h-4 w-4 accent-gold"
          />
          Ativo no cardápio
        </label>
      </form>

      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

      <ul className="space-y-4">
        {complements.map((comp) => (
          <li
            key={comp.id}
            className="rounded-2xl border border-white/10 bg-ink-soft p-4"
          >
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                formData.set(
                  "active",
                  (
                    e.currentTarget.elements.namedItem(
                      "active",
                    ) as HTMLInputElement
                  ).checked
                    ? "true"
                    : "false",
                );
                refreshAfter(() => updateComplement(formData));
              }}
            >
              <input type="hidden" name="id" value={comp.id} />
              <div className="grid gap-3 sm:grid-cols-[1fr_110px_90px]">
                <input
                  name="name"
                  required
                  defaultValue={comp.name}
                  className="admin-input"
                />
                <input
                  name="price"
                  required
                  inputMode="decimal"
                  defaultValue={String(comp.price)}
                  className="admin-input"
                  aria-label="Preço"
                />
                <input
                  name="order"
                  type="number"
                  defaultValue={comp.order}
                  className="admin-input"
                  aria-label="Ordem"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm text-cream/80">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={comp.active}
                    className="h-4 w-4 accent-gold"
                  />
                  Ativo · {formatPrice(Number(comp.price))}
                </label>
                <div className="flex gap-2">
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
                      if (confirm(`Excluir complemento "${comp.name}"?`)) {
                        refreshAfter(() => deleteComplement(comp.id));
                      }
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </form>
          </li>
        ))}
        {complements.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-muted">
            Nenhum complemento ainda. Crie o primeiro acima.
          </li>
        ) : null}
      </ul>
    </div>
  );
}
