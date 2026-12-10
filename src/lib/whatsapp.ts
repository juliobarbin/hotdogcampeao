import { siteConfig } from "@/lib/site";
import { formatPrice } from "@/lib/format";
import type { CartItem, CheckoutInfo } from "@/lib/cart-types";

export function buildWhatsAppLink(
  message: string,
  phone = siteConfig.whatsapp.primary,
) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${text}`;
}

export function orderMessage(productName: string, priceLabel?: string) {
  const priceLine = priceLabel ? `Valor unitário: ${priceLabel}` : "Valor unitário:";
  return [
    `*${siteConfig.name} — Novo pedido*`,
    "",
    `Item: ${productName}`,
    priceLine,
    "Quantidade: 1",
    "",
    "Nome:",
    "Telefone:",
    "Modalidade: Entrega / Retirada",
    "Endereço (se entrega):",
    "Ponto de referência:",
    "Forma de pagamento: (Pix / Dinheiro / Cartão)",
    "",
    "Observações:",
  ].join("\n");
}

export function genericOrderMessage() {
  return [
    `*${siteConfig.name} — Novo pedido*`,
    "",
    "Olá! Quero montar um pedido pelo cardápio digital.",
    "",
    "Nome:",
    "Telefone:",
    "Modalidade: Entrega / Retirada",
    "Endereço (se entrega):",
    "",
    "Itens:",
    "- ",
  ].join("\n");
}

const paymentLabel: Record<CheckoutInfo["payment"], string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  cartao: "Cartão",
};

/** Pedido completo do carrinho → mensagem pronta pro WhatsApp. */
export function cartOrderMessage(items: CartItem[], checkout: CheckoutInfo) {
  const lines = items.map((item) => {
    const lineTotal = formatPrice(item.price * item.qty);
    const comps = (item.complements ?? []).filter((c) => c.qty > 0);
    const compsLine =
      comps.length > 0
        ? `\n   Complementos: ${comps
            .map((c) => (c.qty > 1 ? `${c.name} x${c.qty}` : c.name))
            .join(", ")}`
        : "";
    return `• ${item.qty}x ${item.name} — ${formatPrice(item.price)} = *${lineTotal}*${compsLine}`;
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const fulfillment =
    checkout.fulfillment === "delivery" ? "Entrega" : "Retirada no local";

  const block: string[] = [
    `*${siteConfig.name} — PEDIDO CONFIRMADO*`,
    "",
    "*Itens*",
    ...lines,
    "",
    `*Subtotal dos produtos: ${formatPrice(subtotal)}*`,
    "_Taxa de entrega combinada no atendimento._",
    "",
    "*Dados do cliente*",
    `Nome: ${checkout.customerName || "—"}`,
    `Telefone: ${checkout.phone || "—"}`,
    `Modalidade: ${fulfillment}`,
  ];

  if (checkout.fulfillment === "delivery") {
    block.push(`Endereço: ${checkout.address || "—"}`);
    if (checkout.reference) block.push(`Referência: ${checkout.reference}`);
  } else {
    block.push(`Retirada em: ${siteConfig.address.full}`);
  }

  block.push(
    `Pagamento: ${paymentLabel[checkout.payment]}`,
    "",
    `Observações: ${checkout.notes || "—"}`,
    "",
    "Por favor, confirmar disponibilidade e valor da entrega. Obrigado!",
  );

  return block.join("\n");
}
