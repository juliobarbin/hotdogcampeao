import { siteConfig } from "@/lib/site";

export function buildWhatsAppLink(
  message: string,
  phone = siteConfig.whatsapp.primary,
) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${text}`;
}

/**
 * Mensagem estruturada para o atendente receber pedido organizado.
 * O cliente só completa os campos em branco no WhatsApp.
 */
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
    "Endereço completo (rua, nº, bairro):",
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
    "Olá! Quero fazer um pedido pelo cardápio digital.",
    "",
    "Nome:",
    "Telefone:",
    "Endereço completo (rua, nº, bairro):",
    "Ponto de referência:",
    "Forma de pagamento: (Pix / Dinheiro / Cartão)",
    "",
    "Itens:",
    "- ",
    "",
    "Observações:",
  ].join("\n");
}
