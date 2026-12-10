"use client";

import { motion } from "framer-motion";
import { SectionTitle } from "@/components/public/SectionTitle";
import { useCart } from "@/components/public/cart/CartProvider";

const steps = [
  {
    title: "Adicione e some na hora",
    text: "Toque em Adicionar nos itens. Quantidade e total sobem ao vivo na barra do pedido.",
  },
  {
    title: "Entrega ou retirada",
    text: "Escolha como receber, preencha nome, telefone e endereço (se for entrega).",
  },
  {
    title: "Manda no WhatsApp",
    text: "Um toque envia a lista completa, valores e seus dados — prontos pra confirmar.",
  },
];

export function OrderHow() {
  const { itemCount, setOpen } = useCart();

  return (
    <section
      id="como-pedir"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-6 md:py-20"
      aria-labelledby="como-pedir-title"
    >
      <SectionTitle id="como-pedir-title" eyebrow="Pedido profissional">
        Monte, some e manda no Zap
      </SectionTitle>

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl border border-white/10 bg-ink-elevated/70 p-5"
          >
            <div className="font-display text-sm text-ketchup">0{i + 1}</div>
            <h3 className="mt-2 font-display text-xl text-gold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-cream/70">{step.text}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (itemCount > 0) setOpen(true);
            else document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="btn-primary"
        >
          {itemCount > 0 ? "Revisar pedido" : "Começar pelo cardápio"}
        </button>
        <p className="text-sm text-muted">
          Sem carrinho perdido: o pedido fica salvo neste aparelho.
        </p>
      </div>
    </section>
  );
}
