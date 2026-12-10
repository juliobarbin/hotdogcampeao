import { SectionTitle } from "@/components/public/SectionTitle";
import { formatPhoneDisplay, siteConfig } from "@/lib/site";
import { buildWhatsAppLink, genericOrderMessage } from "@/lib/whatsapp";

export function Contact() {
  const { lat, lng } = siteConfig.geo;
  const mapsPlace = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const mapsDirections = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const wazeNavigate = `https://waze.com/ul?ll=${lat}%2C${lng}&navigate=yes`;
  const staticMap = `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=16&size=640x400&maptype=mapnik&markers=${lat},${lng},red-pushpin`;
  const orderHref = buildWhatsAppLink(genericOrderMessage());

  return (
    <section
      id="contato"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24"
      aria-labelledby="contato-title"
    >
      <SectionTitle id="contato-title" eyebrow="Onde estamos">
        Chama no Zap
      </SectionTitle>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div>
            <h3 className="font-display text-xl text-gold">Endereço</h3>
            <p className="mt-2 text-cream/90">{siteConfig.address.full}</p>
          </div>

          <div>
            <h3 className="font-display text-xl text-gold">WhatsApp</h3>
            <a
              href={orderHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-[0_12px_28px_rgba(37,211,102,0.35)] transition hover:brightness-110 sm:w-auto"
            >
              Enviar pedido no WhatsApp
            </a>
            <ul className="mt-4 space-y-1.5 text-sm text-cream/85">
              <li>
                <span className="text-muted">{siteConfig.whatsapp.primaryLabel}:</span>{" "}
                {formatPhoneDisplay(siteConfig.whatsapp.primary)}
              </li>
              <li>
                <span className="text-muted">{siteConfig.whatsapp.secondaryLabel}:</span>{" "}
                {formatPhoneDisplay(siteConfig.whatsapp.secondary)}
              </li>
            </ul>
            <p className="mt-2 text-xs text-muted">
              Pedidos pelo site vão para o WhatsApp principal (
              {siteConfig.whatsapp.primaryLabel}).
            </p>
          </div>

          <div>
            <h3 className="font-display text-xl text-gold">Instagram</h3>
            <a
              href={siteConfig.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-3 rounded-full border border-gold/30 bg-ink-elevated px-4 py-3 font-bold text-gold transition hover:border-gold hover:bg-gold hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.2 2.3.4.6.2 1 .5 1.5 1 .4.4.7.9 1 1.5.2.4.4 1.1.4 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.9-.4 2.3-.2.6-.5 1-1 1.5-.4.4-.9.7-1.5 1-.4.2-1.1.4-2.3.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.2-2.3-.4-.6-.2-1-.5-1.5-1-.4-.4-.7-.9-1-1.5-.2-.4-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.9.4-2.3.2-.6.5-1 1-1.5.4-.4.9-.7 1.5-1 .4-.2 1.1-.4 2.3-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.2 0-3.5 0-4.8.1-1 .1-1.6.2-1.9.4-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.2.4-.3.9-.4 1.9-.1 1.2-.1 1.6-.1 4.8s0 3.5.1 4.8c.1 1 .2 1.6.4 1.9.2.5.4.8.7 1.1.3.3.6.5 1.1.7.4.2.9.3 1.9.4 1.2.1 1.6.1 4.8.1s3.5 0 4.8-.1c1-.1 1.6-.2 1.9-.4.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.2-.4.3-.9.4-1.9.1-1.2.1-1.6.1-4.8s0-3.5-.1-4.8c-.1-1-.2-1.6-.4-1.9-.2-.5-.4-.8-.7-1.1-.3-.3-.6-.5-1.1-.7-.4-.2-.9-.3-1.9-.4-1.3-.1-1.6-.1-4.8-.1Zm0 3.1a5 5 0 1 1 0 9.9 5 5 0 0 1 0-9.9Zm0 1.8a3.2 3.2 0 1 0 0 6.3 3.2 3.2 0 0 0 0-6.3Zm6.4-.9a1.2 1.2 0 1 1-2.3 0 1.2 1.2 0 0 1 2.3 0Z" />
              </svg>
              {siteConfig.instagram.handle}
            </a>
            <p className="mt-2 text-sm text-muted">
              Stories, bastidores e novidades do cardápio.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xl text-gold">Horário</h3>
            <ul className="mt-2 space-y-1 text-cream/90">
              {siteConfig.hours.map((h) => (
                <li key={h.days}>
                  <strong className="text-cream">{h.days}:</strong>{" "}
                  {h.note ? h.note : `${h.opens} – ${h.closes}`}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-elevated">
          <a
            href={mapsPlace}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block"
            aria-label="Abrir localização no Google Maps"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- OSM staticmap is an external dynamic URL */}
            <img
              src={staticMap}
              alt={`Mapa — ${siteConfig.address.full}`}
              width={640}
              height={400}
              loading="lazy"
              decoding="async"
              className="h-[240px] w-full object-cover transition duration-300 group-hover:brightness-110 md:h-[320px]"
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent px-4 py-3 text-xs font-bold uppercase tracking-wide text-cream">
              Toque no mapa para abrir
            </span>
          </a>

          <div className="flex flex-wrap gap-2 border-t border-white/10 p-3">
            <a
              href={mapsDirections}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-ink px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-cream transition hover:border-gold hover:text-gold sm:flex-none"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" />
              </svg>
              Google Maps
            </a>
            <a
              href={wazeNavigate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-ink px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-cream transition hover:border-gold hover:text-gold sm:flex-none"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M20.5 11.2c0-4.6-3.9-8.3-8.7-8.3S3.1 6.6 3.1 11.2c0 3.4 2.1 6.3 5.1 7.6l-.7 2.4c-.1.3.2.6.5.5l2.9-1.1c.5.1 1 .1 1.5.1.3 0 .7 0 1-.1l2.9 1.1c.3.1.6-.2.5-.5l-.7-2.4c3-1.3 5.1-4.2 5.1-7.6zm-12.1.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm7.2 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z" />
              </svg>
              Waze
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
