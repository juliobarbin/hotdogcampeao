"use client";

import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Alert } from "@/components/admin/Alert";

type ImageUploadProps = {
  value: string | null;
  onChange: (url: string | null) => void;
};

export function ImageUpload({ value, onChange }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function onFileChange(file: File | null) {
    setError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Envie apenas imagens (JPG, PNG, WebP…).");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError("Imagem muito grande. Máximo 4 MB.");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);

      onChange(data.publicUrl);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Falha no upload. Tente novamente.";
      setError(message);
      setPreview(null);
    } finally {
      setUploading(false);
    }
  }

  const shown = preview || value;

  return (
    <div className="space-y-3">
      <label className="admin-label">Foto do produto</label>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-dashed border-white/20 bg-ink-soft">
        {shown ? (
          <Image
            src={shown}
            alt="Preview da foto do produto"
            fill
            className="object-cover"
            unoptimized={shown.startsWith("blob:")}
            sizes="400px"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted">
            Sem foto — placeholder público será usado no site
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <label className="btn-primary !cursor-pointer !py-2 !text-xs">
          {uploading ? "Enviando…" : "Escolher imagem"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
          />
        </label>
        {value ? (
          <button
            type="button"
            className="btn-ghost !py-2 !text-xs"
            onClick={() => {
              onChange(null);
              setPreview(null);
            }}
          >
            Remover foto
          </button>
        ) : null}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      <p className="text-xs text-muted">
        Use fotos próprias do cliente. Placeholders atuais são livres e marcados
        para substituição.
      </p>
    </div>
  );
}
