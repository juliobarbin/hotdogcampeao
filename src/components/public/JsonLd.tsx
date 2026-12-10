import type { CategoryWithProducts } from "@/lib/types";
import { siteConfig } from "@/lib/site";

type JsonLdProps = {
  menu: CategoryWithProducts[];
};

export function JsonLd({ menu }: JsonLdProps) {
  const restaurant = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    image: `${siteConfig.siteUrl}/placeholders/hero.svg`,
    telephone: `+${siteConfig.whatsapp.primary}`,
    servesCuisine: ["Hot Dog", "Street Food", "Brazilian"],
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.state,
      addressCountry: siteConfig.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.geo.lat,
      longitude: siteConfig.geo.lng,
    },
    sameAs: [siteConfig.instagram.url],
    hasMenu: `${siteConfig.siteUrl}/#cardapio`,
  };

  const menuSchema = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Cardápio — ${siteConfig.name}`,
    hasMenuSection: menu.map((category) => ({
      "@type": "MenuSection",
      name: category.name,
      hasMenuItem: category.products.map((product) => ({
        "@type": "MenuItem",
        name: product.name,
        description: product.description || undefined,
        offers: {
          "@type": "Offer",
          price: Number(product.price).toFixed(2),
          priceCurrency: "BRL",
          availability: "https://schema.org/InStock",
        },
      })),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurant) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema) }}
      />
    </>
  );
}
