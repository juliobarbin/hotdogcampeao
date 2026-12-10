"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@/lib/types";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Alert } from "@/components/admin/Alert";
import { upsertProduct } from "@/app/admin/actions";

type ProductFormProps = {
  categories: Category[];
  product?: Product | null;
};

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url ?? null);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(
    null,
  );

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const formData = new FormData(e.currentTarget);
    formData.set("image_url", imageUrl || "");
    formData.set(
      "active",
      (e.currentTarget.elements.namedItem("active") as HTMLInputElement).checked
        ? "true"
        : "false",
    );
    formData.set(
      "allows_complements",
      (
        e.currentTarget.elements.namedItem(
          "allows_complements",
        ) as HTMLInputElement
      ).checked
        ? "true"
        : "false",
    );

    startTransition(async () => {
      const result = await upsertProduct(formData);
      if (!result.ok) {
        setMessage({ tone: "error", text: result.message });
        return;
      }
      setMessage({ tone: "success", text: result.message });
      if (!product && result.id) {
        router.push(`/admin/products/${result.id}`);
        router.refresh();
      } else {
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div>
        <label className="admin-label" htmlFor="name">
          Nome *
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={product?.name ?? ""}
          className="admin-input"
          placeholder="Ex: BI Campeão"
        />
      </div>

      <div>
        <label className="admin-label" htmlFor="description">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className="admin-input"
          placeholder="Ingredientes…"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="admin-label" htmlFor="price">
            Preço (R$) *
          </label>
          <input
            id="price"
            name="price"
            required
            inputMode="decimal"
            defaultValue={product ? String(product.price) : ""}
            className="admin-input"
            placeholder="22.00"
          />
        </div>
        <div>
          <label className="admin-label" htmlFor="order">
            Ordem
          </label>
          <input
            id="order"
            name="order"
            type="number"
            defaultValue={product?.order ?? 0}
            className="admin-input"
          />
        </div>
      </div>

      <div>
        <label className="admin-label" htmlFor="category_id">
          Categoria *
        </label>
        <select
          id="category_id"
          name="category_id"
          required
          defaultValue={product?.category_id ?? ""}
          className="admin-input"
        >
          <option value="" disabled>
            Selecione…
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <label className="flex items-center gap-3 text-sm font-semibold text-cream">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product?.active ?? true}
          className="h-4 w-4 accent-gold"
        />
        Visível no cardápio público
      </label>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-ink-soft p-4">
        <label className="flex items-center gap-3 text-sm font-semibold text-cream">
          <input
            type="checkbox"
            name="allows_complements"
            defaultChecked={product?.allows_complements ?? false}
            className="h-4 w-4 accent-gold"
          />
          Permite complementos no Adicionar
        </label>
        <div>
          <label className="admin-label" htmlFor="max_complements">
            Máximo de complementos por item
          </label>
          <input
            id="max_complements"
            name="max_complements"
            type="number"
            min={1}
            max={20}
            defaultValue={product?.max_complements ?? 2}
            className="admin-input max-w-[8rem]"
          />
          <p className="mt-1 text-xs text-muted">
            Padrão PedidoOn: 2. Gerencie a lista em Complementos.
          </p>
        </div>
      </div>

      <ImageUpload value={imageUrl} onChange={setImageUrl} />

      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">
        {pending ? "Salvando…" : product ? "Salvar alterações" : "Criar produto"}
      </button>
    </form>
  );
}
