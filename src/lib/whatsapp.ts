import { siteConfig } from "@/lib/site";

export function buildWhatsAppLink(
  message: string,
  phone = siteConfig.whatsapp.primary,
) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${text}`;
}

export function orderMessage(productName: string, priceLabel?: string) {
  const pricePart = priceLabel ? ` (${priceLabel})` : "";
  return `Olá! Quero pedir *${productName}*${pricePart} no Hot Dog Campeão.`;
}

export function genericOrderMessage() {
  return "Olá! Quero fazer um pedido no Hot Dog Campeão.";
}
