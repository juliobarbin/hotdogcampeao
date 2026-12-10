"use client";

import type { ReactNode } from "react";

type HoverTipProps = {
  tip: ReactNode;
  children: ReactNode;
  className?: string;
  /** Uma linha com reticências (útil na coluna Itens). */
  truncate?: boolean;
};

/** Tooltip no hover — conteúdo rico, estilo do admin. */
export function HoverTip({
  tip,
  children,
  className = "",
  truncate = false,
}: HoverTipProps) {
  return (
    <span className={`group/tip relative inline-block max-w-full ${className}`}>
      <span
        className={`block max-w-full cursor-help ${truncate ? "truncate" : ""}`}
      >
        {children}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-0 top-full z-50 mt-2 hidden w-max max-w-[min(20rem,70vw)] rounded-2xl border border-gold/35 bg-ink px-3.5 py-3 text-left shadow-[0_18px_40px_rgba(0,0,0,0.55)] group-hover/tip:block"
      >
        {tip}
      </span>
    </span>
  );
}
