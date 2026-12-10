/**
 * Dados públicos do negócio — seguros para expor no client.
 * WhatsApp pode ser sobrescrito via env sem rebuild de código.
 */
export const siteConfig = {
  name: "Hot Dog Campeão",
  tagline: "Hot dog prensado artesanal em Campina Grande",
  description:
    "Cardápio digital do Hot Dog Campeão — hot dog prensado artesanal, pastéis e bebidas. Peça pelo WhatsApp em Campina Grande, PB.",
  address: {
    street: "Av. Assis Chateaubriand, 2550",
    city: "Campina Grande",
    state: "PB",
    country: "BR",
    full: "Av. Assis Chateaubriand, 2550 — Campina Grande, PB",
  },
  // Coordenadas aproximadas da avenida (ajuste fino no Google Maps Embed se necessário)
  geo: {
    lat: -7.23072,
    lng: -35.88111,
  },
  instagram: {
    handle: "@hot_dog_campeao",
    url: "https://www.instagram.com/hot_dog_campeao/",
  },
  hours: [
    {
      days: "Terça a Domingo",
      opens: "18:00" as string | null,
      closes: "23:30" as string | null,
      note: null as string | null,
    },
    {
      days: "Segunda",
      opens: null as string | null,
      closes: null as string | null,
      note: "Fechado" as string | null,
    },
  ],
  whatsapp: {
    primary: process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "5583991120532",
    secondary: process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY || "5583991596905",
    primaryLabel: "Suelio",
    secondaryLabel: "Helio",
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;

export function formatPhoneDisplay(digits: string) {
  const d = digits.replace(/\D/g, "");
  // 5583991120532 → (83) 99112-0532
  if (d.length === 13 && d.startsWith("55")) {
    return `(${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
  }
  return digits;
}
